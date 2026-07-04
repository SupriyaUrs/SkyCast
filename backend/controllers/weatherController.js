import { validateCity, sanitizeCity } from '../utils/weatherValidator.js';

// Predefined mock weather data for major cities to give a realistic feel
const PREDEFINED_MOCK_DATA = {
  london: { country: 'GB', temp: 15.4, feelsLike: 14.8, condition: 'Clouds', description: 'overcast clouds', icon: '04d', humidity: 72, windSpeed: 4.1, pressure: 1012 },
  'new york': { country: 'US', temp: 22.1, feelsLike: 21.9, condition: 'Clear', description: 'clear sky', icon: '01d', humidity: 55, windSpeed: 3.6, pressure: 1016 },
  paris: { country: 'FR', temp: 18.2, feelsLike: 17.9, condition: 'Rain', description: 'moderate rain', icon: '10d', humidity: 88, windSpeed: 5.1, pressure: 1009 },
  tokyo: { country: 'JP', temp: 26.8, feelsLike: 27.5, condition: 'Clouds', description: 'broken clouds', icon: '03d', humidity: 65, windSpeed: 2.1, pressure: 1013 },
  sydney: { country: 'AU', temp: 14.2, feelsLike: 13.5, condition: 'Clear', description: 'clear sky', icon: '01d', humidity: 60, windSpeed: 4.6, pressure: 1018 },
  delhi: { country: 'IN', temp: 37.5, feelsLike: 39.2, condition: 'Clear', description: 'haze', icon: '50d', humidity: 38, windSpeed: 3.1, pressure: 1004 },
  moscow: { country: 'RU', temp: 2.5, feelsLike: -1.2, condition: 'Snow', description: 'light snow', icon: '13d', humidity: 85, windSpeed: 6.2, pressure: 1003 },
  reykjavik: { country: 'IS', temp: -1.5, feelsLike: -7.2, condition: 'Snow', description: 'snow showers', icon: '13d', humidity: 90, windSpeed: 8.8, pressure: 994 },
  cairo: { country: 'EG', temp: 34.0, feelsLike: 33.5, condition: 'Clear', description: 'sunny clear sky', icon: '01d', humidity: 32, windSpeed: 5.5, pressure: 1010 }
};

/**
 * Generates deterministic weather data for any other city based on a hash of the city name.
 * This guarantees consistent mock responses for any given input.
 * @param {string} city - Clean city name.
 * @returns {object} - Mock weather data object.
 */
const generateDeterministicMock = (city) => {
  const cleanCity = city.toLowerCase();
  
  // Calculate a hash code from the city name
  let hash = 0;
  for (let i = 0; i < cleanCity.length; i++) {
    hash = cleanCity.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const conditionsList = [
    { cond: 'Clear', desc: 'clear sky', icon: '01d', tempBase: 25, humBase: 45, windBase: 3.0 },
    { cond: 'Clouds', desc: 'scattered clouds', icon: '03d', tempBase: 18, humBase: 65, windBase: 2.5 },
    { cond: 'Clouds', desc: 'overcast clouds', icon: '04d', tempBase: 14, humBase: 80, windBase: 3.5 },
    { cond: 'Rain', desc: 'light rain', icon: '10d', tempBase: 12, humBase: 85, windBase: 4.5 },
    { cond: 'Rain', desc: 'heavy intensity rain', icon: '09d', tempBase: 10, humBase: 92, windBase: 6.0 },
    { cond: 'Snow', desc: 'light snow', icon: '13d', tempBase: -2, humBase: 82, windBase: 5.0 },
    { cond: 'Thunderstorm', desc: 'thunderstorm with rain', icon: '11d', tempBase: 22, humBase: 88, windBase: 7.5 },
    { cond: 'Mist', desc: 'mist', icon: '50d', tempBase: 8, humBase: 95, windBase: 1.5 }
  ];

  // Pick deterministic index
  const condIdx = hash % conditionsList.length;
  const picked = conditionsList[condIdx];

  // Calculate fields with small variations
  const tempOffset = (hash % 15) - 7.5; // -7.5 to +7.5
  const temp = parseFloat((picked.tempBase + tempOffset).toFixed(1));
  
  const windOffset = (hash % 30) / 10; // 0.0 to 3.0
  const windSpeed = parseFloat((picked.windBase + windOffset).toFixed(1));

  const humOffset = (hash % 20) - 10; // -10 to +10
  const humidity = Math.min(100, Math.max(10, picked.humBase + humOffset));

  const pressure = 990 + (hash % 35); // 990 to 1025 hPa
  const feelsLike = parseFloat((temp + (humidity > 70 ? 0.5 : -0.5)).toFixed(1));

  // Determine country code from hash
  const countries = ['US', 'GB', 'CA', 'AU', 'IN', 'DE', 'FR', 'JP', 'BR', 'ZA'];
  const country = countries[hash % countries.length];

  return {
    country,
    temp,
    feelsLike,
    condition: picked.cond,
    description: picked.desc,
    icon: picked.icon,
    humidity,
    windSpeed,
    pressure
  };
};

/**
 * GET /api/weather
 * Retrieves weather details for a specific city
 */
export const getWeather = async (req, res) => {
  try {
    const rawCity = req.query.city;
    
    // 1. Input Validation
    if (!rawCity) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'City parameter is required.'
      });
    }

    if (!validateCity(rawCity)) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Invalid city name. City can only contain letters, numbers, spaces, hyphens, and commas.'
      });
    }

    const city = sanitizeCity(rawCity);
    const apiKey = process.env.OPENWEATHER_API_KEY;

    // 2. Check if API key is not set or using placeholder
    const isApiKeyPlaceholder = !apiKey || apiKey === 'YOUR_API_KEY_HERE' || apiKey.trim() === '';

    if (isApiKeyPlaceholder) {
      // Open-Meteo Fallback (Free, no-key, real-time accurate weather)
      try {
        // 1. Get latitude and longitude using Geocoding API
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) {
          throw new Error('Geocoding service error');
        }
        
        const geoData = await geoResponse.json();
        if (!geoData.results || geoData.results.length === 0) {
          return res.status(404).json({
            success: false,
            error: 'Not Found',
            message: `City '${city}' not found.`
          });
        }
        
        const location = geoData.results[0];
        const lat = location.latitude;
        const lon = location.longitude;
        const resolvedCity = location.name;
        const country = location.country_code || 'US';
        
        // 2. Fetch live weather using Forecast API
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,weather_code&wind_speed_unit=ms&timezone=auto`;
        const forecastResponse = await fetch(forecastUrl);
        if (!forecastResponse.ok) {
          throw new Error('Weather forecast service error');
        }
        
        const forecastData = await forecastResponse.json();
        const current = forecastData.current;
        
        // Map WMO weather code to condition
        const wmoCode = current.weather_code;
        
        const mapWmoToCondition = (code) => {
          if (code === 0) return { condition: 'Clear', description: 'clear sky', icon: '01d' };
          if (code === 1) return { condition: 'Clear', description: 'mainly clear', icon: '01d' };
          if (code === 2 || code === 3) {
            const desc = code === 2 ? 'partly cloudy' : 'overcast';
            return { condition: 'Clouds', description: desc, icon: '03d' };
          }
          if (code === 45 || code === 48) return { condition: 'Mist', description: 'foggy', icon: '50d' };
          if (code >= 51 && code <= 57) return { condition: 'Drizzle', description: 'drizzle', icon: '09d' };
          if (code >= 61 && code <= 67) return { condition: 'Rain', description: 'moderate rain', icon: '10d' };
          if (code >= 71 && code <= 77) return { condition: 'Snow', description: 'snowy', icon: '13d' };
          if (code >= 80 && code <= 82) return { condition: 'Rain', description: 'rain showers', icon: '09d' };
          if (code === 85 || code === 86) return { condition: 'Snow', description: 'snow showers', icon: '13d' };
          if (code >= 95 && code <= 99) return { condition: 'Thunderstorm', description: 'thunderstorm', icon: '11d' };
          return { condition: 'Mist', description: 'mist', icon: '50d' };
        };
        
        const weatherDetails = mapWmoToCondition(wmoCode);
        
        return res.status(200).json({
          success: true,
          mode: 'live',
          data: {
            city: resolvedCity,
            country: country.toUpperCase(),
            temp: parseFloat(current.temperature_2m.toFixed(1)),
            feelsLike: parseFloat(current.apparent_temperature.toFixed(1)),
            condition: weatherDetails.condition,
            description: weatherDetails.description,
            icon: weatherDetails.icon,
            humidity: current.relative_humidity_2m,
            windSpeed: parseFloat(current.wind_speed_10m.toFixed(1)),
            pressure: Math.round(current.pressure_msl),
            timestamp: Math.floor(Date.now() / 1000)
          }
        });
      } catch (err) {
        console.error('Open-Meteo fetch error:', err);
        // Fallback to deterministic mock in case of failure or network issues
        const normalizedCity = city.toLowerCase().trim();
        let weatherDetails = PREDEFINED_MOCK_DATA[normalizedCity];
        if (!weatherDetails) {
          weatherDetails = generateDeterministicMock(city);
        }
        return res.status(200).json({
          success: true,
          mode: 'mock',
          data: {
            city: city.charAt(0).toUpperCase() + city.slice(1),
            country: weatherDetails.country,
            temp: weatherDetails.temp,
            feelsLike: weatherDetails.feelsLike,
            condition: weatherDetails.condition,
            description: weatherDetails.description,
            icon: weatherDetails.icon,
            humidity: weatherDetails.humidity,
            windSpeed: weatherDetails.windSpeed,
            pressure: weatherDetails.pressure,
            timestamp: Math.floor(Date.now() / 1000)
          }
        });
      }
    }

    // 3. Live Mode: Fetch from OpenWeatherMap API
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 404) {
        return res.status(404).json({
          success: false,
          error: 'Not Found',
          message: `City '${city}' not found.`
        });
      } else if (response.status === 401) {
        return res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'Invalid OpenWeatherMap API key configured on the server. Please check your .env file.'
        });
      } else {
        return res.status(response.status).json({
          success: false,
          error: errorData.message || 'API Error',
          message: 'Failed to fetch weather data from OpenWeatherMap.'
        });
      }
    }

    const data = await response.json();

    // 4. Return Normalized Response Payload
    return res.status(200).json({
      success: true,
      mode: 'live',
      data: {
        city: data.name,
        country: data.sys.country,
        temp: parseFloat(data.main.temp.toFixed(1)),
        feelsLike: parseFloat(data.main.feels_like.toFixed(1)),
        condition: data.weather[0].main,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        humidity: data.main.humidity,
        windSpeed: parseFloat(data.wind.speed.toFixed(1)),
        pressure: data.main.pressure,
        timestamp: data.dt
      }
    });

  } catch (error) {
    console.error('Weather fetching error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred while fetching weather data. Please try again later.'
    });
  }
};
