import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import localforage from 'localforage';

import type { POI, SavedRoute } from './types';
import Sidebar from './Sidebar';
import RoutingControl from './RoutingControl';

// Fix for default leaflet icons in Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

const createMarkerIcon = (poi: POI) => {
  let color = '#e26d5c';
  if (poi.canSleep && poi.canFire) { color = '#5db956'; } 
  else if (poi.canSleep) { color = '#f1b04c'; }

  const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="30" height="30" stroke="#111" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3" fill="#111"></circle></svg>`;
  return L.divIcon({ className: 'poi-marker-icon', html: svgIcon, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30] });
};

const routeStartIcon = L.divIcon({ className: 'poi-marker-icon', html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3b82f6" width="30" height="30" stroke="#111" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3" fill="#111"></circle></svg>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30] });
const routeEndIcon = L.divIcon({ className: 'poi-marker-icon', html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#8b5cf6" width="30" height="30" stroke="#111" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3" fill="#111"></circle></svg>`, iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -30] });

function MapEvents({ mode, onMapClick }: { mode: string, onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      if (mode !== 'view') onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

function MapController({ center }: { center: {lat: number, lng: number} | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo([center.lat, center.lng], 14, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

export default function App() {
  const [pois, setPois] = useState<POI[]>([]);
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const [mode, setMode] = useState<'view' | 'add_poi' | 'routing'>('view');
  
  const [draftPoiLocation, setDraftPoiLocation] = useState<{lat: number, lng: number} | null>(null);
  
  const [routeStart, setRouteStart] = useState<L.LatLng | null>(null);
  const [routeEnd, setRouteEnd] = useState<L.LatLng | null>(null);
  const [routeDistance, setRouteDistance] = useState<number | null>(null);
  const [routeTime, setRouteTime] = useState<number | null>(null);

  const [flyToCenter, setFlyToCenter] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    const initData = async () => {
      // Migrate POI
      const oldPois = localStorage.getItem('cundry_pois');
      if (oldPois) {
        try {
          await localforage.setItem('pois', JSON.parse(oldPois));
          localStorage.removeItem('cundry_pois');
        } catch(e){}
      }
      const lsPois = await localforage.getItem<POI[]>('pois');
      if (lsPois) setPois(lsPois);

      // Migrate Routes
      const oldRoutes = localStorage.getItem('cundry_routes');
      if (oldRoutes) {
        try {
          await localforage.setItem('routes', JSON.parse(oldRoutes));
          localStorage.removeItem('cundry_routes');
        } catch(e){}
      }
      const lsRoutes = await localforage.getItem<SavedRoute[]>('routes');
      if (lsRoutes) setSavedRoutes(lsRoutes);
    };

    initData();
  }, []);

  const savePois = (newPois: POI[]) => {
    setPois(newPois);
    localforage.setItem('pois', newPois);
  };

  const handleCreatePoi = (poiData: Omit<POI, 'id'>) => {
    const newPoi: POI = { ...poiData, id: crypto.randomUUID() };
    savePois([...pois, newPoi]);
    setDraftPoiLocation(null);
    setMode('view');
  };

  const handleUpdatePoi = (poi: POI) => {
    savePois(pois.map(p => p.id === poi.id ? poi : p));
  };

  const handleDeletePoi = (id: string) => {
    savePois(pois.filter(p => p.id !== id));
  };

  const saveRoutesFn = (routes: SavedRoute[]) => {
    setSavedRoutes(routes);
    localforage.setItem('routes', routes);
  };

  const handleSaveRoute = (name: string) => {
    if (!routeStart || !routeEnd || routeDistance === null || routeTime === null) return;
    const newRoute: SavedRoute = {
      id: crypto.randomUUID(),
      name,
      start: { lat: routeStart.lat, lng: routeStart.lng },
      end: { lat: routeEnd.lat, lng: routeEnd.lng },
      distance: routeDistance,
      time: routeTime,
      notes: '',
      photos: []
    };
    saveRoutesFn([...savedRoutes, newRoute]);
  };

  const handleUpdateRoute = (route: SavedRoute) => {
    saveRoutesFn(savedRoutes.map(r => r.id === route.id ? route : r));
  };

  const loadRoute = (route: SavedRoute) => {
    setRouteStart(new L.LatLng(route.start.lat, route.start.lng));
    setRouteEnd(new L.LatLng(route.end.lat, route.end.lng));
    setRouteDistance(route.distance);
    setRouteTime(route.time);
    setMode('view');
    setFlyToCenter({ lat: route.start.lat, lng: route.start.lng });
  };

  const deleteRoute = (id: string) => {
    saveRoutesFn(savedRoutes.filter(r => r.id !== id));
  };

  const handleMapClick = (lat: number, lng: number) => {
    if (mode === 'add_poi') {
      setDraftPoiLocation({ lat, lng });
    } else if (mode === 'routing') {
      if (!routeStart || (routeStart && routeEnd)) {
        setRouteStart(new L.LatLng(lat, lng));
        setRouteEnd(null);
        setRouteDistance(null);
        setRouteTime(null);
      } else if (routeStart && !routeEnd) {
        setRouteEnd(new L.LatLng(lat, lng));
        setMode('view');
      }
    }
  };

  return (
    <div className="app-container">
      <div className="ui-layer">
        <Sidebar 
          mode={mode} 
          setMode={setMode} 
          routeDistance={routeDistance} 
          routeTime={routeTime}
          clearRoute={() => { setRouteStart(null); setRouteEnd(null); setRouteDistance(null); setRouteTime(null); }}
          
          savedRoutes={savedRoutes}
          onSaveRoute={handleSaveRoute}
          loadRoute={loadRoute}
          deleteRoute={deleteRoute}
          updateRoute={handleUpdateRoute}

          pois={pois}
          draftPoiLocation={draftPoiLocation}
          setDraftPoiLocation={setDraftPoiLocation}
          onSavePoi={handleCreatePoi}
          deletePoi={handleDeletePoi}
          updatePoi={handleUpdatePoi}
          onPoiClick={(poi) => setFlyToCenter({lat: poi.lat, lng: poi.lng})}
        />
      </div>

      <MapContainer center={[49.8, 15.5]} zoom={7} className="leaflet-container" zoomControl={false}>
        <TileLayer
          attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>'
          url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
          maxZoom={17}
        />
        
        <MapEvents mode={mode} onMapClick={handleMapClick} />
        <MapController center={flyToCenter} />

        {draftPoiLocation && <Marker position={[draftPoiLocation.lat, draftPoiLocation.lng]} icon={createMarkerIcon({canSleep: false, canFire: false} as POI)} />}

        {pois.map(poi => (
          <Marker key={poi.id} position={[poi.lat, poi.lng]} icon={createMarkerIcon(poi)}>
            <Popup className="custom-popup">
              <div>
                <h3 style={{ margin: '0 0 8px 0', borderBottom: '1px solid var(--color-border)', paddingBottom: '4px', color: 'var(--color-accent)' }}>
                  {poi.name}
                </h3>
                {poi.description && <p style={{ fontSize: '0.9rem', margin: '8px 0' }}>{poi.description}</p>}
              </div>
            </Popup>
          </Marker>
        ))}

        {routeStart && <Marker position={routeStart} icon={routeStartIcon} />}
        {routeEnd && <Marker position={routeEnd} icon={routeEndIcon} />}

        <RoutingControl 
          start={routeStart} 
          end={routeEnd} 
          onRouteFound={(distance, time) => {
            setRouteDistance(distance);
            setRouteTime(time);
          }}
        />
      </MapContainer>
    </div>
  );
}
