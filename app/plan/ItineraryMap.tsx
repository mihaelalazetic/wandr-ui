'use client';

import { useEffect, useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import styles from './ItineraryMapPreview.module.css';
import type { StartingPoint, Stop } from './itineraryStops';

// Uses Google's long-standing `output=embed` query param -- the same
// mechanism behind Maps' own "Share -> Embed a map" feature. Free, no API
// key required, but it's an unofficial/undocumented endpoint rather than a
// versioned API, so treat it as a soft dependency.

export type TravelMode = 'driving' | 'walking' | 'transit';

// Legacy dirflg codes from the same unofficial maps.google.com/maps?saddr=
// scheme: d = driving (default, omit), w = walking, r = public transit.
const DIRFLG: Record<TravelMode, string> = {
  driving: '',
  walking: 'w',
  transit: 'r',
};

function toLatLng(point: { lat: number; lng: number }): string {
  return `${point.lat},${point.lng}`;
}

export function buildDirectionsWebUrl(
  stops: Stop[],
  startingPoint?: StartingPoint | null,
  travelMode: TravelMode = 'driving'
): string {
  const waypoints = startingPoint ? [startingPoint, ...stops] : stops;

  if (waypoints.length === 0) {
    return 'https://www.google.com/maps';
  }

  if (waypoints.length === 1) {
    return `https://www.google.com/maps?q=${toLatLng(waypoints[0])}`;
  }

  const [first, ...rest] = waypoints;
  const last = rest[rest.length - 1];
  const middle = rest.slice(0, -1);
  const daddr = [...middle, last].map(toLatLng).join('+to:');
  const dirflg = DIRFLG[travelMode];
  return `https://www.google.com/maps?saddr=${toLatLng(first)}&daddr=${daddr}${dirflg ? `&dirflg=${dirflg}` : ''
    }`;
}

function buildDirectionsEmbedUrl(
  stops: Stop[],
  startingPoint?: StartingPoint | null,
  travelMode: TravelMode = 'driving'
): string {
  return `${buildDirectionsWebUrl(stops, startingPoint, travelMode)}&output=embed`;
}

function buildSinglePointEmbedUrl(stop: Stop, zoom = 16): string {
  return `https://www.google.com/maps?q=${toLatLng(stop)}&z=${zoom}&output=embed`;
}

const HOVER_DEBOUNCE_MS = 300;

export function ItineraryMap({
  stops,
  startingPoint,
  travelMode = 'driving',
  hoveredStopId,
}: {
  stops: Stop[];
  startingPoint?: StartingPoint | null;
  travelMode?: TravelMode;
  hoveredStopId: string | null;
}) {
  const routeUrl = useMemo(
    () => buildDirectionsEmbedUrl(stops, startingPoint, travelMode),
    [stops, startingPoint, travelMode]
  );
  const [src, setSrc] = useState(routeUrl);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  useEffect(() => {
    const hoveredStop = stops.find((stop) => stop.id === hoveredStopId);
    const timeout = window.setTimeout(() => {
      setSrc(hoveredStop ? buildSinglePointEmbedUrl(hoveredStop) : routeUrl);
    }, HOVER_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [hoveredStopId, stops, routeUrl]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[inherit]">
      {!hasLoadedOnce ? (
        <div className={styles.mapLoading}>
          <span className={styles.mapLoadingPin}>
            <MapPin className="h-6 w-6" />
          </span>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">
            Loading map...
          </p>
        </div>
      ) : null}
      <iframe
        title="Trip route map"
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        onLoad={() => setHasLoadedOnce(true)}
        className="h-full w-full border-0"
      />
    </div>
  );
}
