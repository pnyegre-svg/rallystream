"use client";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default icon issue with Leaflet and React
const iconDefault = L.icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = iconDefault;


type Stage = { id:string; name:string; order:number; startCoords?:{lat:number;lon:number}; finishCoords?:{lat:number;lon:number}; };
type EventDoc = { coords?:{lat:number;lon:number}; servicePark?:{name:string;lat:number;lon:number} };

export default function MapClient({ event, stages }:{ event: EventDoc; stages: Stage[] }) {
  const center = event.coords ?? { lat: 46.0, lon: 25.0 };
  return (
    <MapContainer center={[center.lat, center.lon]} zoom={9} style={{ height:"100%", width:"100%", borderRadius: "0 0 0.5rem 0.5rem" }}>
      <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {event.servicePark && (
        <Marker position={[event.servicePark.lat, event.servicePark.lon]}>
          <Popup>Service Park: {event.servicePark.name}</Popup>
        </Marker>
      )}
      {stages.map(s => s.startCoords ? (
        <Marker key={s.id} position={[s.startCoords.lat, s.startCoords.lon]}>
          <Popup>{s.order}. {s.name} (Start)</Popup>
        </Marker>
      ) : null)}
    </MapContainer>
  );
}
