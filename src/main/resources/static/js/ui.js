// Referencias a elementos
const elements = {};

export function initElements() {
    elements.citySelect = document.getElementById('city-select');
    elements.fetchButton = document.getElementById('fetch-button');
    elements.buttonText = document.getElementById('button-text');
    elements.messageElement = document.getElementById('message');
    elements.weatherCard = document.getElementById('weather-card');
    elements.weatherCity = document.getElementById('weather-city');
    elements.weatherTemp = document.getElementById('weather-temp');
    elements.weatherDescription = document.getElementById('weather-description');
    elements.errorMessageBox = document.getElementById('error-message-box');
    elements.errorText = document.getElementById('error-text');
}

export function populateCitySelect(cities) {
    const placeholderOption = new Option('Seleccione una ciudad...', '', true, true);
    placeholderOption.disabled = true;
    elements.citySelect.appendChild(placeholderOption);

    cities.forEach(city => {
        elements.citySelect.add(new Option(city.name, city.query));
    });
    elements.citySelect.selectedIndex = 0;
}

export function getSelectedCity() {
    return elements.citySelect.value;
}

export function getSelectedCityName() {
    return elements.citySelect.options[elements.citySelect.selectedIndex].text;
}

export function setLoadingState(isLoading) {
    elements.fetchButton.disabled = isLoading;

    if (isLoading) {
        // Muestra "Cargando..."
        elements.buttonText.textContent = 'Cargando...';

        // Oculta todo lo demás para limpiar la vista
        elements.messageElement.classList.add('hidden');
        elements.weatherCard.classList.add('hidden');
        elements.errorMessageBox.classList.add('hidden');
    } else {
        // Restaura el texto original
        elements.buttonText.textContent = 'Obtener Clima';
    }
}

export function showWeatherData(data) {
    const tempCelsius = data.temperatureCelsius.toFixed(1);
    elements.weatherCity.textContent = data.cityName;
    elements.weatherTemp.innerHTML = `${tempCelsius}°C`;
    elements.weatherDescription.textContent = data.description;

    elements.errorMessageBox.classList.add('hidden');
    elements.weatherCard.classList.remove('hidden');
}

export function showErrorMessage(msg) {
    elements.errorText.textContent = msg;
    elements.errorMessageBox.classList.remove('hidden');
    elements.messageElement.classList.add('hidden');
    elements.weatherCard.classList.add('hidden');

    // Forzamos restaurar el botón aunque haya error
    elements.fetchButton.disabled = false;
    elements.buttonText.textContent = 'Obtener Clima';
}

export function onSearchClick(callback) {
    elements.fetchButton.addEventListener('click', callback);
}