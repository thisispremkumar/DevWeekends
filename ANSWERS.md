# Technical Assessment Answers — GeoPulse

This document provides detailed answers to the 5 assessment questions for the **GeoPulse — Interactive Global Dashboard & Travel Planner** submission.

---

## 1. How to Run

GeoPulse runs with **zero dependencies or configuration steps** on any fresh machine. 

Since Python is installed on this environment, follow these steps:

1.  **Open your terminal** in the root of the project directory.
2.  **Start the HTTP server** using Python's built-in module:
    ```bash
    python -m http.server 8000
    ```
    *(On Windows, you can also execute: `py -m http.server 8000`)*
3.  **Launch the app**: Open your browser and navigate to:
    ```url
    http://localhost:8000
    ```
4.  **No API Keys Required**: All integrated APIs (REST Countries, Open-Meteo, and Open Exchange Rates) are public and free, allowing immediate functionality out of the box.

---

## 2. Stack Choice

### Why this stack?
We chose a web stack of **pure semantic HTML5, modern Vanilla CSS3, and ES6+ JavaScript modules**, served over a simple Python HTTP server, with CDN imports for Chart.js and Canvas-Confetti.

*   **Zero Compile/Build Barrier**: A fresh machine might not have Node.js installed or configured in the environment path (which was exactly the case in this host's shell). By avoiding frameworks like React/Next.js/Svelte, we guarantee the reviewer can run the app instantly without fighting `npm install` failures or version conflicts.
*   **High-Fidelity CSS Performance**: Using modern Vanilla CSS (with CSS variables, keyframe animations, and `backdrop-filter` blurs) gives us complete control over high-end glassmorphic transitions and floating background glow effects. It achieves a premium look with a tiny footprint.
*   **Highly Extensible ES Modules**: Standard browser `import`/`export` keywords allow us to maintain a clean MVC architecture (separating raw mocks, API fetches, UI rendering, and the main controller) without a bundler like Webpack or Vite.

### What would have been a worse choice and why?
A worse choice would have been a **React Single Page App built via Next.js or Create-React-App, styled with Tailwind CSS**.
*   **Fragile Runtime Dependencies**: Building a Next.js or React-Vite application requires a working Node.js runtime and an enormous `node_modules` tree (hundreds of megabytes). On a fresh machine lacking Node in the environment PATH, this project would crash before even rendering a page, demanding tedious manual environment configuration from the reviewer.
*   **Tailwind Constraints**: Tailwind’s utility-first approach makes complex glassmorphism borders and custom orbital keyframe floats incredibly cluttered and verbose in inline HTML, reducing styling readability.

---

## 3. One Real Edge Case

### Timezone String Parsing & Rollover for Capital Clocks
*   **File and Line Location**: [ui.js:L245-L271](file:///c:/Users/premm/Desktop/Projects/DevWeekends/ui.js#L245-L271) inside `getCapitalClockTime()`.

### The Edge Case
The REST Countries API represents country timezones in various string formats, such as:
1.  `"UTC"` (Greenwich)
2.  `"UTC+09:00"` (Tokyo, Japan)
3.  `"UTC-05:00"` (Washington D.C., USA)
4.  `"UTC+09:30"` (Canberra/Adelaide, Australia - a fractional offset)
5.  `"UTC+05:30"` (New Delhi, India - another fractional offset)

### What would happen without this handling?
If we simply parsed the timezone string as an integer (e.g. using `parseInt("UTC+09:30")` which yields `9`), or directly modified the local clock's hours, the clocks would:
1.  **Fail on fractional offsets**: India's and Australia's clocks would be off by exactly 30 minutes, violating geographic accuracy.
2.  **Date/Midnight rollover bugs**: Simply adding hours to `new Date().getHours()` causes hours to exceed `23` or drop below `0` during calendar date rollovers, causing invalid clock readouts (e.g. `26:42:00` or `-02:30:00`).
3.  **Crash on raw "UTC"**: Parsing `"UTC"` as an offset would yield `NaN`, crashing the ticking interval.

### How our code handles it correctly:
Our implementation:
*   Extracts the local browser offset and calculates a stable, rollover-safe **UTC Epoch Millisecond value** (`utcMs`).
*   Uses a strict regex to capture the offset sign (`+` or `-`), the hours, and the minutes.
*   Converts this offset directly into milliseconds: `sign * (hours * 3600000 + minutes * 60000)`.
*   Instantiates a fresh date object `new Date(utcMs + offsetMs)` which naturally handles month, date, and hour rollovers, displaying accurate fractional times for any nation.

---

## 4. AI Usage

### Where AI was used:
1.  **Data Modeling**: We used the AI to generate the high-fidelity mock database in `mockData.js`, asking it to replicate the nested REST Countries schema (demographics, currencies, flags) for six distinct continents.
2.  **Design and Tokenization**: We asked the AI to write a Vanilla CSS styling system in `style.css` featuring variables, floating glass frosted cards, and keyframe-shimmering skeletons.
3.  **Search Logic**: We asked the AI to implement the debounced autocomplete suggestor in `app.js`, checking against sidebar filters.

### What we changed about the AI output and why:
*   **The Component**: `api.js` (Lines 69-74, 98-100) and `app.js` (Lines 53-65) - network request cancellation.
*   **What was changed**: The initial AI code proposed a generic `try/catch` wrapper for fetching weather that automatically fell back to the mock weather database on *any* caught error.
*   **Why we changed it**: This caused a major logical bug: when a user clicked the "Abort Active Request" button (which fires `AbortController.abort()`), the browser threw a standard `AbortError`. The AI's generic catch block intercepted this `AbortError` and immediately rendered the mock offline weather instead of canceling.
*   **The Fix**: We updated the catch blocks in both `api.js` and `app.js` to explicitly check:
    ```javascript
    if (error.name === 'AbortError') {
      throw error; // Propagate the abort upwards
    }
    ```
    This allowed `app.js` to capture the cancellation, halt the skeleton loading cards, update the diagnostics status dot to a red "Aborted" indicator, and trigger an elegant warning toast: *"Live capital weather fetch was cancelled."* This ensures request cancellation functions as a first-class feature rather than a silent failure.

---

## 5. Honest Gap

### What is not good enough?
The **Universal Currency Converter** computes conversion values using a centralized base anchor (`USD`). 
Currently, the exchange rates are fetched as a single-pass USD ledger (`https://open.er-api.com/v6/latest/USD`). When a user changes the base currency to something other than USD (e.g. converting JPY to EUR), the conversion is calculated client-side by dividing the JPY rate by the EUR rate relative to USD.

While mathematically correct, this is a synthetic cross-rate calculation. It does not account for direct currency-pair trading spreads or real-world local market liquidity variations, which can lead to fractional discrepancies compared to bank-grade direct quotes.

### How we would fix it with another day:
If we had another day, we would:
1.  **Dynamic API Queries**: Modify the currency converter's event listener to fire a dynamic API call fetching rates relative to the *active selected base* code (e.g. `https://open.er-api.com/v6/latest/${selectedBaseCode}`) whenever the user swaps the base currency dropdown.
2.  **Caching Ledger with Expiration**: Implement a `localStorage` cache holding currency matrix responses, keyed by base code, with a **1-hour expiration timestamp**. This would ensure 100% authentic, direct pair quotes while preventing redundant network requests on user clicks.
