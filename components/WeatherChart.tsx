import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Bar,
  Line,
} from 'recharts';
import type { MonthlyData } from '../types';

interface WeatherChartProps {
  data: any[];
  isQuarterly?: boolean;
}

const WeatherChart: React.FC<WeatherChartProps> = ({ data, isQuarterly = false }) => {
  // Formatter for the X-axis ticks to keep them short (e.g., "Oca '23")
  const formatXAxis = (tickItem: string) => {
    if (isQuarterly) return tickItem;
    const parts = tickItem.split(' ');
    if (parts.length === 2) {
      return `${parts[0].substring(0, 3)} '${parts[1].substring(2)}`;
    }
    return tickItem;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4" style={{ width: '100%', height: 400 }}>
      <ResponsiveContainer>
        <ComposedChart
          data={data}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 20,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.3)" />
          <XAxis 
            dataKey={isQuarterly ? "quarter" : "month"}
            tickFormatter={formatXAxis} 
            angle={-30} 
            textAnchor="end"
            height={60}
            tick={{ fill: 'rgb(107 114 128)', fontSize: 12 }} 
            />
          <YAxis
            yAxisId="left"
            label={{ value: 'Ort. Sıcaklık (°C)', angle: -90, position: 'insideLeft', fill: '#ef4444', dy: 40 }}
            stroke="#ef4444"
            tick={{ fill: '#ef4444' }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            label={{ value: 'Yağış (mm)', angle: 90, position: 'insideRight', fill: '#3b82f6', dy: -40 }}
            stroke="#3b82f6"
            tick={{ fill: '#3b82f6' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(31, 41, 55, 0.9)', // bg-gray-800 with opacity
              borderColor: 'rgb(55, 65, 81)', // border-gray-600
              borderRadius: '0.5rem',
            }}
            labelStyle={{ color: '#fff' }}
            itemStyle={{ fontWeight: 'bold' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Bar yAxisId="right" dataKey="totalPrecipitation" name="Toplam Yağış" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          <Line yAxisId="left" type="monotone" dataKey="avgTemperature" name="Ort. Sıcaklık" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444' }} activeDot={{ r: 8 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WeatherChart;