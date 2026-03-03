
import React from 'react';
import { Insights, ForecastData, EnergyType } from '../types';
import { Sparkles, TrendingDown, Target, CheckCircle2, ChevronRight, Info, Zap, Cpu } from 'lucide-react';

interface InsightsPanelProps {
  insights: Insights;
  forecasts: ForecastData[];
  type: EnergyType;
}

const InsightsPanel: React.FC<InsightsPanelProps> = ({ insights, forecasts, type }) => {
  return (
    <div className="space-y-8">
      {/* Summary Card - QuantJoule AI Theme */}
      <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl shadow-blue-900/10">
        <div className="absolute top-0 right-0 p-20 opacity-20 blur-3xl bg-blue-600 w-48 h-48 rounded-full -mr-24 -mt-24 animate-pulse"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-3 mb-10 bg-white/10 w-fit px-4 py-2 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] backdrop-blur-sm border border-white/10">
            <Cpu size={14} className="text-blue-400" />
            <span>AI Strategic Briefing</span>
          </div>
          <p className="text-slate-200 text-[15px] leading-relaxed mb-12 font-medium">
            {insights.summary}
          </p>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2.5">Efficiency</p>
              <p className="text-4xl font-black text-emerald-400 leading-none tracking-tighter">{insights.efficiencyScore}<span className="text-[14px] font-bold text-slate-500 ml-1">/100</span></p>
            </div>
            <div className="bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-md">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2.5">Variance</p>
              <p className="text-4xl font-black text-blue-400 leading-none tracking-tighter">{insights.weatherNormalization?.actualVsExpected || 0}<span className="text-[14px] font-bold text-slate-500 ml-1">%</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bento-card p-10">
         <div className="flex items-center justify-between mb-10">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Intervention Plan</h3>
          <Target size={20} className="text-blue-600" />
        </div>
        <div className="space-y-5">
          {insights.recommendations.map((rec, i) => (
            <div key={i} className="group flex items-start space-x-5 p-5 rounded-3xl border border-slate-50 hover:border-blue-200 hover:bg-blue-50/30 transition-all duration-300">
              <div className="bg-slate-50 group-hover:bg-blue-600 group-hover:text-white p-3 rounded-2xl text-[12px] font-black text-slate-400 transition-all shadow-sm">
                {i + 1}
              </div>
              <p className="text-[14px] text-slate-700 font-bold leading-relaxed pt-1 group-hover:text-slate-900">{rec}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InsightsPanel;
