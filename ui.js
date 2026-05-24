/**
 * GeoPulse UI Rendering Module
 * Manages all DOM manipulation, Chart.js visualizations, digital clocks,
 * currency conversions, skeleton loaders, and toast notifications.
 */

// Global Chart References
let populationChartInstance = null;
let areaChartInstance = null;

// Ticking clocks interval ID
let clockIntervalId = null;

/**
 * Push an elegant toast notification to the screen
 * @param {string} title 
 * @param {string} message 
 * @param {'info' | 'success' | 'warning' | 'error'} type 
 * @param {number} [duration] 
 */
export const showToast = (title, message, type = 'info', duration = 5000) => {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  // Icon selector based on type
  let iconClass = 'fa-circle-info';
  if (type === 'success') iconClass = 'fa-circle-check';
  if (type === 'warning') iconClass = 'fa-triangle-exclamation';
  if (type === 'error') iconClass = 'fa-circle-radiation';

  toast.innerHTML = `
    <i class="fa-solid ${iconClass}"></i>
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      <div class="toast-message">${message}</div>
    </div>
  `;

  container.appendChild(toast);

  // Auto remove
  const removeTimeout = setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, duration);
};

/**
 * Render skeleton loading cards in the playground grid
 * @param {number} count 
 */
export const renderSkeletonLoaders = (count = 2) => {
  const grid = document.getElementById('comparison-grid');
  if (!grid) return;

  grid.innerHTML = '';
  
  // Hide empty state
  const emptyState = document.getElementById('playground-empty-state');
  if (emptyState) emptyState.style.display = 'none';

  for (let i = 0; i < count; i++) {
    const card = document.createElement('div');
    card.className = 'skeleton-card';
    card.innerHTML = `
      <div class="shimmer-block sk-flag"></div>
      <div class="shimmer-block sk-title"></div>
      <div class="shimmer-block sk-text-long"></div>
      <div class="shimmer-block sk-text-med"></div>
      <div class="shimmer-block sk-box"></div>
      <div class="shimmer-block sk-text-long"></div>
    `;
    grid.appendChild(card);
  }
};

/**
 * Format population numbers into human-readable strings
 * @param {number} num 
 * @returns {string}
 */
const formatNumber = (num) => {
  if (num >= 1e9) return (num / 1e9).toFixed(2) + ' B';
  if (num >= 1e6) return (num / 1e6).toFixed(2) + ' M';
  if (num >= 1e3) return (num / 1e3).toFixed(1) + ' K';
  return num.toString();
};

/**
 * Convert weather code from Open-Meteo into an icon and description
 * @param {number} code 
 * @returns {{icon: string, desc: string, class: string}}
 */
const getWeatherInfo = (code) => {
  if (code === 0) return { icon: 'fa-sun', desc: 'Clear sky', class: 'weather-sunny' };
  if ([1, 2, 3].includes(code)) return { icon: 'fa-cloud-sun', desc: 'Partly cloudy', class: 'weather-cloudy' };
  if ([45, 48].includes(code)) return { icon: 'fa-smog', desc: 'Foggy mist', class: 'weather-cloudy' };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return { icon: 'fa-cloud-showers-heavy', desc: 'Rain showers', class: 'weather-rainy' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { icon: 'fa-snowflake', desc: 'Snow fall', class: 'weather-snowy' };
  if ([95, 96, 99].includes(code)) return { icon: 'fa-cloud-bolt', desc: 'Thunderstorm', class: 'weather-rainy' };
  return { icon: 'fa-cloud', desc: 'Cloudy', class: 'weather-cloudy' };
};

/**
 * Render the multi-country side-by-side cards in the playground grid
 * @param {Array} countries 
 * @param {Object} weatherMap 
 * @param {Function} onRemove 
 */
export const renderCountryCards = (countries, weatherMap, onRemove) => {
  const grid = document.getElementById('comparison-grid');
  const emptyState = document.getElementById('playground-empty-state');
  if (!grid) return;

  grid.innerHTML = '';

  if (countries.length === 0) {
    if (emptyState) emptyState.style.display = 'flex';
    grid.appendChild(emptyState);
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  countries.forEach(country => {
    const card = document.createElement('div');
    card.className = 'country-card';
    card.setAttribute('data-cca3', country.cca3);

    // Remove button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'card-remove-btn';
    removeBtn.title = `Remove ${country.name.common}`;
    removeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    removeBtn.addEventListener('click', () => onRemove(country.cca3));
    card.appendChild(removeBtn);

    // Flag Container
    const flagContainer = document.createElement('div');
    flagContainer.className = 'card-flag-container';
    flagContainer.innerHTML = `
      <img src="${country.flags.png}" alt="${country.flags.alt || country.name.common + ' Flag'}">
      <div class="card-title-overlay">
        <h3>${country.name.common}</h3>
        <span>${country.name.official}</span>
      </div>
    `;
    card.appendChild(flagContainer);

    // Card Body
    const body = document.createElement('div');
    body.className = 'card-body';

    // Region
    const regVal = `${country.region} (${country.subregion || 'N/A'})`;
    body.appendChild(createMetricRow('fa-globe', 'Region', regVal));

    // Capital
    const capVal = country.capital ? country.capital[0] : 'None';
    body.appendChild(createMetricRow('fa-landmark', 'Capital', capVal));

    // Demographics (Population)
    body.appendChild(createMetricRow('fa-users', 'Population', formatNumber(country.population)));

    // Geography (Area)
    const areaVal = country.area ? `${country.area.toLocaleString()} km²` : 'N/A';
    body.appendChild(createMetricRow('fa-chart-area', 'Surface Area', areaVal));

    // Currencies
    let currVal = 'N/A';
    if (country.currencies) {
      const keys = Object.keys(country.currencies);
      currVal = keys.map(k => `${country.currencies[k].name} (${country.currencies[k].symbol || k})`).join(', ');
    }
    body.appendChild(createMetricRow('fa-money-bill-wave', 'Currency', currVal));

    // Gini Inequality rating
    let giniRow = null;
    if (country.gini) {
      const years = Object.keys(country.gini);
      const latestYear = years[years.length - 1];
      const score = country.gini[latestYear];
      
      let giniClass = 'gini-good';
      let giniText = 'Low Gini';
      if (score > 45) {
        giniClass = 'gini-high';
        giniText = 'High Inequality';
      } else if (score > 35) {
        giniClass = 'gini-mod';
        giniText = 'Medium Inequality';
      }
      
      giniRow = document.createElement('div');
      giniRow.className = 'metric-row';
      giniRow.innerHTML = `
        <div class="metric-label"><i class="fa-solid fa-scale-unbalanced"></i> Gini Index</div>
        <div class="metric-value">
          <span class="metric-badge ${giniClass}">${score.toFixed(1)} (${giniText})</span>
        </div>
      `;
    } else {
      giniRow = createMetricRow('fa-scale-unbalanced', 'Gini Index', 'N/A');
    }
    body.appendChild(giniRow);

    // Bordering countries
    const bordersVal = country.borders && country.borders.length > 0 ? country.borders.join(', ') : 'None (Island)';
    body.appendChild(createMetricRow('fa-border-top-left', 'Borders', bordersVal));

    // Landlocked status
    const landlockedVal = country.landlocked ? 'Yes (No coast)' : 'No (Has access to sea)';
    body.appendChild(createMetricRow('fa-anchor', 'Landlocked', landlockedVal));

    // Capital Live Weather Widget integration
    if (country.capital && country.capitalInfo && country.capitalInfo.latlng) {
      const capName = country.capital[0];
      const weather = weatherMap[capName];
      
      const weatherBox = document.createElement('div');
      weatherBox.className = 'card-weather-box';
      
      if (weather) {
        const cw = weather.current_weather;
        const info = getWeatherInfo(cw.weathercode);
        
        weatherBox.classList.add(info.class);
        weatherBox.innerHTML = `
          <div class="weather-header-row">
            <span class="weather-city"><i class="fa-solid fa-cloud-sun-rain"></i> ${capName} Weather</span>
            <span class="weather-source">${weather.isOfflineMock ? 'offline fallback' : 'live API'}</span>
          </div>
          <div class="weather-main-row">
            <span class="weather-temp-glow">${cw.temperature.toFixed(1)}°C</span>
            <i class="fa-solid ${info.icon} weather-icon-glowing"></i>
            <div class="weather-details">
              <span>${info.desc}</span>
              <span><i class="fa-solid fa-wind"></i> ${cw.windspeed.toFixed(1)} km/h</span>
            </div>
          </div>
        `;
      } else {
        // Weather Loading State
        weatherBox.innerHTML = `
          <div class="weather-header-row">
            <span class="weather-city"><i class="fa-solid fa-cloud-sun-rain"></i> ${capName} Weather</span>
            <span class="weather-source">Loading...</span>
          </div>
          <div class="weather-main-row">
            <span class="weather-temp-glow">--.-°C</span>
            <i class="fa-solid fa-circle-notch fa-spin text-dim"></i>
          </div>
        `;
      }
      body.appendChild(weatherBox);
    }

    card.appendChild(body);
    grid.appendChild(card);
  });
};

/**
 * Helper to build a standard metric row in cards
 * @param {string} icon 
 * @param {string} label 
 * @param {string} value 
 * @returns {HTMLDivElement}
 */
const createMetricRow = (icon, label, value) => {
  const row = document.createElement('div');
  row.className = 'metric-row';
  row.innerHTML = `
    <div class="metric-label"><i class="fa-solid ${icon}"></i> ${label}</div>
    <div class="metric-value">${value}</div>
  `;
  return row;
};

/* ==========================================================================
   TIMEZONES & DIGITAL WORLD CLOCKS
   ========================================================================== */

/**
 * Calculates current time given a UTC offset string (e.g. "UTC+09:30", "UTC-05:00", "UTC")
 * @param {string} timezoneStr 
 * @returns {string} Ticking formatted digital clock
 */
const getCapitalClockTime = (timezoneStr) => {
  const utc = new Date();
  // Get epoch ms in UTC
  const utcMs = utc.getTime() + utc.getTimezoneOffset() * 60000;
  
  if (!timezoneStr || timezoneStr === 'UTC') {
    return new Date(utcMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  // Parse offset e.g., "UTC+09:30" or "UTC-05:00"
  const regex = /UTC([+-])(\d{2}):(\d{2})/;
  const match = timezoneStr.match(regex);
  if (!match) {
    return new Date(utcMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  const sign = match[1] === '+' ? 1 : -1;
  const hours = parseInt(match[2], 10);
  const minutes = parseInt(match[3], 10);
  
  const offsetMs = sign * (hours * 3600000 + minutes * 60000);
  const localDate = new Date(utcMs + offsetMs);
  
  return localDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

/**
 * Start ticking world clocks for compared countries
 * @param {Array} countries 
 */
export const startCapitalClocks = (countries) => {
  const container = document.getElementById('clocks-container');
  if (!container) return;

  // Clear previous intervals
  if (clockIntervalId) {
    clearInterval(clockIntervalId);
    clockIntervalId = null;
  }

  if (countries.length === 0) {
    container.innerHTML = '<p class="utility-empty-text">Select countries to see capital times.</p>';
    return;
  }

  container.innerHTML = '';
  
  // Create DOM nodes
  const clockNodes = countries.map(country => {
    const tz = country.timezones && country.timezones.length > 0 ? country.timezones[0] : 'UTC';
    const capName = country.capital ? country.capital[0] : 'N/A';
    
    const div = document.createElement('div');
    div.className = 'clock-item';
    div.innerHTML = `
      <div class="clock-info">
        <span class="clock-country">${country.name.common}</span>
        <span class="clock-capital">${capName}</span>
        <span class="clock-timezone">${tz}</span>
      </div>
      <div class="clock-time" data-tz="${tz}">--:--:--</div>
    `;
    container.appendChild(div);
    return div.querySelector('.clock-time');
  });

  // Tick every second
  const tick = () => {
    clockNodes.forEach(node => {
      const tz = node.getAttribute('data-tz');
      node.textContent = getCapitalClockTime(tz);
    });
  };

  tick(); // instant initial run
  clockIntervalId = setInterval(tick, 1000);
};

/* ==========================================================================
   CURRENCY CONVERSION UTILITIES
   ========================================================================== */

/**
 * Update currency converter selects and rate calculations
 * @param {Array} countries 
 * @param {Object} ratesData 
 * @param {number} sourceAmount 
 * @param {string} sourceCurrency 
 */
export const renderCurrencyMatrix = (countries, ratesData, sourceAmount, sourceCurrency) => {
  const select = document.getElementById('currency-source-select');
  const matrixContainer = document.getElementById('currency-matrix-list');
  if (!matrixContainer || !select) return;

  // Gather unique currencies from compared countries
  const currencyMap = new Map();
  countries.forEach(c => {
    if (c.currencies) {
      Object.keys(c.currencies).forEach(code => {
        currencyMap.set(code, {
          name: c.currencies[code].name,
          symbol: c.currencies[code].symbol,
          flag: c.flags.png,
          countryName: c.name.common
        });
      });
    }
  });

  // 1. Maintain selects options
  const activeValue = select.value || sourceCurrency;
  select.innerHTML = '';
  
  // Always include USD as anchor if not already there
  if (!currencyMap.has('USD')) {
    select.appendChild(new Option('USD ($)', 'USD'));
  }

  currencyMap.forEach((details, code) => {
    const opt = new Option(`${code} (${details.symbol || ''}) - ${details.countryName}`, code);
    select.appendChild(opt);
  });

  // Restore previous selected option if still valid
  if (Array.from(select.options).some(o => o.value === activeValue)) {
    select.value = activeValue;
  } else {
    select.value = select.options[0].value;
  }

  const selectedBaseCode = select.value;

  // 2. Render exchange rates matrix
  if (countries.length === 0) {
    matrixContainer.innerHTML = '<p class="utility-empty-text">Select countries to populate exchange matrix.</p>';
    return;
  }

  matrixContainer.innerHTML = '';

  // Get conversion factors (exchangeRates are anchored to USD)
  const rates = ratesData.rates || {};
  const baseRateToUSD = rates[selectedBaseCode]; // rate of selectedBase relative to 1 USD

  if (!baseRateToUSD) {
    matrixContainer.innerHTML = '<p class="utility-empty-text text-danger">Base currency exchange rates missing.</p>';
    return;
  }

  // Calculate conversions
  currencyMap.forEach((details, code) => {
    // Avoid self conversion
    if (code === selectedBaseCode) return;

    const targetRateToUSD = rates[code];
    let convertedValue = 0;
    
    if (targetRateToUSD) {
      // Amount in USD = sourceAmount / baseRateToUSD
      // Amount in target = (sourceAmount / baseRateToUSD) * targetRateToUSD
      convertedValue = (sourceAmount / baseRateToUSD) * targetRateToUSD;
    }

    const item = document.createElement('div');
    item.className = 'currency-matrix-item';
    item.innerHTML = `
      <div class="currency-matrix-left">
        <img class="currency-matrix-flag" src="${details.flag}" alt="${details.countryName}">
        <div>
          <span class="currency-matrix-code">${code}</span>
          <span class="currency-matrix-name">— ${details.name}</span>
        </div>
      </div>
      <div class="currency-matrix-val">${details.symbol || ''} ${convertedValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
    `;
    matrixContainer.appendChild(item);
  });
};

/* ==========================================================================
   ANALYTICAL VISUALIZATIONS (CHART.JS)
   ========================================================================== */

/**
 * Render/Update Chart.js Comparison Visualizations
 * @param {Array} countries 
 */
export const updateAnalyticsCharts = (countries) => {
  const popCtx = document.getElementById('populationChart');
  const areaCtx = document.getElementById('areaChart');
  
  if (!popCtx || !areaCtx) return;

  // Destroy previous charts to avoid canvas overlaps
  if (populationChartInstance) {
    populationChartInstance.destroy();
    populationChartInstance = null;
  }

  if (areaChartInstance) {
    areaChartInstance.destroy();
    areaChartInstance = null;
  }

  if (countries.length === 0) {
    // Clean canvas displays
    return;
  }

  const labels = countries.map(c => c.name.common);
  
  // Neon gradient themes for visual wow factor
  const neonBlueGrad = 'rgba(79, 172, 254, 0.6)';
  const neonCyanGrad = 'rgba(0, 242, 254, 0.6)';
  const neonPurpleGrad = 'rgba(99, 102, 241, 0.6)';

  // 1. Population Comparison Chart
  const popData = countries.map(c => c.population);
  
  populationChartInstance = new Chart(popCtx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Population Count',
        data: popData,
        backgroundColor: [
          'rgba(0, 242, 254, 0.55)',
          'rgba(99, 102, 241, 0.55)',
          'rgba(245, 158, 11, 0.55)',
          'rgba(16, 185, 129, 0.55)'
        ],
        borderColor: [
          '#00f2fe',
          '#6366f1',
          '#f59e0b',
          '#10b981'
        ],
        borderWidth: 1.5,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          type: 'logarithmic',
          grid: {
            color: 'rgba(255, 255, 255, 0.08)'
          },
          ticks: {
            color: '#9ca3af',
            callback: function(value) {
              return formatNumber(value);
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: '#9ca3af',
            font: {
              family: 'Outfit'
            }
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(18, 22, 35, 0.95)',
          titleFont: { family: 'Outfit', size: 13 },
          bodyFont: { family: 'Inter', size: 12 },
          borderColor: 'rgba(255, 255, 255, 0.15)',
          borderWidth: 1,
          callbacks: {
            label: function(context) {
              return ` ${context.dataset.label}: ${context.raw.toLocaleString()}`;
            }
          }
        }
      }
    }
  });

  // 2. Surface Land Area Share Chart
  const areaData = countries.map(c => c.area || 0);

  areaChartInstance = new Chart(areaCtx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        label: 'Land Area Share',
        data: areaData,
        backgroundColor: [
          'rgba(0, 242, 254, 0.6)',
          'rgba(99, 102, 241, 0.6)',
          'rgba(245, 158, 11, 0.6)',
          'rgba(16, 185, 129, 0.6)'
        ],
        borderColor: 'rgba(9, 11, 17, 0.95)',
        borderWidth: 3,
        hoverOffset: 12
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: '#9ca3af',
            font: {
              family: 'Outfit',
              size: 11
            },
            padding: 15
          }
        },
        tooltip: {
          backgroundColor: 'rgba(18, 22, 35, 0.95)',
          titleFont: { family: 'Outfit', size: 13 },
          bodyFont: { family: 'Inter', size: 12 },
          borderColor: 'rgba(255, 255, 255, 0.15)',
          borderWidth: 1,
          callbacks: {
            label: function(context) {
              return ` Area: ${context.raw.toLocaleString()} sq km`;
            }
          }
        }
      },
      cutout: '65%'
    }
  });
};
