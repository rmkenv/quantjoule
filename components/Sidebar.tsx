
import React from 'react';
import { EnergyType, Building, User } from '../types';
import { 
  Zap, 
  Flame, 
  Droplets, 
  LayoutDashboard, 
  Building2, 
  Activity, 
  CircleDollarSign, 
  PlusCircle, 
  LogOut, 
  CloudRain,
  RefreshCcw,
  Layers,
  Link as LinkIcon,
  ShieldAlert,
  HardDrive,
  Cpu,
  Key,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  buildings: Building[];
  activeBuildingId: string | 'all';
  activeMeterId: string | null;
  currentView: 'dashboard' | 'rates' | 'curtailment' | 'integrations' | 'equipment';
  user: User;
  isWeatherSyncing: boolean;
  lastWeatherSync: string | null;
  isUsingPersonalKey: boolean;
  onLogout: () => void;
  onSelect: (buildingId: string | 'all', meterId: string | null) => void;
  onViewChange: (view: 'dashboard' | 'rates' | 'curtailment' | 'integrations' | 'equipment') => void;
  onAddBuilding?: () => void;
  onUsePersonalKey: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  buildings, 
  activeBuildingId, 
  activeMeterId, 
  currentView, 
  isWeatherSyncing,
  lastWeatherSync,
  isUsingPersonalKey,
  user,
  onLogout,
  onSelect, 
  onViewChange,
  onAddBuilding,
  onUsePersonalKey
}) => {
  const getIcon = (type: EnergyType) => {
    switch (type) {
      case EnergyType.ELECTRICITY: return <Zap size={14} />;
      case EnergyType.NATURAL_GAS: return <Flame size={14} />;
      case EnergyType.OIL: return <Droplets size={14} />;
      default: return null;
    }
  };

  const formattedLastSync = lastWeatherSync 
    ? new Date(lastWeatherSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Pending';

  return (
    <div className="w-full lg:w-72 bg-white h-full flex flex-col p-8 space-y-10 overflow-hidden relative border-r border-slate-100">
      {/* Brand Header */}
      <div className="flex items-center space-x-3.5 px-2">
        <div className="bg-blue-600 p-2.5 rounded-2xl shadow-xl shadow-blue-200">
          <Cpu className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-black tracking-tight text-slate-900 leading-none">QuantJoule</h1>
          <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1 block">AI Intel v2.5</span>
        </div>
      </div>

      {/* User Profile Section */}
      <div className="px-2 py-4 bg-slate-50/50 rounded-3xl border border-slate-100 flex items-center space-x-4">
        <img 
          src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} 
          alt={user.name} 
          className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm bg-white"
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-black text-slate-900 truncate">{user.name}</p>
          <p className="text-[10px] font-bold text-slate-400 truncate uppercase tracking-widest">{user.email.split('@')[0]}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-10 no-scrollbar overflow-y-auto">
        {/* Workspace Controls */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] px-3 mb-4">Operations</p>
          <NavItem 
            active={currentView === 'dashboard'} 
            onClick={() => onViewChange('dashboard')}
            icon={<LayoutDashboard size={20} />}
            label="Dashboard"
          />
          <NavItem 
            active={currentView === 'equipment'} 
            onClick={() => onViewChange('equipment')}
            icon={<HardDrive size={20} />}
            label="Asset Registry"
          />
          <NavItem 
            active={currentView === 'curtailment'} 
            onClick={() => onViewChange('curtailment')}
            icon={<ShieldAlert size={20} />}
            label="Peak Analysis"
          />
          <NavItem 
            active={currentView === 'integrations'} 
            onClick={() => onViewChange('integrations')}
            icon={<LinkIcon size={20} />}
            label="IoT Systems"
          />
          <NavItem 
            active={currentView === 'rates'} 
            onClick={() => onViewChange('rates')}
            icon={<CircleDollarSign size={20} />}
            label="Energy Rates"
          />
        </div>

        {/* Portfolio Section */}
        <div>
          <div className="flex items-center justify-between px-3 mb-4">
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Properties</p>
            <button 
              onClick={onAddBuilding}
              className="text-blue-600 hover:bg-blue-50 p-1.5 rounded-xl transition-all"
            >
              <PlusCircle size={18} />
            </button>
          </div>
          
          <div className="space-y-1">
            <button
              onClick={() => onSelect('all', null)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all ${
                activeBuildingId === 'all'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-100'
                  : 'text-slate-600 hover:bg-slate-50 font-semibold'
              }`}
            >
              <Layers size={18} className={activeBuildingId === 'all' ? 'text-blue-200' : 'text-slate-400'} />
              <span className="text-[14px]">All Properties</span>
            </button>

            <div className="mt-4 space-y-2">
              {buildings.map((building) => (
                <div key={building.id} className="space-y-1">
                  <button
                    onClick={() => onSelect(building.id, null)}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl transition-all ${
                      activeBuildingId === building.id && activeMeterId === null
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-50 font-semibold'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Building2 size={16} className={activeBuildingId === building.id ? 'text-blue-400' : 'text-slate-400'} />
                      <span className="truncate max-w-[140px] text-[13px]">{building.name}</span>
                    </div>
                  </button>

                  {activeBuildingId === building.id && (
                    <div className="ml-6 space-y-1 py-1 border-l-2 border-slate-100 pl-4">
                      {building.meters.map((meter) => (
                        <button
                          key={meter.id}
                          onClick={() => onSelect(building.id, meter.id)}
                          className={`w-full flex items-center space-x-2.5 px-3 py-1.5 rounded-xl text-[12px] transition-all ${
                            activeMeterId === meter.id
                              ? 'text-blue-600 font-bold bg-blue-50/50'
                              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          {getIcon(meter.type)}
                          <span className="truncate">{meter.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Footer Controls */}
      <div className="pt-6 border-t border-slate-50 space-y-6">
        <div className="space-y-3">
          <button 
            onClick={onUsePersonalKey}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest border transition-all group ${
                isUsingPersonalKey 
                ? 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100'
                : 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100'
            }`}
          >
            {isUsingPersonalKey ? (
                <ShieldCheck size={16} className="text-emerald-500" />
            ) : (
                <Key size={16} className="group-hover:rotate-12 transition-transform" />
            )}
            <span>{isUsingPersonalKey ? 'Premium Key Active' : 'Personal API Key'}</span>
          </button>
          
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 flex items-center space-x-3">
             <div className={`p-2 rounded-xl bg-white shadow-sm border border-slate-100 ${isWeatherSyncing ? 'text-blue-600' : 'text-slate-400'}`}>
                {isWeatherSyncing ? <RefreshCcw size={14} className="animate-spin" /> : <CloudRain size={14} />}
             </div>
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Weather Synced</p>
                <p className="text-[11px] font-bold text-slate-700">{formattedLastSync}</p>
             </div>
          </div>
        </div>

        <button 
          onClick={onLogout} 
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-2xl text-[13px] font-black uppercase tracking-widest text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-4 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
      active
        ? 'bg-slate-900 text-white shadow-xl shadow-slate-200'
        : 'text-slate-500 hover:bg-slate-50 font-bold'
    }`}
  >
    <div className={active ? 'text-blue-400' : 'text-slate-400'}>{icon}</div>
    <span className="text-[14px]">{label}</span>
  </button>
);

export default Sidebar;
