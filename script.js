// Replace this with your own OpenWeather API key
const API_KEY = '3042492fb2c5541fc52f7ff12df8126e';

const el = {
  cityInput: document.getElementById('cityInput'),
  searchBtn: document.getElementById('searchBtn'),
  result: document.getElementById('result'),
  error: document.getElementById('error'),
  location: document.getElementById('location'),
  description: document.getElementById('description'),
  temp: document.getElementById('temp'),
  humidity: document.getElementById('humidity'),
  wind: document.getElementById('wind'),
  weatherIcon: document.getElementById('weatherIcon'),
  note: document.getElementById('note')
};

function getSelectedUnits(){
  return document.querySelector('input[name="units"]:checked').value;
}

async function fetchWeather(city){
  const units = getSelectedUnits();
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${units}&lang=en`;
  try {
    el.error.classList.add('hidden');
    const resp = await fetch(url);
    if(!resp.ok){
      if(resp.status === 404) throw new Error('City not found.');
      throw new Error('Error fetching data.');
    }
    const data = await resp.json();
    return { data, units };
  } catch (err) {
    throw err;
  }
}

function renderWeather(data, units){
  const name = `${data.name}, ${data.sys?.country || ''}`.trim();
  const description = data.weather?.[0]?.description || '';
  const icon = data.weather?.[0]?.icon || '';
  const temp = Math.round(data.main.temp);
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;

  el.location.textContent = name;
  el.description.textContent = description;
  el.temp.textContent = `${temp} ${units === 'metric' ? '°C' : '°F'}`;
  el.humidity.textContent = humidity;
  el.wind.textContent = windSpeed;
  el.weatherIcon.src = icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : '';
  el.weatherIcon.alt = description;
  el.result.classList.remove('hidden');

  el.note.textContent = `Last updated: ${new Date(data.dt * 1000).toLocaleString('en-GB')}`;
}

async function doSearch(){
  const city = el.cityInput.value.trim();
  if(!city){
    el.error.textContent = 'Please enter a city name.';
    el.error.classList.remove('hidden');
    el.result.classList.add('hidden');
    return;
  }
  try {
    el.searchBtn.disabled = true;
    el.searchBtn.textContent = 'Loading...';
    const { data, units } = await fetchWeather(city);
    renderWeather(data, units);
  } catch(err){
    el.error.textContent = err.message || 'Unexpected error.';
    el.error.classList.remove('hidden');
    el.result.classList.add('hidden');
  } finally {
    el.searchBtn.disabled = false;
    el.searchBtn.textContent = 'Show Weather';
  }
}

// Event listeners
el.searchBtn.addEventListener('click', doSearch);
el.cityInput.addEventListener('keydown', (e) => { if(e.key === 'Enter') doSearch(); });
document.querySelectorAll('input[name="units"]').forEach(r => r.addEventListener('change', () => {
  if(el.cityInput.value.trim()) doSearch();
}));

