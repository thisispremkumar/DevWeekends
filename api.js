/**
 * GeoPulse API Service Module
 * Handles all remote data fetching for REST Countries, Open-Meteo, and Exchange Rates.
 * Fully supports request cancellation, latency injection, and offline fallback mechanisms.
 */

import { mockCountries, mockWeather, mockRates } from './mockData.js';

// App state settings (mutated by developer / reviewer options)
export const apiSettings = {
  simulateLatency: false,
  latencyMs: 3000,
  forceFailure: false,
  offlineMode: false
};

/**
 * Helper to simulate network latency if enabled
 * @param {AbortSignal} [signal] 
 * @returns {Promise<void>}
 */
const handleLatency = async (signal) => {
  if (apiSettings.simulateLatency && apiSettings.latencyMs > 0) {
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        resolve();
      }, apiSettings.latencyMs);

      if (signal) {
        signal.addEventListener('abort', () => {
          clearTimeout(timeoutId);
          reject(new DOMException('Aborted', 'AbortError'));
        });
      }
    });
  }
};

/**
 * Generic fetch wrapper with cancellation, delay simulation, and failure forcing
 * @param {string} url 
 * @param {RequestInit} [init] 
 * @returns {Promise<Response>}
 */
const resilientFetch = async (url, init = {}) => {
  const signal = init.signal;

  // 1. Force Failure check
  if (apiSettings.forceFailure) {
    throw new Error("Forced API Failure: Diagnostic mode triggered. Server returned 500 Internal Server Error.");
  }

  // 2. Offline Mode check
  if (apiSettings.offlineMode || !navigator.onLine) {
    throw new Error("Offline Error: Network is unreachable or developer forced Offline Mode.");
  }

  // 3. Latency simulation
  await handleLatency(signal);

  // 4. Perform actual fetch
  try {
    const response = await fetch(url, init);
    if (!response.ok) {
      throw new Error(`HTTP Error! Status: ${response.status} - ${response.statusText}`);
    }
    return response;
  } catch (error) {
    if (error.name === 'AbortError') {
      console.warn(`Fetch aborted for URL: ${url}`);
      throw error; // Let caller handle abort explicitly
    }
    console.error(`Fetch failed for URL: ${url}. Error: ${error.message}`);
    throw error;
  }
};

/**
 * Fetch all countries
 * @param {AbortSignal} [signal] 
 * @returns {Promise<Array>}
 */
export const fetchAllCountries = async (signal) => {
  const url = 'https://restcountries.com/v3.1/all?fields=name,cca3,capital,capitalInfo,region,subregion,languages,currencies,population,area,flags,gini,timezones,borders,landlocked';
  
  try {
    const response = await resilientFetch(url, { signal });
    const data = await response.json();
    console.log(`Successfully fetched ${data.length} countries from REST Countries API.`);
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    console.warn("REST Countries API failed. Falling back to offline high-fidelity mock countries.");
    return mockCountries;
  }
};

/**
 * Fetch weather for a capital city using coordinates
 * @param {string} capitalName 
 * @param {number} lat 
 * @param {number} lng 
 * @param {AbortSignal} [signal] 
 * @returns {Promise<Object>}
 */
export const fetchCapitalWeather = async (capitalName, lat, lng, signal) => {
  if (lat === undefined || lng === undefined) {
    throw new Error("Invalid Coordinates: Cannot fetch weather without latitude and longitude.");
  }
  
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`;
  
  try {
    const response = await resilientFetch(url, { signal });
    const data = await response.json();
    console.log(`Successfully fetched live weather for capital: ${capitalName}`);
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    console.warn(`Weather API failed for ${capitalName}. Falling back to offline mock weather.`);
    // Return matching mock weather or a reasonable default
    return mockWeather[capitalName] || {
      current_weather: {
        temperature: 20.0,
        windspeed: 10.0,
        weathercode: 0, // Clear
        time: new Date().toISOString()
      },
      isOfflineMock: true
    };
  }
};

/**
 * Fetch currency exchange rates relative to USD
 * @param {AbortSignal} [signal] 
 * @returns {Promise<Object>}
 */
export const fetchExchangeRates = async (signal) => {
  const url = 'https://open.er-api.com/v6/latest/USD';
  
  try {
    const response = await resilientFetch(url, { signal });
    const data = await response.json();
    console.log("Successfully fetched exchange rates from ExchangeRate-API.");
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    console.warn("Exchange Rate API failed. Falling back to offline mock rates.");
    return mockRates;
  }
};
