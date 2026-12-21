from __future__ import annotations

import json
import math
import re
import threading
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FutureTimeout
from datetime import datetime, timezone
from typing import Any, Callable

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.warp import transform, transform_bounds
from rasterio.windows import from_bounds

MINE_LAT = 20.48
MINE_LON = 84.12
BBOX = [84.0, 20.4, 84.25, 20.6]
CACHE_TTL = 30 * 60
USER_AGENT = "MANGAN-AI-Demo/1.0"

_cache: dict[str, Any] = {"result": None, "expires": 0.0}
_cache_lock = threading.Lock()


def _get(url: str, timeout: int = 30) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read()


def _get_json(url: str, timeout: int = 30) -> Any:
    return json.loads(_get(url, timeout=timeout))


def _post_json(url: str, payload: dict[str, Any], timeout: int = 30) -> Any:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": USER_AGENT},
        method="POST",
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return json.loads(response.read())


def _earth_search(collection: str) -> dict[str, Any]:
    payload = {
        "collections": [collection],
        "bbox": BBOX,
        "limit": 1,
    }
    result = _post_json("https://earth-search.aws.element84.com/v1/search", payload)
    return result["features"][0]


def _nasa_power() -> dict[str, Any]:
    end = datetime.utcnow().strftime("%Y%m%d")
    url = (
        "https://power.larc.nasa.gov/api/temporal/daily/point"
        f"?parameters=T2M,PRECTOTCORR,ALLSKY_SFC_SW_DWN,RH2M,WS10M"
        f"&community=AG&longitude={MINE_LON}&latitude={MINE_LAT}"
        f"&start=20200101&end={end}&format=JSON"
    )
    data = _get_json(url, timeout=60)
    parameters = data["properties"]["parameter"]

    def valid_series(name: str) -> dict[str, float]:
        raw = parameters.get(name) or {}
        return {
            key: float(value)
            for key, value in raw.items()
            if value is not None and float(value) > -900
        }

    temperature = valid_series("T2M")
    rainfall = valid_series("PRECTOTCORR")
    radiation = valid_series("ALLSKY_SFC_SW_DWN")
    humidity = valid_series("RH2M")
    wind = valid_series("WS10M")

    dates = sorted(set(temperature) | set(rainfall))
    recent_dates = dates[-30:]
    recent = [
        {
            "date": day[:4] + "-" + day[4:6] + "-" + day[6:8],
            "temperature_c": temperature.get(day),
            "rainfall_mm": rainfall.get(day),
            "radiation_wm2": radiation.get(day),
            "humidity_pct": humidity.get(day),
            "wind_ms": wind.get(day),
        }
        for day in recent_dates
    ]

    monthly: dict[str, float] = {}
    for day, value in rainfall.items():
        month = day[:6]
        monthly[month] = monthly.get(month, 0.0) + float(value)

    def mean(values: dict[str, float | None]) -> float | None:
        clean = [float(value) for value in values.values() if value is not None]
        return round(sum(clean) / len(clean), 3) if clean else None

    return {
        "status": "live",
        "provider": "NASA POWER",
        "community": "AG",
        "temporal": "daily",
        "period": {"start": "2020-01-01", "end": f"{end[:4]}-{end[4:6]}-{end[6:8]}"},
        "point": {"latitude": MINE_LAT, "longitude": MINE_LON},
        "summary": {
            "temperature_mean_c": mean(temperature),
            "rainfall_total_mm": round(sum(float(value) for value in rainfall.values()), 1),
            "recent_30d_rainfall_mm": round(
                sum(float(rainfall[day]) for day in recent_dates if day in rainfall), 1
            ),
            "radiation_mean_wm2": mean(radiation),
            "humidity_mean_pct": mean(humidity),
            "wind_mean_ms": mean(wind),
        },
        "monthly_rainfall_2026": {
            key: round(value, 1)
            for key, value in sorted(monthly.items())
            if key.startswith("2026")
        },
        "recent_days": recent,
        "note": "Real NASA POWER agroclimatology daily analysis-ready data for the mine point.",
    }


def _srtm() -> dict[str, Any]:
    lats = np.linspace(20.42, 20.57, 8)
    lons = np.linspace(84.03, 84.22, 8)
    points = [(float(lat), float(lon)) for lat in lats for lon in lons]
    locations = "|".join(f"{lat:.6f},{lon:.6f}" for lat, lon in points)
    url = "https://api.opentopodata.org/v1/srtm30m?locations=" + urllib.parse.quote(
        locations, safe=","
    )
    data = _get_json(url, timeout=60)
    results = data.get("results", [])
    cells = []
    for (lat, lon), result in zip(points, results):
        cells.append(
            {
                "latitude": round(lat, 6),
                "longitude": round(lon, 6),
                "elevation_m": result.get("elevation"),
            }
        )
    values = [cell["elevation_m"] for cell in cells if cell["elevation_m"] is not None]
    return {
        "status": "live",
        "provider": "OpenTopoData",
        "dataset": "SRTM 30m",
        "point_count": len(cells),
        "summary": {
            "min_m": round(min(values), 1) if values else None,
            "mean_m": round(float(np.mean(values)), 1) if values else None,
            "max_m": round(max(values), 1) if values else None,
        },
        "grid": cells,
        "note": "Real SRTM 30m elevations sampled at 64 points across the mine area.",
    }


def _sentinel2() -> dict[str, Any]:
    item = _earth_search("sentinel-2-l2a")
    properties = item["properties"]
    assets = item["assets"]
    lats = np.linspace(20.42, 20.57, 8)
    lons = np.linspace(84.03, 84.22, 8)
    lon_grid, lat_grid = np.meshgrid(lons, lats)
    lons_flat = lon_grid.ravel().tolist()
    lats_flat = lat_grid.ravel().tolist()

    def sample_band(name: str) -> np.ndarray:
        href = assets[name]["href"]
        with rasterio.open(href) as dataset:
            left, bottom, right, top = transform_bounds(
                "EPSG:4326",
                dataset.crs,
                BBOX[0],
                BBOX[1],
                BBOX[2],
                BBOX[3],
                densify_pts=21,
            )
            buffer = 0.01
            window = from_bounds(
                left - buffer,
                bottom - buffer,
                right + buffer,
                top + buffer,
                transform=dataset.transform,
            ).round_offsets().round_lengths()
            data = dataset.read(
                1,
                window=window,
                out_shape=(160, 160),
                resampling=Resampling.nearest,
            ).astype("float64")
            scale = dataset.scales[0] if dataset.scales else 1.0
            offset = dataset.offsets[0] if dataset.offsets else 0.0
            nodata = dataset.nodata
            if nodata is not None:
                data[data == nodata] = np.nan
            data = data * scale + offset

            xs, ys = transform("EPSG:4326", dataset.crs, lons_flat, lats_flat)
            xs = np.asarray(xs, dtype=float)
            ys = np.asarray(ys, dtype=float)
            cols = (xs - dataset.transform.c) / dataset.transform.a
            rows = (ys - dataset.transform.f) / dataset.transform.e
            col_idx = np.floor(
                (cols - window.col_off) * data.shape[1] / window.width
            ).astype(int)
            row_idx = np.floor(
                (rows - window.row_off) * data.shape[0] / window.height
            ).astype(int)
            valid = (
                (col_idx >= 0)
                & (col_idx < data.shape[1])
                & (row_idx >= 0)
                & (row_idx < data.shape[0])
            )
            values = np.full(len(lons_flat), np.nan)
            values[valid] = data[row_idx[valid], col_idx[valid]]
            return values

    red = sample_band("red")
    nir = sample_band("nir")
    swir = sample_band("swir16")
    ndvi = (nir - red) / (nir + red + 1e-9)
    ndmi = (nir - swir) / (nir + swir + 1e-9)

    cells = []
    for index, (lat, lon) in enumerate(zip(lats_flat, lons_flat)):
        cells.append(
            {
                "latitude": round(float(lat), 6),
                "longitude": round(float(lon), 6),
                "red": round(float(red[index]), 6),
                "nir": round(float(nir[index]), 6),
                "swir16": round(float(swir[index]), 6),
                "ndvi": round(float(ndvi[index]), 6),
                "ndmi": round(float(ndmi[index]), 6),
            }
        )

    def stats(values: np.ndarray) -> dict[str, float | None]:
        clean = values[np.isfinite(values)]
        if clean.size == 0:
            return {"mean": None, "median": None, "p10": None, "p90": None, "min": None, "max": None}
        return {
            "mean": round(float(np.mean(clean)), 6),
            "median": round(float(np.median(clean)), 6),
            "p10": round(float(np.percentile(clean, 10)), 6),
            "p90": round(float(np.percentile(clean, 90)), 6),
            "min": round(float(np.min(clean)), 6),
            "max": round(float(np.max(clean)), 6),
        }

    return {
        "status": "live",
        "provider": "Earth Search (Sentinel-2 L2A COGs)",
        "scene_id": item["id"],
        "date": str(properties.get("datetime", ""))[:10],
        "cloud_cover_pct": properties.get("eo:cloud_cover"),
        "platform": properties.get("platform"),
        "tile_id": properties.get("s2:tile_id"),
        "thumbnail": assets.get("thumbnail", {}).get("href"),
        "summary": {"ndvi": stats(ndvi), "ndmi": stats(ndmi)},
        "grid": cells,
        "note": (
            "Real Sentinel-2 L2A surface reflectance sampled at 64 points from the "
            "2026-12-12 scene; NDVI/NDMI are computed from red, NIR, and SWIR16."
        ),
    }


def _sentinel1() -> dict[str, Any]:
    item = _earth_search("sentinel-1-grd")
    properties = item["properties"]
    return {
        "status": "catalog_only",
        "provider": "Earth Search (Sentinel-1 GRD)",
        "scene_id": item["id"],
        "date": str(properties.get("datetime", ""))[:10],
        "platform": properties.get("platform"),
        "product_type": properties.get("sar:product_type"),
        "polarizations": properties.get("sar:polarizations"),
        "resolution_range_m": properties.get("sar:resolution_range"),
        "observation_direction": properties.get("sar:observation_direction"),
        "requester_pays": properties.get("storage:requester_pays"),
        "note": (
            "Real Sentinel-1 scene metadata and requester-pays GRD asset location. "
            "Pixel backscatter requires calibration and georeferencing validation; "
            "this prototype reports the catalog and asset availability."
        ),
    }


def _bhuvan() -> dict[str, Any]:
    endpoint = "https://bhuvan-vec1.nrsc.gov.in/bhuvan/wms"
    try:
        capabilities = _get(
            endpoint
            + "?SERVICE=WMS&REQUEST=GetCapabilities&VERSION=1.1.1",
            timeout=20,
        ).decode("utf-8", errors="replace")
        names = re.findall(r"<Name>(.*?)</Name>", capabilities)
        layer_count: int | None = len(names)
    except Exception:
        names = []
        layer_count = None
    selected = [
        name
        for name in names
        if any(
            key in name.lower()
            for key in ["district", "state", "lulc", "soil", "forest"]
        )
    ][:20]
    parameters = {
        "SERVICE": "WMS",
        "REQUEST": "GetMap",
        "VERSION": "1.1.1",
        "LAYERS": "basemap:inida_state_ql_new",
        "STYLS": "",
        "SRS": "EPSG:4326",
        "BBOX": f"{BBOX[0]},{BBOX[1]},{BBOX[2]},{BBOX[3]}",
        "WIDTH": "800",
        "HEIGHT": "600",
        "FORMAT": "image/png",
    }
    get_map = endpoint + "?" + urllib.parse.urlencode(parameters)
    return {
        "status": "live",
        "provider": "ISRO Bhuvan WMS",
        "endpoint": endpoint,
        "layer_count": layer_count,
        "selected_layers": selected,
        "wms_layer": "basemap:inida_state_ql_new",
        "wms_getmap_url": get_map,
        "note": (
            "Real Bhuvan WMS capabilities and a GetMap request for the mine bbox; "
            "the map image is rendered by the browser from the WMS endpoint."
        ),
    }


def _gsi() -> dict[str, Any]:
    url = "https://bhukosh.gsi.gov.in/arcgis/rest/services?f=json"
    try:
        data = _get_json(url, timeout=8)
        services = data.get("services", [])
        return {
            "status": "live",
            "provider": "GSI Bhukosh ArcGIS",
            "endpoint": url,
            "service_count": len(services),
            "services": services[:20],
            "note": "Real Bhukosh ArcGIS services directory.",
        }
    except Exception as error:
        return {
            "status": "unavailable",
            "provider": "GSI Bhukosh/NGDR",
            "endpoint": url,
            "error": str(error),
            "note": (
                "The public Bhukosh REST endpoint did not respond. GSI/NGDR data "
                "access commonly requires login, registration, or a subscription; "
                "use the CSV ingestion path for validated geological datasets."
            ),
        }


def _ibm() -> dict[str, Any]:
    return {
        "status": "access_controlled",
        "provider": "Indian Bureau of Mines",
        "endpoint": "https://ibm.gov.in/",
        "note": (
            "National Mineral Inventory and statistical publications are available "
            "through subscription/registration; there is no open machine-readable "
            "endpoint. Use the CSV ingestion path for validated NMI/statistics extracts."
        ),
    }


def _safe(name: str, function: Callable[[], dict[str, Any]]) -> tuple[str, dict[str, Any]]:
    try:
        return name, function()
    except Exception as error:
        return name, {"status": "error", "provider": name, "error": str(error)}


def fetch_real(force: bool = False) -> dict[str, Any]:
    now = time.time()
    if not force:
        with _cache_lock:
            cached = _cache.get("result")
            if cached and now < float(_cache.get("expires", 0)):
                return cached

    with _cache_lock:
        if not force:
            cached = _cache.get("result")
            if cached and now < float(_cache.get("expires", 0)):
                return cached

        functions: list[tuple[str, Callable[[], dict[str, Any]]]] = [
            ("nasa_power", _nasa_power),
            ("srtm", _srtm),
            ("sentinel2", _sentinel2),
            ("sentinel1", _sentinel1),
            ("bhuvan", _bhuvan),
            ("gsi", _gsi),
            ("ibm", _ibm),
        ]
        sources: dict[str, dict[str, Any]] = {}
        executor = ThreadPoolExecutor(max_workers=len(functions))
        try:
            futures = [
                executor.submit(_safe, name, function) for name, function in functions
            ]
            deadline = time.time() + 45
            for future, (name, _) in zip(futures, functions):
                remaining = max(0.5, deadline - time.time())
                try:
                    name, result = future.result(timeout=remaining)
                except FutureTimeout:
                    result = {
                        "status": "timeout",
                        "provider": name,
                        "error": "Source did not respond within the 45-second prototype budget.",
                    }
                sources[name] = result
        finally:
            executor.shutdown(wait=False, cancel_futures=True)

        result = {
            "generated_at": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
            "mine": {
                "name": "Manganese Belt Mine",
                "location": "Bonai, Khordha, Odisha",
                "latitude": MINE_LAT,
                "longitude": MINE_LON,
            },
            "bbox": BBOX,
            "sources": sources,
            "notes": [
                "NASA POWER, SRTM, Sentinel-2, Sentinel-1 catalog, and Bhuvan WMS are live public services.",
                "Sentinel-1 pixel backscatter and GSI/IBM downloads may require requester-pays, login, registration, or subscription.",
                "Production, geological zone, equipment, and scenario data remain synthetic unless real datasets are ingested.",
            ],
        }
        _cache["result"] = result
        _cache["expires"] = now + CACHE_TTL
        return result
