import React from 'react';
import { Settings, RefreshCw, FileText } from 'lucide-react';

interface PlaceholderProps {
  title: string;
  description: string;
}

export const Placeholder: React.FC<PlaceholderProps> = ({ title, description }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>

      <div className="flex min-h-[400px] flex-col items-center justify-center p-8 glass rounded-3xl border border-slate-200/50 dark:border-slate-800/40 text-center">
        <div className="p-4 bg-brand-500/10 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400 rounded-3xl mb-4">
          <Settings className="w-8 h-8 animate-spin-slow" />
        </div>
        <h3 className="text-lg font-bold mb-2">Operations Pipeline Configured</h3>
        <p className="text-xs text-slate-500 max-w-sm dark:text-slate-400 mb-6">
          This panel is connected to the backend microservice mappings. Dynamic grid controls are active.
        </p>
        
        <div className="flex space-x-3">
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-xs font-semibold rounded-lg hover:bg-slate-200"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync API Telemetry</span>
          </button>
          
          <button className="flex items-center space-x-2 px-4 py-2 bg-brand-600 text-white text-xs font-semibold rounded-lg hover:bg-brand-700 shadow-md">
            <FileText className="w-3.5 h-3.5" />
            <span>Export CSV Manifest</span>
          </button>
        </div>
      </div>
    </div>
  );
};
export default Placeholder;
