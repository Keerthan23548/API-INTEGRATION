async function getWeather() {
    const city = document.getElementById("cityInput").value;
    const resultDiv = document.getElementById("weatherResult");

    if (city === "") {
        resultDiv.innerHTML = "⚠ Please enter a city name";
        return;
    }

    // Show loading state
    resultDiv.innerHTML = "<p>⏳ Loading weather data...</p>";

    try {
        // Step 1: Get latitude & longitude from Open-Meteo Geocoding API
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
        );
        
        if (!geoResponse.ok) {
            throw new Error("Geocoding API failed");
        }
        
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            resultDiv.innerHTML = "❌ City not found. Please try another name.";
            return;
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // Step 2: Get detailed weather data
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius&windspeed_unit=kmh&precipitation_unit=mm`
        );
        
        if (!weatherResponse.ok) {
            throw new Error("Weather API failed");
        }
        
        const weatherData = await weatherResponse.json();
        const weather = weatherData.current_weather;

        // Get weather description based on weather code
        const weatherDescription = getWeatherDescription(weather.weathercode);
        const weatherIcon = getWeatherIcon(weather.weathercode);

        // Display enhanced weather information
        resultDiv.innerHTML = `
            <h3>${weatherIcon} ${name}, ${country}</h3>
            <div class="temp-box">
                <span class="temperature">${Math.round(weather.temperature)}°C</span>
            </div>
            <p class="weather-desc">${weatherDescription}</p>
            <div class="weather-details">
                <p>💨 Wind Speed: ${weather.windspeed} km/h</p>
                <p>🧭 Wind Direction: ${weather.winddirection}°</p>
                <p>🕒 Time: ${new Date(weather.time).toLocaleString()}</p>
            </div>
        `;

    } catch (error) {
        console.error("Error:", error);
        resultDiv.innerHTML = "⚠ Error fetching weather data. Please try again.";
    }
}

// Helper function to get weather description from WMO code
function getWeatherDescription(code) {
    const descriptions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snow",
        73: "Moderate snow",
        75: "Heavy snow",
        77: "Snow grains",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        95: "Thunderstorm",
        96: "Thunderstorm with slight hail",
        99: "Thunderstorm with heavy hail"
    };
    return descriptions[code] || "Unknown";
}

// Helper function to get weather icon from WMO code
function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code >= 1 && code <= 3) return "⛅";
    if (code >= 45 && code <= 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 95) return "⛈️";
    return "🌤️";
}

// Allow pressing Enter key to search
document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('cityInput');
    input.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            getWeather();
        }
    });
});
