/* Country currencies catalogue (W4, owner Dec 25, 2026): one
 * DISCOVERED capital-city point per major/world currency for the
 * globe currency layer + country zoom-up. Coordinates are
 * approximate capital-city locations (city-level, DISCOVERED —
 * never a precise address claim). No rate, GDP or earnings figure
 * is stored here: live values come keyless from Frankfurter (FX)
 * and the World Bank (indicators) in CountryZoomWindow, else
 * NO_DATA. `major` = shown in BOTH globe layer. Joins
 * capital-hub.ts CAPITAL_ASSETS by `code` where present. */
export interface CountryCurrency {
  code: string;
  country: string;
  /** World Bank country/aggregate code (EMU = euro area). */
  iso3: string;
  /** Approximate capital-city point, DISCOVERED city-level. */
  lat: number;
  lon: number;
  symbol: string;
  name: string;
  major: boolean;
}

/* [code, country, iso3, capitalLat, capitalLon, symbol, name, major] */
const ROWS: Array<[string, string, string, number, number, string, string, 0 | 1]> = [
  ['USD', 'United States', 'USA', 38.9, -77.04, '$', 'US Dollar', 1],
  ['EUR', 'Eurozone', 'EMU', 50.85, 4.35, '€', 'Euro', 1],
  ['GBP', 'United Kingdom', 'GBR', 51.51, -0.13, '£', 'British Pound', 1],
  ['JPY', 'Japan', 'JPN', 35.68, 139.69, '¥', 'Japanese Yen', 1],
  ['CNY', 'China', 'CHN', 39.9, 116.4, 'CN¥', 'Chinese Yuan', 1],
  ['CHF', 'Switzerland', 'CHE', 46.95, 7.45, 'CHF', 'Swiss Franc', 1],
  ['CAD', 'Canada', 'CAN', 45.42, -75.7, '$', 'Canadian Dollar', 1],
  ['AUD', 'Australia', 'AUS', -35.28, 149.13, '$', 'Australian Dollar', 1],
  ['NZD', 'New Zealand', 'NZL', -41.29, 174.78, '$', 'New Zealand Dollar', 1],
  ['INR', 'India', 'IND', 28.61, 77.21, '₹', 'Indian Rupee', 1],
  ['BRL', 'Brazil', 'BRA', -15.79, -47.88, 'R$', 'Brazilian Real', 1],
  ['MXN', 'Mexico', 'MEX', 19.43, -99.13, '$', 'Mexican Peso', 1],
  ['KRW', 'South Korea', 'KOR', 37.57, 126.98, '₩', 'South Korean Won', 1],
  ['ZAR', 'South Africa', 'ZAF', -25.75, 28.19, 'R', 'South African Rand', 1],
  ['SGD', 'Singapore', 'SGP', 1.35, 103.82, 'S$', 'Singapore Dollar', 1],
  ['HKD', 'Hong Kong', 'HKG', 22.32, 114.17, 'HK$', 'Hong Kong Dollar', 1],
  ['SEK', 'Sweden', 'SWE', 59.33, 18.07, 'kr', 'Swedish Krona', 1],
  ['NOK', 'Norway', 'NOR', 59.91, 10.75, 'kr', 'Norwegian Krone', 1],
  ['DKK', 'Denmark', 'DNK', 55.68, 12.57, 'kr', 'Danish Krone', 0],
  ['PLN', 'Poland', 'POL', 52.23, 21.01, 'zł', 'Polish Zloty', 0],
  ['CZK', 'Czechia', 'CZE', 50.08, 14.44, 'Kč', 'Czech Koruna', 0],
  ['HUF', 'Hungary', 'HUN', 47.5, 19.04, 'Ft', 'Hungarian Forint', 0],
  ['RON', 'Romania', 'ROU', 44.43, 26.1, 'lei', 'Romanian Leu', 0],
  ['ISK', 'Iceland', 'ISL', 64.15, -21.94, 'kr', 'Icelandic Krona', 0],
  ['TRY', 'Türkiye', 'TUR', 39.93, 32.86, '₺', 'Turkish Lira', 0],
  ['RUB', 'Russia', 'RUS', 55.76, 37.62, '₽', 'Russian Ruble', 0],
  ['UAH', 'Ukraine', 'UKR', 50.45, 30.52, '₴', 'Ukrainian Hryvnia', 0],
  ['ILS', 'Israel', 'ISR', 31.77, 35.21, '₪', 'Israeli Shekel', 0],
  ['AED', 'United Arab Emirates', 'ARE', 24.45, 54.38, 'د.إ', 'UAE Dirham', 0],
  ['SAR', 'Saudi Arabia', 'SAU', 24.71, 46.68, 'SR', 'Saudi Riyal', 0],
  ['QAR', 'Qatar', 'QAT', 25.29, 51.53, 'QR', 'Qatari Riyal', 0],
  ['KWD', 'Kuwait', 'KWT', 29.38, 47.99, 'KD', 'Kuwaiti Dinar', 0],
  ['EGP', 'Egypt', 'EGY', 30.04, 31.24, 'E£', 'Egyptian Pound', 0],
  ['NGN', 'Nigeria', 'NGA', 9.06, 7.49, '₦', 'Nigerian Naira', 0],
  ['KES', 'Kenya', 'KEN', -1.29, 36.82, 'KSh', 'Kenyan Shilling', 0],
  ['MAD', 'Morocco', 'MAR', 34.02, -6.84, 'MAD', 'Moroccan Dirham', 0],
  ['GHS', 'Ghana', 'GHA', 5.6, -0.19, 'GH₵', 'Ghanaian Cedi', 0],
  ['TWD', 'Taiwan', 'TWN', 25.03, 121.57, 'NT$', 'Taiwan Dollar', 0],
  ['THB', 'Thailand', 'THA', 13.76, 100.5, '฿', 'Thai Baht', 0],
  ['IDR', 'Indonesia', 'IDN', -6.2, 106.85, 'Rp', 'Indonesian Rupiah', 0],
  ['MYR', 'Malaysia', 'MYS', 3.14, 101.69, 'RM', 'Malaysian Ringgit', 0],
  ['PHP', 'Philippines', 'PHL', 14.6, 120.98, '₱', 'Philippine Peso', 0],
  ['VND', 'Vietnam', 'VNM', 21.03, 105.85, '₫', 'Vietnamese Dong', 0],
  ['PKR', 'Pakistan', 'PAK', 33.72, 73.04, 'Rs', 'Pakistani Rupee', 0],
  ['BDT', 'Bangladesh', 'BGD', 23.81, 90.41, '৳', 'Bangladeshi Taka', 0],
  ['LKR', 'Sri Lanka', 'LKA', 6.93, 79.86, 'Rs', 'Sri Lankan Rupee', 0],
  ['ARS', 'Argentina', 'ARG', -34.6, -58.38, '$', 'Argentine Peso', 0],
  ['CLP', 'Chile', 'CHL', -33.45, -70.67, '$', 'Chilean Peso', 0],
  ['COP', 'Colombia', 'COL', 4.71, -74.07, '$', 'Colombian Peso', 0],
  ['PEN', 'Peru', 'PER', -12.05, -77.04, 'S/', 'Peruvian Sol', 0],
];

export const COUNTRY_CURRENCIES: CountryCurrency[] = ROWS.map(
  ([code, country, iso3, lat, lon, symbol, name, major]) => ({
    code, country, iso3, lat, lon, symbol, name, major: major === 1,
  }),
);

export function currencyByCode(code: string): CountryCurrency | null {
  return COUNTRY_CURRENCIES.find((c) => c.code === code.toUpperCase()) ?? null;
}
