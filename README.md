# MANGAN-AI

AI-powered manganese reserve intelligence and smart production optimization prototype.

Built for the Ministry of Steel / MOIL hackathon challenge. This repository contains a runnable end-to-end prototype: a FastAPI backend with trained machine-learning models and a React dashboard with an interactive map, production charts, equipment risk, satellite indicators, recommendations, and a scenario optimizer.

> Data note: every dataset is synthetic and generated deterministically at startup. These are not MOIL operational records. Prospectivity is exploration targeting, not a reserve estimate. Recommendations are decision support and require authorized operational approval.

## Quick start

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

Open http://localhost:8001/docs for Swagger.

This workspace runs the backend on port 8001 because port 8000 is already used by another service. If you use port 8000, update the proxy target in `frontend/vite.config.ts`.

### Frontend

```bash
cd frontend
npm install
npm run dev -- --port 5173
```

Open http://localhost:5173. The Vite dev server proxies `/api` to `http://localhost:8001`.

### Tests and build

```bash
cd backend
python -m pytest -q
```

```bash
cd frontend
npm run build
npm run preview -- --port 4173
```

## What the demo shows

- **Overview:** forecast versus target, shortfall, risk, high-risk equipment, and high-prospectivity zones.
- **Reserve Intelligence:** an interactive map of 12 synthetic drill-grid zones, a score threshold, zone ranking, and spatial cross-validation metrics.
- **Production:** a forecast form with operating inputs, a production chart, SHAP-style contributing factors, model metrics, and historical records.
- **Equipment:** asset-level downtime risk, maintenance alerts, signals, and model metrics.
- **Satellite:** a live Sentinel-2/SRTM/NASA POWER section plus a labelled synthetic 8 x 8 fallback, summary statistics, index formulas, and provenance notes.
- **Real Sources:** live NASA POWER weather, SRTM 30m elevation, Sentinel-1 catalog metadata, Sentinel-2 NDVI/NDMI, Bhuvan WMS, and explicit GSI/IBM access status.
- **Recommendations:** a prioritized queue with expected impact, owner, status, and decision-boundary notes.
- **Optimization:** a before-and-after scenario with actions, allocated gains, constraint checks, utilization, and target achievement.

Expected demo values:

| Item | Value |
|---|---:|
| Target production | 100,000 t |
| Forecast production | 81,679 t |
| Shortfall | 18,321 t (18.3%) |
| Risk level | High |
| Target achievement | 81.7% |
| Optimized scenario | 93,000 t (93.0% of target) |
| Optimization gain | 11,321 t |
| Equipment utilization | 75% to 86.32% |

The demo also has seven high-prospectivity zones, one medium zone, four low zones, and three high-risk equipment assets (SH-003, EX-001, and LD-005).

## Datasets used

All model datasets used for training and the demo (geological zones, production history, equipment) are synthetic and generated deterministically at startup (seed `20261215`). Live public sources are fetched separately by the real-sources service.

| Dataset | Size | Contents |
|---|---|---|
| Geological zones | 12 zones, 240 sample rows (20 per zone) | Lithology, alteration/structural scores, proximity to known occurrences, grade, thickness, density, sample count, drilling success, high-prospectivity label |
| Production history | 84 monthly records, Jan 2020–Dec 2026 | Planned/actual production, equipment availability, rainfall, blasting delay, ore availability, downtime, maintenance events |
| Equipment | 78 records (72 synthetic plus 6 current assets) | Type, operating hours, downtime, maintenance overdue, failure history, utilization, age, last service, downtime-risk label |
| Satellite | 64-cell 8 × 8 fallback grid, generated 2026-12-10 | Synthetic red/NIR/SWIR bands, NDVI/NDMI, rainfall, soil moisture, land surface temperature, elevation, slope, cloud cover |
| Demo forecast inputs | Single scenario | 100,000 t plan, 87% availability, 260 mm rainfall, 12 h blasting delay, medium ore, 6 h downtime, 0 maintenance events |

The production schema follows the proposal's intent but uses `ore_availability` (1–3) rather than `ore_grade`, and the single-mine demo does not carry a separate `mine_id` column. The proposal's real-world sources are partially connected through `/api/sources/real`; see the next section.

### Live public source status

| Source | Status | What is fetched |
|---|---|---|
| NASA POWER | Live | Daily AG data for 2020-01-01 through the current date at 20.48, 84.12; temperature, precipitation, shortwave radiation, humidity, and wind; recent 30 days and 2026 monthly rainfall |
| SRTM via OpenTopoData | Live | SRTM 30m elevations at 64 points across the mine bbox; min/mean/max and a 64-cell grid |
| Sentinel-2 via Earth Search | Live | Latest cloud-free L2A scene over the bbox (S2B_44QRH_20261212_0_L2A, 2026-12-12, 2.02% cloud); red/NIR/SWIR16 sampled at 64 points; NDVI/NDMI statistics and grid; scene thumbnail |
| Sentinel-1 via Earth Search | Catalog only | Latest GRD scene metadata (S1D_IW_GRDH_1SDV_20261210T002048...); the asset is AWS requester-pays, so pixel backscatter/calibration is not reported |
| Bhuvan WMS | Live | WMS GetCapabilities (13,357 layer names) and a GetMap for `basemap:inida_state_ql_new` over the mine bbox |
| GSI Bhukosh/NGDR | Unavailable in this run | The public Bhukosh REST endpoint did not respond; GSI/NGDR access commonly requires login/registration. The adapter reports the error; the CSV upload endpoint can validate exported data. |
| Indian Bureau of Mines | Access controlled | NMI and statistical publications require subscription/registration; there is no open machine-readable endpoint. The CSV upload endpoint can validate exported tables. |

Copernicus Data Space is the intended production OAuth path for Sentinel-1/2. The prototype uses the keyless Earth Search STAC/COG mirror because the Copernicus catalog endpoint was not reachable from this environment. Sentinel-1 is catalog-only because its GRD asset is AWS requester-pays.

The real-sources endpoint caches its result for 30 minutes. The first call typically takes about 15–25 seconds because the source requests run in parallel and some services are slow. Production, geological-zone, equipment, and optimization data remain synthetic unless validated datasets are ingested.

## Models and method

| Module | Model | Evaluation |
|---|---|---|
| Mineral prospectivity | Random Forest classifier, spatial group cross-validation | Accuracy 0.829, F1 0.878, ROC-AUC 0.899 |
| Production forecasting | XGBoost regressor, temporal 80/20 hold-out | MAE 3,020 t, RMSE 3,743 t, MAPE 3.65% |
| Shortfall classification | Regularized logistic regression | Accuracy 0.765, ROC-AUC 0.818 |
| Equipment risk | Random Forest classifier, hold-out split | Accuracy 0.875, ROC-AUC 0.950 |

The production model explains forecasts with SHAP-style per-feature contributions. The shortfall model uses logistic regression rather than XGBoost because logistic regression had materially better hold-out performance on the noisy 84-month synthetic series (ROC-AUC 0.818 versus 0.667 for the tested XGBoost configuration). Production forecasting remains XGBoost. This is a deliberate prototype choice for predictive accuracy and interpretability, not a claim that the proposed architecture is fixed.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Service and model status |
| GET | `/api/dashboard` | Full demo payload |
| POST | `/api/geology/predict` | Run prospectivity and filter by minimum score |
| POST | `/api/geology/upload` | Validate/upload a CSV geology dataset and return a preview |
| POST | `/api/production/forecast` | Forecast production and shortfall risk |
| GET | `/api/production/history` | Full production history |
| POST | `/api/equipment/predict` | Predict equipment risk, optionally one asset |
| GET | `/api/equipment` | Current equipment risk |
| GET | `/api/satellite/indicators` | Synthetic fallback satellite grid and summary |
| GET | `/api/sources/real` | Live NASA POWER, SRTM, Sentinel-1/2, Bhuvan, GSI, and IBM status/data (30-minute cache) |
| POST | `/api/recommendations/generate` | Regenerate recommendations and scenario |
| POST | `/api/optimization/simulate` | Simulate an alternative plan |

Interactive schema: http://localhost:8001/docs

## Project structure

```text
MANGAN-AI/
├── MANGAN-AI.md
├── README.md
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api.py
│   │   ├── ml.py
│   │   ├── schemas.py
│   │   └── synthetic_data.py
│   ├── tests/
│   │   └── test_api.py
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── api.ts
    │   ├── App.tsx
    │   ├── types.ts
    │   ├── utils.ts
    │   └── styles.css
    ├── package.json
    └── vite.config.ts
```

## Implementation notes and deviations from the proposed Section 24 stack

- **Hybrid data.** Geological-zone, production-history, and equipment records are synthetic; `/api/sources/real` fetches live NASA POWER weather, SRTM elevations, Sentinel-1 catalog metadata, Sentinel-2 reflectance, and Bhuvan WMS capabilities/maps. Sentinel-1 is catalog-only, GSI was unreachable in this run, and IBM is access-controlled.
- **CSV upload is validation/preview.** The Reserve Map upload endpoint accepts a CSV, validates latitude/longitude and optional manganese grade, and returns row/valid/error counts. It does not automatically retrain the demo models; production ingestion and retraining remain a separate pipeline.
- **No persistent database.** Models and datasets are prepared in memory at startup. PostgreSQL/PostGIS, SQLAlchemy, and Alembic are part of the proposed design, not this prototype.
- **Plain CSS instead of Tailwind/shadcn.** The UI uses a black-and-white design system with Inter and Space Grotesk, responsive grids, and a grayscale Leaflet basemap.
- **Shortfall model.** XGBoost is used for production forecasting; the shortfall classifier uses regularized logistic regression for the accuracy and AUC reasons described above.
- **Optimization is a transparent allocation simulation.** It applies constrained action gains, caps the gain at the shortfall, checks operational constraints, and requires approval. It is not a full OR-Tools MILP.
- **Satellite has a live section and a labelled fallback.** The Satellite page fetches real Sentinel-2/SRTM/NASA POWER data and retains a synthetic 8 x 8 grid for offline/failure fallback. The dashboard satellite card still uses the synthetic fallback; use the Satellite or Real Sources page for live data.
- **Sentinel access.** Copernicus Data Space is the intended production OAuth path for Sentinel-1/2. This prototype uses the keyless Earth Search STAC/COG mirror because the Copernicus catalog endpoint was not reachable from this environment; Sentinel-1 remains catalog-only because the GRD asset is AWS requester-pays.
- **No authentication in the prototype.** The demo is single-user and clearly labelled. Production deployment should add role-based access, HTTPS, audit logging, and dataset restrictions.

## Production path

1. Replace the synthetic generator with validated MOIL/GSIA/IBM or operator data, including coordinate systems, units, QA/QC, and temporal/spatial split rules.
2. Add PostgreSQL/PostGIS, migrations, model artifact storage, and model-version tracking.
3. Implement a Google Earth Engine or Copernicus workflow for cloud-masked Sentinel imagery, NDVI/NDMI, elevation, and weather features.
4. Replace the allocation simulation with an OR-Tools linear/integer program covering equipment hours, ore availability, transport, sequencing, and safety constraints.
5. Add authentication and role-based access, audit trails, monitoring, and drift evaluation.
6. Containerize and deploy the frontend, API, and database with reproducible environment pins.

## Verification performed

- Backend: 8 API tests pass with `python -m pytest -q`.
- Frontend: `npm run build` succeeds.
- Browser checks at 1440 px and 390 px: all pages render without console or page errors, and there is no horizontal page overflow.
- Real-sources check: the Real Sources page renders 7 source cards with Live / Catalog only / Unavailable / Access controlled statuses; the Satellite page shows the live Sentinel-2 scene and NDVI/NDMI.
- CSV upload check: a two-row CSV with one invalid grade returns 1 valid/1 invalid through the API and renders a validation notice in the Reserve Map UI.
- Live API check: `/api/sources/real?refresh=true` returns NASA POWER, SRTM, Sentinel-2, Sentinel-1 catalog, and Bhuvan live/catalog data; GSI reports unavailable and IBM access-controlled in this environment.
