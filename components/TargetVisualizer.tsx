
import React from 'react';
import { TargetSpecs } from '../types';
import InputSection from './InputSection';

interface TargetVisualizerProps {
  target: TargetSpecs;
  ifov: number; // mrad
  resolutionW: number;
  resolutionH: number;
  simRange: number; // m
  setSimRange: (val: number) => void;
}

const REALISTIC_SILHOUETTES: Record<string, React.ReactElement> = {
  Tank: (
    <g fill="currentColor">
      <path d="M5 75h90v-8H80l-5-12H25l-5 12H5v8z" />
      <rect x="25" y="45" width="50" height="12" rx="2" />
      <rect x="40" y="35" width="20" height="10" rx="1" />
      <rect x="60" y="40" width="35" height="3" />
      <circle cx="15" cy="78" r="4" />
      <circle cx="30" cy="78" r="4" />
      <circle cx="45" cy="78" r="4" />
      <circle cx="60" cy="78" r="4" />
      <circle cx="75" cy="78" r="4" />
      <circle cx="90" cy="78" r="4" />
    </g>
  ),
  Vehicle: (
    <g fill="currentColor">
      <path d="M5 80h90v-15l-10-5h-10l-15-20H40L25 60H5v20z" />
      <circle cx="20" cy="80" r="8" fill="rgba(0,0,0,0.5)" />
      <circle cx="80" cy="80" r="8" fill="rgba(0,0,0,0.5)" />
      <rect x="30" y="45" width="25" height="12" fill="rgba(255,255,255,0.2)" />
    </g>
  ),
  Drone: (
    <g fill="currentColor">
      <rect x="45" y="45" width="10" height="15" rx="2" />
      <rect x="15" y="50" width="70" height="2" />
      <rect x="50" y="30" width="2" height="40" />
      <circle cx="15" cy="50" r="8" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="85" cy="50" r="8" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="30" r="8" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="70" r="8" fill="none" stroke="currentColor" strokeWidth="1" />
    </g>
  ),
  Person: (
    <g fill="currentColor">
      <circle cx="50" cy="20" r="8" />
      <path d="M40 30h20l5 25-10 5v35h-10V60h-10v35h-10V60l-5-5z" />
      <rect x="35" y="30" width="30" height="25" rx="5" opacity="0.8" />
    </g>
  ),
  Custom: (
    <rect x="10" y="10" width="80" height="80" fill="currentColor" opacity="0.6" />
  )
};

const TargetVisualizer: React.FC<TargetVisualizerProps> = ({ 
  target, ifov, resolutionW, resolutionH, simRange, setSimRange 
}) => {
  const rangeKm = simRange / 1000;
  const angleH = target.width / rangeKm;
  const angleV = target.height / rangeKm;
  const pixelsH = angleH / ifov;
  const pixelsV = angleV / ifov;
  const totalPixels = pixelsH * pixelsV;

  const cropSizeW = 64; 
  const displaySize = 340; 
  const pixelUiSize = displaySize / cropSizeW;

  const targetUiW = pixelsH * pixelUiSize;
  const targetUiH = pixelsV * pixelUiSize;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <span className="w-2 h-6 bg-slate-800 rounded-full"></span>
          Sensor Simulation
        </h2>
        <div className="flex flex-col items-end">
           <div className="flex gap-2 mb-1">
             <span className="text-[10px] font-bold bg-blue-600 text-white px-2 py-0.5 rounded shadow-sm">
               Target Pixels: {pixelsH.toFixed(1)} x {pixelsV.toFixed(1)}
             </span>
           </div>
           <span className="text-[9px] text-slate-500 font-bold uppercase">
             Area: {totalPixels.toFixed(1)} Total Px
           </span>
        </div>
      </div>

      <div className="flex-1 min-h-[300px] relative bg-slate-950 rounded-lg overflow-hidden border-2 border-slate-800 flex items-center justify-center">
        <div 
          className="absolute inset-0 opacity-40 pointer-events-none" 
          style={{
            backgroundImage: `linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)`,
            backgroundSize: `${pixelUiSize}px ${pixelUiSize}px`
          }}
        />

        <div 
          className="relative flex items-center justify-center transition-all duration-200 ease-out"
          style={{ 
            width: `${Math.max(2, targetUiW)}px`, 
            height: `${Math.max(2, targetUiH)}px`,
          }}
        >
          <div className="absolute inset-0 border border-white/20 bg-white/5 backdrop-blur-[1px]"></div>
          
          <svg 
            viewBox="0 0 100 100" 
            className="w-full h-full text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]"
            preserveAspectRatio="xMidYMid meet"
          >
            {REALISTIC_SILHOUETTES[target.type] || REALISTIC_SILHOUETTES.Custom}
          </svg>
          
          <div className="absolute -top-5 left-0 right-0 text-[9px] text-blue-400 text-center font-mono">
             {target.width}m
          </div>
          <div className="absolute -right-6 top-0 bottom-0 text-[9px] text-blue-400 [writing-mode:vertical-lr] text-center font-mono">
             {target.height}m
          </div>
        </div>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <div className="px-2 py-1 bg-black/70 rounded border border-green-500/50 backdrop-blur-sm">
            <span className="text-[10px] font-mono text-green-400 uppercase tracking-wider">RES: {resolutionW} x {resolutionH}</span>
          </div>
          <div className="px-2 py-1 bg-black/70 rounded border border-blue-500/50 backdrop-blur-sm">
            <span className="text-[10px] font-mono text-blue-400 uppercase tracking-wider">RANGE: {simRange} M</span>
          </div>
        </div>

        <div className="absolute top-0 right-0 p-2 opacity-20 text-[60px] font-thin text-white pointer-events-none select-none">┐</div>
        <div className="absolute bottom-0 left-0 p-2 opacity-20 text-[60px] font-thin text-white pointer-events-none select-none">└</div>
        
        <div className="absolute bottom-3 right-3 text-right">
           <p className="text-[9px] font-mono text-slate-600 uppercase">Focal Plane Array Simulation</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t">
        <InputSection 
          label="Simulation Distance (m)" 
          value={simRange} 
          onChange={setSimRange} 
          min={100} 
          max={20000} 
          step={100} 
        />
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[1000, 3000, 5000, 10000].map(dist => (
            <button 
              key={dist}
              onClick={() => setSimRange(dist)}
              className="text-[9px] py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white rounded text-slate-600 font-bold uppercase transition-all"
            >
              {dist}m
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TargetVisualizer;
