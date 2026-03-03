
import React, { useState } from 'react';
import { Building, ConnectionProtocol, EnergyType } from '../types';
import { 
  Link as LinkIcon, 
  Cpu, 
  Network, 
  Wifi, 
  Plus, 
  Settings2, 
  Activity, 
  Database, 
  Server, 
  Zap, 
  Layers,
  Terminal,
  ArrowRight,
  ShieldCheck,
  Globe,
  BarChart3,
  HardDrive
} from 'lucide-react';

interface IntegrationsManagerProps {
  activeBuilding: Building | null;
}

const IntegrationsManager: React.FC<IntegrationsManagerProps> = ({ activeBuilding }) => {
  const [isScanning, setIsScanning] = useState(false);

  const mockGateways = [
    { id: 'gw-1', name: 'Primary BACnet Hub', protocol: ConnectionProtocol.BACNET, ip: '192.168.1.201', status: 'Online', points: 34 },
    { id: 'gw-2', name: 'RTU Modbus Client', protocol: ConnectionProtocol.MODBUS, ip: '10.0.0.88', status: 'Online', points: 12 },
    { id: 'gw-3', name: 'Solar Cloud Node', protocol: ConnectionProtocol.VIRTUAL, status: 'Syncing', points: 5 }
  ];

  if (!activeBuilding) {
    return (
      <div className="p-10 lg:p-16 animate-in fade-in duration-500">
        <header className="mb-16">
          <div className="flex items-center space-x-2 bg-blue-50 text-blue-600 px-3 py-1 rounded-full border border-blue-100/50 w-fit mb-6">
            <Network size={14} />
            <span className="text-[11px] font-black uppercase tracking-widest">Global Connect</span>
          </div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">Portfolio Connectivity</h2>
          <p className="text-slate-500 text-lg leading-relaxed max-w-3xl">
            Centralized monitoring for building management systems and sub-meter networks. Standardize ingestion protocols across your entire real estate portfolio.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <IntegrationStat label="Active Nodes" value="8" icon={<Server />} color="text-blue-600" />
          <IntegrationStat label="Mapped Points" value="142" icon={<Database />} color="text-emerald-600" />
          <IntegrationStat label="Uplink Quality" value="99.9%" icon={<Activity />} color="text-slate-900" />
          <IntegrationStat label="Data Integrity" value="High" icon={<ShieldCheck />} color="text-blue-500" />
        </div>

        <div className="bento-card p-20 flex flex-col items-center justify-center text-center">
           <div className="bg-slate-50 p-8 rounded-[2rem] mb-8 animate-float">
              <HardDrive size={56} className="text-slate-300" />
           </div>
           <h3 className="text-2xl font-black text-slate-800">Advanced Protocol Mapping</h3>
           <p className="text-slate-500 max-w-lg mt-3 font-medium text-lg">Select a specific building infrastructure to configure individual BACnet object mapping or establish sub-metering logical chains.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-10 lg:p-16 animate-in fade-in duration-500">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-10 mb-16">
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <div className="bg-blue-600 p-1.5 rounded-lg">
               <Network size={14} className="text-white" />
            </div>
            <span className="text-slate-500 text-[11px] font-black uppercase tracking-widest">{activeBuilding.name}</span>
          </div>
          <h2 className="text-5xl font-black text-slate-900 tracking-tighter leading-none">
            IoT & Data Streams
          </h2>
          <p className="text-slate-400 font-medium mt-4 max-w-2xl text-lg">
            Bridge physical building controls with QuantJoule AI. Define point hierarchies for precise load decomposition.
          </p>
        </div>

        <div className="flex items-center space-x-5">
          <button 
            onClick={() => setIsScanning(true)}
            className="flex items-center space-x-3 px-8 py-4 bg-white border border-slate-200 rounded-3xl text-[14px] font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
          >
            <Activity size={18} className={isScanning ? 'animate-pulse text-blue-600' : ''} />
            <span>Discover Points</span>
          </button>
          <button className="flex items-center space-x-3 px-10 py-4 bg-slate-900 text-white rounded-3xl text-[14px] font-black shadow-2xl shadow-slate-200 hover:scale-105 transition-all">
            <Plus size={20} />
            <span>Provision Gateway</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Gateway List */}
        <div className="lg:col-span-2 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {mockGateways.map((gw) => (
              <div key={gw.id} className="bento-card p-8 flex flex-col justify-between group">
                <div className="flex items-start justify-between mb-10">
                  <div className="flex items-center space-x-5">
                    <div className={`p-4 rounded-2xl ${gw.status === 'Online' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'} transition-colors group-hover:bg-slate-900 group-hover:text-white`}>
                      <Cpu size={26} />
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-lg">{gw.name}</h4>
                      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mt-1">{gw.protocol}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                    <div className={`w-2 h-2 rounded-full ${gw.status === 'Online' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></div>
                    <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{gw.status}</span>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-3 text-slate-400">
                      <Globe size={16} />
                      <span className="text-[12px] font-mono font-bold">{gw.ip || 'Virtual'}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-slate-400">
                      <Database size={16} />
                      <span className="text-[12px] font-mono font-bold">{gw.points} Pts</span>
                    </div>
                  </div>
                  <button className="w-full flex items-center justify-center space-x-3 py-3.5 rounded-2xl border-2 border-slate-100 text-[13px] font-black text-slate-600 hover:bg-slate-50 hover:border-slate-200 transition-all uppercase tracking-widest">
                    <span>Configure Node</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}

            <button className="bento-card p-10 border-dashed border-2 flex flex-col items-center justify-center text-slate-300 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 transition-all group">
              <div className="p-6 bg-slate-50 rounded-full group-hover:bg-white transition-all mb-4">
                <Plus size={40} />
              </div>
              <p className="text-[14px] font-black uppercase tracking-widest">Commission Hub</p>
              <p className="text-[11px] mt-2 font-bold opacity-60">Industrial IoT Onboarding</p>
            </button>
          </div>

          {/* Sub-meter Hierarchy View */}
          <div className="bento-card p-10">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tighter">Site Point Hierarchy</h3>
                <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2">Logical Object Mapping</p>
              </div>
              <Layers size={24} className="text-slate-200" />
            </div>

            <div className="space-y-6">
              <HierarchyItem name="Service Entrance" type={EnergyType.ELECTRICITY} usage="1,240 kWh" />
              <div className="ml-12 space-y-6 border-l-2 border-slate-100 pl-10 relative">
                <HierarchyItem name="Floor 1: Main Panel" type={EnergyType.ELECTRICITY} usage="420 kWh" isSub />
                <HierarchyItem name="Server Farm UPS" type={EnergyType.ELECTRICITY} usage="210 kWh" isSub />
                <HierarchyItem name="Chiller Plant Load" type={EnergyType.ELECTRICITY} usage="510 kWh" isSub />
              </div>
            </div>
          </div>
        </div>

        {/* Diagnostics Console */}
        <div className="space-y-10">
          <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl">
            <div className="flex items-center space-x-3 mb-10 bg-white/10 w-fit px-4 py-2 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] border border-white/10">
              <Terminal size={14} className="text-blue-400" />
              <span>Network Console</span>
            </div>
            
            <div className="font-mono text-[11px] space-y-4 opacity-70">
              <p className="text-emerald-400 flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                 [09:42:01] Secure Gateway Handshake OK
              </p>
              <p className="text-slate-400">[09:42:05] Discovering subnet 10.0.0.1/24...</p>
              <p className="text-blue-400 font-bold">[09:42:12] Linked Siemens APOGEE Node (ID: 41)</p>
              <p className="text-blue-400 font-bold">[09:42:15] Linked Honeywell WEBs (ID: 02)</p>
              <p className="text-slate-400">[09:42:30] Object Map Refreshed: 14 new points</p>
              <p className="text-rose-400 mt-6 animate-pulse flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                 [WARN] Modbus TCP Latency Offset: +240ms
              </p>
            </div>

            <div className="mt-16 pt-10 border-t border-white/10">
              <div className="flex items-center space-x-5">
                <div className="p-4 bg-white/5 rounded-3xl border border-white/10">
                  <ShieldCheck className="text-emerald-400" size={32} />
                </div>
                <div>
                  <p className="text-[15px] font-black">Zero Trust Encrypted</p>
                  <p className="text-[10px] text-slate-500 font-black uppercase mt-1 tracking-widest">SSL/TLS 1.3 Active</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bento-card p-10">
             <div className="flex items-center space-x-4 mb-8">
                <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                  <Settings2 size={22} />
                </div>
                <h4 className="text-[13px] font-black text-slate-900 uppercase tracking-widest">Logic Mapping</h4>
             </div>
             <p className="text-[14px] text-slate-500 leading-relaxed mb-10 font-medium">
               QuantJoule leverages semantic classification to auto-map IoT points to energy use categories.
             </p>
             <button className="w-full py-4 bg-slate-50 text-slate-900 rounded-2xl text-[11px] font-black uppercase tracking-widest border border-slate-100 hover:bg-slate-100 transition-all shadow-sm active:scale-95">
               View Registry
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const IntegrationStat: React.FC<{label: string, value: string, icon: React.ReactNode, color: string}> = ({ label, value, icon, color }) => (
  <div className="bento-card p-8 flex flex-col justify-between group">
    <div className="flex items-center justify-between mb-6">
      <div className="p-3 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
        {React.cloneElement(icon as React.ReactElement, { size: 24 })}
      </div>
    </div>
    <div>
      <h3 className={`text-4xl font-black tracking-tighter mb-2 ${color}`}>{value}</h3>
      <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
    </div>
  </div>
);

const HierarchyItem: React.FC<{ name: string; type: EnergyType; usage: string; isSub?: boolean }> = ({ name, type, usage, isSub }) => (
  <div className={`flex items-center justify-between p-6 rounded-3xl ${isSub ? 'bg-white border border-slate-100 shadow-sm' : 'bg-white border-2 border-slate-900'} group hover:scale-[1.01] transition-all`}>
    <div className="flex items-center space-x-5">
      <div className={`p-3.5 rounded-2xl ${isSub ? 'bg-slate-50 text-slate-400' : 'bg-slate-900 text-blue-400'}`}>
        <Zap size={20} />
      </div>
      <div>
        <h4 className={`text-[15px] font-black ${isSub ? 'text-slate-700' : 'text-slate-900'}`}>{name}</h4>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{type}</p>
      </div>
    </div>
    <div className="text-right">
      <p className="text-[16px] font-black text-slate-900 tracking-tighter">{usage}</p>
      <div className="w-20 h-1.5 bg-slate-100 rounded-full mt-2.5 overflow-hidden">
        <div className="h-full bg-blue-600 rounded-full" style={{ width: '65%' }}></div>
      </div>
    </div>
  </div>
);

export default IntegrationsManager;
