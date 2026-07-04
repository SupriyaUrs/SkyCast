/**
 * Modern Glassmorphism Weather App - Frontend Controller
 * Uses ES6+, modules, arrow functions, destructuring, and async/await.
 */

// ==========================================================================
// Application State
// ==========================================================================
const state = {
  weatherData: null,
  unit: 'C', // 'C' or 'F'
  theme: 'dark', // 'dark' or 'light'
  searchHistory: []
};

// ==========================================================================
// DOM Element Cache
// ==========================================================================
const elements = {
  themeToggle: document.getElementById('theme-toggle'),
  iconSunDisplay: document.querySelector('.icon-sun-display'),
  iconMoonDisplay: document.querySelector('.icon-moon-display'),
  unitToggle: document.getElementById('unit-toggle'),
  unitC: document.getElementById('unit-c'),
  unitF: document.getElementById('unit-f'),
  
  searchForm: document.getElementById('search-form'),
  cityInput: document.getElementById('city-input'),
  historyList: document.getElementById('history-list'),
  historyContainer: document.getElementById('history-container'),
  
  loader: document.getElementById('loader'),
  welcomeCard: document.getElementById('welcome-card'),
  errorCard: document.getElementById('error-card'),
  errorTitle: document.getElementById('error-title'),
  errorMessage: document.getElementById('error-message'),
  errorRetry: document.getElementById('error-retry'),
  
  weatherDataCard: document.getElementById('weather-data-card'),
  cityName: document.getElementById('city-name'),
  countryBadge: document.getElementById('country-badge'),
  currentTime: document.getElementById('current-time'),
  modeBadge: document.getElementById('mode-badge'),
  weatherIconDynamic: document.getElementById('weather-icon-dynamic'),
  tempValue: document.getElementById('temp-value'),
  tempUnitSymbol: document.getElementById('temp-unit-symbol'),
  weatherDesc: document.getElementById('weather-desc'),
  
  feelsLikeValue: document.getElementById('feels-like-value'),
  feelsLikeUnit: document.getElementById('feels-like-unit'),
  humidityValue: document.getElementById('humidity-value'),
  humidityProgress: document.getElementById('humidity-progress'),
  humidityAssessment: document.getElementById('humidity-assessment'),
  windSpeedValue: document.getElementById('wind-speed-value'),
  windDirectionText: document.getElementById('wind-direction-text'),
  pressureValue: document.getElementById('pressure-value'),
  pressureAssessment: document.getElementById('pressure-assessment')
};

// ==========================================================================
// Weather SVG Visualizations Mappings
// ==========================================================================
const WEATHER_SVGS = {
  Clear: `
    <svg class="weather-vector-svg" viewBox="0 0 64 64" aria-label="Sunny weather">
      <circle cx="32" cy="32" r="14" class="weather-vector-sun" />
    </svg>
  `,
  Clouds: `
    <svg class="weather-vector-svg" viewBox="0 0 64 64" aria-label="Cloudy weather">
      <path d="M42 34.5c0 4.1-3.4 7.5-7.5 7.5h-15a9 9 0 0 1-2.6-17.3 10 10 0 0 1 18.2-3.2A7.5 7.5 0 0 1 42 34.5z" class="weather-vector-cloud-back" />
      <path d="M48 38.5a7.5 7.5 0 0 1-7.5 7.5h-21a10 10 0 0 1-3.6-19.3 11 11 0 0 1 19.8-3.2A7.5 7.5 0 0 1 48 38.5z" class="weather-vector-cloud" />
    </svg>
  `,
  Rain: `
    <svg class="weather-vector-svg" viewBox="0 0 64 64" aria-label="Rainy weather">
      <path d="M48 34.5a7.5 7.5 0 0 1-7.5 7.5h-21a10 10 0 0 1-3.6-19.3 11 11 0 0 1 19.8-3.2A7.5 7.5 0 0 1 48 34.5z" class="weather-vector-cloud" />
      <line x1="22" y1="46" x2="20" y2="52" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="weather-vector-rain" />
      <line x1="30" y1="46" x2="28" y2="52" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="weather-vector-rain" style="animation-delay: 0.25s;" />
      <line x1="38" y1="46" x2="36" y2="52" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="weather-vector-rain" style="animation-delay: 0.5s;" />
    </svg>
  `,
  Drizzle: `
    <svg class="weather-vector-svg" viewBox="0 0 64 64" aria-label="Drizzle weather">
      <path d="M48 34.5a7.5 7.5 0 0 1-7.5 7.5h-21a10 10 0 0 1-3.6-19.3 11 11 0 0 1 19.8-3.2A7.5 7.5 0 0 1 48 34.5z" class="weather-vector-cloud" />
      <line x1="24" y1="46" x2="23" y2="50" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="weather-vector-rain" />
      <line x1="32" y1="46" x2="31" y2="50" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="weather-vector-rain" style="animation-delay: 0.3s;" />
    </svg>
  `,
  Snow: `
    <svg class="weather-vector-svg" viewBox="0 0 64 64" aria-label="Snowy weather">
      <path d="M48 34.5a7.5 7.5 0 0 1-7.5 7.5h-21a10 10 0 0 1-3.6-19.3 11 11 0 0 1 19.8-3.2A7.5 7.5 0 0 1 48 34.5z" class="weather-vector-cloud" />
      <circle cx="22" cy="46" r="2" class="weather-vector-snow" />
      <circle cx="30" cy="48" r="2" class="weather-vector-snow weather-vector-snow-2" />
      <circle cx="38" cy="46" r="2" class="weather-vector-snow weather-vector-snow-3" />
    </svg>
  `,
  Thunderstorm: `
    <svg class="weather-vector-svg" viewBox="0 0 64 64" aria-label="Thunderstorm">
      <path d="M48 34.5a7.5 7.5 0 0 1-7.5 7.5h-21a10 10 0 0 1-3.6-19.3 11 11 0 0 1 19.8-3.2A7.5 7.5 0 0 1 48 34.5z" class="weather-vector-cloud" />
      <polygon points="30,42 24,50 29,50 27,56 35,47 30,47" class="weather-vector-lightning" />
    </svg>
  `,
  Mist: `
    <svg class="weather-vector-svg" viewBox="0 0 64 64" aria-label="Misty weather">
      <line x1="16" y1="24" x2="48" y2="24" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="weather-vector-mist" />
      <line x1="12" y1="32" x2="52" y2="32" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="weather-vector-mist" style="animation-delay: 0.5s;" />
      <line x1="18" y1="40" x2="46" y2="40" stroke="currentColor" stroke-width="3" stroke-linecap="round" class="weather-vector-mist" style="animation-delay: 1s;" />
    </svg>
  `
};

// Map lesser condition variants to standard groupings
const conditionMap = (cond) => {
  const c = cond ? cond.trim().toLowerCase() : '';
  if (c.includes('clear')) return 'Clear';
  if (c.includes('cloud')) return 'Clouds';
  if (c.includes('rain')) return 'Rain';
  if (c.includes('drizzle')) return 'Drizzle';
  if (c.includes('snow')) return 'Snow';
  if (c.includes('thunder')) return 'Thunderstorm';
  // Mist, Fog, Haze, Smoke, Dust, Sand, Ash, Squall, Tornado
  return 'Mist';
};

// ==========================================================================
// Theme Logic
// ==========================================================================
const initTheme = () => {
  const savedTheme = localStorage.getItem('theme') || 'dark';
  setTheme(savedTheme);
};

const setTheme = (theme) => {
  state.theme = theme;
  localStorage.setItem('theme', theme);
  
  if (theme === 'light') {
    document.body.classList.add('light-mode');
    elements.iconSunDisplay.style.display = 'none';
    elements.iconMoonDisplay.style.display = 'block';
  } else {
    document.body.classList.remove('light-mode');
    elements.iconSunDisplay.style.display = 'block';
    elements.iconMoonDisplay.style.display = 'none';
  }
};

const toggleTheme = () => {
  const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
};

// ==========================================================================
// Unit Conversions
// ==========================================================================
const celsiusToFahrenheit = (c) => parseFloat(((c * 9) / 5 + 32).toFixed(1));

const formatTemperature = (cValue, unit) => {
  if (unit === 'F') {
    return celsiusToFahrenheit(cValue);
  }
  return cValue;
};

const updateTemperatureDisplays = () => {
  const { weatherData, unit } = state;
  if (!weatherData) return;

  const currentTemp = formatTemperature(weatherData.temp, unit);
  const feelsLikeTemp = formatTemperature(weatherData.feelsLike, unit);

  elements.tempValue.textContent = currentTemp;
  elements.tempUnitSymbol.textContent = `°${unit}`;
  
  elements.feelsLikeValue.textContent = feelsLikeTemp;
  elements.feelsLikeUnit.textContent = `°${unit}`;
};

const toggleUnit = () => {
  const nextUnit = state.unit === 'C' ? 'F' : 'C';
  state.unit = nextUnit;
  
  if (nextUnit === 'C') {
    elements.unitC.classList.add('active');
    elements.unitF.classList.remove('active');
  } else {
    elements.unitC.classList.remove('active');
    elements.unitF.classList.add('active');
  }

  updateTemperatureDisplays();
};

// ==========================================================================
// Weather UI Rendering
// ==========================================================================
const renderWeather = (data) => {
  const { city, country, temp, feelsLike, condition, description, humidity, windSpeed, pressure, timestamp, mode } = data;
  
  // 1. Set city details
  elements.cityName.textContent = city;
  elements.countryBadge.textContent = country;
  
  // 2. Set timestamp
  const date = new Date(timestamp * 1000);
  const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  elements.currentTime.textContent = `As of ${timeString}`;
  
  // 3. Set Mock/Live badge
  if (mode === 'mock') {
    elements.modeBadge.textContent = 'Demo Mode';
    elements.modeBadge.className = 'mode-badge mock-mode';
  } else {
    elements.modeBadge.textContent = 'Live Mode';
    elements.modeBadge.className = 'mode-badge live-mode';
  }

  // 4. Update core condition text
  elements.weatherDesc.textContent = description;

  // 5. Update temperature values
  updateTemperatureDisplays();

  // 6. Draw dynamic inline SVG icon
  const generalCondition = conditionMap(condition);
  elements.weatherIconDynamic.innerHTML = WEATHER_SVGS[generalCondition] || WEATHER_SVGS['Mist'];

  // 7. Update additional metrics details
  // Humidity
  elements.humidityValue.textContent = humidity;
  elements.humidityProgress.style.width = `${humidity}%`;
  
  let humidityText = 'Comfortable';
  if (humidity < 35) humidityText = 'Dry air';
  else if (humidity > 65) humidityText = 'Sticky / Moist';
  elements.humidityAssessment.textContent = humidityText;

  // Wind Speed
  elements.windSpeedValue.textContent = windSpeed;
  
  let windText = 'Light breeze';
  if (windSpeed > 3 && windSpeed <= 8) windText = 'Moderate wind';
  else if (windSpeed > 8 && windSpeed <= 15) windText = 'Strong wind';
  else if (windSpeed > 15) windText = 'Gale warning';
  elements.windDirectionText.textContent = windText;

  // Pressure
  elements.pressureValue.textContent = pressure;
  
  let pressureText = 'Standard pressure';
  if (pressure < 1009) pressureText = 'Low pressure field';
  else if (pressure > 1020) pressureText = 'High pressure system';
  elements.pressureAssessment.textContent = pressureText;

  // 8. Dynamic atmospheric theme gradients
  // Remove existing weather themes
  document.body.classList.remove(
    'theme-clear', 'theme-clouds', 'theme-rain', 'theme-drizzle', 'theme-snow', 'theme-thunderstorm', 'theme-mist'
  );
  // Add current theme selector
  document.body.classList.add(`theme-${generalCondition.toLowerCase()}`);
};

// ==========================================================================
// Views Manager (Loader / Card / Error switcher)
// ==========================================================================
const showView = (viewName) => {
  // Hide all screens
  elements.welcomeCard.classList.add('hidden');
  elements.loader.classList.add('hidden');
  elements.errorCard.classList.add('hidden');
  elements.weatherDataCard.classList.add('hidden');

  // Activate selected screen
  if (viewName === 'welcome') elements.welcomeCard.classList.remove('hidden');
  else if (viewName === 'loader') elements.loader.classList.remove('hidden');
  else if (viewName === 'error') elements.errorCard.classList.remove('hidden');
  else if (viewName === 'weather') elements.weatherDataCard.classList.remove('hidden');
};

const showError = (title, message) => {
  elements.errorTitle.textContent = title;
  elements.errorMessage.textContent = message;
  showView('error');
};

// ==========================================================================
// Local Storage & Search History Cache
// ==========================================================================
const initHistory = () => {
  const saved = localStorage.getItem('searchHistory');
  if (saved) {
    try {
      state.searchHistory = JSON.parse(saved);
      renderHistoryTags();
    } catch (e) {
      state.searchHistory = [];
    }
  }
};

const addToHistory = (cityName) => {
  if (!cityName) return;
  
  // Normalize spelling formatting
  const formattedCityName = cityName.trim().split(' ').map(
    w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
  ).join(' ');

  // Filter out any duplicates
  state.searchHistory = state.searchHistory.filter(
    item => item.toLowerCase() !== formattedCityName.toLowerCase()
  );

  // Prepend to array
  state.searchHistory.unshift(formattedCityName);

  // Restrict count limit to last 5 entries
  if (state.searchHistory.length > 5) {
    state.searchHistory.pop();
  }

  localStorage.setItem('searchHistory', JSON.stringify(state.searchHistory));
  renderHistoryTags();
};

const renderHistoryTags = () => {
  elements.historyList.innerHTML = '';
  
  if (state.searchHistory.length === 0) {
    elements.historyContainer.classList.add('hidden');
    return;
  }
  
  elements.historyContainer.classList.remove('hidden');
  
  state.searchHistory.forEach(city => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-history';
    btn.textContent = city;
    
    btn.addEventListener('click', () => {
      elements.cityInput.value = city;
      fetchWeatherDetails(city);
    });
    
    elements.historyList.appendChild(btn);
  });
};

// ==========================================================================
// Weather Fetch Action (API Client Connection)
// ==========================================================================
const fetchWeatherDetails = async (city) => {
  if (!city || city.trim() === '') return;
  
  // Client-side regex check (letters, digits, space, commas, hyphens) - supports international/accented characters
  const regex = /^[\p{L}\p{N}\s,\-]+$/u;
  if (!regex.test(city.trim())) {
    showError(
      'Invalid Query Format', 
      'City name can only contain letters, numbers, spaces, commas, and hyphens.'
    );
    return;
  }

  showView('loader');

  try {
    // Backend API route request
    // Support relative route call since static serves from the same domain
    // If running via Live Server (e.g. port 5500), direct queries to the backend on port 5000
    const apiBase = window.location.port && window.location.port !== '5000' ? 'http://localhost:5000' : '';
    const response = await fetch(`${apiBase}/api/weather?city=${encodeURIComponent(city.trim())}`);
    const resPayload = await response.json();

    if (!response.ok) {
      const errorMsg = resPayload.message || 'API query failed.';
      const statusTitle = response.status === 404 ? 'City Not Found' : 'Query Failure';
      showError(statusTitle, errorMsg);
      return;
    }

    // Success response
    state.weatherData = resPayload.data;
    renderWeather(resPayload.data);
    addToHistory(resPayload.data.city);
    
    showView('weather');

  } catch (error) {
    console.error('Fetch operation failed:', error);
    showError(
      'Network Disconnected', 
      'Unable to establish communication with the server. Please verify that the backend server is running and try again.'
    );
  }
};

// ==========================================================================
// Setup Listeners on Mount
// ==========================================================================
const setupEventListeners = () => {
  // Theme Toggle Event
  elements.themeToggle.addEventListener('click', toggleTheme);

  // Unit Toggle Event
  elements.unitToggle.addEventListener('click', toggleUnit);

  // Search Form Submit
  elements.searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = elements.cityInput.value;
    fetchWeatherDetails(query);
  });

  // Retry/Dismiss error button
  elements.errorRetry.addEventListener('click', () => {
    if (state.weatherData) {
      showView('weather');
    } else {
      showView('welcome');
    }
  });
};

// Initialize Application
const initApp = () => {
  initTheme();
  initHistory();
  setupEventListeners();
  showView('welcome');
};

document.addEventListener('DOMContentLoaded', initApp);
