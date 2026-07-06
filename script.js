/**
 * Skyline Weather - Forecast Management System
 * Author: Antigravity AI
 * Description: Client-side logic for live OpenWeather fetching, localStorage settings,
 *              dynamic rendering, and a robust fallback simulated weather generator.
 */

// --- STATE MANAGEMENT ---
const AppState = {
    apiKey: localStorage.getItem('skyline_api_key') || '',
    unit: localStorage.getItem('skyline_temp_unit') || 'metric', // 'metric' (°C) or 'imperial' (°F)
    activeCity: 'London',
    currentWeather: null,
    forecast: null,
    isOfflineMode: true
};

// --- ICON MAPPINGS ---
// Maps OpenWeather map weather icon codes to beautiful FontAwesome icon classes
const IconMappings = {
    '01d': 'fa-solid fa-sun animated-icon', // clear sky day
    '01n': 'fa-solid fa-moon animated-icon', // clear sky night
    '02d': 'fa-solid fa-cloud-sun animated-icon', // few clouds day
    '02n': 'fa-solid fa-cloud-moon animated-icon', // few clouds night
    '03d': 'fa-solid fa-cloud animated-icon', // scattered clouds
    '03n': 'fa-solid fa-cloud animated-icon',
    '04d': 'fa-solid fa-cloud-meatball animated-icon', // broken clouds
    '04n': 'fa-solid fa-cloud-meatball animated-icon',
    '09d': 'fa-solid fa-cloud-showers-heavy animated-icon', // shower rain
    '09n': 'fa-solid fa-cloud-showers-heavy animated-icon',
    '10d': 'fa-solid fa-cloud-sun-rain animated-icon', // rain day
    '10n': 'fa-solid fa-cloud-moon-rain animated-icon', // rain night
    '11d': 'fa-solid fa-cloud-bolt animated-icon', // thunderstorm
    '11n': 'fa-solid fa-cloud-bolt animated-icon',
    '13d': 'fa-regular fa-snowflake animated-icon', // snow
    '13n': 'fa-regular fa-snowflake animated-icon',
    '50d': 'fa-solid fa-smog animated-icon', // mist / fog
    '50n': 'fa-solid fa-smog animated-icon'
};

// Map general weather conditions to FontAwesome icons (fallback for mock data)
const ConditionIcons = {
    'clear': 'fa-solid fa-sun',
    'clouds': 'fa-solid fa-cloud-sun',
    'scattered': 'fa-solid fa-cloud',
    'broken': 'fa-solid fa-cloud-meatball',
    'rain': 'fa-solid fa-cloud-showers-heavy',
    'drizzle': 'fa-solid fa-cloud-rain',
    'thunderstorm': 'fa-solid fa-cloud-bolt',
    'snow': 'fa-solid fa-snowflake',
    'mist': 'fa-solid fa-smog',
    'fog': 'fa-solid fa-smog'
};

// --- SIMULATED WEATHER DATA SERVICE ---
// Static high-quality profiles for popular cities (in Metric unit standards by default)
const PredefinedCitiesData = {
    'london': {
        name: 'London',
        temp: 18,
        desc: 'scattered clouds',
        icon: '03d',
        feelsLike: 18,
        humidity: 68,
        windSpeed: 14, // km/h
        pressure: 1015,
        visibility: 10, // km
        uvIndex: 4,
        forecast: [
            { day: 'Mon', tempMin: 14, tempMax: 20, desc: 'light rain', icon: '10d' },
            { day: 'Tue', tempMin: 15, tempMax: 22, desc: 'scattered clouds', icon: '03d' },
            { day: 'Wed', tempMin: 16, tempMax: 24, desc: 'clear sky', icon: '01d' },
            { day: 'Thu', tempMin: 15, tempMax: 21, desc: 'broken clouds', icon: '04d' },
            { day: 'Fri', tempMin: 13, tempMax: 18, desc: 'moderate rain', icon: '09d' }
        ]
    },
    'new york': {
        name: 'New York',
        temp: 26,
        desc: 'clear sky',
        icon: '01d',
        feelsLike: 27,
        humidity: 50,
        windSpeed: 10,
        pressure: 1012,
        visibility: 10,
        uvIndex: 8,
        forecast: [
            { day: 'Mon', tempMin: 21, tempMax: 28, desc: 'clear sky', icon: '01d' },
            { day: 'Tue', tempMin: 22, tempMax: 30, desc: 'few clouds', icon: '02d' },
            { day: 'Wed', tempMin: 23, tempMax: 31, desc: 'thunderstorm', icon: '11d' },
            { day: 'Thu', tempMin: 19, tempMax: 26, desc: 'broken clouds', icon: '04d' },
            { day: 'Fri', tempMin: 18, tempMax: 25, desc: 'clear sky', icon: '01d' }
        ]
    },
    'tokyo': {
        name: 'Tokyo',
        temp: 22,
        desc: 'few clouds',
        icon: '02d',
        feelsLike: 22,
        humidity: 75,
        windSpeed: 18,
        pressure: 1009,
        visibility: 9,
        uvIndex: 6,
        forecast: [
            { day: 'Mon', tempMin: 18, tempMax: 24, desc: 'few clouds', icon: '02d' },
            { day: 'Tue', tempMin: 19, tempMax: 25, desc: 'shower rain', icon: '09d' },
            { day: 'Wed', tempMin: 20, tempMax: 23, desc: 'heavy rain', icon: '09d' },
            { day: 'Thu', tempMin: 17, tempMax: 22, desc: 'broken clouds', icon: '03d' },
            { day: 'Fri', tempMin: 16, tempMax: 25, desc: 'clear sky', icon: '01d' }
        ]
    },
    'sydney': {
        name: 'Sydney',
        temp: 15,
        desc: 'clear sky',
        icon: '01d',
        feelsLike: 14,
        humidity: 60,
        windSpeed: 22,
        pressure: 1024,
        visibility: 10,
        uvIndex: 3,
        forecast: [
            { day: 'Mon', tempMin: 10, tempMax: 17, desc: 'clear sky', icon: '01d' },
            { day: 'Tue', tempMin: 9, tempMax: 16, desc: 'clear sky', icon: '01d' },
            { day: 'Wed', tempMin: 11, tempMax: 18, desc: 'few clouds', icon: '02d' },
            { day: 'Thu', tempMin: 12, tempMax: 19, desc: 'broken clouds', icon: '04d' },
            { day: 'Fri', tempMin: 10, tempMax: 15, desc: 'light rain', icon: '10d' }
        ]
    },
    'mumbai': {
        name: 'Mumbai',
        temp: 30,
        desc: 'thunderstorm',
        icon: '11d',
        feelsLike: 36,
        humidity: 85,
        windSpeed: 25,
        pressure: 1005,
        visibility: 6,
        uvIndex: 9,
        forecast: [
            { day: 'Mon', tempMin: 27, tempMax: 31, desc: 'heavy rain', icon: '09d' },
            { day: 'Tue', tempMin: 26, tempMax: 30, desc: 'thunderstorm', icon: '11d' },
            { day: 'Wed', tempMin: 26, tempMax: 29, desc: 'heavy rain', icon: '09d' },
            { day: 'Thu', tempMin: 27, tempMax: 31, desc: 'shower rain', icon: '09d' },
            { day: 'Fri', tempMin: 28, tempMax: 32, desc: 'few clouds', icon: '02d' }
        ]
    },
    'paris': {
        name: 'Paris',
        temp: 20,
        desc: 'clear sky',
        icon: '01d',
        feelsLike: 20,
        humidity: 55,
        windSpeed: 11,
        pressure: 1018,
        visibility: 10,
        uvIndex: 5,
        forecast: [
            { day: 'Mon', tempMin: 13, tempMax: 22, desc: 'clear sky', icon: '01d' },
            { day: 'Tue', tempMin: 14, tempMax: 23, desc: 'few clouds', icon: '02d' },
            { day: 'Wed', tempMin: 15, tempMax: 25, desc: 'scattered clouds', icon: '03d' },
            { day: 'Thu', tempMin: 16, tempMax: 26, desc: 'broken clouds', icon: '04d' },
            { day: 'Fri', tempMin: 12, tempMax: 19, desc: 'light rain', icon: '10d' }
        ]
    }
};

/**
 * Deterministic PRNG seeded by a string hash to ensure the exact same city query
 * yields the exact same weather profile in simulated mode.
 */
function createDeterministicRandom(seedStr) {
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
        hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    let seed = Math.abs(hash);
    
    return function() {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };
}

/**
 * Generates realistic weather parameters procedurally using a seeded random function.
 */
function generateSimulatedWeatherData(cityName) {
    const normName = cityName.trim().toLowerCase();
    
    // Check if we have a hardcoded rich profile first
    if (PredefinedCitiesData[normName]) {
        return JSON.parse(JSON.stringify(PredefinedCitiesData[normName]));
    }
    
    // Otherwise, generate procedurally
    const rand = createDeterministicRandom(normName);
    
    // Pick weather archetype
    const archetypes = [
        { desc: 'clear sky', icon: '01d', tempOffset: 5, humBase: 45, windBase: 8 },
        { desc: 'few clouds', icon: '02d', tempOffset: 3, humBase: 55, windBase: 12 },
        { desc: 'scattered clouds', icon: '03d', tempOffset: 1, humBase: 62, windBase: 14 },
        { desc: 'broken clouds', icon: '04d', tempOffset: -1, humBase: 70, windBase: 16 },
        { desc: 'light rain', icon: '10d', tempOffset: -3, humBase: 82, windBase: 18 },
        { desc: 'heavy rain', icon: '09d', tempOffset: -5, humBase: 90, windBase: 24 },
        { desc: 'thunderstorm', icon: '11d', tempOffset: -4, humBase: 88, windBase: 28 },
        { desc: 'mist', icon: '50d', tempOffset: -2, humBase: 95, windBase: 6 }
    ];
    
    const arcIndex = Math.floor(rand() * archetypes.length);
    const arc = archetypes[arcIndex];
    
    // Latitudinal proxy base temp based on city name length / characters (gives variation between -5 and 32)
    const baseTemp = Math.floor(5 + (rand() * 25) + arc.tempOffset);
    const feelsLikeOffset = Math.floor((rand() * 4) - 2 + (arc.humBase > 75 ? 2 : -1));
    const feelsLike = baseTemp + feelsLikeOffset;
    
    const humidity = Math.min(100, Math.max(20, Math.floor(arc.humBase + (rand() * 15) - 7)));
    const windSpeed = Math.max(2, Math.floor(arc.windBase + (rand() * 12) - 6));
    const pressure = Math.floor(1005 + (rand() * 22));
    const visibility = arc.icon === '50d' ? Math.floor(1 + rand() * 3) : Math.floor(7 + rand() * 4);
    const uvIndex = Math.max(1, Math.min(11, Math.floor((arc.icon === '01d' ? 7 : 3) + rand() * 4)));
    
    // Format City Title Case
    const formattedCityName = cityName.split(' ')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
        
    // 5-day forecast builder
    const forecastDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDayIdx = new Date().getDay();
    const forecast = [];
    
    for (let i = 1; i <= 5; i++) {
        const dayIdx = (currentDayIdx + i) % 7;
        const dayName = forecastDays[dayIdx];
        
        // Vary weather slightly from day to day
        const dayRand = rand();
        const fArcIdx = Math.max(0, Math.min(archetypes.length - 1, Math.floor(arcIndex + (dayRand * 4) - 2)));
        const fArc = archetypes[fArcIdx];
        
        const fTempMin = Math.floor(baseTemp - 4 + (dayRand * 4) - i/2);
        const fTempMax = Math.floor(baseTemp + 2 + (dayRand * 5) + (fArc.icon === '01d' ? 2 : -1));
        
        forecast.push({
            day: dayName,
            tempMin: fTempMin,
            tempMax: Math.max(fTempMin + 2, fTempMax),
            desc: fArc.desc,
            icon: fArc.icon
        });
    }
    
    return {
        name: formattedCityName,
        temp: baseTemp,
        desc: arc.desc,
        icon: arc.icon,
        feelsLike: feelsLike,
        humidity: humidity,
        windSpeed: windSpeed,
        pressure: pressure,
        visibility: visibility,
        uvIndex: uvIndex,
        forecast: forecast
    };
}

// --- CONVERSION HELPERS ---
function celsiusToFahrenheit(c) {
    return Math.round((c * 9/5) + 32);
}

function kmhToMph(kmh) {
    return Math.round(kmh / 1.60934);
}

// --- DOM ELEMENT REFERENCES ---
const DOM = {
    // Inputs & Buttons
    cityInput: document.getElementById('city-input'),
    searchBtn: document.getElementById('search-btn'),
    locationBtn: document.getElementById('location-btn'),
    clearSearchBtn: document.getElementById('clear-search-btn'),
    quickCityButtons: document.querySelectorAll('.quick-city-btn'),
    
    // Displays
    displayCity: document.getElementById('display-city'),
    displayDate: document.getElementById('display-date'),
    displayTemp: document.getElementById('display-temp'),
    displayDesc: document.getElementById('display-desc'),
    displayIconContainer: document.getElementById('display-icon-container'),
    
    // Details
    valFeelsLike: document.getElementById('val-feels-like'),
    valHumidity: document.getElementById('val-humidity'),
    valWind: document.getElementById('val-wind'),
    valPressure: document.getElementById('val-pressure'),
    valVisibility: document.getElementById('val-visibility'),
    valUv: document.getElementById('val-uv'),
    
    // Units
    unitCBtn: document.getElementById('unit-c'),
    unitFBtn: document.getElementById('unit-f'),
    
    // Containers
    forecastGrid: document.getElementById('forecast-grid-container'),
    statusBanner: document.getElementById('status-banner'),
    statusBannerText: document.getElementById('status-banner-text'),
    closeBannerBtn: document.getElementById('close-banner-btn'),
    
    // Modal
    settingsModal: document.getElementById('settings-modal'),
    openSettingsBtn: document.getElementById('open-settings-btn'),
    closeSettingsBtn: document.getElementById('close-settings-btn'),
    apiKeyInput: document.getElementById('api-key-input'),
    tempUnitRadios: document.getElementsByName('temp-unit-select'),
    currentModeLabel: document.getElementById('current-mode-label'),
    modalApiStatusBadge: document.getElementById('modal-api-status-badge'),
    clearApiKeyBtn: document.getElementById('clear-api-key-btn'),
    saveSettingsBtn: document.getElementById('save-settings-btn')
};

// --- DATA FETCHING SERVICE ---

/**
 * Main function to retrieve weather details.
 * Prioritizes live network requests if apiKey is configured, otherwise handles local simulation.
 */
async function fetchWeatherData(query) {
    showLoadingSkeletons();
    
    if (AppState.apiKey && AppState.apiKey.trim() !== '') {
        try {
            // Live mode
            AppState.isOfflineMode = false;
            
            // Format URL for city name
            const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&appid=${AppState.apiKey}&units=metric`;
            const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(query)}&appid=${AppState.apiKey}&units=metric`;
            
            const currentRes = await fetch(currentUrl);
            if (!currentRes.ok) {
                if (currentRes.status === 401) {
                    throw new Error("Invalid API key. Please check your settings.");
                } else if (currentRes.status === 404) {
                    throw new Error("City not found. Please verify spelling.");
                } else {
                    throw new Error("Failed to fetch weather data.");
                }
            }
            const currentData = await currentRes.json();
            
            const forecastRes = await fetch(forecastUrl);
            if (!forecastRes.ok) {
                throw new Error("Failed to fetch forecast details.");
            }
            const forecastData = await forecastRes.json();
            
            // Parse responses into our clean internal representation
            processLiveWeatherData(currentData, forecastData);
            return;
        } catch (error) {
            console.error("API Fetch Error:", error.message);
            alert(`API Error: ${error.message}\nFalling back to simulated weather.`);
            // Fallback to simulation if network or API key fails
        }
    }
    
    // Offline simulated mode
    AppState.isOfflineMode = true;
    const simulatedData = generateSimulatedWeatherData(query);
    AppState.activeCity = simulatedData.name;
    AppState.currentWeather = {
        name: simulatedData.name,
        temp: simulatedData.temp,
        desc: simulatedData.desc,
        icon: simulatedData.icon,
        feelsLike: simulatedData.feelsLike,
        humidity: simulatedData.humidity,
        windSpeed: simulatedData.windSpeed,
        pressure: simulatedData.pressure,
        visibility: simulatedData.visibility,
        uvIndex: simulatedData.uvIndex
    };
    AppState.forecast = simulatedData.forecast;
    
    renderWeatherToDOM();
}

/**
 * Alternative fetcher targeting coordinates (Geolocation API usage)
 */
async function fetchWeatherDataByCoords(lat, lon) {
    showLoadingSkeletons();
    
    if (AppState.apiKey && AppState.apiKey.trim() !== '') {
        try {
            AppState.isOfflineMode = false;
            const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${AppState.apiKey}&units=metric`;
            const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${AppState.apiKey}&units=metric`;
            
            const currentRes = await fetch(currentUrl);
            if (!currentRes.ok) throw new Error("Failed to fetch current weather by coordinates.");
            const currentData = await currentRes.json();
            
            const forecastRes = await fetch(forecastUrl);
            if (!forecastRes.ok) throw new Error("Failed to fetch forecast by coordinates.");
            const forecastData = await forecastRes.json();
            
            processLiveWeatherData(currentData, forecastData);
            return;
        } catch (error) {
            console.error("Coordinates Fetch Error:", error.message);
            alert("Error fetching live coordinates data. Using simulated data.");
        }
    }
    
    // Simulated coordinates handler
    AppState.isOfflineMode = true;
    // Map coords to close city or general name
    const simulatedData = generateSimulatedWeatherData("My Location");
    AppState.activeCity = "My Location";
    AppState.currentWeather = simulatedData;
    AppState.forecast = simulatedData.forecast;
    
    renderWeatherToDOM();
}

/**
 * Transforms standard JSON objects from OpenWeather API into the application standard state format.
 */
function processLiveWeatherData(current, forecastRaw) {
    AppState.activeCity = current.name;
    
    AppState.currentWeather = {
        name: current.name,
        temp: Math.round(current.main.temp),
        desc: current.weather[0].description,
        icon: current.weather[0].icon,
        feelsLike: Math.round(current.main.feels_like),
        humidity: current.main.humidity,
        windSpeed: Math.round(current.wind.speed * 3.6), // Convert m/s to km/h
        pressure: current.main.pressure,
        visibility: Math.round(current.visibility / 1000), // Convert meters to km
        uvIndex: 'N/A' // Free OpenWeather API does not include UV Index directly in basic query
    };
    
    // OpenWeather 5-day forecast returns data points every 3 hours (40 items total).
    // We parse one forecast per day (around noon, i.e., 12:00:00) to construct a clean 5-day set.
    const list = forecastRaw.list;
    const cleanForecast = [];
    const daysSeen = new Set();
    const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (const item of list) {
        const dateObj = new Date(item.dt * 1000);
        const dayName = weekdayNames[dateObj.getDay()];
        const todayName = weekdayNames[new Date().getDay()];
        
        // Skip current day in forecast
        if (dayName === todayName) continue;
        
        const dateStr = dateObj.toDateString();
        const hour = dateObj.getHours();
        
        // Prioritize midday forecasts (around 12:00 PM) or take first available if not seen yet
        if (!daysSeen.has(dayName) || (hour >= 11 && hour <= 13)) {
            const forecastItem = {
                day: dayName,
                dateStr: dateStr,
                tempMin: Math.round(item.main.temp_min),
                tempMax: Math.round(item.main.temp_max),
                desc: item.weather[0].description,
                icon: item.weather[0].icon
            };
            
            if (!daysSeen.has(dayName)) {
                cleanForecast.push(forecastItem);
                daysSeen.add(dayName);
            } else {
                // Update with midday values which are more representative of daily highs
                const existingIdx = cleanForecast.findIndex(f => f.day === dayName);
                if (existingIdx !== -1) {
                    cleanForecast[existingIdx] = forecastItem;
                }
            }
        }
        
        if (cleanForecast.length >= 5) break;
    }
    
    AppState.forecast = cleanForecast;
    renderWeatherToDOM();
}

// --- DOM RENDER SERVICE ---

function showLoadingSkeletons() {
    DOM.forecastGrid.innerHTML = '';
    for (let i = 0; i < 5; i++) {
        const skeletonCard = document.createElement('div');
        skeletonCard.className = 'forecast-card glass-card skeleton';
        DOM.forecastGrid.appendChild(skeletonCard);
    }
    
    DOM.displayTemp.innerHTML = `<i class="fa-solid fa-spinner fa-spin" style="font-size: 3rem; color: var(--text-secondary);"></i>`;
}

function renderWeatherToDOM() {
    if (!AppState.currentWeather || !AppState.forecast) return;
    
    const cw = AppState.currentWeather;
    const isCelsius = AppState.unit === 'metric';
    
    // 1. Render Status Banner
    if (AppState.isOfflineMode) {
        DOM.statusBanner.classList.remove('live');
        DOM.statusBanner.classList.remove('hide');
        DOM.statusBannerText.textContent = 'Viewing simulated weather data. Click "Settings" to enter an OpenWeather API Key for live weather!';
    } else {
        DOM.statusBanner.classList.add('live');
        DOM.statusBanner.classList.remove('hide');
        DOM.statusBannerText.textContent = `Connected Live! Displaying real-time weather details for ${cw.name}.`;
    }
    
    // 2. Render Main Card
    DOM.displayCity.textContent = cw.name;
    
    // Format current date
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    DOM.displayDate.textContent = new Date().toLocaleDateString('en-US', options);
    
    // Unit conversion values
    const currentTempVal = isCelsius ? cw.temp : celsiusToFahrenheit(cw.temp);
    DOM.displayTemp.textContent = `${currentTempVal}°`;
    DOM.displayDesc.textContent = cw.desc;
    
    // Modern Animated Weather Icon
    DOM.displayIconContainer.innerHTML = '';
    const iconClass = IconMappings[cw.icon] || 'fa-solid fa-cloud-sun animated-icon';
    const mainIconEl = document.createElement('i');
    mainIconEl.className = iconClass;
    DOM.displayIconContainer.appendChild(mainIconEl);
    
    // 3. Render Weather Parameters Grid
    const feelsLikeTemp = isCelsius ? cw.feelsLike : celsiusToFahrenheit(cw.feelsLike);
    DOM.valFeelsLike.textContent = `${feelsLikeTemp}°${isCelsius ? 'C' : 'F'}`;
    DOM.valHumidity.textContent = `${cw.humidity}%`;
    
    const windSpeedVal = isCelsius ? cw.windSpeed : kmhToMph(cw.windSpeed);
    DOM.valWind.textContent = `${windSpeedVal} ${isCelsius ? 'km/h' : 'mph'}`;
    
    DOM.valPressure.textContent = `${cw.pressure} hPa`;
    DOM.valVisibility.textContent = `${cw.visibility} km`;
    
    // Style UV Index description
    if (cw.uvIndex === 'N/A') {
        DOM.valUv.textContent = 'N/A';
    } else {
        let uvDesc = 'Low';
        if (cw.uvIndex >= 3 && cw.uvIndex <= 5) uvDesc = 'Moderate';
        else if (cw.uvIndex >= 6 && cw.uvIndex <= 7) uvDesc = 'High';
        else if (cw.uvIndex >= 8 && cw.uvIndex <= 10) uvDesc = 'Very High';
        else if (cw.uvIndex >= 11) uvDesc = 'Extreme';
        DOM.valUv.textContent = `${uvDesc} (${cw.uvIndex})`;
    }
    
    // 4. Render 5-Day Forecast Grid
    DOM.forecastGrid.innerHTML = '';
    
    // Setup date increments for secondary line labeling
    const dateOpts = { day: 'numeric', month: 'short' };
    const baseDate = new Date();
    
    AppState.forecast.forEach((f, index) => {
        const card = document.createElement('div');
        card.className = 'forecast-card glass-card';
        
        // Calculate date label dynamically
        const fDate = new Date();
        fDate.setDate(baseDate.getDate() + index + 1);
        const dateStrFormatted = fDate.toLocaleDateString('en-US', dateOpts);
        
        // Temp Conversions
        const maxTemp = isCelsius ? f.tempMax : celsiusToFahrenheit(f.tempMax);
        const minTemp = isCelsius ? f.tempMin : celsiusToFahrenheit(f.tempMin);
        
        // Select matching Icon
        const fIconClass = IconMappings[f.icon] || 'fa-solid fa-cloud';
        
        card.innerHTML = `
            <span class="forecast-day">${f.day}</span>
            <span class="forecast-date">${dateStrFormatted}</span>
            <i class="forecast-icon ${fIconClass}"></i>
            <div class="forecast-temp">
                <span class="forecast-temp-max">${maxTemp}°</span>
                <span class="forecast-temp-min">${minTemp}°</span>
            </div>
            <span class="forecast-desc" title="${f.desc}">${f.desc}</span>
        `;
        DOM.forecastGrid.appendChild(card);
    });
}

// --- UI INTERACTIONS & EVENT HANDLERS ---

function setupEventListeners() {
    // 1. Search Box Controls
    DOM.searchBtn.addEventListener('click', handleSearch);
    DOM.cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    // Show/Hide Clear Search Input Icon
    DOM.cityInput.addEventListener('input', () => {
        if (DOM.cityInput.value.length > 0) {
            DOM.clearSearchBtn.style.display = 'block';
        } else {
            DOM.clearSearchBtn.style.display = 'none';
        }
    });
    
    DOM.clearSearchBtn.addEventListener('click', () => {
        DOM.cityInput.value = '';
        DOM.clearSearchBtn.style.display = 'none';
        DOM.cityInput.focus();
    });
    
    // Quick City Search buttons
    DOM.quickCityButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const city = btn.getAttribute('data-city');
            DOM.cityInput.value = city;
            DOM.clearSearchBtn.style.display = 'block';
            fetchWeatherData(city);
        });
    });
    
    // Geolocation Support
    DOM.locationBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            DOM.locationBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i>`;
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    fetchWeatherDataByCoords(lat, lon);
                    DOM.locationBtn.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i>`;
                },
                (error) => {
                    console.error("Geolocation error:", error);
                    alert("Unable to access current location. Please verify device permissions or search by city name.");
                    DOM.locationBtn.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i>`;
                }
            );
        } else {
            alert("Geolocation is not supported by your browser.");
        }
    });
    
    // 2. Unit Toggles on Main Panel
    DOM.unitCBtn.addEventListener('click', () => {
        if (AppState.unit !== 'metric') {
            AppState.unit = 'metric';
            updateUnitUI();
            renderWeatherToDOM();
        }
    });
    
    DOM.unitFBtn.addEventListener('click', () => {
        if (AppState.unit !== 'imperial') {
            AppState.unit = 'imperial';
            updateUnitUI();
            renderWeatherToDOM();
        }
    });
    
    // 3. Banner closing
    DOM.closeBannerBtn.addEventListener('click', () => {
        DOM.statusBanner.classList.add('hide');
    });
    
    // 4. Settings Modal Handlers
    DOM.openSettingsBtn.addEventListener('click', openSettingsModal);
    DOM.closeSettingsBtn.addEventListener('click', closeSettingsModal);
    DOM.settingsModal.addEventListener('click', (e) => {
        if (e.target === DOM.settingsModal) closeSettingsModal();
    });
    
    DOM.saveSettingsBtn.addEventListener('click', saveSettings);
    DOM.clearApiKeyBtn.addEventListener('click', resetSettingsToDefault);
}

function handleSearch() {
    const query = DOM.cityInput.value.trim();
    if (query) {
        fetchWeatherData(query);
    }
}

function updateUnitUI() {
    if (AppState.unit === 'metric') {
        DOM.unitCBtn.classList.add('active');
        DOM.unitFBtn.classList.remove('active');
    } else {
        DOM.unitFBtn.classList.add('active');
        DOM.unitCBtn.classList.remove('active');
    }
}

// --- MODAL SETTINGS ACTIONS ---

function openSettingsModal() {
    // Sync current AppState values to input fields
    DOM.apiKeyInput.value = AppState.apiKey;
    
    // Select correct radio button
    for (const radio of DOM.tempUnitRadios) {
        if (radio.value === AppState.unit) {
            radio.checked = true;
        }
    }
    
    // Display Mode Badge
    if (AppState.apiKey && AppState.apiKey.trim() !== '') {
        DOM.currentModeLabel.textContent = 'Live OpenWeather API';
        DOM.modalApiStatusBadge.className = 'api-badge success';
        DOM.modalApiStatusBadge.style.borderColor = 'rgba(16, 185, 129, 0.4)';
    } else {
        DOM.currentModeLabel.textContent = 'Simulated Data';
        DOM.modalApiStatusBadge.className = 'api-badge warning';
        DOM.modalApiStatusBadge.style.borderColor = 'rgba(245, 158, 11, 0.4)';
    }
    
    DOM.settingsModal.classList.add('show');
}

function closeSettingsModal() {
    DOM.settingsModal.classList.remove('show');
}

function saveSettings() {
    const enteredKey = DOM.apiKeyInput.value.trim();
    
    // Find chosen unit
    let chosenUnit = 'metric';
    for (const radio of DOM.tempUnitRadios) {
        if (radio.checked) {
            chosenUnit = radio.value;
            break;
        }
    }
    
    // Update local variables & localStorage
    AppState.apiKey = enteredKey;
    AppState.unit = chosenUnit;
    
    if (enteredKey) {
        localStorage.setItem('skyline_api_key', enteredKey);
    } else {
        localStorage.removeItem('skyline_api_key');
    }
    localStorage.setItem('skyline_temp_unit', chosenUnit);
    
    updateUnitUI();
    closeSettingsModal();
    
    // Refresh weather data with new configuration settings
    fetchWeatherData(AppState.activeCity);
}

function resetSettingsToDefault() {
    DOM.apiKeyInput.value = '';
    DOM.tempUnitRadios[0].checked = true; // metric
    
    AppState.apiKey = '';
    AppState.unit = 'metric';
    
    localStorage.removeItem('skyline_api_key');
    localStorage.setItem('skyline_temp_unit', 'metric');
    
    updateUnitUI();
    closeSettingsModal();
    fetchWeatherData(AppState.activeCity);
}

// --- APP INITIALIZATION ---
function init() {
    setupEventListeners();
    updateUnitUI();
    
    // Initial fetch to load London weather
    fetchWeatherData(AppState.activeCity);
}

// Run application when DOM is ready
document.addEventListener('DOMContentLoaded', init);
