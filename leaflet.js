var map = L.map('map').setView([-22.909203, -43.177890], 13);
var markersLayers = new L.LayerGroup();

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

var BikeIcon = L.Icon.extend({
    options: {
        iconUrl: 'bike-svgrepo-com.png',
        iconSize:     [64, 64],
        iconAnchor:   [0, 0],
        popupAnchor:  [0, 0]
    }
})
var bikeIcon = new BikeIcon();

function addBikeMarker(latitude, longitude) {
    markersLayers.addLayer(L.marker([latitude, longitude], {icon: bikeIcon}));
}