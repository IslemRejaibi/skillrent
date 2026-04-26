import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import { useTranslation } from 'react-i18next';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { SKILL_CATEGORY_COLORS } from '@skill-rent/shared';

interface MapPin {
  _id: string;
  lat: number;
  lng: number;
  category: string;
  username: string;
  displayName: string;
  avatar: string;
  trustScore: number;
  isAvailable: boolean;
}

interface SkillMapProps {
  pins: MapPin[];
  center?: [number, number];
  zoom?: number;
  onPinClick?: (pin: MapPin) => void;
  showSurgeZones?: boolean;
  className?: string;
}

const MapController = ({ center, zoom }: { center?: [number, number]; zoom?: number }) => {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, zoom || map.getZoom());
  }, [center, zoom, map]);
  return null;
};

export const SkillMap = ({ pins, center = [48.8566, 2.3522], zoom = 13, onPinClick, className = '' }: SkillMapProps) => {
  const { t } = useTranslation('missions');
  const isDark = document.documentElement.classList.contains('dark');

  const tileUrl = isDark
    ? 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png'
    : 'https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png';

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className={`h-full w-full rounded-lg ${className}`}
      zoomControl={true}
      attributionControl={false}
    >
      <TileLayer url={tileUrl} />
      <MapController center={center} zoom={zoom} />

      {pins.map((pin) => {
        const color = SKILL_CATEGORY_COLORS[pin.category] || '#6C3BFF';
        return (
          <CircleMarker
            key={pin._id}
            center={[pin.lat, pin.lng]}
            radius={pin.isAvailable ? 10 : 7}
            pathOptions={{
              fillColor: color,
              fillOpacity: pin.isAvailable ? 0.9 : 0.4,
              color: 'white',
              weight: 2,
            }}
            eventHandlers={{ click: () => onPinClick?.(pin) }}
          >
            <Popup>
              <div className="p-2 min-w-[160px]">
                <p className="font-semibold text-sm">{pin.displayName}</p>
                <p className="text-xs text-text-muted capitalize">{pin.category}</p>
                <p className="text-xs mt-1">
                  <span className="font-medium">{pin.trustScore}</span>
                  <span className="text-text-muted"> trust score</span>
                </p>
                {pin.isAvailable && <span className="inline-block mt-1 text-xs bg-success-light text-success px-2 py-0.5 rounded-full">Available</span>}
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
};
