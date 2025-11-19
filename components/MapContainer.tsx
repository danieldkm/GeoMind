import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { UserLocation } from '../types';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../constants';

// Use CDN URLs for marker icons to avoid import errors in ESM environments
const MARKER_ICON_URL = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png";
const MARKER_ICON_RETINA_URL = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png";
const MARKER_SHADOW_URL = "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png";

const DefaultIcon = new Icon({
  iconUrl: MARKER_ICON_URL,
  iconRetinaUrl: MARKER_ICON_RETINA_URL,
  shadowUrl: MARKER_SHADOW_URL,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface MapComponentProps {
  userLocation: UserLocation | null;
}

// Component to update map view when location changes
const MapRecenter: React.FC<{ location: UserLocation | null }> = ({ location }) => {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.setView([location.lat, location.lng], 14);
    }
  }, [location, map]);
  return null;
};

export const MapComponent: React.FC<MapComponentProps> = ({ userLocation }) => {
  const center = userLocation ? { lat: userLocation.lat, lng: userLocation.lng } : DEFAULT_CENTER;

  return (
    <div className="h-full w-full relative z-0 bg-slate-900">
      <MapContainer 
        center={[center.lat, center.lng]} 
        zoom={DEFAULT_ZOOM} 
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {userLocation && (
           <>
            <Marker position={[userLocation.lat, userLocation.lng]} icon={DefaultIcon}>
              <Popup>
                You are here
              </Popup>
            </Marker>
            <MapRecenter location={userLocation} />
          </>
        )}
      </MapContainer>
      
      {/* Overlay gradient for aesthetics */}
      <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-slate-950/80 to-transparent z-[400] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-slate-950/80 to-transparent z-[400] pointer-events-none" />
    </div>
  );
};