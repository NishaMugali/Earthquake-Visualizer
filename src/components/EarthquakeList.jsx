import React from "react";

export default function EarthquakeList({ events, mapRef }) {
  function flyToEvent(ev) {
    const [lon, lat] = ev.geometry.coordinates;
    if (mapRef.current) {
      mapRef.current.flyTo([lat, lon], 6, { duration: 1.2 });
    }
  }

  return (
    <aside className="list">
      <h2>Recent Events</h2>
      {events.length === 0 && <div className="empty">No events match filters.</div>}
      <ul>
        {events.map((ev) => {
          const mag = ev.properties.mag ?? "—";
          const place = ev.properties.place ?? "Unknown";
          const time = new Date(ev.properties.time).toLocaleString();
          return (
            <li key={ev.id} className="event-item" onClick={() => flyToEvent(ev)}>
              <div className="left">
                <div className="mag">{mag}</div>
              </div>
              <div className="right">
                <div className="place">{place}</div>
                <div className="time">{time}</div>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}