
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherSection = document.getElementById("weatherSection");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const wind = document.getElementById("wind");
const forecast = document.getElementById("forecast");
const recentSearches = document.getElementById("recentSearches");

function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Fog",
        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Heavy Drizzle",
        56: "Freezing Drizzle",
        57: "Freezing Drizzle",
        61: "Light Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        66: "Freezing Rain",
        67: "Freezing Rain",
        71: "Light Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        77: "Snow Grains",
        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Heavy Rain Showers",
        85: "Snow Showers",
        86: "Heavy Snow Showers",
        95: "Thunderstorm",
        96: "Thunderstorm with Hail",
        99: "Thunderstorm with Hail"
    };

    return weatherCodes[code] || "Unknown Weather";
}

function showRecentSearches() {
    const cities = JSON.parse(localStorage.getItem("recentCities")) || [];

    recentSearches.innerHTML = "<h3>Recent Searches</h3>";

    cities.forEach(function(city) {
        const button = document.createElement("button");
        button.textContent = city;

        button.addEventListener("click", function() {
            cityInput.value = city;
            searchWeather();
        });

        recentSearches.appendChild(button);
    });
}

function saveRecentSearch(city) {
    let cities = JSON.parse(localStorage.getItem("recentCities")) || [];

    cities = cities.filter(function(item) {
        return item.toLowerCase() !== city.toLowerCase();
    });

    cities.unshift(city);

    cities = cities.slice(0, 5);

    localStorage.setItem("recentCities", JSON.stringify(cities));

    showRecentSearches();
}

async function searchWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name";
        weatherSection.classList.add("hidden");
        return;
    }

    message.textContent = "Loading...";
    weatherSection.classList.add("hidden");

    try {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
        );

        if (!geoResponse.ok) {
            throw new Error("server");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            message.textContent = "City not found. Please try another city.";
            return;
        }

        const location = geoData.results[0];

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("server");
        }

        const weatherData = await weatherResponse.json();

        cityName.textContent = location.name + ", " + location.country;

        temperature.textContent =
            weatherData.current.temperature_2m + " °C";

        description.textContent =
            getWeatherDescription(weatherData.current.weather_code);

        wind.textContent =
            "Wind Speed: " + weatherData.current.wind_speed_10m + " km/h";

        forecast.innerHTML = "";

        for (let i = 0; i < 5; i++) {
            const card = document.createElement("div");
            card.className = "forecast-card";

            const date = new Date(
                weatherData.daily.time[i] + "T12:00:00"
            );

            const day = date.toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short"
            });

            card.innerHTML = `
                <h3>${day}</h3>
                <p>${getWeatherDescription(weatherData.daily.weather_code[i])}</p>
                <p>Max: ${weatherData.daily.temperature_2m_max[i]} °C</p>
                <p>Min: ${weatherData.daily.temperature_2m_min[i]} °C</p>
            `;

            forecast.appendChild(card);
        }

        weatherSection.classList.remove("hidden");

        saveRecentSearch(location.name);

    } catch (error) {
        if (error.message === "server") {
            message.textContent = "Server error. Please try again later.";
        } else {
            message.textContent = "Check your connection and try again.";
        }
    } finally {
        if (message.textContent === "Loading...") {
            message.textContent = "";
        }
    }
}

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});

showRecentSearches();
