package com.WeatherApi.TiempoApi;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WeatherResponse {
    private String cityName;
    private Double temperatureCelsius;
    private String description;
}
