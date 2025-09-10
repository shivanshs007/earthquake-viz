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
    if (lat != null && lon != null) {
      map.setView([lat, lon], zoom, { animate: true });
    }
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
        [-90, -180],
        [90, 180],
      ]);
      mapInstance.setMaxBoundsViscosity(1.0);
    } catch (e) {
      console.warn("setMaxBounds failed", e);
    }
  };

  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    const t = setTimeout(() => {
      try {
        map.invalidateSize();
        const center = map.getCenter();
        map.setView(center);
      } catch (e) {
        console.warn("map redraw failed", e);
      }
    }, 200);

    return () => clearTimeout(t);
  }, [panelOpen]);

  const filtered = useMemo(() => {
    return (quakes || [])
      .filter((f) => (f?.properties?.mag ?? 0) >= minMag)
      .sort((a, b) => (b.properties?.time ?? 0) - (a.properties?.time ?? 0));
  }, [quakes, minMag]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <div className="text-slate-600">
            Loading earthquakes (USGS last 24h)...
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="text-red-800 mb-3">
            <svg
              className="w-8 h-8 mx-auto mb-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            Error loading earthquake data
          </div>
          <div className="text-red-600 text-sm mb-4">{error}</div>
          <button
            onClick={refetch}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const center = [20, 0];

  return (
    <div className="relative h-full bg-slate-50">
      <button
        aria-label={panelOpen ? "Hide earthquake list" : "Show earthquake list"}
        title={panelOpen ? "Hide earthquake list" : "Show earthquake list"}
        onClick={() => setPanelOpen((s) => !s)}
        className="fixed top-4 left-4 z-[1000] inline-flex items-center justify-center w-11 h-11 rounded-lg shadow-lg bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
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

      <div className="flex h-full shadow-lg rounded-lg overflow-hidden bg-white">
        <aside
          className={`${
            panelOpen ? "w-80" : "w-0"
          } transition-all duration-300 ease-in-out border-r border-slate-200 bg-white h-full overflow-hidden flex-shrink-0`}
          aria-label="Earthquake list and filters"
        >
          <div
            className={`${
              panelOpen ? "opacity-100" : "opacity-0"
            } transition-opacity duration-300 h-full flex flex-col`}
          >
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex-shrink-0">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-slate-800">
                  Earthquakes
                </h2>
                <span className="text-xs text-slate-500 bg-slate-200 px-2 py-1 rounded-full">
                  Last 24h
                </span>
              </div>

              <div className="space-y-2">
                <label className="block text-sm text-slate-700">
                  Minimum magnitude:{" "}
                  <span className="font-semibold text-slate-900">{minMag}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="8"
                  step="0.1"
                  value={minMag}
                  onChange={(e) => setMinMag(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>0</span>
                  <span>8+</span>
                </div>
              </div>
            </div>

            <div className="px-4 py-3 border-b border-slate-200 flex-shrink-0">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-slate-800">Recent Events</h3>
                <span className="text-sm text-slate-500 bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {filtered.length}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-2">
              {filtered.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <svg
                    className="w-12 h-12 mx-auto mb-3 opacity-50"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <p className="text-sm">No earthquakes found</p>
                  <p className="text-xs mt-1">
                    Try lowering the magnitude filter
                  </p>
                </div>
              ) : (
                <ul className="space-y-2 pb-4">
                  {filtered.slice(0, 200).map((f, index) => {
                    const id = f.id;
                    const mag = f.properties?.mag;
                    const place = f.properties?.place;
                    const time = f.properties?.time;
                    const [lon, lat] = f.geometry?.coordinates || [0, 0];

                    const getMagStyle = (magnitude) => {
                      if (magnitude >= 7)
                        return "bg-red-100 border-red-300 hover:bg-red-200 text-red-900";
                      if (magnitude >= 6)
                        return "bg-orange-100 border-orange-300 hover:bg-orange-200 text-orange-900";
                      if (magnitude >= 4)
                        return "bg-yellow-100 border-yellow-300 hover:bg-yellow-200 text-yellow-900";
                      return "bg-green-100 border-green-300 hover:bg-green-200 text-green-900";
                    };

                    return (
                      <li key={id}>
                        <button
                          className={`text-left w-full p-3 rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${getMagStyle(
                            mag
                          )}`}
                          onClick={() => setSelected({ lat, lon })}
                          aria-label={`View earthquake magnitude ${mag?.toFixed(
                            1
                          )} at ${place}`}
                        >
                          <div className="flex justify-between items-start mb-1">
                            <span className="font-bold text-lg">
                              M {mag?.toFixed(1)}
                            </span>
                            <span className="text-xs opacity-75">
                              {formatTime(time)}
                            </span>
                          </div>
                          <div className="text-sm opacity-90 line-clamp-2">
                            {place}
                          </div>
                          <div className="text-xs mt-1 opacity-75">
                            #{index + 1}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </aside>

        <div className="flex-1 h-full relative">
          <MapContainer
            center={center}
            zoom={2}
            minZoom={1}
            maxZoom={15}
            maxBounds={[
              [-90, -180],
              [90, 180],
            ]}
            maxBoundsViscosity={1.0}
            worldCopyJump={true}
            style={{ height: "100%", width: "100%" }}
            whenCreated={handleMapCreated}
            className="z-0"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
              maxZoom={19}
            />

            {filtered.map((f) => {
              const id = f.id;
              const mag = f.properties?.mag ?? 0;
              const place = f.properties?.place ?? "Unknown location";
              const time = f.properties?.time;
              const [lon, lat, depth] = f.geometry?.coordinates || [0, 0, 0];
              const radius = Math.max(3, Math.min(mag * 5, 25));
              const getColor = (magnitude) => {
                if (magnitude >= 7) return "#dc2626";
                if (magnitude >= 6) return "#ea580c";
                if (magnitude >= 5) return "#d97706";
                if (magnitude >= 4) return "#ca8a04";
                return "#16a34a";
              };
              const color = getColor(mag);

              return (
                <CircleMarker
                  key={id}
                  center={[lat, lon]}
                  radius={radius}
                  pathOptions={{
                    color: color,
                    fillColor: color,
                    fillOpacity: 0.7,
                    weight: 2,
                    opacity: 0.9,
                  }}
                  eventHandlers={{
                    click: () => setSelected({ lat, lon }),
                  }}
                >
                  <Popup maxWidth={300} className="earthquake-popup">
                    <div className="min-w-0">
                      <h3 className="font-bold text-lg mb-2 text-slate-800">
                        M {mag?.toFixed(1)} Earthquake
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium text-slate-600">
                            Location:
                          </span>
                          <div className="text-slate-800 mt-1">{place}</div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="font-medium text-slate-600">
                              Depth:
                            </span>
                            <div className="text-slate-800">
                              {depth?.toFixed(1) ?? "N/A"} km
                            </div>
                          </div>
                          <div>
                            <span className="font-medium text-slate-600">
                              Time:
                            </span>
                            <div className="text-slate-800">
                              {formatTime(time)}
                            </div>
                          </div>
                        </div>
                        {f.properties?.url && (
                          <div className="pt-2 border-t border-slate-200">
                            <a
                              href={f.properties.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
                            >
                              View Details on USGS
                              <svg
                                className="w-4 h-4 ml-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                />
                              </svg>
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}

            {selected && (
              <FlyTo lat={selected.lat} lon={selected.lon} zoom={6} />
            )}
          </MapContainer>

          <div className="absolute bottom-4 right-4 z-[400] bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-slate-200">
            <div className="text-xs text-slate-600 space-y-1">
              <div className="font-medium">Earthquake Map</div>
              <div>Total: {filtered.length} events</div>
              <div>Min magnitude: {minMag}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
