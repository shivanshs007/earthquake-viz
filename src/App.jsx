import React from "react";
import EarthquakeMap from "./components/EarthquakeMap";
import { useState } from "react";
import "./App.css";

function App() {
  return (
    <div className="h-full w-full bg-slate-50 flex flex-col">
      <header className="h-16 p-4 bg-slate-800 text-white">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-lg font-semibold">Earthquake Visualization</h1>
          <div className="text-sm opacity-80"> USGS- last 24h </div>
        </div>
      </header>
      <main className="flex-1 min-h-0">
        <EarthquakeMap />
      </main>
    </div>
  );
}

export default App;
