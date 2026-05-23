// public/js/map.js
// ─── Leaflet Map Initialisation ───────────────────────────────────────────────
// Renders an interactive map on the listing show page.
// Requires: Leaflet CSS + JS loaded in the page, and a #map element with
//           data-lat, data-lng, and data-title attributes.

document.addEventListener("DOMContentLoaded", () => {
  const mapElement = document.getElementById("map");

  // Exit silently on pages that don't have a map container
  if (!mapElement) return;

  // ─── Coordinates ───────────────────────────────────────────────────────────

  const lat   = parseFloat(mapElement.dataset.lat)   || 21.76287;
  const lng   = parseFloat(mapElement.dataset.lng)   || 72.15331;
  const title = mapElement.dataset.title             || "WanderLust";
  const location = mapElement.dataset.location       || "";

  // Warn in development if coordinates are missing — silent in production
  if (!mapElement.dataset.lat || !mapElement.dataset.lng) {
    console.warn("[map.js] data-lat or data-lng missing on #map — using default coordinates.");
  }

  // ─── Map ───────────────────────────────────────────────────────────────────

  const map = L.map("map", {
    center: [lat, lng],
    zoom: 10,
    scrollWheelZoom: false, // prevents accidental zoom while scrolling the page
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors | WanderLust',
    maxZoom: 19,
  }).addTo(map);

  // ─── Marker ────────────────────────────────────────────────────────────────

  const popupContent = `
    <div style="min-width: 140px; font-family: sans-serif;">
      <strong style="font-size: 14px;">${title}</strong>
      ${location ? `<br><span style="color: #666; font-size: 12px;">${location}</span>` : ""}
      <br><span style="color: #888; font-size: 11px; margin-top: 4px; display:block;">
        ${lat.toFixed(4)}, ${lng.toFixed(4)}
      </span>
    </div>
  `;

  L.marker([lat, lng])
    .addTo(map)
    .bindPopup(popupContent, {
      maxWidth: 220,
      closeOnClick: false, // keep popup open when clicking the map
    })
    .openPopup();
});