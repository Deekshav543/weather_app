# Weather App

A modern, responsive weather web application built with vanilla HTML, CSS, and JavaScript using the Weatherstack API.

## Features

- **Current Weather**: View real-time weather conditions including temperature, humidity, wind speed, and feels-like temperature
- **Historical Weather**: Check past weather data by selecting any date
- **Marine Weather**: Get marine-specific weather information (wave height, water temperature, visibility)
- **Dark Mode**: Toggle between light and dark themes
- **Responsive Design**: Works seamlessly on mobile and desktop devices
- **Weather Icons**: Visual weather condition icons

## How to Use

1. Open `index.html` in a modern web browser
2. Enter a city or location name in the search box
3. Click "Search" or press Enter
4. Switch between tabs to view:
   - **Current Weather**: Immediate weather data
   - **Historical Weather**: Select a date and click "Get Historical Data"
   - **Marine Weather**: Marine-specific weather information

## Files

- `index.html` - Main HTML structure
- `style.css` - All styling and responsive design
- `script.js` - JavaScript functionality and API integration

## API Information

This app uses the Weatherstack API (https://weatherstack.com/).

**Note**: If you encounter CORS (Cross-Origin Resource Sharing) errors when running locally, you may need to:
- Use a local development server (e.g., `python -m http.server` or `npx serve`)
- Or use a CORS proxy service
- Or deploy the app to a web server

## Browser Support

Works best in modern browsers that support:
- ES6+ JavaScript (async/await, fetch API)
- CSS Grid and Flexbox
- LocalStorage API

## License

This is a demo application for educational purposes.
