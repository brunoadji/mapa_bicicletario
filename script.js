document.addEventListener("DOMContentLoaded", function() {
    // Lida com a submissão do formulário de busca.
    const form = document.getElementById("search-form");
    form.addEventListener("submit", findBikeRacks);

    // Habilita/desabilita o botão de busca com base no input do endereço
    const button = document.getElementById("search-button");
    const addressInput = document.getElementById("address-input");
    addressInput.addEventListener("input", function() {
        if(addressInput.value.trim() !== "") {
            button.disabled = false;
        } else {
            button.disabled = true;
        }
    });
});



// Busca os bicicletários mais próximos do endereço fornecido e adiciona ao resultado
function findBikeRacks(event) {
    event.preventDefault();
    const address = document.getElementById('address-input').value;
    const quantity = parseInt(document.getElementById('quantity-select').value);
    const results = document.getElementById('results');
    results.innerHTML = `<h1>Bicicletários mais próximos:</h1>`;

    const bikeRacks = getBikeRacks();
    const addressCoordinates = findAddress(address);
    
    const addressFrom = L.latLng(addressCoordinates[0], addressCoordinates[1]);
    map.setView(addressFrom);
    
    markersLayers.clearLayers();
    markersLayers.addLayer(L.marker(addressCoordinates));

    bikeRacks.forEach(rack => {
        let coordinates = [rack.latitude, rack.longitude];
        let addressTo = L.latLng(coordinates[0], coordinates[1]);
        let distance = addressFrom.distanceTo(addressTo);
        distance = distance/1000;
        rack.distance = distance.toFixed(2);
    })
    bikeRacks.sort((a, b) => a.distance - b.distance);

    for(let i = 0; i < quantity; i++) {
        const bikeAddress = bikeRacks[i].name.split(" - ");
        results.innerHTML += `<ul><li>${bikeAddress[1]} - ${bikeAddress[0]} | ${bikeRacks[i].distance} km</li></ul>`;
        addBikeMarker(bikeRacks[i].latitude, bikeRacks[i].longitude);
    }
    markersLayers.addTo(map);
}

// Retorna as coordenadas (latitude, longitude) do endereço fornecido
function findAddress(address) {
    const request = new XMLHttpRequest();
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}+RJ`;
    request.open('GET', url, false);
    request.send(null);
    console.log(request);
    if(request.status !== 200) {
        console.error('Erro ao obter os dados do endereço:', request.statusText);
        return null;
    }
    const response = JSON.parse(request.response);
    return [parseFloat(response[0].lat), parseFloat(response[0].lon)];
}

// Retorna a lista de bicicletários obtida da API
function getBikeRacks() {
    const request = new XMLHttpRequest();
    request.open('GET', 'https://api.citybik.es/v2/networks/bikerio', false);
    request.send(null);
    if(request.status !== 200) {
        console.error('Erro ao obter os dados dos bicicletários:', request.statusText);
        return [];
    }
    return JSON.parse(request.responseText).network.stations;
}