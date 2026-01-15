
import React from 'react';

interface ResultsDashboardProps {
  results: {
    detection: number;
    recognition: number;
    identification: number;
    ifov: number;
    nyquistFreq: number;
  };
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ results }) => {
  const cards = [
    { 
      title: 'Detection', 
      value: results.detection, 
      color: 'blue', 
      desc: 'N50 = 1.0 cy (Something is there)',
    },
    { 
      title: 'Recognition', 
      value: results.recognition, 
      color: 'emerald', 
      desc: 'N50 = 4.0 cy (Type of object)',
    },
    { 
      title: 'Identification', 
      value: results.identification, 
      color: 'amber', 
      desc: 'N50 = 8.0 cy (Specific model)',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.title} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
            <p className="text-sm font-semibold text-slate-500 mb-1">{card.title}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-900">{card.value}</span>
              <span className="text-lg font-medium text-slate-400">m</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full bg-${card.color}-500`}></span>
              {card.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-inner grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="flex flex-col">
          <p className="text-[10px] text-blue-400 uppercase tracking-widest font-bold mb-1">IFOV</p>
          <p className="text-lg font-mono font-bold">{results.ifov.toFixed(4)} <span className="text-xs text-slate-500">mrad</span></p>
          <p className="text-[9px] text-slate-500 mt-1 leading-tight">Angular footprint of a single pixel (Spatial Resolution)</p>
        </div>
        <div className="flex flex-col">
          <p className="text-[10px] text-emerald-400 uppercase tracking-widest font-bold mb-1">Nyquist Freq</p>
          <p className="text-lg font-mono font-bold">{results.nyquistFreq.toFixed(2)} <span className="text-xs text-slate-500">cy/mrad</span></p>
          <p className="text-[9px] text-slate-500 mt-1 leading-tight">Max resolvable spatial frequency of the sensor</p>
        </div>
        <div className="flex flex-col">
          <p className="text-[10px] text-amber-400 uppercase tracking-widest font-bold mb-1">Res. Limit</p>
          <p className="text-lg font-mono font-bold">{(1/results.nyquistFreq).toFixed(2)} <span className="text-xs text-slate-500">mrad</span></p>
          <p className="text-[9px] text-slate-500 mt-1 leading-tight">Minimum resolvable angular separation (Angular Res)</p>
        </div>
        <div className="flex flex-col">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">System Status</p>
          <p className="text-lg font-bold text-green-400 flex items-center gap-2">
            <span className="animate-pulse block w-2 h-2 rounded-full bg-green-400"></span>
            Operational
          </p>
          <p className="text-[9px] text-slate-500 mt-1 leading-tight">Computing based on active sensor parameters</p>
        </div>
      </div>
    </div>
  );
};

export default ResultsDashboard;
