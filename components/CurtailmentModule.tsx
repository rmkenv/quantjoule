
import React, { useState, useEffect, useMemo } from 'react';
import { Building, CurtailmentStrategy } from '../types';
import { getCurtailmentStrategy } from '../services/geminiService';
import { 
  Zap, 
  Activity, 
  TrendingDown, 
  AlertCircle, 
  ChevronRight, 
  CheckCircle2, 
  Loader2, 
  DollarSign, 
  ShieldAlert,
  ArrowDown
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

interface CurtailmentModuleProps {
  activeBuilding: Building | null;
}

const CurtailmentModule: React.FC<CurtailmentModuleProps> = ({ activeBuilding }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [strategies, setStrategies] = useState<CurtailmentStrategy[]>([]);
  const [briefing, setBriefing] = useState('');
  const [activeIds, setActiveIds] = useState<Set<string>>(new Set());

  // Simulated live demand data (24-hour cycle)
  const demandData = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => {
      const base = 400 + Math.sin((i - 6) * Math.PI / 12) * 200;
      const noise = Math.random() * 40;
      return {
        time: `${i}:00`,
        load: Math.max(0, base + noise),
        threshold: 550
      };
    });
  }, []);

  useEffect(() => {
    if (!activeBuilding) return;

    const fetchStrategies = async () => {
      setIsLoading(true);
      try {
        const result = await getCurtailmentStrategy(
          activeBuilding.name,
          activeBuilding.sqft,
          activeBuilding.weatherLocation || activeBuilding.address
        );
        setStrategies(result.strategies);
        setBriefing(result.briefing);
      } catch (err) {
        console.error("Failed to load curtailment strategies", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStrategies();
  }, [activeBuilding]);

  const toggleStrategy = (id: string) => {
    const next = new Set(activeIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setActiveIds(next);
  };

  const totalReduction = useMemo(() => {
    return Array.from(activeIds).reduce((acc, id) => {
      const s = strategies.find(x => x.id === id);
      return acc + (s?.impactKw || 0);
    }, 0);
  }, [activeIds, strategies]);

  const totalSavings = useMemo(() => {
    return Array.from(activeIds).reduce((acc, id) => {
      const s = strategies.find(x => x.id === id);
      return acc + (s?.savingsDollars || 0);
    }, 0);
  }, [activeIds, strategies]);

  if (!activeBuilding) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-10">
        <ShieldAlert size={64} className="text-slate-200 mb-6" />
        <h3 className="text-2xl font-black text-slate-800">Select a Specific Building</h3>
        <p className="text-slate-500 max-w-sm mt-2 font-medium">Demand response is calculated at the site level. Please select a property from the sidebar.</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-10 animate-in fade-in duration-500">
      <header className="mb-10">
        <div className="flex items-center space-x-3 mb-4">
          <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-widest border border-indigo-100/50">
            Demand Response Engine
          </span>
          <span className="flex items-center space-x-1.5 text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-100/50">
            <Activity size={10} className="animate-pulse" />
            <span>Grid Monitor Active</span>
          </span>
        </div>
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Peak Curtailment & DR</h2>
        <p className="text-slate-400 font-medium mt-2">Identify and shift peak loads for {activeBuilding.name}</p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Column: Live Load Monitor */}
        <div className="xl:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Site Load Distribution (kW)</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Simulated 24-Hour Cycle</p>
              </div>
              <div className="flex items-center space-x-4">
                 <div className="flex items-center space-x-2">
                   <div className="w-3 h-3 rounded-full bg-rose-500/20 border border-rose-500"></div>
                   <span className="text-[10px] font-bold text-slate-400 uppercase">Demand Peak</span>
                 </div>
                 <div className="flex items-center space-x-2">
                   <div className="w-3 h-3 rounded-full bg-indigo-500/20 border border-indigo-500"></div>
                   <span className="text-[10px] font-bold text-slate-400 uppercase">Current Load</span>
                 </div>
              </div>
            </div>

            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={demandData}>
                  <defs>
                    <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  />
                  <ReferenceLine y={550} stroke="#ef4444" strokeDasharray="5 5" label={{ value: 'CURTAILMENT THRESHOLD', position: 'insideTopRight', fill: '#ef4444', fontSize: 10, fontWeight: 'bold' }} />
                  <Area type="monotone" dataKey="load" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorLoad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Briefing */}
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden">
            <div className="absolute -top-10 -right-10 opacity-5 rotate-12">
              <Zap size={240} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center space-x-2 mb-4 bg-white/10 w-fit px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                <Activity size={12} className="text-indigo-400" />
                <span>AI Strategy Briefing</span>
              </div>
              <h4 className="text-xl font-bold mb-4">Participation Summary</h4>
              {isLoading ? (
                <div className="flex items-center space-x-3 text-slate-400 py-4">
                  <Loader2 className="animate-spin" size={20} />
                  <p className="font-bold text-sm italic">Generating AI Curtailment Strategy...</p>
                </div>
              ) : (
                <p className="text-slate-300 leading-relaxed font-medium">
                  {briefing || "Our AI is currently mapping your building systems to local grid incentives. Please wait while we resolve your load profile."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Strategy Cards */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Estimated Impact</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100/50">
                <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Load Reduction</p>
                <div className="flex items-center space-x-2">
                  <TrendingDown className="text-indigo-600" size={18} />
                  <p className="text-2xl font-black text-indigo-900">{totalReduction.toFixed(1)} kW</p>
                </div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100/50">
                <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1">Event Revenue</p>
                <div className="flex items-center space-x-2">
                  <DollarSign className="text-emerald-600" size={18} />
                  <p className="text-2xl font-black text-emerald-900">${totalSavings.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2 mb-2">Available Strategies</h3>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 w-full bg-slate-100 animate-pulse rounded-2xl"></div>
              ))
            ) : (
              strategies.map((s) => {
                const isActive = activeIds.has(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleStrategy(s.id)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center justify-between group ${
                      isActive 
                        ? 'bg-indigo-600 border-indigo-700 shadow-xl shadow-indigo-100' 
                        : 'bg-white border-slate-100 hover:border-indigo-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`p-2.5 rounded-xl ${isActive ? 'bg-white/20' : 'bg-slate-50'}`}>
                        <CheckCircle2 size={18} className={isActive ? 'text-white' : 'text-slate-300'} />
                      </div>
                      <div>
                        <p className={`text-[13px] font-bold leading-tight ${isActive ? 'text-white' : 'text-slate-800'}`}>
                          {s.action}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`text-[9px] font-black uppercase tracking-tighter ${isActive ? 'text-indigo-100' : 'text-slate-400'}`}>
                            {s.category} • {s.impactKw} kW
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter ${
                            s.difficulty === 'Low' ? 'bg-emerald-500/20 text-emerald-400' : 
                            s.difficulty === 'Medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'
                          }`}>
                            {s.difficulty} Effort
                          </span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={18} className={isActive ? 'text-white' : 'text-slate-300'} />
                  </button>
                );
              })
            )}
          </div>

          <div className="p-6 bg-slate-50 border border-slate-200 rounded-[2rem] flex items-center space-x-4">
            <div className="p-3 bg-white rounded-2xl shadow-sm">
              <AlertCircle className="text-amber-500" size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">DR Compliance</p>
              <p className="text-xs font-bold text-slate-600 mt-1">Participation in grid curtailment may require manual override for critical medical or safety equipment.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurtailmentModule;
