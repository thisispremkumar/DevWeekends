/**
 * GeoPulse Main Application Orchestrator
 * Coordinates state, debounces searches, sanitizes inputs, applies side-bar filters,
 * binds diagnostic controls, and manages active AbortControllers.
 */

import { fetchAllCountries, fetchCapitalWeather, fetchExchangeRates, apiSettings } from './api.js';
import { 
  showToast, 
  renderSkeletonLoaders, 
  renderCountryCards, 
  startCapitalClocks, 
  renderCurrencyMatrix, 
  updateAnalyticsCharts 
} from './ui.js';

// Application State
const state = {
  allCountries: [],         // Raw global list of 250 countries
  comparedCountries: [],    // Selected countries (Max 4)
  weatherData: {},          // Map of capital name -> weather object
  exchangeRates: {},        // Latest rates mapping relative to USD
  activeAbortController: null
};

// Debounce Timer
let searchDebounceTimeout = null;

/**
 * Sanitize user input to prevent HTML injection/DOM disruption
 * @param {string} input 
 * @returns {string} Clean sanitized string
 */
const sanitizeInput = (input) => {
  if (!input) return '';
  // Strip script tags and HTML-special characters
  return input
    .replace(/[<>]/g, '')
    .trim();
};

/**
 * Toggle diagnostic visual indicators during requests
 * @param {boolean} isActive 
 */
const toggleRequestLoadingState = (isActive) => {
  const cancelBtn = document.getElementById('cancel-fetch-btn');
  const indicator = document.getElementById('active-request-indicator');
  
  if (cancelBtn) cancelBtn.disabled = !isActive;
  if (isActive) {
    indicator.className = 'request-indicator active';
    indicator.innerHTML = '<span class="pulse-dot"></span> Fetching...';
  } else {
    indicator.className = 'request-indicator';
    indicator.innerHTML = '<span class="pulse-dot"></span> Ready';
  }
};

/**
 * Trigger robust weather loading for compared countries
 */
const fetchWeatherForCompared = async () => {
  if (state.comparedCountries.length === 0) return;

  const controller = new AbortController();
  state.activeAbortController = controller;
  toggleRequestLoadingState(true);

  try {
    const weatherPromises = state.comparedCountries.map(async (country) => {
      const capName = country.capital ? country.capital[0] : null;
      if (capName && country.capitalInfo && country.capitalInfo.latlng) {
        const [lat, lng] = country.capitalInfo.latlng;
        
        // Fetch weather (api will fallback to mock weather inside on failures)
        const weather = await fetchCapitalWeather(capName, lat, lng, controller.signal);
        state.weatherData[capName] = weather;
      }
    });

    await Promise.all(weatherPromises);
    
    // Check if aborted in flight
    if (!controller.signal.aborted) {
      renderCountryCards(state.comparedCountries, state.weatherData, removeCountryFromPlayground);
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      showToast('Fetch Aborted', 'Live capital weather fetch was cancelled.', 'warning');
      const indicator = document.getElementById('active-request-indicator');
      indicator.className = 'request-indicator failed';
      indicator.innerHTML = '<span class="pulse-dot"></span> Aborted';
    } else {
      showToast('Weather Error', 'Failed to retrieve live capital weather. Mock values loaded.', 'error');
    }
  } finally {
    if (state.activeAbortController === controller) {
      toggleRequestLoadingState(false);
      state.activeAbortController = null;
    }
  }
};

/**
 * Update playground, clocks, currency matrix, and analytics charts
 */
const updateDashboardUI = () => {
  // Render countries
  renderCountryCards(state.comparedCountries, state.weatherData, removeCountryFromPlayground);
  // Start digital ticking clocks
  startCapitalClocks(state.comparedCountries);
  // Render charts
  updateAnalyticsCharts(state.comparedCountries);
  // Render Exchange matrix
  const sourceValInput = document.getElementById('currency-source-val');
  const sourceSelect = document.getElementById('currency-source-select');
  const amount = sourceValInput ? parseFloat(sourceValInput.value) || 0 : 100;
  const sourceCurr = sourceSelect ? sourceSelect.value : 'USD';
  
  renderCurrencyMatrix(state.comparedCountries, state.exchangeRates, amount, sourceCurr);
};

/**
 * Apply filters selected in the sidebar panel to full countries pool
 * @returns {Array} Filtered countries list
 */
const getFilteredCountries = () => {
  // 1. Regions
  const checkedRegionNodes = document.querySelectorAll('.region-filter:checked');
  const checkedRegions = Array.from(checkedRegionNodes).map(node => node.value);

  // 2. Population Range
  const minPopInput = document.getElementById('population-min');
  const maxPopInput = document.getElementById('population-max');
  const minPop = minPopInput ? parseInt(minPopInput.value, 10) : 0;
  const maxPop = maxPopInput ? parseInt(maxPopInput.value, 10) : 1.5e9;

  // 3. Gini Inequality slider
  const giniSlider = document.getElementById('gini-slider');
  const maxGini = giniSlider ? parseInt(giniSlider.value, 10) : 70;

  // 4. Landlocked Status
  const landlockedRadio = document.querySelector('input[name="landlocked-filter"]:checked');
  const landlockedChoice = landlockedRadio ? landlockedRadio.value : 'any';

  return state.allCountries.filter(country => {
    // Region check
    if (!checkedRegions.includes(country.region)) return false;

    // Population check
    if (country.population < minPop || country.population > maxPop) return false;

    // Gini index check
    if (country.gini) {
      const years = Object.keys(country.gini);
      const latestGini = country.gini[years[years.length - 1]];
      // If gini exceeds maximum allowed inequality filter, filter out
      if (maxGini !== 70 && latestGini > maxGini) return false;
    } else if (maxGini !== 70) {
      // Gini is missing but filter is active: treat conservatively as passed or excluded
      // REST Countries does not record Gini for all. We exclude if filter is restrictive.
      return false;
    }

    // Landlocked status check
    if (landlockedChoice === 'yes' && !country.landlocked) return false;
    if (landlockedChoice === 'no' && country.landlocked) return false;

    return true;
  });
};

/**
 * Update the stats badge of filtered matches in the sidebar
 */
const updateFilterCountsDisplay = () => {
  const filtered = getFilteredCountries();
  const matchingCountLabel = document.getElementById('matching-count');
  const totalCountLabel = document.getElementById('total-count');
  
  if (matchingCountLabel) matchingCountLabel.textContent = filtered.length;
  if (totalCountLabel) totalCountLabel.textContent = state.allCountries.length;
};

/**
 * Renders autocomplete suggestions based on query and filters
 * @param {string} rawQuery 
 */
const updateSearchSuggestions = (rawQuery) => {
  const container = document.getElementById('search-suggestions');
  const clearBtn = document.getElementById('clear-search-btn');
  if (!container) return;

  const query = sanitizeInput(rawQuery).toLowerCase();
  
  if (!query) {
    container.style.display = 'none';
    if (clearBtn) clearBtn.style.display = 'none';
    return;
  }

  if (clearBtn) clearBtn.style.display = 'block';

  // Apply search query on top of active sidebar filters
  const filteredPool = getFilteredCountries();
  
  const matches = filteredPool.filter(c => {
    const commonName = c.name.common.toLowerCase();
    const officialName = c.name.official.toLowerCase();
    const capital = c.capital ? c.capital[0].toLowerCase() : '';
    const cca3 = c.cca3.toLowerCase();
    
    return commonName.includes(query) || 
           officialName.includes(query) || 
           capital.includes(query) || 
           cca3 === query;
  }).slice(0, 8); // Cap suggestions at 8 results for speed and aesthetic

  container.innerHTML = '';

  if (matches.length === 0) {
    container.innerHTML = `<div class="suggestion-no-results">No countries match query or filters</div>`;
  } else {
    matches.forEach(c => {
      const isAlreadyAdded = state.comparedCountries.some(cc => cc.cca3 === c.cca3);
      
      const item = document.createElement('div');
      item.className = 'suggestion-item';
      item.innerHTML = `
        <div class="suggestion-left">
          <img class="suggestion-flag" src="${c.flags.png}" alt="${c.name.common}">
          <div>
            <span class="suggestion-name">${c.name.common}</span>
            <span class="suggestion-capital">— ${c.capital ? c.capital[0] : 'No Capital'}</span>
          </div>
        </div>
        <div>
          ${isAlreadyAdded ? '<span class="suggestion-code text-dim" style="background:none;border-color:transparent;">Added</span>' : `<span class="suggestion-code">${c.cca3}</span>`}
        </div>
      `;

      if (!isAlreadyAdded) {
        item.addEventListener('click', () => {
          addCountryToPlayground(c);
          document.getElementById('country-search').value = '';
          container.style.display = 'none';
          if (clearBtn) clearBtn.style.display = 'none';
        });
      }

      container.appendChild(item);
    });
  }

  container.style.display = 'block';
};

/**
 * Add a selected country to playground (max 4)
 * @param {Object} country 
 */
const addCountryToPlayground = (country) => {
  if (state.comparedCountries.some(c => c.cca3 === country.cca3)) {
    showToast('Already Selected', `${country.name.common} is already active.`, 'info');
    return;
  }

  if (state.comparedCountries.length >= 4) {
    showToast('Dashboard Limit Reached', 'You can compare a maximum of 4 countries side-by-side.', 'warning');
    return;
  }

  state.comparedCountries.push(country);
  updateDashboardUI();
  
  // Fetch capital weather in background and redraw
  fetchWeatherForCompared();
  
  // Trigger Canvas Confetti celebration as a visual delight!
  if (state.comparedCountries.length === 4) {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00f2fe', '#6366f1', '#10b981']
    });
    showToast('Playground Full!', 'Ultimate visual scorecard analysis generated.', 'success');
  } else {
    showToast('Country Added', `${country.name.common} added to scorecard.`, 'success');
  }
};

/**
 * Remove country from playground
 * @param {string} cca3 
 */
const removeCountryFromPlayground = (cca3) => {
  state.comparedCountries = state.comparedCountries.filter(c => c.cca3 !== cca3);
  updateDashboardUI();
  showToast('Removed', 'Country removed from scorecard.', 'info');
};

/* ==========================================================================
   INITIALIZATION & MAIN FETCH LIFECYCLE
   ========================================================================== */

/**
 * Robust Initial Fetch of Global Countries and Exchange Rates
 */
const initApplicationData = async () => {
  renderSkeletonLoaders(3); // Start with skeleton loaders in playground
  
  const controller = new AbortController();
  state.activeAbortController = controller;
  toggleRequestLoadingState(true);

  try {
    // 1. Fetch Countries
    const countries = await fetchAllCountries(controller.signal);
    
    // Clean up input sorting
    state.allCountries = countries.sort((a, b) => a.name.common.localeCompare(b.name.common));
    updateFilterCountsDisplay();
    
    // 2. Fetch Exchange Rates
    const rates = await fetchExchangeRates(controller.signal);
    state.exchangeRates = rates;

    // Check if aborted in flight
    if (!controller.signal.aborted) {
      showToast('Dashboard Initialized', 'Public REST Countries and Exchange rate databases loaded successfully.', 'success');
      
      // Load standard starting countries for immediate user wow factor (e.g. USA and Japan)
      const starterCodes = ['USA', 'JPN'];
      const starters = state.allCountries.filter(c => starterCodes.includes(c.cca3));
      starters.forEach(c => state.comparedCountries.push(c));
      
      updateDashboardUI();
      fetchWeatherForCompared();
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      showToast('Init Aborted', 'Initial data downloads were interrupted by user abort.', 'warning');
    } else {
      showToast('Critical Init Error', 'Failed to fetch real-time APIs. GeoPulse has enabled High-Fidelity Mock database.', 'error', 8000);
      
      // Local recovery
      state.allCountries = mockCountries;
      state.exchangeRates = mockRates;
      updateFilterCountsDisplay();
      
      // Load starter mocks
      const starterCodes = ['USA', 'JPN'];
      const starters = state.allCountries.filter(c => starterCodes.includes(c.cca3));
      starters.forEach(c => state.comparedCountries.push(c));
      
      updateDashboardUI();
      fetchWeatherForCompared();
    }
  } finally {
    if (state.activeAbortController === controller) {
      toggleRequestLoadingState(false);
      state.activeAbortController = null;
    }
  }
};

/**
 * Configure DOM Event Listeners
 */
const bindEventListeners = () => {
  // Search debouncing logic
  const searchInput = document.getElementById('country-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      
      if (searchDebounceTimeout) {
        clearTimeout(searchDebounceTimeout);
      }
      
      searchDebounceTimeout = setTimeout(() => {
        updateSearchSuggestions(val);
      }, 300); // 300ms debounce
    });

    // Close suggestions box when clicking outside
    document.addEventListener('click', (e) => {
      const container = document.getElementById('search-suggestions');
      if (container && !container.contains(e.target) && e.target !== searchInput) {
        container.style.display = 'none';
      }
    });

    // Show suggestions on click focus if input is populated
    searchInput.addEventListener('focus', (e) => {
      updateSearchSuggestions(e.target.value);
    });
  }

  // Clear search input button
  const clearSearchBtn = document.getElementById('clear-search-btn');
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      updateSearchSuggestions('');
    });
  }

  // Sidebar Filter Listeners
  const filterInputs = document.querySelectorAll('.region-filter, input[name="landlocked-filter"]');
  filterInputs.forEach(input => {
    input.addEventListener('change', () => {
      updateFilterCountsDisplay();
      if (searchInput) updateSearchSuggestions(searchInput.value);
    });
  });

  // Range Slider label updates & updates display counts
  const popMinInput = document.getElementById('population-min');
  const popMinLabel = document.getElementById('population-min-label');
  if (popMinInput && popMinLabel) {
    popMinInput.addEventListener('input', (e) => {
      popMinLabel.textContent = formatNumber(parseInt(e.target.value, 10));
      updateFilterCountsDisplay();
      if (searchInput) updateSearchSuggestions(searchInput.value);
    });
  }

  const popMaxInput = document.getElementById('population-max');
  const popMaxLabel = document.getElementById('population-max-label');
  if (popMaxInput && popMaxLabel) {
    popMaxInput.addEventListener('input', (e) => {
      popMaxLabel.textContent = formatNumber(parseInt(e.target.value, 10));
      updateFilterCountsDisplay();
      if (searchInput) updateSearchSuggestions(searchInput.value);
    });
  }

  const giniSlider = document.getElementById('gini-slider');
  const giniLabel = document.getElementById('gini-label');
  if (giniSlider && giniLabel) {
    giniSlider.addEventListener('input', (e) => {
      const score = parseInt(e.target.value, 10);
      giniLabel.textContent = score === 70 ? 'Any' : `< ${score}`;
      updateFilterCountsDisplay();
      if (searchInput) updateSearchSuggestions(searchInput.value);
    });
  }

  // Reset Filters Link button
  const resetFiltersBtn = document.getElementById('reset-filters-btn');
  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      const regionFilters = document.querySelectorAll('.region-filter');
      regionFilters.forEach(f => f.checked = true);

      if (popMinInput) {
        popMinInput.value = 0;
        if (popMinLabel) popMinLabel.textContent = '0';
      }

      if (popMaxInput) {
        popMaxInput.value = 1.5e9;
        if (popMaxLabel) popMaxLabel.textContent = '1.5B';
      }

      if (giniSlider) {
        giniSlider.value = 70;
        if (giniLabel) giniLabel.textContent = 'Any';
      }

      const defaultRadio = document.querySelector('input[name="landlocked-filter"][value="any"]');
      if (defaultRadio) defaultRadio.checked = true;

      updateFilterCountsDisplay();
      if (searchInput) updateSearchSuggestions(searchInput.value);
      showToast('Filters Reset', 'Demographic and geographic filter limits restored.', 'info');
    });
  }

  // Quick Action: Compare Random
  const randomCompareBtn = document.getElementById('random-compare-btn');
  const emptyStateRandomBtn = document.getElementById('empty-state-random-btn');
  const handleRandomCompare = () => {
    const filteredPool = getFilteredCountries();
    
    if (filteredPool.length < 2) {
      showToast('Too Few Matches', 'Reset filters to allow larger random selections.', 'warning');
      return;
    }

    state.comparedCountries = [];
    
    // Choose randomly 2 to 4 countries
    const countToPick = Math.min(Math.floor(Math.random() * 3) + 2, filteredPool.length);
    const shuffled = [...filteredPool].sort(() => 0.5 - Math.random());
    
    for (let i = 0; i < countToPick; i++) {
      state.comparedCountries.push(shuffled[i]);
    }

    updateDashboardUI();
    fetchWeatherForCompared();
    showToast('Randomized Playground', `Scorecard loaded with ${countToPick} random filtered nations.`, 'info');
  };

  if (randomCompareBtn) randomCompareBtn.addEventListener('click', handleRandomCompare);
  if (emptyStateRandomBtn) emptyStateRandomBtn.addEventListener('click', handleRandomCompare);

  // Quick Action: Clear All
  const clearAllBtn = document.getElementById('clear-all-btn');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      state.comparedCountries = [];
      updateDashboardUI();
      showToast('Playground Cleared', 'Comparison scorecard is now empty.', 'info');
    });
  }

  // Currency Converter Inputs
  const sourceValInput = document.getElementById('currency-source-val');
  const sourceSelect = document.getElementById('currency-source-select');
  if (sourceValInput) {
    sourceValInput.addEventListener('input', () => {
      const amount = parseFloat(sourceValInput.value) || 0;
      const baseCurr = sourceSelect ? sourceSelect.value : 'USD';
      renderCurrencyMatrix(state.comparedCountries, state.exchangeRates, amount, baseCurr);
    });
  }

  if (sourceSelect) {
    sourceSelect.addEventListener('change', () => {
      const amount = sourceValInput ? parseFloat(sourceValInput.value) || 0 : 100;
      const baseCurr = sourceSelect.value;
      renderCurrencyMatrix(state.comparedCountries, state.exchangeRates, amount, baseCurr);
    });
  }

  // --- Resilience Diagnostics Bindings ---

  // Force Failure switch
  const forceFailureToggle = document.getElementById('toggle-force-failure');
  if (forceFailureToggle) {
    forceFailureToggle.addEventListener('change', (e) => {
      apiSettings.forceFailure = e.target.checked;
      if (apiSettings.forceFailure) {
        showToast('Diagnostic Mode', 'Forced 500 error activated. Subsequent live calls will fail.', 'error');
      } else {
        showToast('Diagnostic Mode', 'Forced 500 error deactivated.', 'info');
      }
    });
  }

  // Force Offline switch
  const forceOfflineToggle = document.getElementById('toggle-offline-mode');
  if (forceOfflineToggle) {
    forceOfflineToggle.addEventListener('change', (e) => {
      apiSettings.offlineMode = e.target.checked;
      if (apiSettings.offlineMode) {
        showToast('Offline Mode Active', 'Simulated offline status enabled. Subsequent calls will fail.', 'warning');
      } else {
        showToast('Online Mode Restored', 'Simulated offline status disabled.', 'info');
      }
    });
  }

  // Simulate Slow Connection switch
  const slowConnectionToggle = document.getElementById('toggle-slow-network');
  if (slowConnectionToggle) {
    slowConnectionToggle.addEventListener('change', (e) => {
      apiSettings.simulateLatency = e.target.checked;
      if (apiSettings.simulateLatency) {
        showToast('Latency Injection Enabled', 'Subsequent API fetches will include a simulated 3s delay.', 'info');
      } else {
        showToast('Latency Injection Disabled', 'High latency delay deactivated.', 'info');
      }
    });
  }

  // Cancel / Abort active fetch request
  const cancelFetchBtn = document.getElementById('cancel-fetch-btn');
  if (cancelFetchBtn) {
    cancelFetchBtn.addEventListener('click', () => {
      if (state.activeAbortController) {
        state.activeAbortController.abort();
        showToast('Cancellation Requested', 'Active network request cancelled by client.', 'warning');
      }
    });
  }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  bindEventListeners();
  initApplicationData();
});
