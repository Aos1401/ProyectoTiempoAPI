// Configuración del servidor
const BACKEND_URL = "http://localhost:8081/api/weather";

/**
 * Realiza una petición GET al backend.
 * @param {string} cityQuery - El nombre de la ciudad a buscar.
 * @returns {Promise} - Retorna una promesa con los datos o lanza un error.
 */
export function fetchWeather(cityQuery) {
    return new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        const endpointUrl = `${BACKEND_URL}?city=${encodeURIComponent(cityQuery)}`;

        request.open('GET', endpointUrl);

        request.onload = () => {
            if (request.status === 200) {
                try {
                    const data = JSON.parse(request.response);
                    resolve(data);
                } catch (e) {
                    reject("Error al procesar los datos JSON recibidos.");
                }
            } else {
                reject(`Error ${request.status}: ${request.responseText || 'Error del servidor'}`);
            }
        };

        request.onerror = () => {
            reject("Error de conexión de red. Verifica que el servidor Spring Boot esté corriendo.");
        };

        request.send();
    });
}