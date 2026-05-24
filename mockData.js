/**
 * GeoPulse High-Fidelity Mock Data Fallback Database
 * Matches the schema of REST Countries API v3.1, Open-Meteo API, and ExchangeRate-API
 */

export const mockCountries = [
  {
    name: {
      common: "United States",
      official: "United States of America",
      nativeName: {
        eng: {
          official: "United States of America",
          common: "United States"
        }
      }
    },
    cca3: "USA",
    capital: ["Washington, D.C."],
    capitalInfo: {
      latlng: [38.89, -77.03]
    },
    region: "Americas",
    subregion: "North America",
    languages: {
      eng: "English"
    },
    currencies: {
      USD: {
        name: "United States dollar",
        symbol: "$"
      }
    },
    population: 331002651,
    area: 9833517,
    flags: {
      png: "https://flagcdn.com/w320/us.png",
      svg: "https://flagcdn.com/design/us.svg",
      alt: "The flag of the United States of America is composed of thirteen equal horizontal stripes of red alternating with white, with a blue rectangle in the canton bearing fifty small white five-pointed stars arranged in nine offset horizontal rows."
    },
    gini: {
      "2018": 41.4
    },
    timezones: ["UTC-05:00"],
    borders: ["CAN", "MEX"],
    landlocked: false
  },
  {
    name: {
      common: "Japan",
      official: "Japan",
      nativeName: {
        jpn: {
          official: "日本国",
          common: "日本"
        }
      }
    },
    cca3: "JPN",
    capital: ["Tokyo"],
    capitalInfo: {
      latlng: [35.69, 139.69]
    },
    region: "Asia",
    subregion: "Eastern Asia",
    languages: {
      jpn: "Japanese"
    },
    currencies: {
      JPY: {
        name: "Japanese yen",
        symbol: "¥"
      }
    },
    population: 125836021,
    area: 377975,
    flags: {
      png: "https://flagcdn.com/w320/jp.png",
      svg: "https://flagcdn.com/design/jp.svg",
      alt: "The flag of Japan features a red circle, representing the sun, centered on a white field."
    },
    gini: {
      "2013": 32.9
    },
    timezones: ["UTC+09:00"],
    borders: [],
    landlocked: false
  },
  {
    name: {
      common: "Brazil",
      official: "Federative Republic of Brazil",
      nativeName: {
        por: {
          official: "República Federativa do Brasil",
          common: "Brasil"
        }
      }
    },
    cca3: "BRA",
    capital: ["Brasília"],
    capitalInfo: {
      latlng: [-15.78, -47.92]
    },
    region: "Americas",
    subregion: "South America",
    languages: {
      por: "Portuguese"
    },
    currencies: {
      BRL: {
        name: "Brazilian real",
        symbol: "R$"
      }
    },
    population: 212559409,
    area: 8515767,
    flags: {
      png: "https://flagcdn.com/w320/br.png",
      svg: "https://flagcdn.com/design/br.svg",
      alt: "The flag of Brazil has a yellow rhombus on a green field. In the center of the rhombus is a blue disk, depicting a starry sky spanned by a curved white band inscribed with the national motto 'Ordem e Progresso'."
    },
    gini: {
      "2019": 53.4
    },
    timezones: ["UTC-03:00"],
    borders: ["ARG", "BOL", "COL", "GUF", "GUY", "PRY", "PER", "SUR", "URY", "VEN"],
    landlocked: false
  },
  {
    name: {
      common: "Egypt",
      official: "Arab Republic of Egypt",
      nativeName: {
        ara: {
          official: "جمهورية مصر العربية",
          common: "مصر"
        }
      }
    },
    cca3: "EGY",
    capital: ["Cairo"],
    capitalInfo: {
      latlng: [30.05, 31.25]
    },
    region: "Africa",
    subregion: "Northern Africa",
    languages: {
      ara: "Arabic"
    },
    currencies: {
      EGP: {
        name: "Egyptian pound",
        symbol: "E£"
      }
    },
    population: 102334403,
    area: 1002450,
    flags: {
      png: "https://flagcdn.com/w320/eg.png",
      svg: "https://flagcdn.com/design/eg.svg",
      alt: "The flag of Egypt is a tricolor with three equal horizontal bands of red, white and black. In the center of the white band is the national emblem — the Eagle of Saladin."
    },
    gini: {
      "2017": 31.5
    },
    timezones: ["UTC+02:00"],
    borders: ["ISR", "LBY", "PSE", "SDN"],
    landlocked: false
  },
  {
    name: {
      common: "Germany",
      official: "Federal Republic of Germany",
      nativeName: {
        deu: {
          official: "Bundesrepublik Deutschland",
          common: "Deutschland"
        }
      }
    },
    cca3: "DEU",
    capital: ["Berlin"],
    capitalInfo: {
      latlng: [52.52, 13.4]
    },
    region: "Europe",
    subregion: "Western Europe",
    languages: {
      deu: "German"
    },
    currencies: {
      EUR: {
        name: "Euro",
        symbol: "€"
      }
    },
    population: 83240525,
    area: 357114,
    flags: {
      png: "https://flagcdn.com/w320/de.png",
      svg: "https://flagcdn.com/design/de.svg",
      alt: "The flag of Germany is a tricolor of three equal horizontal bands colored black, red and gold."
    },
    gini: {
      "2016": 31.9
    },
    timezones: ["UTC+01:00"],
    borders: ["AUT", "BEL", "CZE", "DNK", "FRA", "LUX", "NLD", "POL", "CHE"],
    landlocked: false
  },
  {
    name: {
      common: "Australia",
      official: "Commonwealth of Australia",
      nativeName: {
        eng: {
          official: "Commonwealth of Australia",
          common: "Australia"
        }
      }
    },
    cca3: "AUS",
    capital: ["Canberra"],
    capitalInfo: {
      latlng: [-35.27, 149.13]
    },
    region: "Oceania",
    subregion: "Australia and New Zealand",
    languages: {
      eng: "English"
    },
    currencies: {
      AUD: {
        name: "Australian dollar",
        symbol: "$"
      }
    },
    population: 25687041,
    area: 7692024,
    flags: {
      png: "https://flagcdn.com/w320/au.png",
      svg: "https://flagcdn.com/design/au.svg",
      alt: "The flag of Australia has a dark blue field. In the upper hoist canton is the Union Jack, below it is a large white seven-pointed star — the Commonwealth Star — and in the fly half is a representation of the Southern Cross constellation made up of five white stars."
    },
    gini: {
      "2014": 34.4
    },
    timezones: ["UTC+10:00"],
    borders: [],
    landlocked: false
  }
];

export const mockWeather = {
  "Washington, D.C.": {
    current_weather: {
      temperature: 21.5,
      windspeed: 12.5,
      weathercode: 1, // Mainly clear
      time: new Date().toISOString()
    }
  },
  "Tokyo": {
    current_weather: {
      temperature: 18.2,
      windspeed: 8.4,
      weathercode: 0, // Clear sky
      time: new Date().toISOString()
    }
  },
  "Brasília": {
    current_weather: {
      temperature: 26.0,
      windspeed: 15.1,
      weathercode: 3, // Overcast
      time: new Date().toISOString()
    }
  },
  "Cairo": {
    current_weather: {
      temperature: 32.4,
      windspeed: 19.3,
      weathercode: 0, // Clear sky
      time: new Date().toISOString()
    }
  },
  "Berlin": {
    current_weather: {
      temperature: 14.8,
      windspeed: 10.2,
      weathercode: 61, // Rain: Slight
      time: new Date().toISOString()
    }
  },
  "Canberra": {
    current_weather: {
      temperature: 9.5,
      windspeed: 6.7,
      weathercode: 2, // Partly cloudy
      time: new Date().toISOString()
    }
  }
};

export const mockRates = {
  base_code: "USD",
  rates: {
    USD: 1.0,
    JPY: 156.42,
    BRL: 5.15,
    EGP: 47.10,
    EUR: 0.92,
    AUD: 1.51,
    GBP: 0.79,
    CAD: 1.36,
    CHF: 0.91,
    CNY: 7.24,
    INR: 83.30
  },
  time_last_update_utc: new Date().toUTCString()
};
