package com.WeatherApi.TiempoApi;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;
import java.util.List;

@Service
public class WeatherService {

    @Value("${Geoapify.api.key}")
    private String geoapifyApiKey;

    @Value("${openWeatherMap.api.key}")
    private String openWeatherMapApiKey;

    private final RestTemplate restTemplate;

    public WeatherService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }


    public WeatherResponse getWeatherForCity(String cityName) {
        Map<String, Double> coords = getCoordinates(cityName);
        return getWeatherData(cityName, coords.get("lat"), coords.get("lon"));
    }


    private Map<String, Double> getCoordinates(String cityQuery) {

        String url = UriComponentsBuilder.fromHttpUrl("https://api.geoapify.com/v1/geocode/search")
                .queryParam("text", cityQuery)
                .queryParam("type", "city")
                .queryParam("filter", "countrycode:es")
                .queryParam("apiKey", geoapifyApiKey)
                .toUriString();

        System.out.println("Geoapify URL: " + url);

        Map<String, Object> response = restTemplate.getForObject(url, Map.class);

        if (response == null || !response.containsKey("features")) {
            throw new RuntimeException("Respuesta inválida de Geoapify.");
        }

        List<Map<String, Object>> features = (List<Map<String, Object>>) response.get("features");

        if (features == null || features.isEmpty()) {
            throw new RuntimeException("No se encontraron coordenadas para " + cityQuery);
        }

        Map<String, Object> feature = features.get(0);
        Map<String, Object> geometry = (Map<String, Object>) feature.get("geometry");
        List<Double> coords = (List<Double>) geometry.get("coordinates");


        double lon = coords.get(0);
        double lat = coords.get(1);

        return Map.of("lat", lat, "lon", lon);
    }


    private WeatherResponse getWeatherData(String cityName, Double lat, Double lon) {

        String url = UriComponentsBuilder.fromHttpUrl("https://api.openweathermap.org/data/2.5/weather")
                .queryParam("lat", lat)
                .queryParam("lon", lon)
                .queryParam("appid", openWeatherMapApiKey)
                .queryParam("units", "metric")
                .queryParam("lang", "es")
                .toUriString();

        Map<String, Object> response = restTemplate.getForObject(url, Map.class);

        try {
            Map<String, Object> main = (Map<String, Object>) response.get("main");
            List<Map<String, Object>> weatherList = (List<Map<String, Object>>) response.get("weather");

            Double temp = (Double) main.get("temp");
            String description = (String) weatherList.get(0).get("description");

            return new WeatherResponse(
                    cityName,
                    temp,
                    description.substring(0, 1).toUpperCase() + description.substring(1)
            );

        } catch (Exception e) {
            throw new RuntimeException("Error al procesar la respuesta de OpenWeatherMap: " + e.getMessage());
        }
    }
}
