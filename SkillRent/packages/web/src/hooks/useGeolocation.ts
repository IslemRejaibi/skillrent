import { useState, useEffect, useCallback } from 'react';

interface GeolocationState {
  lat: number | null;
  lng: number | null;
  error: string | null;
  isLoading: boolean;
}

export const useGeolocation = (watch = false) => {
  const [state, setState] = useState<GeolocationState>({ lat: null, lng: null, error: null, isLoading: false });
  const [watcherId, setWatcherId] = useState<number | null>(null);

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setState((s) => ({ ...s, error: 'Geolocation not supported' }));
      return;
    }
    setState((s) => ({ ...s, isLoading: true }));
    navigator.geolocation.getCurrentPosition(
      (pos) => setState({ lat: pos.coords.latitude, lng: pos.coords.longitude, error: null, isLoading: false }),
      (err) => setState((s) => ({ ...s, error: err.message, isLoading: false })),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    if (!watch || !navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => setState({ lat: pos.coords.latitude, lng: pos.coords.longitude, error: null, isLoading: false }),
      (err) => setState((s) => ({ ...s, error: err.message })),
      { enableHighAccuracy: true }
    );
    setWatcherId(id);
    return () => navigator.geolocation.clearWatch(id);
  }, [watch]);

  return { ...state, request };
};
