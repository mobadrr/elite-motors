const showroomMap = document.getElementById("showroom-map");

if (showroomMap) {
  const mapboxToken = showroomMap.dataset.mapboxToken;

  if (!mapboxToken) {
    console.error(
      "Mapbox map was not initialized: MAPBOX_PUBLIC_TOKEN is not configured.",
    );
  } else if (!window.mapboxgl) {
    console.error(
      "Mapbox map was not initialized: Mapbox GL JS failed to load.",
    );
  } else {
    window.mapboxgl.accessToken = mapboxToken;
    const showroomCoordinates = [30.05, 31.22];
    const map = new window.mapboxgl.Map({
      container: showroomMap,
      style: "mapbox://styles/mapbox/dark-v11",
      center: showroomCoordinates,
      zoom: 12,
      attributionControl: true,
    });

    new window.mapboxgl.Marker({ color: "#c5a15a" })
      .setLngLat(showroomCoordinates)
      .addTo(map);
  }
}
