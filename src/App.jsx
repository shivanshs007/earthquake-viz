import React from 'react'
import EarthquakeMap from './components/EarthquakeMap'
import { useState } from 'react'
import './App.css'


function App() {
  

  return (
    <div className='h-screen bg-slate-50'>
      <header className='h-16 p-4 bg-slate-800 text-white'>
        <div className='max-w-6xl mx-auto flex items-center justify-between'>
          <h1 className='text-lg font-semibold'>Earthquake Visualization</h1>
          <div className='text-sm opacity-80'> USGS- last 24h </div>
        </div>
      </header>
      <main className='h-[calc(100vh-4rem)]'>
        <EarthquakeMap />
      </main>
    </div>
  )
}

export default App
