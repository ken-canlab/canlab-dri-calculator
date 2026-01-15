
import React, { useState, useMemo } from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { SensorBand, SensorSpecs, AtmosphereSpecs, TargetSpecs, TargetType } from './types';

// Components
import Header from './components/Header';
import InputSection from './components/InputSection';
import ResultsDashboard from './components/ResultsDashboard';
import TargetVisualizer from './components/TargetVisualizer';

const TARGET_PRESETS: Record<Exclude<TargetType, 'Custom'>, { width: number; height: number; deltaT: number }> = {
  'Tank': { width: 3.5, height: 2.3, deltaT: 4.0 },
  'Vehicle': { width: 4.8, height: 1.8, deltaT: 3.0 },
  'Drone': { width: 0.5, height: 0.2, deltaT: 1.5 },
  'Person': { width: 0.5, height: 1.7, deltaT: 2.0 },
};

const App: React.FC = () => {
  const [band, setBand] = useState<SensorBand>(SensorBand.LWIR);
  // simRange를 m 단위로 변경 (기본값 2000m)
  const [simRange, setSimRange] = useState<number>(2000);
  const [useFovInput, setUseFovInput] = useState<boolean>(false);
  const [sensor, setSensor] = useState<SensorSpecs>({
    pixelPitch: 12,
    focalLength: 100,
    fNumber: 1.2,
    resolutionW: 640,
    resolutionH: 480,
    frameRate: 60,
    noiseEquivalentTempDiff: 40,
  });

  const [atmosphere, setAtmosphere] = useState<AtmosphereSpecs>({
    transmission: 0.85,
    visibility: 23,
    ambientTemp: 20,
  });

  const [target, setTarget] = useState<TargetSpecs>({
    type: 'Tank',
    width: 3.5,
    height: 2.3,
    deltaT: 4.0,
  });

  // Calculate HFOV from Focal Length or vice versa
  const currentHFOV = useMemo(() => {
    const sensorWidthMm = (sensor.resolutionW * sensor.pixelPitch) / 1000;
    return (2 * Math.atan(sensorWidthMm / (2 * sensor.focalLength)) * (180 / Math.PI));
  }, [sensor.pixelPitch, sensor.focalLength, sensor.resolutionW]);

  const handleFovChange = (newFovDeg: number) => {
    const sensorWidthMm = (sensor.resolutionW * sensor.pixelPitch) / 1000;
    const newFocalLength = sensorWidthMm / (2 * Math.tan((newFovDeg * Math.PI / 180) / 2));
    if (newFocalLength > 0) {
      setSensor({ ...sensor, focalLength: parseFloat(newFocalLength.toFixed(2)) });
    }
  };

  const handleTargetTypeChange = (type: TargetType) => {
    if (type === 'Custom') {
      setTarget(prev => ({ ...prev, type }));
    } else {
      const preset = TARGET_PRESETS[type];
      setTarget({ type, ...preset });
    }
  };

  const results = useMemo(() => {
    const ifov = sensor.pixelPitch / sensor.focalLength; 
    const nyquistFreq = 1 / (2 * ifov);
    const n50 = { detection: 1.0, recognition: 4.0, identification: 8.0 };

    const calculateRange = (cycles: number) => {
      const targetDimension = Math.sqrt(target.width * target.height);
      const baseRangeKm = (targetDimension / (cycles * ifov)); 
      const tau = -Math.log(atmosphere.transmission);
      const sensitivityBonus = Math.max(0.2, Math.min(1.5, target.deltaT / (sensor.noiseEquivalentTempDiff / 1000)));
      const effectiveRangeKm = (baseRangeKm * sensitivityBonus) / (1 + (tau * baseRangeKm * 0.5));
      // 결과를 m 단위로 변환
      return parseFloat((effectiveRangeKm * 1000).toFixed(0));
    };

    return {
      detection: calculateRange(n50.detection),
      recognition: calculateRange(n50.recognition),
      identification: calculateRange(n50.identification),
      ifov,
      nyquistFreq
    };
  }, [sensor, atmosphere, target]);

  const chartData = useMemo(() => {
    const data = [];
    const maxRange = Math.ceil(results.detection * 1.5) || 20000;
    const step = maxRange / 40;
    for (let d = 0; d <= maxRange; d += step) {
      const probDetect = Math.exp(-Math.pow(d / results.detection, 2.7)); 
      const probRecog = Math.exp(-Math.pow(d / results.recognition, 2.7));
      const probIdent = Math.exp(-Math.pow(d / results.identification, 2.7));
      data.push({
        distance: parseFloat(d.toFixed(0)),
        Detection: (probDetect * 100).toFixed(1),
        Recognition: (probRecog * 100).toFixed(1),
        Identification: (probIdent * 100).toFixed(1),
      });
    }
    return data;
  }, [results]);

  return (
    <div className="min-h-screen pb-12 bg-slate-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
                Sensor Configuration
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Spectral Band</label>
                  <select 
                    value={band} 
                    onChange={(e) => setBand(e.target.value as SensorBand)}
                    className="w-full text-sm rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                  >
                    <option value={SensorBand.LWIR}>LWIR (8-14 μm)</option>
                    <option value={SensorBand.MWIR}>MWIR (3-5 μm)</option>
                    <option value={SensorBand.SWIR}>SWIR (0.9-1.7 μm)</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <InputSection label="Pitch (μm)" value={sensor.pixelPitch} onChange={(v) => setSensor({...sensor, pixelPitch: v})} min={1} max={50} step={0.1} />
                  <div className="flex flex-col">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Input Mode</span>
                      <button 
                        onClick={() => setUseFovInput(!useFovInput)}
                        className="text-[9px] bg-blue-100 text-blue-700 px-1 rounded hover:bg-blue-200"
                      >
                        {useFovInput ? 'Use Focal' : 'Use HFOV'}
                      </button>
                    </div>
                    {useFovInput ? (
                      <InputSection label="HFOV (deg)" value={parseFloat(currentHFOV.toFixed(2))} onChange={handleFovChange} min={0.1} max={120} step={0.1} />
                    ) : (
                      <InputSection label="Focal (mm)" value={sensor.focalLength} onChange={(v) => setSensor({...sensor, focalLength: v})} min={1} max={2000} step={1} />
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 border-t pt-3">
                  <InputSection label="Res Width" value={sensor.resolutionW} onChange={(v) => setSensor({...sensor, resolutionW: v})} min={1} max={8192} step={1} />
                  <InputSection label="Res Height" value={sensor.resolutionH} onChange={(v) => setSensor({...sensor, resolutionH: v})} min={1} max={8192} step={1} />
                </div>

                <div className="grid grid-cols-2 gap-3 border-t pt-3">
                  <InputSection label="f-Number" value={sensor.fNumber} onChange={(v) => setSensor({...sensor, fNumber: v})} min={0.5} max={10} step={0.1} />
                  <InputSection label="NETD (mK)" value={sensor.noiseEquivalentTempDiff} onChange={(v) => setSensor({...sensor, noiseEquivalentTempDiff: v})} min={1} max={200} step={1} />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="w-2 h-6 bg-emerald-600 rounded-full"></span>
                Atmosphere & Target
              </h2>
              <div className="space-y-4">
                <InputSection label="Trans. (/km)" value={atmosphere.transmission} step={0.01} min={0.1} max={1.0} onChange={(v) => setAtmosphere({...atmosphere, transmission: v})} />
                <div className="border-t pt-4">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Selection</label>
                  <select 
                    value={target.type} 
                    onChange={(e) => handleTargetTypeChange(e.target.value as TargetType)}
                    className="w-full text-sm rounded-lg border-slate-300 shadow-sm mb-3 p-2 border"
                  >
                    <option value="Tank">Tank (M1/T-90)</option>
                    <option value="Vehicle">Technical / SUV</option>
                    <option value="Drone">Small UAV (Quad)</option>
                    <option value="Person">Human Soldier</option>
                    <option value="Custom">Custom Dimensions</option>
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <InputSection label="Width (m)" value={target.width} onChange={(v) => setTarget({...target, width: v, type: 'Custom'})} min={0.1} max={50} step={0.1} />
                    <InputSection label="Height (m)" value={target.height} onChange={(v) => setTarget({...target, height: v, type: 'Custom'})} min={0.1} max={50} step={0.1} />
                  </div>
                  <div className="mt-3">
                    <InputSection label="Target ΔT (K)" value={target.deltaT} onChange={(v) => setTarget({...target, deltaT: v})} min={0.1} max={50} step={0.1} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <ResultsDashboard results={results} />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-semibold mb-6">Probability vs. Range</h2>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="distance" tick={{fontSize: 10}} />
                      <YAxis domain={[0, 100]} tick={{fontSize: 10}} />
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{fontSize: '11px'}}/>
                      <Area type="monotone" dataKey="Detection" stroke="#3b82f6" fillOpacity={0.1} fill="#3b82f6" strokeWidth={2} />
                      <Area type="monotone" dataKey="Recognition" stroke="#10b981" fillOpacity={0} strokeWidth={2} strokeDasharray="5 5" />
                      <Area type="monotone" dataKey="Identification" stroke="#f59e0b" fillOpacity={0} strokeWidth={2} strokeDasharray="3 3" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <TargetVisualizer 
                target={target} 
                ifov={results.ifov} 
                resolutionW={sensor.resolutionW}
                resolutionH={sensor.resolutionH}
                simRange={simRange} 
                setSimRange={setSimRange} 
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
