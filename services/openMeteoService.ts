import type { OpenMeteoResponse } from '../types';

export const fetchWeatherData = async (startDate: string, endDate: string): Promise<OpenMeteoResponse> => {
  // Use the archive API for long-term historical data
  const API_URL = `https://archive-api.open-meteo.com/v1/archive?latitude=35.1753&longitude=33.3642&start_date=${startDate}&end_date=${endDate}&daily=precipitation_sum,temperature_2m_mean&timezone=auto`;

  const response = await fetch(API_URL);

  if (!response.ok) {
    let errorBody = 'API yanıtından hata metni okunamadı.';
    try {
        errorBody = await response.text();
    } catch (e) {
        // Ignore if reading body fails
    }
    throw new Error(`Hava durumu verileri alınamadı. Durum: ${response.status}. Detaylar: ${errorBody}`);
  }

  const data: OpenMeteoResponse = await response.json();
  return data;
};
