import React, { useEffect } from "react";
import { MapContainer, TileLayer, Popup, CircleMarker, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function FlyToBounds({ events }) {
  const map = useMap();
  useEffect(() => {
    if (!map || events.length === 0) return;
    const lats = events.map((e) => e.geometry.coordinates[1]);
    const lngs = events.map((e) => e.geometry.coordinates[0]);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    map.fitBounds(
      [
        [minLat, minLng],
        [maxLat, maxLng],
      ],
      { padding: [40, 40] }
    );
  }, [events, map]);
  return null;
}

export default function MapView({ events, mapRef }) {
  const center = [20, 0];

  function magToRadius(m) {
    return 4 + Math.pow(Math.max(m || 0, 0), 2) * 2;
  }
  function magToColor(m) {
    if (m >= 6) return "#800026";
    if (m >= 5) return "#BD0026";
    if (m >= 4) return "#E31A1C";
    if (m >= 3) return "#FC4E2A";
    if (m >= 2) return "#FD8D3C";
    return "#FEB24C";
  }

  return (
    <div className="map-wrapper">
      <MapContainer
        center={center}
        zoom={2}
        style={{ height: "100%", width: "100%" }}
        whenCreated={(mapInstance) => {
          if (mapRef) mapRef.current = mapInstance;
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FlyToBounds events={events} />
        {events.map((ev) => {
          const [lon, lat, depth] = ev.geometry.coordinates;
          const mag = ev.properties.mag;
          return (
            <CircleMarker
              key={ev.id}
              center={[lat, lon]}
              radius={magToRadius(mag)}
              pathOptions={{ color: magToColor(mag), fillOpacity: 0.6 }}
            >
              <Popup>
                <strong>{ev.properties.place}</strong>
                <div>Magnitude: {mag}</div>
                <div>Depth: {depth} km</div>
                <div>Time: {new Date(ev.properties.time).toLocaleString()}</div>
                <a href={ev.properties.url} target="_blank" rel="noreferrer">
                  USGS event
                </a>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}