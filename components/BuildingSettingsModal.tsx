
import React, { useState } from 'react';
import { Building, Meter, EnergyType } from '../types';
import { X, Save, Trash2, Plus, Building2, MapPin, Maximize, Zap, Flame, Droplets, PlusCircle } from 'lucide-react';

interface BuildingSettingsModalProps {
  building: Building;
  onClose: () => void;
  onSave: (updatedBuilding: Building) => void;
  onDeleteBuilding: (id: string) => void;
}

const BuildingSettingsModal: React.FC<BuildingSettingsModalProps> = ({ 
  building, 
  onClose, 
  onSave, 
  onDeleteBuilding 
}) => {
  const [name, setName] = useState(building.name);
  const [address, setAddress] = useState(building.address);
  const [sqft, setSqft] = useState(building.sqft);
  const [meters, setMeters] = useState<Meter[]>([...building.meters]);
  const [showAddMenu, setShowAddMenu] = useState(false);

  const handleAddMeter = (type: EnergyType) => {
    // Added missing required property 'source'
    const newMeter: Meter = {
      id: `mtr-${Math.random().toString(36).substr(2, 5)}`,
      name: `${type} Meter ${meters.length + 1}`,
      type,
      records: [],
      source: 'Manual'
    };
    setMeters([...meters, newMeter]);
    setShowAddMenu(false);
  };

  const handleDeleteMeter = (id: string) => {
    setMeters(meters.filter(m => m.id !== id));
  };

  const handleSave = () => {
    onSave({
      ...building,
      name,
      address,
      sqft,
      meters
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-100">
              <Building2 size={24} className="text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Building Settings</h3>
              <p className="text-sm text-slate-500">Update property details and meter configuration</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* General Info Section */}
          <section className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">General Information</h4>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 px-1">Building Name</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                  <Building2 size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 px-1">Full Address</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={address} 
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                  <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 px-1">Total Square Footage (Sqft)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={sqft} 
                    onChange={(e) => setSqft(parseInt(e.target.value) || 0)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                  <Maximize size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>
          </section>

          {/* Meter Management Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Meter Configuration</h4>
            </div>
            <div className="space-y-3">
              {meters.length === 0 && (
                <div className="py-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-slate-400 text-sm">
                  No meters configured for this property.
                </div>
              )}
              {meters.map((meter) => (
                <div key={meter.id} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl group shadow-sm hover:border-indigo-100 transition-all">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-slate-50 rounded-xl">
                      {meter.type === EnergyType.ELECTRICITY && <Zap size={18} className="text-blue-500" />}
                      {meter.type === EnergyType.NATURAL_GAS && <Flame size={18} className="text-orange-500" />}
                      {meter.type === EnergyType.OIL && <Droplets size={18} className="text-emerald-500" />}
                    </div>
                    <div>
                      <input 
                        className="bg-transparent font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 rounded px-1 -ml-1 transition-all"
                        value={meter.name}
                        onChange={(e) => {
                          const updated = meters.map(m => m.id === meter.id ? { ...m, name: e.target.value } : m);
                          setMeters(updated);
                        }}
                      />
                      <p className="text-[10px] font-bold text-slate-400 uppercase ml-1">{meter.type}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteMeter(meter.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    title="Delete Meter"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}

              <div className="pt-2">
                {!showAddMenu ? (
                  <button
                    onClick={() => setShowAddMenu(true)}
                    className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-sm font-bold text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all flex items-center justify-center space-x-2 group"
                  >
                    <PlusCircle size={20} className="group-hover:scale-110 transition-transform" />
                    <span>Add New Energy Meter</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-3 gap-3 animate-in fade-in zoom-in-95 duration-200">
                    {[EnergyType.ELECTRICITY, EnergyType.NATURAL_GAS, EnergyType.OIL].map((type) => (
                      <button
                        key={type}
                        onClick={() => handleAddMeter(type)}
                        className="flex flex-col items-center justify-center p-4 bg-white border border-slate-200 rounded-2xl hover:border-indigo-600 hover:bg-indigo-50 transition-all group"
                      >
                        <div className="mb-2 p-2 bg-slate-50 rounded-xl group-hover:bg-white group-hover:shadow-sm transition-all">
                          {type === EnergyType.ELECTRICITY && <Zap size={20} className="text-blue-500" />}
                          {type === EnergyType.NATURAL_GAS && <Flame size={20} className="text-orange-500" />}
                          {type === EnergyType.OIL && <Droplets size={20} className="text-emerald-500" />}
                        </div>
                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">{type.split(' ')[0]}</span>
                      </button>
                    ))}
                    <button 
                      onClick={() => setShowAddMenu(false)}
                      className="col-span-3 py-2 text-xs font-bold text-slate-400 hover:text-slate-600"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <button
            onClick={() => {
               if(confirm("Are you sure you want to delete this entire building and all its data?")) {
                 onDeleteBuilding(building.id);
               }
            }}
            className="flex items-center space-x-2 text-red-400 hover:text-red-600 font-bold text-sm transition-colors"
          >
            <Trash2 size={16} />
            <span>Delete Property</span>
          </button>
          
          <div className="flex space-x-4">
            <button
              onClick={onClose}
              className="px-6 py-3 text-slate-600 font-bold hover:text-slate-900 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center space-x-2 px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
            >
              <Save size={18} />
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuildingSettingsModal;
