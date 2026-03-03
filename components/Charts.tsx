
import React, { useMemo } from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  ComposedChart,
  Line,
  Area
} from 'recharts';
import { EnergyRecord, ForecastData, EnergyType, Insights } from '../types';
import { COLOR_MAP, MONTH_ORDER } from '../constants';
import { AlertCircle, MapPin } from 'lucide-react';

interface UsageChartProps {
  records: EnergyRecord[];
  forecasts: ForecastData[];
  type: EnergyType;
  insights?: Insights | null;
  visibleEnergyTypes?: EnergyType[];
  setVisibleEnergyTypes?: (types: EnergyType[]) => void;
}

const UsageChart: React.FC<UsageChartProps> = ({ 
  records, 
  forecasts, 
  type, 
  insights, 
  visibleEnergyTypes = [], 
  setVisibleEnergyTypes = (_types: EnergyType[]) => {},
}) => {
  const isAll = type === EnergyType.PORTFOLIO;
  
  const chartData = useMemo(() => {
    if (isAll) {
      return MONTH_ORDER.map(m => {
        const monthData: any = { 
          name: m,
          [EnergyType.ELECTRICITY]: 0,
          [EnergyType.NATURAL_GAS]: 0,
          [EnergyType.OIL]: 0
        };

        const monthRecords = records.filter(r => r.month === m);
        monthRecords.forEach(r => {
          if (visibleEnergyTypes.includes(r.type)) {
            monthData[r.type] = (monthData[r.type] || 0) + (r.cost || 0);
          }
        });
        return monthData;
      });
    } else {
      const historical = MONTH_ORDER.map(m => {
        const r = records.find(rec => rec.month === m);
        if (!r) return null;
        const baselineMatch = insights?.historicalBaselines?.find(b => b.month === r.month);
        return {
          name: r.month,
          actual: r.usage,
          baseline: baselineMatch ? baselineMatch.expectedUsage : null, 
        };
      }).filter(Boolean);

      const fData = forecasts.map(f => ({
        name: f.month,
        forecast: f.predictedUsage,
      }));

      return [...historical, ...fData];
    }
  }, [records, forecasts, isAll, visibleEnergyTypes, insights]);

  const toggleEnergyType = (eType: EnergyType) => {
    if (visibleEnergyTypes.includes(eType)) {
      if (visibleEnergyTypes.length > 1) {
        setVisibleEnergyTypes(visibleEnergyTypes.filter(t => t !== eType));
      }
    } else {
      setVisibleEnergyTypes([...visibleEnergyTypes, eType]);
    }
  };

  const hasDataValue = useMemo(() => {
    if (!isAll) return chartData && chartData.length > 0;
    return chartData && chartData.some(d => 
      (d[EnergyType.ELECTRICITY] || 0) > 0 || 
      (d[EnergyType.NATURAL_GAS] || 0) > 0 || 
      (d[EnergyType.OIL] || 0) > 0
    );
  }, [chartData, isAll]);

  return (
    <div className="bento-card p-10 flex flex-col min-h-[600px]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-12 gap-6">
        <div>
          {isAll ? (
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter">
              Estate Expenditure Matrix
            </h3>
          ) : (
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter">
              Energy Demand Profile
            </h3>
          )}
        </div>

        {isAll && (
          <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100 shadow-sm">
            {[EnergyType.ELECTRICITY, EnergyType.NATURAL_GAS, EnergyType.OIL].map(t => (
              <button
                key={t}
                onClick={() => toggleEnergyType(t)}
                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  visibleEnergyTypes.includes(t) 
                    ? 'bg-slate-900 text-white shadow-xl' 
                    : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {t.split(' ')[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 w-full min-h-[400px] relative">
        {!hasDataValue ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/40 rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <AlertCircle size={48} className="text-slate-300 mb-6" />
            <p className="text-[12px] font-black text-slate-400 uppercase tracking-widest">Awaiting Infrastructure Data</p>
          </div>
        ) : isAll ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 10, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} 
                dy={15} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} 
                width={65} 
                tickFormatter={(val) => `$${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`}
              />
              <Tooltip 
                cursor={{ fill: '#f8fafc', radius: [8, 8, 0, 0] }}
                contentStyle={{ 
                  borderRadius: '24px', 
                  border: 'none', 
                  boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)', 
                  padding: '24px',
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(10px)'
                }} 
                formatter={(value: any) => [`$${value.toLocaleString()}`, '']}
              />
              <Legend 
                verticalAlign="top" 
                align="right" 
                iconType="circle" 
                wrapperStyle={{ 
                  paddingBottom: '50px', 
                  fontSize: '11px', 
                  fontWeight: 800, 
                  textTransform: 'uppercase', 
                  letterSpacing: '2px' 
                }}
              />
              
              <Bar 
                dataKey={EnergyType.ELECTRICITY} 
                name="Elec" 
                fill={COLOR_MAP[EnergyType.ELECTRICITY]} 
                radius={[6, 6, 0, 0]} 
                barSize={32} 
                stackId="a" 
              />
              <Bar 
                dataKey={EnergyType.NATURAL_GAS} 
                name="Gas" 
                fill={COLOR_MAP[EnergyType.NATURAL_GAS]} 
                radius={[6, 6, 0, 0]} 
                barSize={32} 
                stackId="a" 
              />
              <Bar 
                dataKey={EnergyType.OIL} 
                name="Oil" 
                fill={COLOR_MAP[EnergyType.OIL]} 
                radius={[6, 6, 0, 0]} 
                barSize={32} 
                stackId="a" 
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 20, right: 10, left: 10, bottom: 20 }}>
              <defs>
                <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLOR_MAP[type as keyof typeof COLOR_MAP]} stopOpacity={0.2}/>
                  <stop offset="95%" stopColor={COLOR_MAP[type as keyof typeof COLOR_MAP]} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} dy={15} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} width={65} />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '24px', 
                  border: 'none', 
                  boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)',
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(10px)',
                  padding: '24px'
                }} 
              />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '50px', fontSize: '11px', fontWeight: 800 }}/>
              <Area type="monotone" dataKey="actual" name="Audited" stroke={COLOR_MAP[type as keyof typeof COLOR_MAP]} fillOpacity={1} fill="url(#colorActual)" strokeWidth={4} />
              <Line type="monotone" dataKey="baseline" name="Expected" stroke="#cbd5e1" strokeDasharray="10 10" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="forecast" name="Forecast" stroke="#3b82f6" fillOpacity={0.1} fill="#3b82f6" strokeWidth={4} strokeDasharray="5 5" />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export const CorrelationChart: React.FC<{ records: EnergyRecord[], type: EnergyType, location: string }> = ({ records, type, location }) => {
  const isAll = type === EnergyType.PORTFOLIO;
  const color = isAll ? COLOR_MAP[EnergyType.PORTFOLIO] : COLOR_MAP[type as keyof typeof COLOR_MAP];
  
  const displayRecords = useMemo(() => {
    return MONTH_ORDER.map(m => {
      const monthRecords = records.filter(r => r.month === m);
      if (monthRecords.length === 0) return null;
      return {
        month: m,
        usage: monthRecords.reduce((acc, r) => acc + (isAll ? (r.cost || 0) : (r.usage || 0)), 0),
        hdd: monthRecords[0]?.hdd || 0, 
        cdd: monthRecords[0]?.cdd || 0,
      };
    }).filter(Boolean);
  }, [records, isAll]);

  return (
    <div className="bento-card p-10 flex flex-col h-[520px]">
       <div className="mb-10">
        <h3 className="text-xl font-black text-slate-900 tracking-tighter">Climate Correlation</h3>
        <div className="flex items-center space-x-2.5 mt-3">
          <MapPin size={14} className="text-blue-500" />
          <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest">{location}</p>
        </div>
      </div>
      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={displayRecords} margin={{ top: 20, right: 10, left: 10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} dy={15} />
            <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} width={45} />
            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} width={45} />
            <Tooltip 
              contentStyle={{ 
                borderRadius: '24px', 
                border: 'none', 
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)',
                background: 'rgba(255,255,255,0.95)',
                backdropFilter: 'blur(10px)',
                padding: '20px'
              }} 
            />
            <Legend verticalAlign="top" align="center" iconType="circle" wrapperStyle={{ paddingBottom: '40px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }} />
            <Bar yAxisId="left" dataKey="usage" name={isAll ? "Spend" : "Load"} fill={color} radius={[6, 6, 0, 0]} barSize={20} />
            <Line yAxisId="right" type="monotone" dataKey="hdd" name="HDD" stroke="#ef4444" strokeWidth={4} dot={{ r: 5, fill: '#ef4444', strokeWidth: 0 }} />
            <Line yAxisId="right" type="monotone" dataKey="cdd" name="CDD" stroke="#3b82f6" strokeWidth={4} dot={{ r: 5, fill: '#3b82f6', strokeWidth: 0 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default UsageChart;
