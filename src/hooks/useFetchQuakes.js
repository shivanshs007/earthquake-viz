import { useState,useEffect,useCallback } from "react";
import { fetchEarthquakeData } from "../api/usgs.js";
export default function useFetchQuakes(){
    const [data,setData]=useState([]);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState(null);

    const fetchData= useCallback(async () => {
        setLoading(true); setError(null);
        try {
            const features=await fetchEarthquakeData();
            setData(features);
        } catch (e) {
            setError(e.message || 'fetch error');
            
        }
        finally{
            setLoading(false);
        }
        
    },[]);
    useEffect(()=>{
        fetchData();
    },[fetchData]);
    return {data,loading,error,refetch:fetchData};
}