import React from 'react';

interface WeatherDataTableProps {
  data: any[];
  isQuarterly?: boolean;
}

const WeatherDataTable: React.FC<WeatherDataTableProps> = ({ data, isQuarterly = false }) => {
  return (
    <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
      <table className="min-w-full text-sm text-left text-gray-500 dark:text-gray-400">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
          <tr>
            <th scope="col" className="px-6 py-3">
              {isQuarterly ? 'Çeyrek' : 'Ay'}
            </th>
            <th scope="col" className="px-6 py-3 text-right">
              Ort. Sıcaklık (°C)
            </th>
            <th scope="col" className="px-6 py-3 text-right">
              Toplam Yağış (mm)
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => {
            const label = isQuarterly ? item.quarter : item.month;
            return (
              <tr key={index} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                <th scope="row" className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                  {label}
                </th>
                <td className="px-6 py-4 text-right">
                  {item.avgTemperature?.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-right">
                  {item.totalPrecipitation?.toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default WeatherDataTable;