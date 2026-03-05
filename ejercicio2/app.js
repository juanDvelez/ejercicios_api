const WEATHER_ICONS = {
  '01d':'☀️','01n':'🌙','02d':'⛅','02n':'☁️',
  '03d':'☁️','03n':'☁️','04d':'☁️','04n':'☁️',
  '09d':'🌧️','09n':'🌧️','10d':'🌦️','10n':'🌧️',
  '11d':'⛈️','11n':'⛈️','13d':'❄️','13n':'❄️',
  '50d':'🌫️','50n':'🌫️'
};

let apiKey = localStorage.getItem('owm_key') || '';
let recentCities = JSON.parse(localStorage.getItem('owm_recent') || '[]');

if (apiKey) document.getElementById('apiNotice').style.display = 'none';
renderRecent();

function saveKey() {
  const val = document.getElementById('apiKeyInput').value.trim();
  if (!val) return;
  apiKey = val;
  localStorage.setItem('owm_key', val);
  document.getElementById('apiNotice').style.display = 'none';
  document.getElementById('errorMsg').textContent = '';
}

document.getElementById('cityInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchWeather();
});

async function fetchWeather() {
  const city = document.getElementById('cityInput').value.trim();
  if (!city) return;
  if (!apiKey) {
    document.getElementById('errorMsg').textContent = '⚠️ Primero ingresa tu API key arriba.';
    return;
  }
  document.getElementById('errorMsg').textContent = '';
  document.getElementById('weatherCard').classList.remove('show');
  document.getElementById('loader').classList.add('show');

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=es`;
    const res  = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Ciudad no encontrada');
    renderCard(data);
    addRecent(data.name);
  } catch (err) {
    document.getElementById('errorMsg').textContent = `❌ ${err.message}`;
  } finally {
    document.getElementById('loader').classList.remove('show');
  }
}

function renderCard(d) {
  const { name, sys, main, weather, wind, visibility } = d;
  const now = new Date();

  document.getElementById('wcCity').innerHTML =
    `${name} <span class="wc-country">${sys.country}</span>`;
  document.getElementById('wcDate').textContent =
    now.toLocaleDateString('es-ES', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  document.getElementById('wcIcon').textContent   = WEATHER_ICONS[weather[0].icon] || '🌡️';
  document.getElementById('wcTemp').textContent   = Math.round(main.temp);
  document.getElementById('wcFeels').textContent  = `Sensación: ${Math.round(main.feels_like)}°C`;
  document.getElementById('wcDesc').textContent   = weather[0].description;
  document.getElementById('wcHumidity').textContent    = `${main.humidity}%`;
  document.getElementById('wcWind').textContent        = `${Math.round(wind.speed * 3.6)} km/h`;
  document.getElementById('wcVisibility').textContent  = visibility ? `${(visibility/1000).toFixed(1)} km` : '—';
  document.getElementById('wcMinMax').textContent      = `${Math.round(main.temp_min)}° / ${Math.round(main.temp_max)}°`;
  document.getElementById('wcFooter').textContent      =
    `Actualizado: ${now.toLocaleTimeString('es-ES', { hour:'2-digit', minute:'2-digit' })}`;
  document.getElementById('weatherCard').classList.add('show');
}

function addRecent(city) {
  recentCities = [city, ...recentCities.filter(c => c !== city)].slice(0, 6);
  localStorage.setItem('owm_recent', JSON.stringify(recentCities));
  renderRecent();
}

function renderRecent() {
  const wrap  = document.getElementById('recentWrap');
  const chips = document.getElementById('recentChips');
  if (!recentCities.length) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  chips.innerHTML = '';
  recentCities.forEach(city => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = city;
    chip.addEventListener('click', () => {
      document.getElementById('cityInput').value = city;
      fetchWeather();
    });
    chips.appendChild(chip);
  });
}