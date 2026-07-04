# SkyCast | Modern Glassmorphic Weather Application

SkyCast is a responsive, feature-rich Weather Dashboard built using modern web standards: HTML5, CSS3 (Flexbox/Grid), ES6 JavaScript (Modules, Async/Await), Node.js, and Express.js.

It connects to the OpenWeatherMap API securely via a proxy server, ensuring API keys are never exposed to the client-side code. If no API key is specified, it gracefully runs in a deterministic offline demo mode, generating high-fidelity mock weather data to allow immediate visual previewing of all conditions.

---

## Key Features

- **Premium Glassmorphic UI**: Elegant card overlay with backdrop-blur, subtle borders, and atmospheric neon glow effects.
- **Dynamic Weather Themes**: The background color scheme and gradients shift dynamically based on the current weather condition (Clear, Clouds, Rain, Snow, Thunderstorm, Mist).
- **Responsive Layout**: Designed mobile-first, utilizing CSS Grid and Flexbox to adapt across mobile, tablet, and desktop viewports.
- **Client-Side Temperature Toggling**: Seamless switching between Celsius (°C) and Fahrenheit (°F) with instant calculation.
- **Animated Vector Icons**: Weather conditions are rendered via crisp, custom SVG vector graphics animated directly in CSS.
- **Search History cache**: Caches and displays the last 5 searched cities (using `localStorage`) for single-click queries.
- **Robust Input Validation**: Strict alphanumeric query validation on both client and server to block scripting injections.
- **Out-of-the-Box Fallback**: Operates in fully functioning mock mode if no OpenWeatherMap API key is added, for zero-config testing.

---

## Project Structure

```
Weather-App/
├── frontend/
│   ├── index.html        # Main HTML5 semantic page
│   ├── style.css         # Custom CSS3 rules, animations, and variables
│   └── script.js         # Client-side ES6 control logic
│
├── backend/
│   ├── server.js         # Express app entry point
│   ├── routes/
│   │   └── weather.js    # API routing endpoints
│   ├── controllers/
│   │   └── weatherController.js # Validation, Live API connection & Mock handler
│   ├── utils/
│   │   └── weatherValidator.js  # Server-side city query sanitization helpers
│   ├── package.json      # Dependencies and dev tools configuration
│   └── .env              # Configuration & API Key storage
│
├── README.md             # Documentation
└── .gitignore            # Git exclusion mapping
```

---

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (Version 18+ recommended)

### Steps

1. **Clone or navigate** to the `Weather-App` directory:
   ```bash
   cd Weather-App
   ```

2. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment Variables**:
   Open `backend/.env` in your editor. By default, it looks like this:
   ```env
   PORT=5000
   OPENWEATHER_API_KEY=YOUR_API_KEY_HERE
   ```
   - **Demo Mode**: Leave the `OPENWEATHER_API_KEY` as is. The application will immediately work using mock data.
   - **Live Mode**: Sign up for a free account at [OpenWeatherMap](https://openweathermap.org/), generate an API key, and paste it in place of `YOUR_API_KEY_HERE`.

---

## Running the Application

To start the server, navigate to the `backend/` directory and run:

```bash
# Run in development mode (with hot-reloading)
npm run dev

# Or run in standard production mode
npm start
```

Once started, open your browser and navigate to:
- **Frontend Dashboard**: [http://localhost:5000](http://localhost:5000)
- **API Endpoint**: [http://localhost:5000/api/weather?city=London](http://localhost:5000/api/weather?city=London)

---

## REST API Specification

### Get Current Weather
Retrieves live (or mock) weather metrics for a specified city.

- **URL**: `/api/weather`
- **Method**: `GET`
- **Query Parameters**:
  - `city` (Required) - String. Alphanumeric, spaces, commas, or hyphens (1-100 characters).
- **Success Response (Live Mode)**:
  - **Code**: `200 OK`
  - **Content**:
    ```json
    {
      "success": true,
      "mode": "live",
      "data": {
        "city": "London",
        "country": "GB",
        "temp": 15.4,
        "feelsLike": 14.8,
        "condition": "Clouds",
        "description": "scattered clouds",
        "icon": "03d",
        "humidity": 72,
        "windSpeed": 4.1,
        "pressure": 1012,
        "timestamp": 1690000000
      }
    }
    ```
- **Error Responses**:
  - **Code**: `400 Bad Request` (Invalid characters in city name, or parameter missing)
    ```json
    {
      "success": false,
      "error": "Bad Request",
      "message": "Invalid city name. City can only contain letters, numbers, spaces, hyphens, and commas."
    }
    ```
  - **Code**: `404 Not Found` (City not found in OpenWeatherMap data)
    ```json
    {
      "success": false,
      "error": "Not Found",
      "message": "City 'NonExistentCity' not found."
    }
    ```
  - **Code**: `401 Unauthorized` (Invalid API key configured on the server)
    ```json
    {
      "success": false,
      "error": "Unauthorized",
      "message": "Invalid OpenWeatherMap API key configured on the server. Please check your .env file."
    }
    ```
