
import React, { useState, useMemo } from 'react';
import { Building, Equipment } from '../types';
import { 
  HardDrive, 
  Plus, 
  Trash2, 
  Zap, 
  Clock, 
  ShieldAlert, 
  TrendingUp, 
  BarChart3, 
  Search, 
  Filter, 
  Building2,
  AlertCircle,
  Wrench
} from 'lucide-react';

interface EquipmentManagerProps {
  activeBuilding: Building | null;
  allBuildings: Building[];
  onUpdate: (buildingId: string, equipment: Equipment[]) => void;
}

const EquipmentManager: React.FC<EquipmentManagerProps> = ({ activeBuilding, allBuildings, onUpdate }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'HVAC' | 'Lighting' | 'Motors' | 'Kitchen' | 'Other'>('All');
  
  const [newAsset, setNewAsset] = useState<Partial<Equipment>>({
    category: 'HVAC',
    installDate: new Date().toISOString().split('T')[0],
    expectedLifeYears: 15,
    lastMaintenance: new Date().toISOString().split('T')[0],
    isDeferred: false,
    powerRatingKw: 0,
    efficiencyRating: 100
  });

  const isPortfolioView = !activeBuilding;

  const assets = useMemo(() => {
    if (activeBuilding) {
      return (activeBuilding.equipment || []).map(e => ({ ...e, buildingName: activeBuilding.name, buildingId: activeBuilding.id }));
    }
    return allBuildings.flatMap(b => (b.equipment || []).map(e => ({ ...e, buildingName: b.name, buildingId: b.id })));
  }, [activeBuilding, allBuildings]);

  const filteredAssets = useMemo(() => {
    return assets.filter(a => {
      const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'All' || a.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [assets, searchTerm, categoryFilter]);

  const stats = useMemo(() => {
    const total = assets.length;
    const eolRisks = assets.filter(a => {
      const age = (new Date().getTime() - new Date(a.installDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25);
      return age >= a.expectedLifeYears * 0.85; 
    }).length;
    const deferred = assets.filter(a => a.isDeferred).length;
    const totalKw = assets.reduce((acc, a) => acc + a.powerRatingKw, 0);

    return { total, eolRisks, deferred, totalKw };
  }, [assets]);

  const handleAdd = () => {
    if (!newAsset.name || !activeBuilding) return;
    const asset: Equipment = {
      ...newAsset as Equipment,
      id: `eq-${Math.random().toString(36).substr(2, 9)}`
    };
    onUpdate(activeBuilding.id, [...(activeBuilding.equipment || []), asset]);
    setIsAdding(false);
    setNewAsset({
      category: 'HVAC',
      installDate: new Date().toISOString().split('T')[0],
      expectedLifeYears: 15,
      lastMaintenance: new Date().toISOString().split('T')[0],
      isDeferred: false,
      powerRatingKw: 0,
      efficiencyRating: 100
    });
  };

  const handleDelete = (id: string, bId: string) => {
    const targetBuilding = allBuildings.find(b => b.id === bId);
    if (!targetBuilding) return;
    onUpdate(bId, (targetBuilding.equipment || []).filter(a => a.id !== id));
  };

  const toggleDeferred = (id: string, bId: string) => {
    const targetBuilding = allBuildings.find(b => b.id === bId);
    if (!targetBuilding) return;
    onUpdate(bId, (targetBuilding.equipment || []).map(a => a.id === id ? { ...a, isDeferred: !a.isDeferred } : a));
  };

  const getAssetAge = (installDate: string) => {
    return (new Date().getTime() - new Date(installDate).getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  };

  const getRemainingLifeText = (a: Equipment) => {
    const age = getAssetAge(a.installDate);
    const remaining = a.expectedLifeYears - age;
    if (remaining <= 0) return 'Past EOL';
    return `${remaining.toFixed(1)} years`;
  };

  return (
    <div className="p-4 lg:p-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <span className="bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-blue-100">
              Audit Node
            </span>
            <span className="text-slate-300 text-[10px] font-black uppercase tracking-widest px-2">•</span>
            <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">
              {isPortfolioView ? 'Global Portfolio Asset View' : activeBuilding.name}
            </span>
          </div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-none">
            Asset Registry
          </h2>
          <p className="text-slate-400 font-medium mt-4 max-w-2xl">
            Track and forecast the lifecycle of energy-using equipment. QuantJoule maps physical assets to efficiency benchmarks.
          </p>
        </div>

        {!isPortfolioView && (
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center space-x-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-sm font-bold shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95"
          >
            <Plus size={20} />
            <span>Onboard New Asset</span>
          </button>
        )}
      </header>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <EquipmentStat label="Total Systems" value={stats.total.toString()} icon={<HardDrive />} color="text-slate-900" />
        <EquipmentStat label="EOL High Risk" value={stats.eolRisks.toString()} icon={<Clock />} color="text-rose-600" alert={stats.eolRisks > 0} />
        <EquipmentStat label="Deferred Debt" value={stats.deferred.toString()} icon={<ShieldAlert />} color="text-amber-600" alert={stats.deferred > 0} />
        <EquipmentStat label="Portfolio Load" value={`${stats.totalKw.toLocaleString()} kW`} icon={<Zap />} color="text-blue-600" />
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 bg-white p-4 rounded-[2rem] border border-slate-100 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text"
            placeholder="Search by asset name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-transparent rounded-xl focus:bg-white focus:border-blue-500 transition-all outline-none text-sm font-medium"
          />
        </div>
        <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto no-scrollbar pb-1 md:pb-0">
          <Filter size={16} className="text-slate-400 mr-2 shrink-0" />
          {(['All', 'HVAC', 'Lighting', 'Motors', 'Kitchen', 'Other'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${
                categoryFilter === cat ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] w-full max-w-xl p-8 shadow-2xl space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
               <h3 className="text-2xl font-black text-slate-900">Asset Onboarding</h3>
               <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-900 transition-transform hover:rotate-90">
                 <Plus className="rotate-45" size={24} />
               </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Asset Name</label>
                <input 
                  type="text" 
                  value={newAsset.name || ''} 
                  onChange={e => setNewAsset({...newAsset, name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  placeholder="e.g. York Multi-Stage Chiller"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                <select 
                  value={newAsset.category}
                  onChange={e => setNewAsset({...newAsset, category: e.target.value as any})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none"
                >
                  <option value="HVAC">HVAC</option>
                  <option value="Lighting">Lighting</option>
                  <option value="Motors">Motors</option>
                  <option value="Kitchen">Kitchen</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Install Date</label>
                <input 
                  type="date" 
                  value={newAsset.installDate}
                  onChange={e => setNewAsset({...newAsset, installDate: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Expected Life (Years)</label>
                <input 
                  type="number" 
                  value={newAsset.expectedLifeYears}
                  onChange={e => setNewAsset({...newAsset, expectedLifeYears: parseInt(e.target.value) || 15})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Power Rating (kW)</label>
                <input 
                  type="number" 
                  value={newAsset.powerRatingKw}
                  onChange={e => setNewAsset({...newAsset, powerRatingKw: parseFloat(e.target.value) || 0})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none"
                />
              </div>
            </div>

            <div className="pt-4 flex gap-4">
              <button onClick={() => setIsAdding(false)} className="flex-1 py-4 text-slate-400 font-bold hover:text-slate-900 transition-colors">Discard</button>
              <button 
                onClick={handleAdd} 
                disabled={!newAsset.name}
                className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all disabled:opacity-50"
              >
                Register Asset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredAssets.length === 0 && (
          <div className="col-span-full py-24 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[2.5rem] text-center">
             <div className="p-4 bg-white rounded-full w-fit mx-auto mb-4 shadow-sm">
                <Wrench className="text-slate-200" size={32} />
             </div>
             <p className="text-slate-400 font-bold text-sm">
               {searchTerm || categoryFilter !== 'All' 
                 ? 'No assets match your search criteria.' 
                 : 'Registry is empty for this context.'}
             </p>
             {isPortfolioView && (
                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-2">Select a property to onboard infrastructure</p>
             )}
          </div>
        )}
        
        {filteredAssets.map((asset: any) => {
          const age = getAssetAge(asset.installDate);
          const eolProgress = Math.min(100, (age / asset.expectedLifeYears) * 100);
          const isEolWarning = eolProgress >= 85;

          return (
            <div key={asset.id} className="bento-card p-8 flex flex-col group transition-all relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-100 px-3 py-1 rounded-full">
                  <Building2 size={10} className="text-slate-400" />
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter truncate max-w-[80px]">{asset.buildingName}</span>
                </div>
              </div>

              <div className="flex items-start justify-between mb-8">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-2xl ${asset.isDeferred ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'} group-hover:bg-slate-900 group-hover:text-white transition-all`}>
                    <Zap size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{asset.name}</h4>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{asset.category}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(asset.id, asset.buildingId)} className="text-slate-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all p-2">
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-6 flex-1">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Operational Run-life</span>
                    <span className={`text-[10px] font-black uppercase ${isEolWarning ? 'text-rose-500' : 'text-slate-900'}`}>
                      {getRemainingLifeText(asset)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                    <div 
                      className={`h-full transition-all duration-1000 ${isEolWarning ? 'bg-rose-500' : 'bg-blue-600'}`} 
                      style={{ width: `${eolProgress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100/50">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Commissioned</p>
                      <p className="text-xs font-bold text-slate-700">{asset.installDate.split('-')[0]}</p>
                   </div>
                   <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100/50">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Efficiency</p>
                      <p className={`text-xs font-bold ${asset.efficiencyRating > 85 ? 'text-emerald-600' : 'text-amber-600'}`}>{asset.efficiencyRating}%</p>
                   </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                <button 
                  onClick={() => toggleDeferred(asset.id, asset.buildingId)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    asset.isDeferred 
                      ? 'bg-amber-100 text-amber-700 shadow-inner' 
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <AlertCircle size={12} />
                  <span>{asset.isDeferred ? 'Deferred' : 'Compliant'}</span>
                </button>
                <div className="flex items-center space-x-1.5 text-slate-400">
                  <TrendingUp size={12} className="text-blue-500" />
                  <span className="text-xs font-black text-slate-700">{asset.powerRatingKw} kW</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const EquipmentStat: React.FC<{label: string, value: string, icon: React.ReactNode, color: string, alert?: boolean}> = ({ label, value, icon, color, alert }) => (
  <div className={`bento-card p-6 flex flex-col justify-between group ${alert ? 'border-rose-100 bg-rose-50/10' : ''}`}>
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl bg-slate-50 text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all`}>
        {React.cloneElement(icon as React.ReactElement, { size: 18 })}
      </div>
      {alert && <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>}
    </div>
    <div>
      <h3 className={`text-2xl font-black tracking-tight mb-1 ${color}`}>{value}</h3>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
    </div>
  </div>
);

export default EquipmentManager;
