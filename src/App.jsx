import React, { useEffect, useState, useRef } from "react";
import MapView from "./components/MapView";
import EarthquakeList from "./components/EarthquakeList";
import { fetchUSGSEarthquakes } from "./services/usgs";
import { format } from "date-fns";

export default function App() {
  const [feed, setFeed] = useState("day");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [minMag, setMinMag] = useState(0);
  const [searchText, setSearchText] = useState("");
  const mapRef = useRef();

  async function loadData(feedKey) {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUSGSEarthquakes(feedKey);
      setEvents(data.features || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load earthquake data. Try again.");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData(feed);
  }, [feed]);

  const filtered = events.filter((f) => {
    const mag = f.properties.mag ?? 0;
    const place = f.properties.place ?? "";
    if (mag < minMag) return false;
    if (searchText && !place.toLowerCase().includes(searchText.toLowerCase()))
      return false;
    return true;
  });

  return (
    <div className="app">
      <header className="header">
        <h1>Earthquake Visualizer</h1>
        <div className="meta">
          <div>Data source: USGS</div>
          <div>{format(new Date(), "PPP p")}</div>
        </div>
      </header>

      <div className="controls">
        <div className="feed-buttons">
          <label>Time window:</label>
          {["hour", "day", "week", "month"].map((key) => (
            <button
              key={key}
              onClick={() => setFeed(key)}
              className={feed === key ? "active" : ""}
            >
              {key === "hour"
                ? "Past hour"
                : key === "day"
                ? "Past day"
                : key === "week"
                ? "Past 7 days"
                : "Past 30 days"}
            </button>
          ))}
        </div>

        <div className="filters">
          <label>
            Min magnitude:
            <input
              type="number"
              step="0.1"
              value={minMag}
              onChange={(e) => setMinMag(Number(e.target.value))}
              min="0"
              max="10"
            />
          </label>

          <label>
            Search place:
            <input
              type="text"
              placeholder="e.g. California"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </label>

          <div className="status">
            {loading ? <span>Loading…</span> : <span>{filtered.length} events</span>}
            {error && <span className="error">{error}</span>}
          </div>
        </div>
      </div>

      <main className="main">
        <MapView events={filtered} mapRef={mapRef} />
        <EarthquakeList events={filtered} mapRef={mapRef} />
      </main>

      <footer className="footer">
        Data: USGS Earthquake Hazards Program —{" "}
        <a href="https://earthquake.usgs.gov/" target="_blank" rel="noreferrer">
          earthquake.usgs.gov
        </a>
      </footer>
    </div>
  );
}