
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Sidebar from './components/Sidebar';
import AuthPortal from './components/Auth';
import UsageChart, { CorrelationChart } from './components/Charts';
import InsightsPanel from './components/InsightsPanel';
import DataEntryModal from './components/DataEntryModal';
import BuildingSettingsModal from './components/BuildingSettingsModal';
import AddBuildingModal from './components/AddBuildingModal';
import RatesManager from './components/RatesManager';
import CurtailmentModule from './components/CurtailmentModule';
import IntegrationsManager from './components/IntegrationsManager';
import EquipmentManager from './components/EquipmentManager';
import { Building, Meter, EnergyType, ForecastData, Insights, State, EnergyRecord, UnitCosts, User } from './types';
import { INITIAL_BUILDINGS, COLOR_MAP, DEFAULT_UNIT_COSTS, MONTH_ORDER } from './constants';
import { getEnergyAnalysis } from './services/geminiService';
import { WeatherService } from './services/weatherService';
import { 
  Loader2, 
  Plus, 
  DollarSign, 
  Settings,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  ShieldCheck,
  TrendingUp,
  Zap,
  Activity,
  ExternalLink,
  Cpu,
  ShieldAlert
} from 'lucide-react';

const SYSTEM_USER: User = {
  id: 'sys-01',
  name: 'System Operator',
  email: 'operator@quantjoule.io'
};

const App: React.FC = () => {
  const [state, setState] = useState<State>({
    user: null,
    buildings: INITIAL_BUILDINGS,
    activeBuildingId: INITIAL_BUILDINGS[0]?.id || 'all', 
    activeMeterId: null, 
    forecasts: {},
    insights: {},
    isLoading: false,
    isWeatherSyncing: false,
    lastWeatherSync: localStorage.getItem('last_weather_sync'),
    error: null,
    unitCosts: DEFAULT_UNIT_COSTS,
    currentView: 'dashboard'
  });

  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAddBuildingModalOpen, setIsAddBuildingModalOpen] = useState(false);
  const [isQuotaExhausted, setIsQuotaExhausted] = useState(false);
  const [isUsingPersonalKey, setIsUsingPersonalKey] = useState(false);

  // Use a ref to prevent infinite fetch loops caused by state updates
  const fetchingRef = useRef<string | null>(null);

  const [visibleEnergyTypes, setVisibleEnergyTypes] = useState<EnergyType[]>([
    EnergyType.ELECTRICITY,
    EnergyType.NATURAL_GAS,
    EnergyType.OIL
  ]);

  const checkAuth = useCallback(async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setState(prev => ({ ...prev, user: data.user }));
      } else {
        localStorage.removeItem('auth_token');
      }
    } catch (err) {
      console.error("Auth check failed", err);
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleLogin = (user: User, token: string) => {
    localStorage.setItem('auth_token', token);
    setState(prev => ({ ...prev, user }));
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    setState(prev => ({ ...prev, user: null }));
  };

  const checkKeyStatus = useCallback(async () => {
    try {
      // @ts-ignore
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        // @ts-ignore
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsUsingPersonalKey(hasKey);
      }
    } catch (err) {
      console.warn("Could not check key status", err);
    }
  }, []);

  useEffect(() => {
    checkKeyStatus();
  }, [checkKeyStatus]);

  const handleOpenSelectKey = async () => {
    try {
      // @ts-ignore
      if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
        // @ts-ignore
        await window.aistudio.openSelectKey();
        setIsQuotaExhausted(false);
        setIsUsingPersonalKey(true);
        // We force a refresh of the current view data after key selection
        fetchingRef.current = null;
        fetchData();
      }
    } catch (err) {
      console.error("Key selection failed", err);
    }
  };

  const runWeatherCron = useCallback(async () => {
    if (!WeatherService.isSyncNeeded()) return;
    setState(prev => ({ ...prev, isWeatherSyncing: true }));
    try {
      const updatedBuildings = await Promise.all(
        state.buildings.map(b => WeatherService.syncBuildingWeather(b))
      );
      const syncTime = WeatherService.markSyncComplete();
      setState(prev => ({ ...prev, buildings: updatedBuildings, isWeatherSyncing: false, lastWeatherSync: syncTime }));
    } catch (err) {
      setState(prev => ({ ...prev, isWeatherSyncing: false }));
    }
  }, [state.buildings]);

  useEffect(() => {
    runWeatherCron();
    const heartbeat = setInterval(runWeatherCron, 1000 * 60 * 60);
    return () => clearInterval(heartbeat);
  }, [runWeatherCron]);

  const activeBuilding = useMemo(() => 
    state.activeBuildingId === 'all' ? null : state.buildings.find(b => b.id === state.activeBuildingId) || null
  , [state.buildings, state.activeBuildingId]);

  const activeMeter = useMemo(() => 
    activeBuilding ? activeBuilding.meters.find(m => m.id === state.activeMeterId) || null : null
  , [activeBuilding, state.activeMeterId]);

  const fetchData = useCallback(async () => {
    const contextKey = activeMeter ? activeMeter.id : (activeBuilding ? activeBuilding.id : 'property_summary');
    
    // Skip if already fetching this context or if data already exists
    if (state.insights[contextKey] || state.isLoading || fetchingRef.current === contextKey) return;

    fetchingRef.current = contextKey;
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      let recordsToAnalyze: EnergyRecord[] = [];
      let analysisType: EnergyType = activeMeter ? activeMeter.type : EnergyType.PORTFOLIO;

      if (activeMeter) {
        recordsToAnalyze = activeMeter.records;
      } else if (activeBuilding) {
        recordsToAnalyze = activeBuilding.meters.flatMap(m => m.records.map(r => ({ ...r, type: m.type, buildingId: activeBuilding.id })));
      } else {
        recordsToAnalyze = state.buildings.flatMap(b => b.meters.flatMap(m => m.records.map(r => ({ ...r, type: m.type, buildingId: b.id }))));
      }

      if (recordsToAnalyze.length === 0) {
        setState(prev => ({ ...prev, isLoading: false }));
        fetchingRef.current = null;
        return;
      }

      const { forecasts, insights } = await getEnergyAnalysis(
        recordsToAnalyze, 
        analysisType, 
        activeBuilding ? (activeBuilding.weatherLocation || activeBuilding.address) : "Portfolio",
        activeBuilding?.sqft
      );

      setState(prev => ({
        ...prev,
        forecasts: { ...prev.forecasts, [contextKey]: forecasts },
        insights: { ...prev.insights, [contextKey]: insights },
        isLoading: false,
      }));
    } catch (err: any) {
      const msg = err.message || "";
      const isRateLimit = err.status === 429 || msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota');
      const isNotFound = msg.includes('Requested entity was not found.');
      
      if (isRateLimit) {
        setIsQuotaExhausted(true);
      }
      
      if (isNotFound) {
        // Reset key selection state and prompt again as instructed
        setIsUsingPersonalKey(false);
        handleOpenSelectKey();
      }

      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: isRateLimit ? "Quota Limit Reached" : "Analysis failed" 
      }));
    } finally {
      fetchingRef.current = null;
    }
  }, [activeBuilding, activeMeter, state.buildings, state.insights, state.isLoading]);

  useEffect(() => {
    if (state.currentView === 'dashboard') {
      fetchData();
    }
  }, [state.activeBuildingId, state.activeMeterId, state.currentView, fetchData]);

  const currentRecords = useMemo(() => {
    let raw: EnergyRecord[] = [];
    if (activeMeter) {
      raw = [...activeMeter.records].map(r => ({ ...r, buildingId: activeBuilding?.id }));
    } else if (activeBuilding) {
      raw = activeBuilding.meters.flatMap(m => m.records.map(r => ({ ...r, type: m.type, buildingId: activeBuilding.id })));
    } else {
      raw = state.buildings.flatMap(b => b.meters.flatMap(m => m.records.map(r => ({ ...r, type: m.type, buildingId: b.id }))));
    }
    return raw.sort((a, b) => MONTH_ORDER.indexOf(a.month) - MONTH_ORDER.indexOf(b.month));
  }, [activeMeter, activeBuilding, state.buildings]);

  const totalStats = useMemo(() => {
    const buildingsToScan = activeBuilding ? [activeBuilding] : state.buildings;
    let cost = 0; let totalUsageBTU = 0; let totalSqft = 0;
    buildingsToScan.forEach(b => {
      totalSqft += b.sqft;
      const metersToScan = activeMeter ? [activeMeter] : b.meters;
      metersToScan.forEach(m => {
        m.records.forEach(r => {
          cost += r.cost;
          if (m.type === EnergyType.ELECTRICITY) totalUsageBTU += r.usage * 3412;
          if (m.type === EnergyType.NATURAL_GAS) totalUsageBTU += r.usage * 1000000;
          if (m.type === EnergyType.OIL) totalUsageBTU += r.usage * 138500;
        });
      });
    });
    const eui = totalSqft > 0 ? (totalUsageBTU / totalSqft) / 1000 : 0; 
    return { cost, eui, totalSqft };
  }, [activeBuilding, activeMeter, state.buildings]);

  const currentContextKey = activeMeter ? activeMeter.id : (activeBuilding ? activeBuilding.id : 'property_summary');
  const currentForecasts = state.forecasts[currentContextKey] || [];
  const currentInsights = state.insights[currentContextKey];

  const handleUpdateEquipment = (buildingId: string, equipment: any[]) => {
    setState(prev => ({
      ...prev,
      buildings: prev.buildings.map(b => b.id === buildingId ? { ...b, equipment } : b)
    }));
  };

  const renderViewContent = () => {
    switch (state.currentView) {
      case 'dashboard':
        return (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-10 mb-16">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="flex items-center space-x-2 bg-blue-50 text-blue-600 px-3.5 py-1.5 rounded-full border border-blue-100/50">
                    <Activity size={14} className="animate-pulse" />
                    <span className="text-[11px] font-black uppercase tracking-[0.1em]">Property Intelligence</span>
                  </div>
                  <span className="text-slate-200 text-sm">|</span>
                  <span className="text-slate-400 text-[11px] font-bold uppercase tracking-widest">{activeBuilding ? activeBuilding.address : 'Portfolio Aggregate'}</span>
                </div>
                
                <div className="flex items-center space-x-6">
                  <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-none">
                    {activeBuilding ? (activeMeter ? activeMeter.name : activeBuilding.name) : "Portfolio Performance"}
                  </h2>
                  {activeBuilding && !activeMeter && (
                    <button onClick={() => setIsSettingsModalOpen(true)} className="p-3 text-slate-300 hover:text-blue-600 hover:bg-blue-50/50 rounded-2xl transition-all">
                      <Settings size={26} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-4">
                {activeMeter ? (
                  <button onClick={() => setIsDataModalOpen(true)} className="flex items-center space-x-3 px-10 py-5 bg-slate-900 text-white rounded-[1.75rem] text-[15px] font-black shadow-2xl shadow-slate-200 hover:scale-[1.02] active:scale-95 transition-all">
                    <Plus size={22} />
                    <span>Log Entry</span>
                  </button>
                ) : (
                  <div className="flex flex-col items-end">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Portfolio Coverage</p>
                    <div className="flex -space-x-2">
                      {state.buildings.slice(0, 3).map((b, i) => (
                        <div key={b.id} className="w-9 h-9 rounded-xl border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold">B{i+1}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
              <ModernStat label="Annual Expenditure" value={`$${totalStats.cost.toLocaleString()}`} icon={<DollarSign />} trend="+2.4%" trendUp={true} subLabel="Rolling 12mo" />
              <ModernStat label="Energy Intensity" value={`${totalStats.eui.toFixed(1)}`} icon={<Zap />} subLabel="kBTU/sqft" extra="Efficiency" />
              <ModernStat label="Health Index" value={currentInsights ? `${currentInsights.efficiencyScore}%` : '--'} icon={<ShieldCheck />} subLabel="AI Reliability" color="text-emerald-500" />
              <ModernStat label="Projected Savings" value={currentInsights?.weatherNormalization ? `$${currentInsights.weatherNormalization.savingsPotential}` : '--'} icon={<TrendingUp />} trend="-12%" trendUp={false} subLabel="AI Optimized" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-10">
                <UsageChart 
                  records={currentRecords} forecasts={currentForecasts} type={activeMeter ? activeMeter.type : EnergyType.PORTFOLIO} 
                  insights={currentInsights} visibleEnergyTypes={visibleEnergyTypes} setVisibleEnergyTypes={setVisibleEnergyTypes}
                />
                <LedgerTable records={currentRecords} activeMeter={activeMeter} />
              </div>
              
              <div className="lg:col-span-1 space-y-10">
                <CorrelationChart records={currentRecords} type={activeMeter ? activeMeter.type : EnergyType.PORTFOLIO} location={activeBuilding ? (activeBuilding.weatherLocation || activeBuilding.address) : "Portfolio"} />
                {currentInsights && !state.isLoading && <InsightsPanel insights={currentInsights} forecasts={currentForecasts} type={activeMeter ? activeMeter.type : EnergyType.PORTFOLIO} />}
              </div>
            </div>
          </div>
        );
      case 'curtailment':
        return <CurtailmentModule activeBuilding={activeBuilding} />;
      case 'integrations':
        return <IntegrationsManager activeBuilding={activeBuilding} />;
      case 'equipment':
        return <EquipmentManager 
          activeBuilding={activeBuilding} 
          allBuildings={state.buildings}
          onUpdate={handleUpdateEquipment} 
        />;
      case 'rates':
        return <RatesManager unitCosts={state.unitCosts} onUpdate={costs => setState(prev => ({ ...prev, unitCosts: costs }))} />;
      default:
        return null;
    }
  };

  if (isAuthLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#0f172a]">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="animate-spin text-blue-500" size={48} />
          <p className="text-white font-black uppercase tracking-[0.2em] text-sm">Initializing QuantJoule...</p>
        </div>
      </div>
    );
  }

  if (!state.user) {
    return <AuthPortal onLogin={(user, token) => handleLogin(user, token)} />;
  }

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-[#f8f9fb]">
      <Sidebar 
        buildings={state.buildings} 
        activeBuildingId={state.activeBuildingId} 
        activeMeterId={state.activeMeterId} 
        currentView={state.currentView} 
        isWeatherSyncing={state.isWeatherSyncing} 
        lastWeatherSync={state.lastWeatherSync}
        user={state.user!} 
        isUsingPersonalKey={isUsingPersonalKey}
        onLogout={handleLogout} 
        onSelect={(b, m) => setState(prev => ({ ...prev, activeBuildingId: b, activeMeterId: m, currentView: 'dashboard' }))} 
        onViewChange={v => setState(prev => ({ ...prev, currentView: v }))} 
        onUsePersonalKey={handleOpenSelectKey}
        onAddBuilding={() => setIsAddBuildingModalOpen(true)}
      />

      <main className="flex-1 overflow-y-auto flex flex-col no-scrollbar bg-slate-50/30">
        <div className="p-10 lg:p-16 max-w-[1800px] mx-auto w-full space-y-12">
          {isQuotaExhausted && (
            <div className="p-8 bg-rose-50 border border-rose-100 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between shadow-xl shadow-rose-900/5 animate-in fade-in slide-in-from-top-6 gap-6">
              <div className="flex items-center space-x-6 text-rose-700">
                <div className="p-4 bg-rose-100 rounded-2xl">
                  <ShieldAlert size={32} className="animate-pulse" />
                </div>
                <div>
                  <h4 className="text-lg font-black uppercase tracking-tight">API Quota Exceeded</h4>
                  <p className="text-[14px] font-bold opacity-80">The system-wide API limit has been reached. Please connect your personal API key from a paid GCP project to continue with unlimited AI insights.</p>
                </div>
              </div>
              <button onClick={handleOpenSelectKey} className="shrink-0 px-8 py-4 bg-rose-600 text-white rounded-2xl text-[13px] font-black uppercase tracking-[0.2em] shadow-lg shadow-rose-200 hover:bg-rose-700 hover:scale-105 active:scale-95 transition-all">
                Add Premium Key
              </button>
            </div>
          )}

          {state.isLoading && state.currentView === 'dashboard' && (
            <div className="fixed top-10 right-10 z-50 bg-white/80 backdrop-blur-md border border-slate-100 px-6 py-4 rounded-3xl shadow-2xl flex items-center space-x-4 animate-in slide-in-from-right-10">
              <Loader2 className="animate-spin text-blue-600" size={20} />
              <span className="text-[12px] font-black text-slate-800 uppercase tracking-widest">AI Calculating...</span>
            </div>
          )}

          {renderViewContent()}
        </div>
        
        <footer className="p-16 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center text-slate-400 mt-auto gap-8 bg-white/50 backdrop-blur-sm">
          <div className="flex items-center space-x-4">
             <div className="p-2 bg-slate-900 rounded-xl">
               <Activity size={16} className="text-blue-500" />
             </div>
             <p className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-900">QuantJoule Intelligence Platform</p>
          </div>
          
          <div className="flex flex-col md:flex-row items-center gap-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em]">© 2024 QS Operations</p>
            <div className="flex items-center space-x-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Powered by</span>
              <a 
                href="https://ai.google.dev" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center space-x-2 text-[11px] font-black uppercase tracking-[0.2em] text-blue-600 hover:text-blue-700 transition-colors"
              >
                <span>Google Gemini</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </footer>
      </main>

      {/* Modals */}
      {isAddBuildingModalOpen && <AddBuildingModal onClose={() => setIsAddBuildingModalOpen(false)} onSave={b => setState(prev => ({ ...prev, buildings: [...prev.buildings, ...(Array.isArray(b) ? b : [b])], isAddBuildingModalOpen: false }))} />}
      {isDataModalOpen && activeMeter && <DataEntryModal meter={activeMeter} onClose={() => setIsDataModalOpen(false)} onSave={records => {
        const newBuildings = state.buildings.map(b => b.id === activeBuilding!.id ? { ...b, meters: b.meters.map(m => m.id === activeMeter.id ? { ...m, records } : m) } : b);
        setState(prev => ({ ...prev, buildings: newBuildings, isDataModalOpen: false }));
      }} />}
      {isSettingsModalOpen && activeBuilding && <BuildingSettingsModal building={activeBuilding} onClose={() => setIsSettingsModalOpen(false)} onSave={b => {
        const newBuildings = state.buildings.map(old => old.id === b.id ? b : old);
        setState(prev => ({ ...prev, buildings: newBuildings, isSettingsModalOpen: false }));
      }} onDeleteBuilding={id => {
        const newBuildings = state.buildings.filter(b => b.id !== id);
        setState(prev => ({ ...prev, buildings: newBuildings, activeBuildingId: 'all', activeMeterId: null, isSettingsModalOpen: false }));
      }} />}
    </div>
  );
};

const ModernStat: React.FC<{label: string, value: string, icon: React.ReactNode, trend?: string, trendUp?: boolean, subLabel?: string, color?: string, extra?: string}> = ({ label, value, icon, trend, trendUp, subLabel, color, extra }) => (
  <div className="bento-card p-10 flex flex-col justify-between group">
    <div className="flex items-center justify-between mb-8">
      <div className="p-4 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
        {React.cloneElement(icon as React.ReactElement, { size: 24 })}
      </div>
      {extra && <span className="text-[10px] font-black px-3 py-1 bg-slate-900 text-white rounded-xl uppercase tracking-widest">{extra}</span>}
    </div>
    <div>
      <h3 className={`text-4xl font-black tracking-tighter mb-2 ${color || 'text-slate-900'}`}>{value}</h3>
      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
    </div>
    <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
      <p className="text-[11px] font-bold text-slate-400 truncate max-w-[140px]">{subLabel}</p>
      {trend && (
        <span className={`text-[11px] font-black flex items-center space-x-1 px-2 py-1 rounded-lg ${trendUp ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
          {trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          <span>{trend}</span>
        </span>
      )}
    </div>
  </div>
);

const LedgerTable: React.FC<{ records: EnergyRecord[], activeMeter: Meter | null }> = ({ records, activeMeter }) => (
  <div className="bento-card overflow-hidden">
    <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
      <h3 className="text-[12px] font-black text-slate-900 uppercase tracking-[0.2em]">Infrastructure Audit Log</h3>
      <FileText size={18} className="text-slate-300" />
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-50">
          <tr>
            <th className="px-8 py-5">Audit Period</th>
            <th className="px-8 py-5">Verification</th>
            {!activeMeter && <th className="px-8 py-5">Stream</th>}
            <th className="px-8 py-5">Quant</th>
            <th className="px-8 py-5 text-right">Value</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {[...records].reverse().slice(0, 6).map((r, i) => (
            <tr key={`${r.id}-${i}`} className="hover:bg-slate-50/50 transition-colors group cursor-default">
              <td className="px-8 py-5">
                <div className="flex flex-col">
                  <span className="font-bold text-slate-800 text-[14px]">{r.month} 2024</span>
                  <span className="text-[10px] text-slate-400 font-medium">Cycle Audited</span>
                </div>
              </td>
              <td className="px-8 py-5">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase tracking-widest">
                  Verified
                </span>
              </td>
              {!activeMeter && (
                <td className="px-8 py-5">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full shadow-sm" style={{backgroundColor: COLOR_MAP[r.type as keyof typeof COLOR_MAP]}}></div>
                    <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">{r.type}</span>
                  </div>
                </td>
              )}
              <td className="px-8 py-5 font-mono text-[13px] text-slate-500 font-bold">{r.usage.toLocaleString()}</td>
              <td className="px-8 py-5 text-right font-black text-slate-900 text-[15px] tracking-tight">${r.cost.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default App;
