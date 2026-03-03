
import React, { useState, useRef } from 'react';
import { EnergyRecord, EnergyType, Meter } from '../types';
import { X, Plus, Trash2, Save, Calendar, Zap, Flame, Droplets, Upload, FileText, ClipboardList, AlertCircle, RotateCcw } from 'lucide-react';
import { UNIT_MAP } from '../constants';

interface DataEntryModalProps {
  meter: Meter;
  onClose: () => void;
  onSave: (updatedRecords: EnergyRecord[]) => void;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const DataEntryModal: React.FC<DataEntryModalProps> = ({ meter, onClose, onSave }) => {
  const [records, setRecords] = useState<EnergyRecord[]>([...meter.records]);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddRecord = () => {
    const newRecord: EnergyRecord = {
      id: Math.random().toString(36).substr(2, 9),
      month: MONTHS[records.length % 12],
      usage: 0,
      hdd: 0,
      cdd: 0,
      cost: 0,
      type: meter.type
    };
    setRecords([...records, newRecord]);
  };

  const handleRemoveRecord = (id: string) => {
    setRecords(records.filter(r => r.id !== id));
  };

  const handleUpdateRecord = (id: string, field: keyof EnergyRecord, value: any) => {
    setRecords(records.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleClearAll = () => {
    if (confirm("Are you sure you want to remove all records for this meter?")) {
      setRecords([]);
    }
  };

  const parseCSVData = (text: string) => {
    const lines = text.trim().split(/\r?\n/);
    const newRecords: EnergyRecord[] = [];
    
    for (const line of lines) {
      if (!line.trim()) continue;
      // Split by comma, tab, or semicolon
      const parts = line.split(/[,\t;]/).map(p => p.trim());
      
      if (parts.length < 2) continue;

      // Format: Month, Usage, HDD, CDD, Cost
      const monthStr = parts[0];
      const usage = parseFloat(parts[1]) || 0;
      const hdd = parseInt(parts[2]) || 0;
      const cdd = parseInt(parts[3]) || 0;
      const cost = parseFloat(parts[4]) || 0;

      // Find closest month match
      const matchedMonth = MONTHS.find(m => 
        monthStr.toLowerCase().startsWith(m.toLowerCase())
      ) || MONTHS[0];

      newRecords.push({
        id: Math.random().toString(36).substr(2, 9),
        month: matchedMonth,
        usage,
        hdd,
        cdd,
        cost,
        type: meter.type
      });
    }
    return newRecords;
  };

  const handleBulkImport = () => {
    try {
      const parsed = parseCSVData(bulkText);
      if (parsed.length === 0) throw new Error("No valid data found. Use format: Month, Usage, HDD, CDD, Cost");
      
      setRecords([...records, ...parsed]);
      setBulkText('');
      setShowBulkImport(false);
      setImportError(null);
    } catch (err: any) {
      setImportError(err.message);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsed = parseCSVData(text);
      if (parsed.length > 0) {
        setRecords([...records, ...parsed]);
      } else {
        alert("Could not parse file. Ensure it is a valid CSV.");
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const handleSave = () => {
    onSave(records);
  };

  const getMeterIcon = (type: EnergyType) => {
    switch (type) {
      case EnergyType.ELECTRICITY: return <Zap size={20} className="text-blue-500" />;
      case EnergyType.NATURAL_GAS: return <Flame size={20} className="text-orange-500" />;
      case EnergyType.OIL: return <Droplets size={20} className="text-emerald-500" />;
      default: return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] w-full max-w-5xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white rounded-2xl shadow-sm">
              {getMeterIcon(meter.type)}
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">{meter.name} - Ledger</h3>
              <p className="text-sm text-slate-500">Log monthly utility data for AI analysis</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setShowBulkImport(!showBulkImport)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${showBulkImport ? 'bg-indigo-600 text-white shadow-indigo-100' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
            >
              <ClipboardList size={16} />
              <span>{showBulkImport ? 'Close Import' : 'Bulk Import'}</span>
            </button>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all">
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {showBulkImport && (
            <div className="p-8 bg-slate-50 border-b border-slate-100 animate-in slide-in-from-top-4 duration-300">
              <div className="max-w-3xl mx-auto space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Bulk Import Tool</h4>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center space-x-2 text-xs font-bold text-indigo-600 hover:underline"
                  >
                    <Upload size={14} />
                    <span>Upload CSV File</span>
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept=".csv,.txt" 
                    className="hidden" 
                  />
                </div>
                
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">Paste from Excel or Sheets (One per line: Month, Usage, HDD, CDD, Cost)</p>
                  <textarea
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    placeholder="Jan, 850, 400, 0, 120&#10;Feb, 720, 350, 0, 110"
                    className="w-full h-32 p-4 bg-slate-50 rounded-xl text-sm font-mono border-transparent focus:border-indigo-500 focus:bg-white transition-all outline-none resize-none"
                  />
                  {importError && (
                    <div className="mt-2 flex items-center space-x-2 text-rose-600 text-[11px] font-bold">
                      <AlertCircle size={14} />
                      <span>{importError}</span>
                    </div>
                  )}
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleBulkImport}
                      className="px-6 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all"
                    >
                      Process & Append
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <FileText size={18} className="text-slate-400" />
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Monthly Records</h4>
              </div>
              <button 
                onClick={handleClearAll}
                className="flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-rose-500 transition-colors"
              >
                <RotateCcw size={14} />
                <span>Clear All Data</span>
              </button>
            </div>

            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <th className="px-4 pb-2">Month</th>
                  <th className="px-4 pb-2">Usage ({UNIT_MAP[meter.type]})</th>
                  <th className="px-4 pb-2">HDD</th>
                  <th className="px-4 pb-2">CDD</th>
                  <th className="px-4 pb-2">Cost ($)</th>
                  <th className="px-4 pb-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id} className="group transition-all hover:translate-x-1 duration-200">
                    <td className="w-32">
                      <div className="relative">
                        <select
                          value={record.month}
                          onChange={(e) => handleUpdateRecord(record.id, 'month', e.target.value)}
                          className="w-full pl-3 pr-8 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-500 focus:bg-white rounded-xl text-sm font-bold text-slate-700 appearance-none transition-all outline-none"
                        >
                          {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                        <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </td>
                    <td>
                      <input
                        type="number"
                        value={record.usage}
                        onChange={(e) => handleUpdateRecord(record.id, 'usage', parseFloat(e.target.value) || 0)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-500 focus:bg-white rounded-xl text-sm font-bold text-slate-700 transition-all outline-none"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={record.hdd}
                        onChange={(e) => handleUpdateRecord(record.id, 'hdd', parseInt(e.target.value) || 0)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-500 focus:bg-white rounded-xl text-sm font-bold text-slate-700 transition-all outline-none"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={record.cdd}
                        onChange={(e) => handleUpdateRecord(record.id, 'cdd', parseInt(e.target.value) || 0)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-500 focus:bg-white rounded-xl text-sm font-bold text-slate-700 transition-all outline-none"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={record.cost}
                        onChange={(e) => handleUpdateRecord(record.id, 'cost', parseFloat(e.target.value) || 0)}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-transparent focus:border-indigo-500 focus:bg-white rounded-xl text-sm font-bold text-slate-700 transition-all outline-none"
                      />
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => handleRemoveRecord(record.id)}
                        className="p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {records.length === 0 && !showBulkImport && (
              <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <Database size={24} className="text-slate-300" />
                </div>
                <h5 className="text-slate-800 font-bold mb-1">No billing history</h5>
                <p className="text-slate-400 text-sm max-w-xs mx-auto">Upload a CSV or add months manually to start forecasting your energy needs.</p>
              </div>
            )}

            <button
              onClick={handleAddRecord}
              className="mt-6 w-full py-5 border-2 border-dashed border-slate-200 rounded-[2rem] text-slate-400 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all font-black flex items-center justify-center space-x-3 group text-xs uppercase tracking-widest"
            >
              <Plus size={20} className="group-hover:rotate-90 transition-transform" />
              <span>Add Monthly Entry</span>
            </button>
          </div>
        </div>

        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex justify-end items-center space-x-6">
          <button
            onClick={onClose}
            className="text-sm font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors"
          >
            Discard
          </button>
          <button
            onClick={handleSave}
            className="flex items-center space-x-3 px-10 py-4 bg-indigo-600 text-white rounded-[1.5rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all"
          >
            <Save size={18} />
            <span>Commit Ledger</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// Simple icon import for empty state
const Database = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
  </svg>
);

export default DataEntryModal;
