// API Configuration
const API_KEY = 'e9db1c84d6878e13436dcde69643adc8';
const API_BASE_URL = 'https://api.weatherstack.com';

// DOM Elements
const locationInput = document.getElementById('locationInput');
const searchBtn = document.getElementById('searchBtn');
const darkModeToggle = document.getElementById('darkModeToggle');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');

// Tab Elements
const tabButtons = document.querySelectorAll('.tab-btn');
const weatherSections = document.querySelectorAll('.weather-section');

// Current Weather Elements
const currentLocation = document.getElementById('currentLocation');
const currentTemp = document.getElementById('currentTemp');
const currentCondition = document.getElementById('currentCondition');
const weatherIcon = document.getElementById('weatherIcon');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');

// Historical Weather Elements
const historicalDate = document.getElementById('historicalDate');
const fetchHistoricalBtn = document.getElementById('fetchHistoricalBtn');
const historicalLocation = document.getElementById('historicalLocation');
const historicalDateDisplay = document.getElementById('historicalDateDisplay');
const historicalTemp = document.getElementById('historicalTemp');
const historicalCondition = document.getElementById('historicalCondition');
const historicalHumidity = document.getElementById('historicalHumidity');
const historicalWeatherDesc = document.getElementById('historicalWeatherDesc');

// Marine Weather Elements
const marineLocation = document.getElementById('marineLocation');
const waveHeight = document.getElementById('waveHeight');
const waterTemp = document.getElementById('waterTemp');
const marineWindSpeed = document.getElementById('marineWindSpeed');
const visibility = document.getElementById('visibility');

// Store current location for historical and marine queries
let currentLocationName = '';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Set max date for historical date picker (today)
    const today = new Date().toISOString().split('T')[0];
    historicalDate.setAttribute('max', today);
    
    // Set default date to yesterday
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    historicalDate.value = yesterday.toISOString().split('T')[0];

    // Load dark mode preference
    loadDarkModePreference();

    // Event Listeners
    searchBtn.addEventListener('click', handleSearch);
    locationInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    darkModeToggle.addEventListener('click', toggleDarkMode);
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    fetchHistoricalBtn.addEventListener('click', handleHistoricalSearch);
});

// Dark Mode Functions
function loadDarkModePreference() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateDarkModeIcon(savedTheme);
}

function toggleDarkMode() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateDarkModeIcon(newTheme);
}

function updateDarkModeIcon(theme) {
    const icon = darkModeToggle.querySelector('.toggle-icon');
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// Tab Switching
function switchTab(tabName) {
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });

    weatherSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === `${tabName}Weather`) {
            section.classList.add('active');
        }
    });

    // If switching to marine or historical and we have a location, fetch data
    if (currentLocationName && tabName === 'marine') {
        fetchMarineWeather(currentLocationName);
    }
}

// Search Functions
async function handleSearch() {
    const location = locationInput.value.trim();
    if (!location) {
        showError('Please enter a location');
        return;
    }

    currentLocationName = location;
    hideError();
    showLoading();

    try {
        await Promise.all([
            fetchCurrentWeather(location),
            fetchMarineWeather(location)
        ]);
    } catch (error) {
        showError('Failed to fetch weather data. Please try again.');
        console.error('Error:', error);
    } finally {
        hideLoading();
    }
}

async function handleHistoricalSearch() {
    const location = currentLocationName || locationInput.value.trim();
    const date = historicalDate.value;

    if (!location) {
        showError('Please search for a location first');
        return;
    }

    if (!date) {
        showError('Please select a date');
        return;
    }

    hideError();
    showLoading();

    try {
        await fetchHistoricalWeather(location, date);
    } catch (error) {
        showError('Failed to fetch historical weather data. Please try again.');
        console.error('Error:', error);
    } finally {
        hideLoading();
    }
}

// API Functions
async function fetchCurrentWeather(location) {
    try {
        const url = `${API_BASE_URL}/current?access_key=${API_KEY}&query=${encodeURIComponent(location)}&units=m`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.info || 'Invalid location');
        }

        displayCurrentWeather(data);
    } catch (error) {
        throw error;
    }
}

async function fetchHistoricalWeather(location, date) {
    try {
        const url = `${API_BASE_URL}/historical?access_key=${API_KEY}&query=${encodeURIComponent(location)}&historical_date=${date}&units=m`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.info || 'Invalid location or date');
        }

        displayHistoricalWeather(data, date);
    } catch (error) {
        throw error;
    }
}

async function fetchMarineWeather(location) {
    try {
        const url = `${API_BASE_URL}/marine?access_key=${API_KEY}&query=${encodeURIComponent(location)}&units=m`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            // Marine weather might not be available for all locations
            displayMarineWeather(null, location);
            return;
        }

        displayMarineWeather(data);
    } catch (error) {
        // Silently fail for marine weather as it's not available for all locations
        displayMarineWeather(null, location);
    }
}

// Display Functions
function displayCurrentWeather(data) {
    const current = data.current;
    const location = data.location;

    currentLocation.textContent = `${location.name}, ${location.country}`;
    currentTemp.textContent = Math.round(current.temperature);
    currentCondition.textContent = current.weather_descriptions[0] || 'N/A';
    feelsLike.textContent = `${Math.round(current.feelslike)}°C`;
    humidity.textContent = `${current.humidity}%`;
    windSpeed.textContent = `${current.wind_speed} km/h`;

    // Set weather icon from API response
    if (current.weather_icons && current.weather_icons[0]) {
        weatherIcon.src = current.weather_icons[0];
        weatherIcon.alt = current.weather_descriptions[0] || 'Weather icon';
    } else {
        // Default weather icon if API doesn't provide one
        weatherIcon.src = 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0003_white_cloud.png';
        weatherIcon.alt = 'Weather icon';
    }
    
    // Handle image load errors
    weatherIcon.onerror = function() {
        this.src = 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0003_white_cloud.png';
        this.alt = 'Weather icon';
    };
}

function displayHistoricalWeather(data, date) {
    const historical = data.historical && data.historical[date];
    const location = data.location;

    if (!historical) {
        showError('No historical data available for this date');
        return;
    }

    // Historical data structure may vary - check for hourly or daily data
    let temp, humidity, condition;
    
    if (historical.hourly && historical.hourly.length > 0) {
        // Use first hourly data point or average
        const hourlyData = historical.hourly[0];
        temp = hourlyData.temp;
        humidity = hourlyData.humidity;
        condition = hourlyData.weatherDesc || hourlyData.weather_descriptions?.[0] || 'N/A';
    } else if (historical.avgtemp !== undefined) {
        // Use daily average data
        temp = historical.avgtemp;
        humidity = historical.avghumidity || historical.hourly?.[0]?.humidity || 'N/A';
        condition = historical.condition || historical.hourly?.[0]?.weatherDesc || 'N/A';
    } else {
        showError('No historical data available for this date');
        return;
    }

    historicalLocation.textContent = `${location.name}, ${location.country}`;
    historicalDateDisplay.textContent = formatDate(date);
    historicalTemp.textContent = Math.round(temp);
    historicalCondition.textContent = condition;
    historicalHumidity.textContent = typeof humidity === 'number' ? `${humidity}%` : humidity;
    historicalWeatherDesc.textContent = condition;
}

function displayMarineWeather(data, locationName = '') {
    if (!data || !data.current) {
        marineLocation.textContent = locationName || 'N/A';
        waveHeight.textContent = 'N/A';
        waterTemp.textContent = 'N/A';
        marineWindSpeed.textContent = 'N/A';
        visibility.textContent = 'N/A';
        return;
    }

    const current = data.current;
    const location = data.location;

    marineLocation.textContent = `${location.name}, ${location.country}`;
    
    // Marine weather data structure may vary
    waveHeight.textContent = current.wave_height ? `${current.wave_height}m` : 'N/A';
    waterTemp.textContent = current.water_temperature ? `${Math.round(current.water_temperature)}°C` : 'N/A';
    marineWindSpeed.textContent = current.wind_speed ? `${current.wind_speed} km/h` : 'N/A';
    visibility.textContent = current.visibility ? `${current.visibility} km` : 'N/A';
}

// Utility Functions
function getWeatherIconUrl(weatherCode) {
    // Using weather icons from a free CDN service
    // Weather codes mapping to icons
    const iconMap = {
        '113': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0001_sunny.png',
        '116': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0002_sunny_intervals.png',
        '119': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0003_white_cloud.png',
        '122': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0004_black_low_cloud.png',
        '143': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0006_mist.png',
        '176': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0009_light_rain_showers.png',
        '179': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0010_heavy_rain_showers.png',
        '182': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '185': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0012_heavy_sleet_showers.png',
        '200': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0013_thundery_showers.png',
        '227': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0018_cloudy_with_light_snow.png',
        '230': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0019_cloudy_with_heavy_snow.png',
        '248': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0020_fog.png',
        '260': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0021_fog.png',
        '263': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0009_light_rain_showers.png',
        '266': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0009_light_rain_showers.png',
        '281': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '284': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0012_heavy_sleet_showers.png',
        '293': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0009_light_rain_showers.png',
        '296': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0009_light_rain_showers.png',
        '299': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0010_heavy_rain_showers.png',
        '302': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0010_heavy_rain_showers.png',
        '305': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0010_heavy_rain_showers.png',
        '308': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0010_heavy_rain_showers.png',
        '311': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '314': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0012_heavy_sleet_showers.png',
        '317': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '320': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '323': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0018_cloudy_with_light_snow.png',
        '326': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0018_cloudy_with_light_snow.png',
        '329': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0019_cloudy_with_heavy_snow.png',
        '332': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0019_cloudy_with_heavy_snow.png',
        '335': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0019_cloudy_with_heavy_snow.png',
        '338': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0019_cloudy_with_heavy_snow.png',
        '350': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '353': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0009_light_rain_showers.png',
        '356': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0010_heavy_rain_showers.png',
        '359': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0010_heavy_rain_showers.png',
        '362': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '365': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0012_heavy_sleet_showers.png',
        '368': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0018_cloudy_with_light_snow.png',
        '371': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0019_cloudy_with_heavy_snow.png',
        '374': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '377': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0011_light_sleet_showers.png',
        '386': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0013_thundery_showers.png',
        '389': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0013_thundery_showers.png',
        '392': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0013_thundery_showers.png',
        '395': 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0019_cloudy_with_heavy_snow.png'
    };

    // Default icon if code not found
    const defaultIcon = 'https://cdn.weatherstack.com/images/wsymbols01_png_64/wsymbol_0003_white_cloud.png';
    
    return iconMap[weatherCode] || defaultIcon;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function showLoading() {
    loadingSpinner.classList.remove('hidden');
}

function hideLoading() {
    loadingSpinner.classList.add('hidden');
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}
