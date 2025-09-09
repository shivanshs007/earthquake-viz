export async function fetchEarthquakeData(){
    const url='https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson'
    const res=await fetch(url);
    if(!res.ok) throw new Error('Failed to fetch earthquake data');
    const data=await res.json();
    return data.features || [];
}