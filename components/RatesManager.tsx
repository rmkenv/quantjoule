
import React from 'react';
import { EnergyType, UnitCosts } from '../types';
import { UNIT_MAP } from '../constants';
import { Zap, Flame, Droplets, Info, Save, DollarSign } from 'lucide-react';

interface RatesManagerProps {
  unitCosts: UnitCosts;
  onUpdate: (costs: UnitCosts) => void;
}

const RatesManager: React.FC<RatesManagerProps> = ({ unitCosts, onUpdate }) => {
  const handleChange = (type: EnergyType, value: string) => {
    const num = parseFloat(value) || 0;
    onUpdate({ ...unitCosts, [type]: num });
  };

  const rateItems = [
    {
      type: EnergyType.ELECTRICITY,
      icon: <Zap className="text-blue-500" />,
      color: 'bg-blue-50',
      description: 'System standard electricity tariff applied to automated forecasting.'
    },
    {
      type: EnergyType.NATURAL_GAS,
      icon: <Flame className="text-emerald-500" />,
      color: 'bg-emerald-50',
      description: 'Thermal energy pricing per Million British Thermal Units (MMBtu).'
    },
    {
      type: EnergyType.OIL,
      icon: <Droplets className="text-teal-500" />,
      color: 'bg-teal-50',
      description: 'Market rate for heating fuel applied to emergency generator baselines.'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-12">
        <div className="bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-blue-100 w-fit mb-4">
           Financial Calibration
        </div>
        <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Energy Tariffs</h2>
        <p className="text-slate-500 text-lg leading-relaxed">
          Manage the economic variables for the QuantJoule AI engine. Accurate unit costs ensure high-precision financial forecasting.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {rateItems.map((item) => (
          <div key={item.type} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 flex flex-col hover:shadow-md transition-shadow">
            <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center mb-6 shadow-sm`}>
              {React.cloneElement(item.icon as React.ReactElement, { size: 28 })}
            </div>
            
            <h3 className="text-xl font-bold text-slate-800 mb-1">{item.type}</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Basis: {UNIT_MAP[item.type]}</p>
            
            <div className="mt-auto space-y-6">
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-lg">$</span>
                <input
                  type="number"
                  step="0.001"
                  value={unitCosts[item.type]}
                  onChange={(e) => handleChange(item.type, e.target.value)}
                  className="w-full pl-10 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-xl text-slate-800 transition-all"
                  placeholder="0.000"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">
                  / {UNIT_MAP[item.type].toLowerCase()}
                </span>
              </div>
              
              <div className="flex items-start space-x-2 text-[11px] text-slate-400 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                <Info size={14} className="shrink-0 mt-0.5" />
                <span>{item.description}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 p-8 bg-slate-900 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-blue-100/10">
        <div>
          <h4 className="text-xl font-bold mb-1">Apply Global Rates?</h4>
          <p className="text-slate-400 text-sm font-medium">QuantJoule uses these rates to model return on investment for efficiency projects.</p>
        </div>
        <button 
          onClick={() => alert("Tariff schema updated across all audit instances.")}
          className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-colors flex items-center space-x-2 shadow-lg shadow-blue-900/20"
        >
          <Save size={20} />
          <span>Save Tariff Profile</span>
        </button>
      </div>
    </div>
  );
};

export default RatesManager;
