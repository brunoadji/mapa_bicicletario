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
async function findBikeRacks(event) {
    event.preventDefault();
    const button = document.getElementById("search-button");
    button.disabled = true;
    button.innerText = "Buscando...";
    const address = document.getElementById('address-input').value;
    const quantity = parseInt(document.getElementById('quantity-select').value);
    const results = document.getElementById('results');
    results.innerHTML = `<h1>Bicicletários mais próximos:</h1>`;

    const bikeRacks = await getBikeRacks();
    const addressCoordinates = await findAddress(address);
    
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

    button.disabled = false;
    button.innerText = "Buscar";
}

// Retorna as coordenadas (latitude, longitude) do endereço fornecido
async function findAddress(address) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}+RJ`;
    const request = await fetch(url);
    console.log(request);
    if(request.status !== 200) {
        console.error('Erro ao obter os dados do endereço:', request.statusText);
        return null;
    }
    const data = await request.json();
    console.log(data);
    return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
}

// Retorna a lista de bicicletários obtida da API
async function getBikeRacks() {
    const request = await fetch('https://api.citybik.es/v2/networks/bikerio');
    console.log(request);
    if(request.status !== 200) {
        console.error('Erro ao obter os dados dos bicicletários:', request.statusText);
        return [];
    }
    const data = await request.json();
    console.log(data.network.stations);
    return data.network.stations;
}