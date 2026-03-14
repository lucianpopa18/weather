// Replace this with your own OpenWeatherMap API key.
const API_KEY = 'YOUR_API_KEY_HERE';

// Grab the main DOM elements once so we can reuse them.
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const message = document.getElementById('message');
const weatherResult = document.getElementById('weatherResult');
const cityName = document.getElementById('cityName');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const weatherIcon = document.getElementById('weatherIcon');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const body = document.body;

// Fetch weather data from the OpenWeatherMap API using async/await.
async function getWeather(city) {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    showMessage('Please add your OpenWeatherMap API key in script.js.', true);
    weatherResult.classList.add('hidden');
    return;
  }

  try {
    // Show a loading message while the request is in progress.
    showMessage('Loading weather data...');
    weatherResult.classList.add('hidden');

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    // Convert the response to JSON.
    const data = await response.json();

    // Handle API-level errors, like an invalid city name.
    if (!response.ok) {
      throw new Error(data.message || 'Unable to fetch weather data.');
    }

    // If everything worked, update the UI with the returned weather info.
    displayWeather(data);
    showMessage('Weather loaded successfully.');
  } catch (error) {
    // Show a friendly error message when something goes wrong.
    showMessage(error.message || 'Something went wrong. Please try again.', true);
    weatherResult.classList.add('hidden');
    setDefaultBackground();
  }
}

// Update the page with the weather details from the API response.
function displayWeather(data) {
  cityName.textContent = `${data.name}, ${data.sys.country}`;
  temperature.textContent = `${Math.round(data.main.temp)}°C`;
  description.textContent = data.weather[0].description;
  humidity.textContent = `${data.main.humidity}%`;
  windSpeed.textContent = `${data.wind.speed} m/s`;

  const iconCode = data.weather[0].icon;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIcon.alt = data.weather[0].description;

  // Change the page background based on the current weather type.
  updateBackground(data.weather[0].main);

  weatherResult.classList.remove('hidden');
}

// Show status or error messages to the user.
function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? '#fecaca' : 'rgba(255, 255, 255, 0.8)';
}

// Apply a themed background depending on the main weather condition.
function updateBackground(weatherType) {
  body.classList.remove('default-bg', 'sunny-bg', 'cloudy-bg', 'rainy-bg');

  const type = weatherType.toLowerCase();

  if (type.includes('clear')) {
    body.classList.add('sunny-bg');
  } else if (type.includes('cloud')) {
    body.classList.add('cloudy-bg');
  } else if (type.includes('rain') || type.includes('drizzle') || type.includes('thunderstorm')) {
    body.classList.add('rainy-bg');
  } else {
    body.classList.add('default-bg');
  }
}

// Reset to the default background when there is no valid weather to show.
function setDefaultBackground() {
  body.classList.remove('sunny-bg', 'cloudy-bg', 'rainy-bg');
  body.classList.add('default-bg');
}

// Start a search when the button is clicked.
searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();

  if (!city) {
    showMessage('Please enter a city name.', true);
    weatherResult.classList.add('hidden');
    return;
  }

  getWeather(city);
});

// Also allow the user to press Enter inside the input field.
cityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    searchBtn.click();
  }
});
