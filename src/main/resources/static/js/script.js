// --- CONFIGURACIÓN FRONNTEND ---
// El frontend llama a nuestro propio servidor Spring Boot (puerto 8081)
const BACKEND_URL = "http://localhost:8081/api/weather";

// Ciudades de España para el selector (solo necesitamos el nombre para el backend)
const cities = [
    { name: 'Madrid', query: 'Madrid' },
    { name: 'Barcelona', query: 'Barcelona' },
    { name: 'Valencia', query: 'Valencia' },
    { name: 'Sevilla', query: 'Sevilla' },
    { name: 'Bilbao', query: 'Bilbao' }
];

// Referencias a elementos del DOM
let citySelect;
let fetchButton;
let buttonText;
let loadingSpinner;
let messageElement;
let weatherCard;
let weatherCity;
let weatherTemp;
let weatherDescription;
let errorMessageBox;
let errorText;

document.addEventListener('DOMContentLoaded', () => {

    // --- SETUP Y AUXILIARES ---

    function setupDOMElements() {
        citySelect = document.getElementById('city-select');
        fetchButton = document.getElementById('fetch-button');
        buttonText = document.getElementById('button-text');
        loadingSpinner = document.getElementById('loading-spinner');
        messageElement = document.getElementById('message');
        weatherCard = document.getElementById('weather-card');
        weatherCity = document.getElementById('weather-city');
        weatherTemp = document.getElementById('weather-temp');
        weatherDescription = document.getElementById('weather-description');
        errorMessageBox = document.getElementById('error-message-box');
        errorText = document.getElementById('error-text');
    }

    function initializeCitySelect() {
        const placeholderOption = new Option('Seleccione una ciudad...', '', true, true);
        placeholderOption.disabled = true;
        citySelect.appendChild(placeholderOption);

        cities.forEach(city => {
            // El 'value' es el nombre de la ciudad
            citySelect.add(new Option(city.name, city.query));
        });
        citySelect.selectedIndex = 0;
    }

    function setLoading(isLoading) {
        fetchButton.disabled = isLoading;
        if (isLoading) {
            buttonText.textContent = 'Cargando...';
            loadingSpinner.classList.remove('hidden');
            messageElement.classList.add('hidden');
            weatherCard.classList.add('hidden');
            errorMessageBox.classList.add('hidden');
        } else {
            buttonText.textContent = 'Obtener Clima';
            loadingSpinner.classList.add('hidden');
        }
    }

    function showError(msg) {
        errorText.textContent = msg;
        errorMessageBox.classList.remove('hidden');
        messageElement.classList.add('hidden');
        weatherCard.classList.add('hidden');
        setLoading(false);
    }

    // --- FUNCIÓN GENÉRICA PARA OBTENER DATOS (getData) ---

    /**
     * Función genérica para hacer peticiones XHR al servidor.
     * @param {string} method - Método HTTP (GET).
     * @param {string} url - URL del endpoint de Spring Boot.
     * @param {function} callback - Función a ejecutar en caso de éxito.
     */
    function getData(method, url, callback) {
        const request = new XMLHttpRequest();

        request.onreadystatechange = () => {
            if (request.readyState !== 4) return;

            if (request.status === 200) {
                try {
                    const response = request.response;
                    const data = JSON.parse(response);
                    callback(data); // Llama al callback con el DTO limpio
                } catch (e) {
                    console.error("Error al procesar la respuesta JSON del servidor:", e);
                    showError("Error al procesar los datos recibidos del servidor.");
                }
            } else {
                let errorMsg = `Error ${request.status}. No se pudo conectar al servidor.`;
                if (request.responseText) {
                    // Intenta mostrar parte del error del servidor si está disponible
                    errorMsg = `Error ${request.status}. Detalle del servidor: ${request.responseText.substring(0, 50)}...`;
                }
                console.error(`Error al cargar datos. Status: ${request.status}`, request.responseText);
                showError(errorMsg);
            }
        };

        try {
            request.open(method, url);
            request.send();
        } catch (e) {
            console.error("Error en la conexión:", e);
            showError("Error de conexión de red. Asegúrate de que el servidor Spring Boot está corriendo en 8081.");
        }
    }

    // --- FUNCIÓN DE PROCESAMIENTO (Callback) ---

    /**
     * Procesa la respuesta del servidor Spring Boot y actualiza la UI.
     * @param {object} data - DTO limpio (WeatherResponse) del servidor.
     */
    function handleServerResponse(data) {
        try {
            // El servidor ya nos ha dado el DTO limpio y seguro:
            const tempCelsius = data.temperatureCelsius.toFixed(1);

            weatherCity.textContent = data.cityName;
            weatherTemp.innerHTML = `${tempCelsius}°C`;
            weatherDescription.textContent = data.description;

            // Mostrar tarjeta y finalizar carga
            errorMessageBox.classList.add('hidden');
            weatherCard.classList.remove('hidden');

        } catch (e) {
            console.error("Error al extraer datos del DTO del servidor:", e);
            showError("Error al interpretar la respuesta del servidor.");
        } finally {
            setLoading(false);
        }
    }

    /**
     * Función principal: Llama al endpoint de Spring Boot.
     */
    function fetchWeather() {
        const selectedCity = citySelect.value;
        const selectedCityName = citySelect.options[citySelect.selectedIndex].text;

        if (!selectedCity || selectedCityName === 'Seleccione una ciudad...') {
            showError("Por favor, selecciona una ciudad válida de la lista.");
            return;
        }

        setLoading(true);

        // URL para llamar a nuestro endpoint de Spring Boot
        const endpointUrl = `${BACKEND_URL}?city=${encodeURIComponent(selectedCity)}`;

        // Llama al servidor usando XHR
        getData("GET", endpointUrl, handleServerResponse);
    }

    // --- INICIALIZACIÓN ---
    setupDOMElements();
    initializeCitySelect();
    fetchButton.addEventListener('click', fetchWeather);

});