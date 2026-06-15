import React, { useState, useCallback, useMemo } from 'react';
import type { MonthlyData, QuarterlyData } from './types';
import { fetchWeatherData } from './services/openMeteoService';
import { processWeatherData, processQuarterlyData, convertToCSV, convertQuarterlyToCSV } from './utils/dataProcessor';
import { generateWeatherAnalysis } from './services/geminiService';
import WeatherDataTable from './components/WeatherDataTable';
import WeatherChart from './components/WeatherChart';
import LoadingSpinner from './components/LoadingSpinner';
import AnalysisCard from './components/AnalysisCard';

const CloudIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
  </svg>
);

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const App: React.FC = () => {
  const [weatherData, setWeatherData] = useState<MonthlyData[] | null>(null);
  const [quarterlyData, setQuarterlyData] = useState<QuarterlyData[] | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'table' | 'chart'>('table');
  const [granularity, setGranularity] = useState<'monthly' | 'quarterly'>('monthly');
  const [startDate, setStartDate] = useState<string>('2023-01-01');
  const [endDate, setEndDate] = useState<string>(getTodayDateString());

  const handleFetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setWeatherData(null);
    setQuarterlyData(null);
    setAnalysis(null);
    setView('table');

    if (new Date(startDate) > new Date(endDate)) {
        setError('Başlangıç tarihi bitiş tarihinden sonra olamaz.');
        setIsLoading(false);
        return;
    }

    try {
      const rawData = await fetchWeatherData(startDate, endDate);
      const processedData = processWeatherData(rawData);
      const processedQuarterly = processQuarterlyData(rawData);
      setWeatherData(processedData);
      setQuarterlyData(processedQuarterly);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen bir hata oluştu.');
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate]);
  
  const handleDownloadCSV = useCallback(() => {
    if (granularity === 'monthly' && weatherData) {
      const csvData = convertToCSV(weatherData);
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `lefkosa_hava_durumu_aylik_${startDate}_${endDate}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (granularity === 'quarterly' && quarterlyData) {
      const csvData = convertQuarterlyToCSV(quarterlyData);
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `lefkosa_hava_durumu_ceyrek_${startDate}_${endDate}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [weatherData, quarterlyData, granularity, startDate, endDate]);

  const handleAnalyzeData = useCallback(async () => {
    if (!weatherData) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      // We pass the monthly data to Gemini, as it has more detail to analyze.
      const analysisResult = await generateWeatherAnalysis(weatherData, startDate, endDate);
      setAnalysis(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? `Analiz başarısız: ${err.message}` : 'Bilinmeyen bir analiz hatası oluştu.');
      setAnalysis(null);
    } finally {
      setIsAnalyzing(false);
    }
  }, [weatherData, startDate, endDate]);

  const currentDisplayData = useMemo(() => {
    return granularity === 'quarterly' ? quarterlyData : weatherData;
  }, [granularity, weatherData, quarterlyData]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 shadow-2xl rounded-2xl overflow-hidden">
          <div className="p-8 md:p-12">
            <div className="flex flex-col items-center text-center">
              <CloudIcon />
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mt-4">Lefkoşa Hava Durumu Verileri</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Lefkoşa, Kıbrıs için hava durumu verilerini alın ve analiz edin.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <div>
                    <label htmlFor="start-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Başlangıç Tarihi</label>
                    <input
                        type="date"
                        id="start-date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>
                <div>
                    <label htmlFor="end-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Bitiş Tarihi</label>
                    <input
                        type="date"
                        id="end-date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>
            </div>
            
            <div className="mt-6">
              <button
                onClick={handleFetchData}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 disabled:bg-blue-400 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner />
                    <span className="ml-2">Veriler Alınıyor...</span>
                  </>
                ) : (
                  'Hava Durumu Verilerini Getir'
                )}
              </button>
            </div>

            {error && (
              <div className="mt-6 bg-red-100 dark:bg-red-900 border-l-4 border-red-500 text-red-700 dark:text-red-200 p-4 rounded-md" role="alert">
                <p className="font-bold">Hata</p>
                <p>{error}</p>
              </div>
            )}
            
            {weatherData && currentDisplayData && (
              <div className="mt-8 space-y-6">
                
                <div className="flex justify-center mb-4">
                  <div className="inline-flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
                    <button
                      onClick={() => setGranularity('monthly')}
                      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                        granularity === 'monthly'
                          ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow'
                          : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                      }`}
                    >
                      Aylık
                    </button>
                    <button
                      onClick={() => setGranularity('quarterly')}
                      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                        granularity === 'quarterly'
                          ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow'
                          : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                      }`}
                    >
                      Çeyreklik
                    </button>
                  </div>
                </div>

                <div className="border-b border-gray-200 dark:border-gray-700">
                  <nav className="-mb-px flex justify-center space-x-6" aria-label="Tabs">
                    <button
                      onClick={() => setView('table')}
                      className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                        view === 'table'
                          ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
                      }`}
                      aria-current={view === 'table' ? 'page' : undefined}
                    >
                      Veri Tablosu
                    </button>
                    <button
                      onClick={() => setView('chart')}
                      className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                        view === 'chart'
                          ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-600'
                      }`}
                      aria-current={view === 'chart' ? 'page' : undefined}
                    >
                      Veri Grafiği
                    </button>
                  </nav>
                </div>

                <div className="mt-2">
                  {view === 'table' ? (
                    <WeatherDataTable data={currentDisplayData} isQuarterly={granularity === 'quarterly'} />
                  ) : (
                    <WeatherChart data={currentDisplayData} isQuarterly={granularity === 'quarterly'} />
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={handleDownloadCSV}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-300 dark:focus:ring-green-800 flex items-center justify-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    CSV Olarak İndir
                  </button>
                  <button
                    onClick={handleAnalyzeData}
                    disabled={isAnalyzing}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800 disabled:bg-purple-400 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
                  >
                    {isAnalyzing ? (
                       <>
                         <LoadingSpinner />
                         <span className="ml-2">Analiz Ediliyor...</span>
                       </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        Gemini ile Analiz Et
                      </>
                    )}
                  </button>
                </div>
                {analysis && <AnalysisCard analysis={analysis} />}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;