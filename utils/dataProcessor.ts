import type { OpenMeteoResponse, MonthlyData, QuarterlyData } from '../types';

export const processWeatherData = (apiData: OpenMeteoResponse): MonthlyData[] => {
  // Use a map to store aggregates, keyed by "YYYY-MM" to handle multiple years
  const monthlyAggregates: { [key: string]: { temps: number[]; precips: number[]; year: number; monthIndex: number } } = {};
  
  const monthNames = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

  apiData.daily.time.forEach((dateStr, index) => {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const monthIndex = date.getMonth(); // 0-11
    const monthKey = `${year}-${String(monthIndex).padStart(2, '0')}`;

    if (!monthlyAggregates[monthKey]) {
      monthlyAggregates[monthKey] = { temps: [], precips: [], year, monthIndex };
    }

    const temp = apiData.daily.temperature_2m_mean[index];
    const precip = apiData.daily.precipitation_sum[index];

    if (temp !== null) {
      monthlyAggregates[monthKey].temps.push(temp);
    }
    if (precip !== null) {
      monthlyAggregates[monthKey].precips.push(precip);
    }
  });

  // Sort keys chronologically (e.g., "2023-00", "2023-01", ...)
  const sortedKeys = Object.keys(monthlyAggregates).sort();

  const result: MonthlyData[] = sortedKeys.map(key => {
    const data = monthlyAggregates[key];
    
    const avgTemperature = data.temps.length > 0
      ? data.temps.reduce((sum, temp) => sum + temp, 0) / data.temps.length
      : 0;
    const totalPrecipitation = data.precips.reduce((sum, precip) => sum + precip, 0);

    return {
      month: `${monthNames[data.monthIndex]} ${data.year}`, // e.g., "Ocak 2023"
      avgTemperature: parseFloat(avgTemperature.toFixed(2)),
      totalPrecipitation: parseFloat(totalPrecipitation.toFixed(2)),
    };
  });
  
  return result;
};

export const processQuarterlyData = (apiData: OpenMeteoResponse): QuarterlyData[] => {
  const quarterlyAggregates: { [key: string]: { temps: number[]; precips: number[]; year: number; quarter: number } } = {};
  
  apiData.daily.time.forEach((dateStr, index) => {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const monthIndex = date.getMonth(); // 0-11
    const quarter = Math.floor(monthIndex / 3) + 1; // 1, 2, 3, 4
    
    const quarterKey = `${year}-Q${quarter}`;

    if (!quarterlyAggregates[quarterKey]) {
      quarterlyAggregates[quarterKey] = { temps: [], precips: [], year, quarter };
    }

    const temp = apiData.daily.temperature_2m_mean[index];
    const precip = apiData.daily.precipitation_sum[index];

    if (temp !== null) {
      quarterlyAggregates[quarterKey].temps.push(temp);
    }
    if (precip !== null) {
      quarterlyAggregates[quarterKey].precips.push(precip);
    }
  });

  const sortedKeys = Object.keys(quarterlyAggregates).sort();

  const result: QuarterlyData[] = sortedKeys.map(key => {
    const data = quarterlyAggregates[key];
    
    const avgTemperature = data.temps.length > 0
      ? data.temps.reduce((sum, temp) => sum + temp, 0) / data.temps.length
      : 0;
    const totalPrecipitation = data.precips.reduce((sum, precip) => sum + precip, 0);

    return {
      quarter: `${data.year} Q${data.quarter}`, 
      avgTemperature: parseFloat(avgTemperature.toFixed(2)),
      totalPrecipitation: parseFloat(totalPrecipitation.toFixed(2)),
    };
  });
  
  return result;
};

export const convertToCSV = (data: MonthlyData[]): string => {
  const headers = ['Ay', 'Ortalama Sıcaklık (°C)', 'Toplam Yağış (mm)'];
  const rows = data.map(row => 
    // Quote the month field to handle potential special characters in the future
    [`"${row.month}"`, row.avgTemperature, row.totalPrecipitation].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
};

export const convertQuarterlyToCSV = (data: QuarterlyData[]): string => {
  const headers = ['Çeyrek', 'Ortalama Sıcaklık (°C)', 'Toplam Yağış (mm)'];
  const rows = data.map(row => 
    [`"${row.quarter}"`, row.avgTemperature, row.totalPrecipitation].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
};
