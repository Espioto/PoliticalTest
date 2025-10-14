import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Label, Line, ZAxis, Cell } from 'recharts';
import type { ScoreHistory } from '../types';

interface PoliticalCompassChartProps {
  economic: number;
  social: number;
  history: ScoreHistory[];
}

export const PoliticalCompassChart: React.FC<PoliticalCompassChartProps> = ({ economic, social, history }) => {
  const finalPosition = [{ x: economic, y: social, z: 250 }];
  
  const historyData = history.map((h, index) => ({
      x: h.economicScore,
      y: h.socialScore,
      z: 80,
      step: index + 1
  }));
  
  const lineData = [
      { x: 0, y: 0 },
      ...historyData,
      { x: economic, y: social }
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg">
          <p className="text-white font-semibold">
            {data.step ? `Step ${data.step}` : 'Final Position'}
          </p>
          <p className="text-cyan-400">
            Economic: <span className="font-mono">{data.x?.toFixed(1) || '0.0'}</span>
          </p>
          <p className="text-purple-400">
            Social: <span className="font-mono">{data.y?.toFixed(1) || '0.0'}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart
          margin={{ top: 40, right: 40, bottom: 40, left: 40 }}
          style={{ background: 'rgba(17, 24, 39, 0.5)', borderRadius: '0.75rem', border: '1px solid #4B5563' }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" opacity={0.3} />

          <XAxis
            type="number"
            dataKey="x"
            name="Economic"
            domain={[-100, 100]}
            tickCount={5}
            stroke="#9CA3AF"
            tick={{ fill: '#D1D5DB', fontSize: 12 }}
            axisLine={{ stroke: '#6B7280' }}
          >
            <Label value="Left" offset={-15} position="insideBottomLeft" fill="#F87171" fontSize={12} fontWeight="bold" />
            <Label value="Right" offset={-15} position="insideBottomRight" fill="#60A5FA" fontSize={12} fontWeight="bold" />
          </XAxis>
          
          <YAxis
            type="number"
            dataKey="y"
            name="Social"
            domain={[-100, 100]}
            tickCount={5}
            stroke="#9CA3AF"
            tick={{ fill: '#D1D5DB', fontSize: 12 }}
            axisLine={{ stroke: '#6B7280' }}
          />

          <Tooltip content={<CustomTooltip />} />

          <ReferenceLine y={0} stroke="#9CA3AF" strokeWidth={2} opacity={0.5} />
          <ReferenceLine x={0} stroke="#9CA3AF" strokeWidth={2} opacity={0.5} />
          
          <Line 
            data={lineData} 
            dataKey="y"
            name="Path"
            stroke="#06B6D4" 
            strokeWidth={3}
            strokeDasharray="5 5"
            dot={false}
            isAnimationActive={true}
            animationDuration={2000}
            type="monotone"
          />

          <Scatter name="Path" data={historyData} fill="#9CA3AF" shape="circle">
            {historyData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill="#9CA3AF" />
            ))}
          </Scatter>
          
          <ZAxis dataKey="z" range={[60, 200]} />
          <Scatter 
            name="Your Position" 
            data={finalPosition} 
            fill="#06B6D4" 
            shape="star" 
            isAnimationActive={true} 
            animationDuration={1500} 
            animationBegin={1000}
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};
