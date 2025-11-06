const BASE = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary";

export async function fetchUSGSEarthquakes(feedKey = "day") {
  let filename = "all_day.geojson";
  if (feedKey === "hour") filename = "all_hour.geojson";
  if (feedKey === "week") filename = "all_week.geojson";
  if (feedKey === "month") filename = "all_month.geojson";
  const url = `${BASE}/${filename}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`USGS fetch failed: ${res.status}`);
  return res.json();
}