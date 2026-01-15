
import React from 'react';

interface InputSectionProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  step?: number;
  min?: number;
  max?: number;
}

const InputSection: React.FC<InputSectionProps> = ({ 
  label, 
  value, 
  onChange, 
  step = 0.1,
  min = 0,
  max = 10000 
}) => {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1.5">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
          {label}
        </label>
        <input 
          type="number"
          value={value}
          step={step}
          onChange={(e) => {
            const val = parseFloat(e.target.value);
            if (!isNaN(val)) onChange(val);
          }}
          className="text-xs font-mono font-bold text-blue-600 bg-blue-50 w-16 text-right px-1 py-0.5 rounded border border-blue-100 focus:outline-none focus:ring-1 focus:ring-blue-400"
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600 hover:bg-slate-200 transition-colors"
      />
    </div>
  );
};

export default InputSection;
