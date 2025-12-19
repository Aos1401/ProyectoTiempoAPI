import { fetchWeather } from './api.js';
import * as UI from './ui.js';

// Datos estáticos
const CITIES = [
    { name: 'Madrid', query: 'Madrid' },
    { name: 'Barcelona', query: 'Barcelona' },
    { name: 'Valencia', query: 'Valencia' },
    { name: 'Sevilla', query: 'Sevilla' },
    { name: 'Bilbao', query: 'Bilbao' }
];

document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializar referencias al DOM
    UI.initElements();

    // 2. Llenar el select
    UI.populateCitySelect(CITIES);

    // 3. Configurar lógica del botón
    UI.onSearchClick(async () => {
        const cityQuery = UI.getSelectedCity();
        const cityName = UI.getSelectedCityName();

        if (!cityQuery || cityName === 'Seleccione una ciudad...') {
            UI.showErrorMessage("Por favor, selecciona una ciudad válida de la lista.");
            return;
        }

        // Inicio de carga
        UI.setLoadingState(true);

        try {
            // Llamada a la API (api.js)
            const data = await fetchWeather(cityQuery);

            // Actualización de la vista (ui.js)
            UI.showWeatherData(data);

        } catch (error) {
            console.error(error);
            UI.showErrorMessage(typeof error === 'string' ? error : "Error desconocido al obtener el clima.");
        } finally {
            // Finalizar estado de carga visual
            UI.setLoadingState(false);
        }
    });
});