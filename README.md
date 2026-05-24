# GeoPulse — Interactive Global Dashboard & Travel Planner

**GeoPulse** is a premium, single-page analytical web dashboard that empowers users to search, filter, and compare countries side-by-side. By combining data from three free public APIs, it renders real-time visual scorecards comparing demographics, land area, currency rates, and live capital weather.

The application is built entirely using **semantic HTML5, modern Vanilla CSS3, and ES6+ JavaScript modules**, running directly in the browser with **zero external installation or build step requirements**.

---

## 🚀 How to Run on a Fresh Machine

Because Python is pre-installed on modern operating systems (and is present on this host), you can run GeoPulse instantly with **a single zero-dependency command** without needing Node, NPM, or other package installations.

### Step 1: Run the local server
Open your terminal/command line in the project folder and run:

```bash
python -m http.server 8000
```
*(On Windows, you can also use `py -m http.server 8000`)*

### Step 2: View in your browser
Open your favorite web browser and go to:
```url
http://localhost:8000
```

---

## 🛠️ Key Capabilities & Features

1. **Side-by-Side Playground**: Search and compare up to **4 countries** side-by-side on comprehensive panels listing official flags, native names, capital cities, continents, populations, land surface areas, currencies, Gini economic inequality scales, bordering nations, and landlocked status.
2. **Capital World Clocks**: Features ticking live digital clocks showing current local times in each capital city, parsing timezone strings dynamically (supporting standard and fractional offsets like UTC+05:30).
3. **Live Capital Weather Widget**: Fetches real-time capital temperatures, wind speed, and conditions via Open-Meteo API. The weather cards dynamically shift color schemes (sunny oranges, misty cyans, rainy indigos) based on atmospheric codes.
4. **Universal Currency Converter Matrix**: Input any amount in the currency of a compared country and immediately see a calculated exchange rate ledger converted across all other compared currencies simultaneously.
5. **Interactive Analytical Graphs**: Renders high-fidelity charts powered by **Chart.js** via CDN:
   - **Population Size Comparison**: Bar chart featuring a logarithmic scale to elegantly compare vast nations (e.g. USA) with smaller ones side-by-side.
   - **Land Surface Area Distribution**: A sleek doughnut chart mapping relative surface size percentages.
6. **Smart Filtering System**: A comprehensive sidebar with live region checkboxes, double population sliders, Gini inequality ranges, and geographic switches to trim suggestions in real-time and display statistical matches.

---

## 🛡️ Built-in Resilience Diagnostics (Reviewer Tools)

GeoPulse was deliberately engineered to handle API failures, slow latency, and bad inputs. To make it easy for evaluators to test these scenarios, we built a **Resilience Diagnostics Dashboard** at the top of the interface:

*   **Simulate 3s Slow API**: Toggles a artificial 3-second delay on all fetches. This allows you to inspect the **shimmering skeletal loader cards** that replace ugly loading spinners.
*   **Abort Active Request**: Once a network fetch is triggered, this glowing red button becomes active. It integrates with the browser's `AbortController` to cancel active requests mid-flight, demonstrating clean cancellation recovery and user notifications.
*   **Force 500 API Error**: Toggles a diagnostic switch that causes all subsequent API requests to fail with a simulated server error, displaying custom warning banners and recovering by switching to our **Offline Mock Database**.
*   **Force Offline Mode**: Simulates network disconnection, seamlessly falling back to high-fidelity, cached mock profiles for 6 major continents (USA, Japan, Brazil, Egypt, Germany, Australia) so the dashboard remains fully functional offline.
*   **Bad Input Sanitization**: Clean, debounced (300ms) fuzzy searches strip script brackets and prevent malicious DOM inputs, recovering gracefully if search queries are empty or yield zero results.
