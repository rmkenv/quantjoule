
import React, { useState, useRef } from 'react';
import { Building } from '../types';
import { X, Building2, MapPin, Maximize, Plus, Loader2, ClipboardList, Upload, FileText, AlertCircle } from 'lucide-react';
import { resolveManualLocation } from '../services/geminiService';

interface AddBuildingModalProps {
  onClose: () => void;
  onSave: (building: Building | Building[]) => void;
}

const AddBuildingModal: React.FC<AddBuildingModalProps> = ({ onClose, onSave }) => {
  const [isBulk, setIsBulk] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [sqft, setSqft] = useState<number>(0);
  const [isResolving, setIsResolving] = useState(false);
  
  // Bulk states
  const [bulkText, setBulkText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmitSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address) return;

    setIsResolving(true);
    try {
      const weatherLocation = await resolveManualLocation(address);
      // Added missing required properties 'iotConnections' and 'equipment'
      const newBuilding: Building = {
        id: `bld-${Math.random().toString(36).substr(2, 9)}`,
        name,
        address,
        sqft: sqft || 0,
        meters: [],
        equipment: [],
        iotConnections: [],
        weatherLocation
      };
      onSave(newBuilding);
    } catch (err) {
      // Added missing required properties 'iotConnections' and 'equipment'
      onSave({
        id: `bld-${Math.random().toString(36).substr(2, 9)}`,
        name,
        address,
        sqft: sqft || 0,
        meters: [],
        equipment: [],
        iotConnections: [],
        weatherLocation: address
      } as Building);
    } finally {
      setIsResolving(false);
    }
  };

  const parseCSV = (text: string): Partial<Building>[] => {
    const lines = text.trim().split(/\r?\n/);
    return lines.map(line => {
      const [name, address, sqft] = line.split(/[,\t;]/).map(p => p.trim());
      return {
        name,
        address,
        sqft: parseInt(sqft) || 0
      };
    }).filter(b => b.name && b.address);
  };

  const handleBulkImport = async () => {
    const parsed = parseCSV(bulkText);
    if (parsed.length === 0) {
      setImportError("No valid data found. Format: Name, Address, Sqft");
      return;
    }

    setIsResolving(true);
    setImportError(null);

    try {
      const newBuildings: Building[] = [];
      // Process sequentially to be safe with rate limits, or map with Promise.all if quota allows
      for (const p of parsed) {
        let weatherLocation = p.address;
        try {
          // Attempt resolution for each
          weatherLocation = await resolveManualLocation(p.address!);
        } catch (e) {
          console.warn(`Could not resolve weather location for ${p.address}`);
        }

        // Added missing required properties 'iotConnections' and 'equipment'
        newBuildings.push({
          id: `bld-${Math.random().toString(36).substr(2, 9)}`,
          name: p.name!,
          address: p.address!,
          sqft: p.sqft || 0,
          meters: [],
          equipment: [],
          iotConnections: [],
          weatherLocation
        });
      }
      onSave(newBuildings);
    } catch (err) {
      setImportError("An error occurred during bulk processing.");
    } finally {
      setIsResolving(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setBulkText(text);
      setImportError(null);
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-100 text-white">
              <Building2 size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Add Property</h3>
              <p className="text-sm text-slate-500">{isBulk ? 'Bulk Import Portfolio' : 'Register a new site'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setIsBulk(!isBulk)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${isBulk ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
            >
              <ClipboardList size={16} />
              <span>{isBulk ? 'Single Property' : 'Bulk Import'}</span>
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all">
              <X size={24} />
            </button>
          </div>
        </div>

        {isBulk ? (
          <div className="p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Import via CSV / Text</h4>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center space-x-2 text-xs font-bold text-indigo-600 hover:underline"
                >
                  <Upload size={14} />
                  <span>Upload File</span>
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept=".csv,.txt" className="hidden" />
              </div>
              
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest px-1">
                  Format: Property Name, Full Address, Square Footage
                </p>
                <textarea
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder="HQ North, 123 Tech Way San Francisco CA, 45000&#10;Logistics Hub, 500 Commerce Blvd New York NY, 120000"
                  className="w-full h-40 p-4 bg-white border border-slate-100 rounded-xl text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
                />
                {importError && (
                  <div className="mt-2 flex items-center space-x-2 text-rose-600 text-[11px] font-bold">
                    <AlertCircle size={14} />
                    <span>{importError}</span>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-400 italic">
                Note: We will attempt to resolve weather locations for all properties automatically. This may take a moment.
              </p>
            </div>

            <div className="pt-4 flex space-x-4">
              <button onClick={onClose} className="flex-1 py-4 text-slate-600 font-bold hover:text-slate-900 transition-colors">Cancel</button>
              <button
                disabled={isResolving || !bulkText.trim()}
                onClick={handleBulkImport}
                className="flex-[2] flex items-center justify-center space-x-2 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
              >
                {isResolving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Processing Portfolio...</span>
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    <span>Import All Properties</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitSingle} className="p-8 space-y-6">
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Property Name</label>
              <div className="relative">
                <input 
                  autoFocus required type="text" value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. West Wing Annex"
                  className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
                />
                <Building2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Location / Address</label>
              <div className="relative">
                <input 
                  required type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 123 Main St, Boston, MA"
                  className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
                />
                <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Square Footage</label>
              <div className="relative">
                <input 
                  type="number" value={sqft || ''} onChange={(e) => setSqft(parseInt(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium text-slate-700"
                />
                <Maximize size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </div>

            <div className="pt-4 flex space-x-4">
              <button type="button" onClick={onClose} className="flex-1 py-4 text-slate-600 font-bold hover:text-slate-900 transition-colors">Cancel</button>
              <button
                disabled={isResolving || !name || !address}
                type="submit"
                className="flex-[2] flex items-center justify-center space-x-2 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-50"
              >
                {isResolving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Geocoding...</span>
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    <span>Create Property</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddBuildingModal;
