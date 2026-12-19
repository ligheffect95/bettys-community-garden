// 1. Safe live-reload guard (only runs if #garden-map exists)
const mapContainer = document.getElementById('garden-map');
if (mapContainer && mapContainer._leaflet_id) {
    mapContainer._leaflet_id = null;
}

// 2. Initialize the map with flat pixel grid
const map = L.map('garden-map', {
    crs: L.CRS.Simple,
    minZoom: -2,
    maxZoom: 2,
    zoomControl: true
});

// 3. Set master dimensions (must match Illustrator artboard)
const imageWidth = 1798;
const imageHeight = 1082;
const bounds = [[0, 0], [imageHeight, imageWidth]];

// 4. Add the watercolor background image
L.imageOverlay(encodeURI('assets/watercolor-map v4 to leaflet.png'), bounds).addTo(map);

// 5. Named Feature Coordinates Data (index + 1 matches SVG ids "1" through "37")
const gardenFeatures = [
    { name: "Oak behind compost 1", x: 267.6165, y: -553.1908 },
    { name: "Oak behind compost 2", x: 173.4990, y: -498.7894 },
    { name: "Back bamboo", x: 38.9581, y: -403.2021 },
    { name: "Apricot", x: -44.1005, y: -401.7106 },
    { name: "Japanese pear", x: -159.7436, y: -312.4701 },
    { name: "Back left oak", x: -260.6738, y: -421.0352 },
    { name: "Large pear", x: -421.0352, y: -421.0352 },
    { name: "Rosebush compost", x: 69.4736, y: 69.4736 },
    { name: "Reiko cherry tree", x: 78.2454, y: -311.1107 },
    { name: "Tree left of Reiko cherry", x: 232.1572, y: -288.6619 },
    { name: "Memorial plot", x: -288.6619, y: -202.5645 },
    { name: "Fig tree", x: 255.3505, y: -227.8225 },
    { name: "Yew tree", x: 342.3696, y: -338.2971 },
    { name: "Primary cherry tree", x: 401.3876, y: -442.4849 },
    { name: "Sour cherry tree", x: -442.4849, y: -400.1010 },
    { name: "Back of shed mulberry tree", x: 669.9989, y: -541.5595 },
    { name: "Pomegranate tree", x: 568.7266, y: -369.6119 },
    { name: "Apple tree", x: 588.4333, y: -319.3040 },
    { name: "Mulberry tree by cats", x: 763.8660, y: -415.9008 },
    { name: "Oak cat tree", x: 870.1389, y: -420.9462 },
    { name: "Bamboo cats", x: 772.0861, y: -273.2840 },
    { name: "Hemlock tree", x: -273.2840, y: -365.3517 },
    { name: "Bottom right gazebo bush", x: 530.2420, y: -241.2392 },
    { name: "Bottom left gazebo bush", x: 478.0593, y: -226.2232 },
    { name: "Gate rose bush", x: 486.3064, y: -149.4308 },
    { name: "Mulberry gate", x: 370.0855, y: -190.0862 },
    { name: "Boxwood", x: 357.5077, y: -214.9901 },
    { name: "Cedar right 1", x: 508.2470, y: -198.0433 },
    { name: "Cedar right 2", x: 537.2832, y: -206.2990 },
    { name: "Cedar right 3", x: 563.3521, y: -218.6249 },
    { name: "Cedar right 4", x: 592.7337, y: -226.4669 },
    { name: "Cedar left 1", x: 135.4633, y: -38.2344 },
    { name: "Cedar left 2", x: 165.5691, y: -57.7806 },
    { name: "Cedar left 3", x: 195.4764, y: -69.6640 },
    { name: "Cedar left 4", x: 226.8098, y: -80.2283 },
    { name: "Yew bottom left", x: -71.0551, y: 65.7200 },
    { name: "Yew bottom top left", x: -134.1050, y: -17.0849 }
];

// 6. Marker styling + coordinate fallback settings
const scaleX = 1.3;
const scaleY = 1.3;
const offsetX = 600;
const offsetY = 290;

const hiddenMarkerStyle = {
    radius: 16,
    opacity: 0,
    fillOpacity: 0,
    color: '#1a3326',
    fillColor: '#4e8a64',
    weight: 2
};

const hoverMarkerStyle = {
    opacity: 1,
    fillOpacity: 0.65
};

const slugify = name =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const markersBySlug = {};
const markerLayerGroup = L.layerGroup().addTo(map);

function getSvgShapeCenter(svgEl, svgId) {
    if (!svgEl || !svgEl.isConnected) return null;
    const shape = svgEl.querySelector(`[id="${CSS.escape(svgId)}"]`);
    if (!shape || typeof shape.getBBox !== 'function') return null;

    const box = shape.getBBox();
    if (!box.width && !box.height) return null;

    const svgRect = svgEl.getBoundingClientRect();
    const viewBox = svgEl.viewBox && svgEl.viewBox.baseVal;
    const vbWidth = (viewBox && viewBox.width) || imageWidth;
    const vbHeight = (viewBox && viewBox.height) || imageHeight;

    const centerX = ((box.x + box.width / 2) / vbWidth) * imageWidth;
    const centerYFromTop = ((box.y + box.height / 2) / vbHeight) * imageHeight;
    const leafletY = imageHeight - centerYFromTop;

    return svgRect.width ? [leafletY, centerX] : null;
}

function renderMarkers(svgEl = null) {
    markerLayerGroup.clearLayers();

    gardenFeatures.forEach((feature, index) => {
        const slug = slugify(feature.name);
        const svgId = String(index + 1);
        const svgCenter = getSvgShapeCenter(svgEl, svgId);

        const mappedX = (feature.x * scaleX) + offsetX;
        const mappedY = (-feature.y * scaleY) + offsetY;
        const latLng = svgCenter || [mappedY, mappedX];

const marker = L.circleMarker(latLng, hiddenMarkerStyle)
            .addTo(markerLayerGroup)
            .bindTooltip(svgId, {          // <-- was feature.name
                permanent: true,
                direction: 'center',
                className: 'garden-label'
            })
          .bindPopup(`
                <div class="archive-popup">
                    <h3>${feature.name}</h3>   <!-- stays full name -->
                    <audio controls preload="metadata">
                        <source src="assets/audio/reiko-cherry.mp3" type="audio/mpeg">
                        Your browser does not support audio.
                    </audio>
                </div>
            `);

        marker.on('mouseover', function () {
            this.setStyle(hoverMarkerStyle);
        });

        marker.on('mouseout', function () {
            this.setStyle(hiddenMarkerStyle);
        });

        markersBySlug[slug] = marker;
    });
}

// Initial render using fallback coordinates
renderMarkers();
map.fitBounds(bounds);

// 7. Load Illustrator SVG tree shapes and snap markers to numbered IDs ("1"-"37")
fetch(encodeURI('assets/TO LEAFLET.svg'))
    .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
    })
    .then(svgText => {
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
        const parsedSvg = svgDoc.querySelector('svg');

        if (!parsedSvg || svgDoc.querySelector('parsererror')) {
            throw new Error('Invalid SVG XML');
        }

        const svgElement = document.importNode(parsedSvg, true);

        if (!svgElement.getAttribute('viewBox')) {
            const w = parseFloat(svgElement.getAttribute('width')) || imageWidth;
            const h = parseFloat(svgElement.getAttribute('height')) || imageHeight;
            svgElement.setAttribute('viewBox', `0 0 ${w} ${h}`);
        }

        svgElement.querySelectorAll('path, circle, ellipse, polygon, rect').forEach(shape => {
            shape.style.fill = 'transparent';
            shape.style.stroke = 'transparent';
            shape.style.transition = 'fill 0.2s ease, stroke 0.2s ease';
            shape.style.cursor = 'pointer';

            shape.addEventListener('mouseenter', () => {
                shape.style.fill = 'rgba(201, 138, 46, 0.35)';
                shape.style.stroke = '#2d4c32';
                shape.style.strokeWidth = '3';
            });

            shape.addEventListener('mouseleave', () => {
                shape.style.fill = 'transparent';
                shape.style.stroke = 'transparent';
            });
        });

        L.svgOverlay(svgElement, bounds, {
            interactive: true,
            opacity: 1
        }).addTo(map);

        requestAnimationFrame(() => renderMarkers(svgElement));

        // 8. QR code deep-linking after markers are positioned
        const params = new URLSearchParams(window.location.search);
        const linkedPlant = params.get('plant');
        if (linkedPlant && markersBySlug[linkedPlant]) {
            const target = markersBySlug[linkedPlant];
            map.setView(target.getLatLng(), 0);
            target.openPopup();
        }
    })
    .catch(error => console.warn('SVG overlay skipped:', error));
