import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { Zone } from "../types";

interface MapViewProps {
  zones: Zone[];
  height?: number;
}

const CENTER: [number, number] = [20.48, 84.12];

export function MapView({ zones, height = 420 }: MapViewProps) {
  return (
    <div className="map-wrap" style={{ height }}>
      <MapContainer
        center={CENTER}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        {zones.map((zone) => {
          const ratio = zone.prospectivity_score / 100;
          return (
            <CircleMarker
              key={zone.zone_id}
              center={[zone.latitude, zone.longitude]}
              radius={16 + ratio * 24}
              pathOptions={{
                color: "#111",
                weight: 1.25,
                fillColor: "#111",
                fillOpacity: 0.08 + ratio * 0.58,
              }}
            >
              <Popup>
                <div className="popup">
                  <div className="popup-kicker">
                    {zone.zone_id} · {zone.prospectivity_level}
                  </div>
                  <h3>{zone.name}</h3>
                  <p className="popup-muted">
                    {zone.lithology} · {zone.manganese_grade.toFixed(1)}% Mn
                  </p>
                  <dl>
                    <div>
                      <dt>Prospectivity</dt>
                      <dd>{zone.prospectivity_score.toFixed(1)}</dd>
                    </div>
                    <div>
                      <dt>Alteration</dt>
                      <dd>{Math.round(zone.alteration_index * 100)}%</dd>
                    </div>
                    <div>
                      <dt>Structural</dt>
                      <dd>{Math.round(zone.structural_score * 100)}%</dd>
                    </div>
                    <div>
                      <dt>Proximity</dt>
                      <dd>{zone.proximity_km.toFixed(1)} km</dd>
                    </div>
                    <div>
                      <dt>Thickness</dt>
                      <dd>{zone.ore_thickness.toFixed(1)} m</dd>
                    </div>
                    <div>
                      <dt>Samples</dt>
                      <dd>{zone.sample_count}</dd>
                    </div>
                  </dl>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
