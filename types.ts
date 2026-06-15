
export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  daily_units: {
    time: string;
    precipitation_sum: string;
    temperature_2m_mean: string;
  };
  daily: {
    time: string[];
    precipitation_sum: (number | null)[];
    temperature_2m_mean: (number | null)[];
  };
}

export interface MonthlyData {
  month: string;
  avgTemperature: number;
  totalPrecipitation: number;
}

export interface QuarterlyData {
  quarter: string;
  avgTemperature: number;
  totalPrecipitation: number;
}
