const API_KEY = 'db0868dc7f7f9307c45ceaa1a90b05f8';
const searchForm = document.getElementById('search_bar');
const searchInput = document.getElementById('search_input');
const weatherImg = document.getElementById('weatherImg');
const tempDisplay = document.querySelector('.temp_display');
const cityDisplay = document.querySelector('.card-title');
const descDisplay = document.querySelector('.card-text');
const cityButtons = document.querySelectorAll('.city-btn');

// Add this code after your existing constants

const lightModeBtn = document.getElementById('lightMode_btn');
const darkModeBtn = document.getElementById('darkMode_btn');

// Event listeners for theme switching
lightModeBtn.addEventListener('click', () => {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', 'light');
    updateButtonVisibility('light');
});

darkModeBtn.addEventListener('click', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    updateButtonVisibility('dark');
});

// Function to update button visibility
function updateButtonVisibility(mode) {
    if (mode === 'dark') {
        darkModeBtn.style.display = 'none';
        lightModeBtn.style.display = 'inline-block';
    } else {
        darkModeBtn.style.display = 'inline-block';
        lightModeBtn.style.display = 'none';
    }
}

// Check for saved theme preference or system preference
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            updateButtonVisibility('dark');
        } else {
            updateButtonVisibility('light');
        }
    } else {
        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.setAttribute('data-theme', 'dark');
            updateButtonVisibility('dark');
        }
    }
}

// Initialize theme on page load
initializeTheme();

// Event listener for search form
searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const city = searchInput.value.trim();
    if (city) {
        await fetchAndUpdateWeather(city);
    }
});

// Add event listeners for city buttons
cityButtons.forEach(button => {
    button.addEventListener('click', async () => {
        const city = button.dataset.city;
        searchInput.value = city;
        await fetchAndUpdateWeather(city);
    });
});

// Common function to fetch and update weather
async function fetchAndUpdateWeather(city) {
    try {
        weatherImg.classList.add('loading');
        cityDisplay.textContent = 'Loading...';
        
        // Fetch both current weather and forecast data
        const [weatherData, forecastData] = await Promise.all([
            fetchWeatherData(city),
            fetchForecastData(city)
        ]);
        
        // Update both UIs
        updateWeatherUI(weatherData);
        updateForecastUI(forecastData);
        
    } catch (error) {
        console.error('Error:', error);
        alert(error.message || 'Error fetching weather data. Please try again.');
        // Reset UI to default state
        cityDisplay.textContent = 'City';
        tempDisplay.textContent = '__°C';
        descDisplay.textContent = '_';
        weatherImg.src = 'https://openweathermap.org/img/wn/01d@2x.png';
    } finally {
        weatherImg.classList.remove('loading');
    }
}

// Fetch current weather data
async function fetchWeatherData(city) {
    const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
    );
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error(`City "${city}" not found. Please check spelling.`);
        }
        throw new Error(`Weather data fetch failed: ${response.statusText}`);
    }
    return await response.json();
}

// Update the fetchForecastData function
async function fetchForecastData(city) {
    try {
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
        );
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `Forecast data fetch failed: ${response.statusText}`);
        }
        const data = await response.json();
        if (!data.list || data.list.length === 0) {
            throw new Error('No forecast data available');
        }
        return data;
    } catch (error) {
        console.error('Forecast Error:', error);
        throw new Error(`Unable to get forecast for ${city}: ${error.message}`);
    }
}

// Update current weather UI
function updateWeatherUI(data) {
    if (!data) return;
    cityDisplay.textContent = data.name;
    tempDisplay.textContent = `${Math.round(data.main.temp)}°C`;
    descDisplay.textContent = data.weather[0].description;
    weatherImg.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

// Update the updateForecastUI function
function updateForecastUI(data) {
    try {
        if (!data || !data.list) {
            console.error('Invalid forecast data structure:', data);
            return;
        }

        const forecastCards = document.querySelectorAll('.future-weather-card');
        if (forecastCards.length === 0) {
            console.error('No forecast cards found in HTML');
            return;
        }

        const dailyData = data.list
            .filter(item => item.dt_txt.includes('12:00:00'))
            .slice(0, 5);

        dailyData.forEach((forecast, index) => {
            const card = forecastCards[index];
            if (!card) return;

            const date = new Date(forecast.dt * 1000);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            
            const titleEl = card.querySelector('.card-title');
            const iconEl = card.querySelector('.weather-icon');
            const tempEl = card.querySelector('.card-text:first-of-type');
            const descEl = card.querySelector('.card-text:last-of-type');
            
            if (titleEl) titleEl.textContent = dayName;
            if (iconEl) iconEl.src = `https://openweathermap.org/img/wn/${forecast.weather[0].icon}@2x.png`;
            if (tempEl) tempEl.textContent = `${Math.round(forecast.main.temp)}°C`;
            if (descEl) descEl.textContent = forecast.weather[0].description;
        });
    } catch (error) {
        console.error('Error updating forecast UI:', error);
    }
}

// Add timer functionality
function updateClock() {
    const now = new Date();
    
    // Update time
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
    document.getElementById('seconds').textContent = seconds;
    
    // Update date
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
}

// Update clock every second
setInterval(updateClock, 1000);
// Initial call to avoid delay
updateClock();