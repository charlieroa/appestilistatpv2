import { useState, useEffect, useRef, useCallback } from "react";
import { Geolocation } from "@capacitor/geolocation";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface GeofenceConfig {
  tenant_id: string;
  geofence: {
    center: { lat: number; lng: number };
    radius: number;
  };
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function useGeolocation() {
  const lastSendRef = useRef<number>(0);
  const prevInsideRef = useRef<boolean>(false);
  const watchIdRef = useRef<string | null>(null);

  const { data: geofenceConfig } = useQuery<GeofenceConfig>({
    queryKey: ["geofence-config"],
    queryFn: () => api.get("/stylists/geofence-config").then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });

  const sendLocation = useCallback(
    async (lat: number, lng: number, isInside: boolean) => {
      try {
        await api.post("/stylists/location", { lat, lng, is_inside_geofence: isInside });
        lastSendRef.current = Date.now();
      } catch {
        // silent
      }
    },
    []
  );

  const processPosition = useCallback(
    (lat: number, lng: number) => {
      if (!geofenceConfig?.geofence) return;

      const { center, radius } = geofenceConfig.geofence;
      const distance = haversineDistance(lat, lng, center.lat, center.lng);
      const isInside = distance <= radius;

      const stateChanged = isInside !== prevInsideRef.current;
      const timeSinceLastSend = Date.now() - lastSendRef.current;

      if (stateChanged || timeSinceLastSend > 60000) {
        sendLocation(lat, lng, isInside);
        prevInsideRef.current = isInside;
      }
    },
    [geofenceConfig, sendLocation]
  );

  useEffect(() => {
    if (!geofenceConfig) return;

    let stopped = false;

    const startTracking = async () => {
      try {
        // Request permissions (Capacitor handles native Android prompt)
        const perm = await Geolocation.requestPermissions();
        if (perm.location === "denied") return;

        // Watch position silently
        const id = await Geolocation.watchPosition(
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
          (position, err) => {
            if (stopped || !position) return;
            processPosition(position.coords.latitude, position.coords.longitude);
          }
        );
        if (!stopped) watchIdRef.current = id;
      } catch {
        // GPS not available - silently ignore
      }
    };

    startTracking();

    return () => {
      stopped = true;
      if (watchIdRef.current !== null) {
        Geolocation.clearWatch({ id: watchIdRef.current });
      }
    };
  }, [geofenceConfig, processPosition]);
}
