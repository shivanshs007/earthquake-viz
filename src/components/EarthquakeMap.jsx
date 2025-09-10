import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import useFetchQuakes from "../hooks/useFetchQuakes";

function FlyTo({ lat, lon, zoom = 6 }) {
  const map = useMap();
  useEffect(() => {
    if (lat != null && lon != null)
      map.setView([lat, lon], zoom, { animate: true });
  }, [lat, lon, zoom, map]);
  return null;
}

const formatTime = (ms) =>
  ms ? new Date(ms).toLocaleString() : "Unknown time";

export default function EarthquakeMap() {
  const { data: quakes, loading, error, refetch } = useFetchQuakes();
  const [minMag, setMinMag] = useState(0);
  const [selected, setSelected] = useState(null);
  const [panelOpen, setPanelOpen] = useState(true);

  const mapRef = useRef(null);

  const handleMapCreated = (mapInstance) => {
    mapRef.current = mapInstance;
    try {
      mapInstance.setMaxBounds([
        [-85, -180],
        [85, 180],
      ]);
      mapInstance.setMaxBoundsViscosity(1.0);
    } catch (e) {}
  };

  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    let raf1 = requestAnimationFrame(() => {
      try {
        map.invalidateSize();
      } catch (e) {}
      // second frame after layout settles
      raf1 = requestAnimationFrame(() => {
        try {
          map.invalidateSize();
          const c = map.getCenter();
          map.setView([c.lat, c.lng], map.getZoom(), { animate: false });
        } catch (e) {}
      });
    });
    return () => cancelAnimationFrame(raf1);
  }, [panelOpen]);

  const filtered = useMemo(() => {
    return (quakes || [])
      .filter((f) => (f?.properties?.mag ?? 0) >= minMag)
      .sort((a, b) => (b.properties?.time ?? 0) - (a.properties?.time ?? 0));
  }, [quakes, minMag]);

  if (loading)
    return <div className="p-4">Loading earthquakes (USGS last 24h)...</div>;
  if (error)
    return (
      <div className="p-4">
        Error: {error}{" "}
        <button
          onClick={refetch}
          className="ml-2 px-2 py-1 bg-blue-600 text-white rounded"
        >
          Retry
        </button>
      </div>
    );

  const center = [20, 0];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white">
      <button
        aria-label={panelOpen ? "Hide list panel" : "Show list panel"}
        onClick={() => setPanelOpen((s) => !s)}
        className="absolute top-4 left-4 z-50 inline-flex items-center justify-center w-10 h-10 rounded-md shadow-md bg-white text-slate-800 border hover:bg-slate-50 focus:outline-none"
      >
        <span className="sr-only">
          {panelOpen ? "Hide panel" : "Show panel"}
        </span>
        {panelOpen ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        )}
      </button>

      <aside
        className={`relative h-full overflow-y-auto bg-white transition-[width] duration-200 ease-out border-r ${
          panelOpen ? "w-80" : "w-0"
        } ${panelOpen ? "px-3 py-3" : "px-0 py-0"} ${
          panelOpen ? "opacity-100" : "opacity-0"
        }`}
        style={{ willChange: "width" }}
        aria-hidden={!panelOpen}
        aria-label="Earthquake list and filters"
      >
        {panelOpen && (
          <div className="w-80 pr-1">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold">Filters</div>
              <div className="text-xs text-slate-500">Last 24h</div>
            </div>
            <div className="mb-4">
              <label className="block text-sm mb-1">
                Min magnitude: <span className="font-medium">{minMag}</span>
              </label>
              <input
                type="range"
                min="0"
                max="8"
                step="0.1"
                value={minMag}
                onChange={(e) => setMinMag(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <h3 className="font-semibold mb-2">
              Recent earthquakes ({filtered.length})
            </h3>
            <ul className="space-y-3">
              {filtered.slice(0, 200).map((f) => {
                const id = f.id;
                const mag = f.properties?.mag;
                const place = f.properties?.place;
                const time = f.properties?.time;
                const [lon, lat] = f.geometry?.coordinates || [0, 0];
                return (
                  <li key={id}>
                    <button
                      className="text-left w-full p-2 rounded hover:bg-slate-50 focus:outline-none"
                      onClick={() => setSelected({ id, lat, lon })}
                      aria-label={`Fly to earthquake ${place}`}
                    >
                      <div className="flex justify-between">
                        <span className="font-medium">M {mag?.toFixed(1)}</span>
                        <span className="text-xs text-slate-500">
                          {formatTime(time)}
                        </span>
                      </div>
                      <div className="text-sm text-slate-700 truncate">
                        {place}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </aside>

      <div className="flex-1 relative min-w-0 h-full">
        <MapContainer
          center={center}
          zoom={2}
          minZoom={2}
          maxZoom={12}
          maxBounds={[
            [-85, -180],
            [85, 180],
          ]}
          maxBoundsViscosity={1.0}
          worldCopyJump={true}
          style={{ height: "100%", width: "100%" }}
          whenCreated={handleMapCreated}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />

          {filtered.map((f) => {
            const id = f.id;
            const mag = f.properties?.mag ?? 0;
            const place = f.properties?.place ?? "";
            const time = f.properties?.time;
            const [lon, lat, depth] = f.geometry?.coordinates || [0, 0, 0];

            const baseRadius = Math.max(4, mag * 4);
            const fillColor =
              mag >= 6 ? "#b30000" : mag >= 4 ? "#ff6600" : "#ffcc00";

            return (
              <React.Fragment key={id}>
                <CircleMarker
                  center={[lat, lon]}
                  radius={baseRadius}
                  pathOptions={{
                    color: fillColor,
                    fillColor: fillColor,
                    fillOpacity: 0.7,
                    stroke: false,
                  }}
                  eventHandlers={{
                    click: () => setSelected({ id, lat, lon }),
                  }}
                >
                  <Popup>
                    <div>
                      <h3 className="font-bold">
                        M {mag?.toFixed(1)} — {place}
                      </h3>
                      <div>Depth: {depth ?? "N/A"} km</div>
                      <div>Time: {formatTime(time)}</div>
                      <a
                        href={f.properties?.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-blue-600"
                      >
                        View on USGS
                      </a>
                    </div>
                  </Popup>
                </CircleMarker>

                {selected?.id === id && (
                  <CircleMarker
                    center={[lat, lon]}
                    radius={baseRadius + 4}
                    pathOptions={{
                      color: "#000000",
                      weight: 2,
                      fillOpacity: 0,
                      opacity: 0.95,
                    }}
                    interactive={false}
                  />
                )}
              </React.Fragment>
            );
          })}
          {selected && <FlyTo lat={selected.lat} lon={selected.lon} zoom={6} />}
        </MapContainer>
      </div>
    </div>
  );
}
