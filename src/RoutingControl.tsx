import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet-routing-machine';

interface Props {
  start: L.LatLng | null;
  end: L.LatLng | null;
  onRouteFound: (distance: number, time: number) => void;
}

export default function RoutingControl({ start, end, onRouteFound }: Props) {
  const map = useMap();
  const [routingControl, setRoutingControl] = useState<L.Routing.Control | null>(null);

  useEffect(() => {
    if (!start || !end) {
      if (routingControl) {
        map.removeControl(routingControl);
        setRoutingControl(null);
      }
      return;
    }

    if (routingControl) {
      routingControl.setWaypoints([start, end]);
    } else {
      const control = L.Routing.control({
        waypoints: [start, end],
        router: {
          route: function(waypoints: any[], callback: any, context: any) {
            const lonlats = waypoints.map(wp => `${wp.latLng.lng},${wp.latLng.lat}`).join('|');
            // BRouter API specializované na ty nejmenší lesní a polní cesty
            const url = `https://brouter.de/brouter?lonlats=${lonlats}&profile=hiking-mountain&alternativeidx=0&format=geojson`;
            
            fetch(url)
              .then(res => res.json())
              .then(data => {
                if (!data.features || data.features.length === 0) {
                  callback.call(context, new Error("Cesta nenalezena"));
                  return;
                }
                const feature = data.features[0];
                const coordinates = feature.geometry.coordinates.map((c: number[]) => L.latLng(c[1], c[0]));
                const summary = {
                  totalDistance: parseInt(feature.properties['track-length'] || 0, 10),
                  totalTime: parseInt(feature.properties['total-time'] || 0, 10)
                };
                
                callback.call(context, null, [{
                  name: "Turistická trasa",
                  summary: summary,
                  coordinates: coordinates,
                  waypoints: waypoints,
                  instructions: []
                }]);
              })
              .catch(err => {
                callback.call(context, err);
              });
          }
        } as any,
        lineOptions: {
          styles: [{ color: '#f8312f', weight: 5, opacity: 0.9, dashArray: '10 10' }],
          extendToWaypoints: false,
          missingRouteTolerance: 10
        },
        show: false,
        addWaypoints: false,
        routeWhileDragging: false,
        fitSelectedRoutes: true,
        showAlternatives: false,
        plan: L.Routing.plan([start, end], {
          createMarker: () => false // Disable default routing markers, we will draw our own if needed
        }) as any
      }).addTo(map);

      control.on('routesfound', function(e: any) {
        const routes = e.routes;
        const summary = routes[0].summary;
        onRouteFound(summary.totalDistance, summary.totalTime);
      });

      setRoutingControl(control);
    }

    return () => {
      // We don't want to remove on every re-render unless unmounting entirely or start/end is null
    };
  }, [start, end, map]);

  useEffect(() => {
    return () => {
      if (routingControl) {
         map.removeControl(routingControl);
      }
    };
  }, []);

  return null;
}
