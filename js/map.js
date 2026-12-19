const map = L.map('garden-map', {
    crs: L.CRS.Simple,
    minZoom: -2,
    maxZoom: 2,
    zoomControl: true
});

const imageWidth = 1798;
const imageHeight = 1082;
const bounds = [[0, 0], [imageHeight, imageWidth]];

L.imageOverlay(encodeURI('assets/watercolor-map v4 to leaflet.png'), bounds).addTo(map);
map.fitBounds(bounds);
