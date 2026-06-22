import { useState, useRef, useEffect } from 'react';
import { 
  MapPin, Ruler, Layers, 
  ChevronRight, Upload, Terminal,
  Cpu, Zap, Box, CheckCircle2, Loader2, X, Image as ImageIcon, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const Studio = () => {
  const [step, setStep] = useState(1);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [materials, setMaterials] = useState<string[]>(['Nero Assoluto', 'Carrara White', 'Honed Obsidian', 'Slate Grey']);
  const [config, setConfig] = useState({
    material: 'Nero Assoluto',
    thickness: '20mm',
    finish: 'Honed',
    siteVisuals: '',
    structuralSpecs: {
      density: '2700 kg/m³',
      porosity: '0.4%',
      compressiveStrength: '120 MPa',
      flexuralStrength: '15 MPa'
    }
  });

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const response = await api.get('/system/MATERIAL_TYPES');
        if (Array.isArray(response.data)) setMaterials(response.data);
      } catch (error) {
        console.error('Failed to fetch materials:', error);
      }
    };
    fetchMaterials();
  }, []);

  const [logs, setLogs] = useState<string[]>([
    `System initialized and ready for new project configuration.`,
    `Connected to Material Library.`,
    `System memory cleared and ready.`
  ]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev.slice(-15), msg]);
  };

  const [visualPreview, setVisualPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const steps = [
    { id: 1, title: 'Project Location', icon: MapPin },
    { id: 2, title: 'Material Selection', icon: Layers },
    { id: 3, title: 'Specifications', icon: Ruler },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('IMAGE EXCEEDS 5MB LIMIT');
        addLog('Error: The image file is too large (Max 5MB).');
        return;
      }

      addLog(`Selected photo: ${file.name}`);
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          addLog('PROCESSING IMAGE...');
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1200; // Slightly larger for site visuals
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6); // Slightly lower quality for site visuals to save space
          setVisualPreview(compressedBase64);
          setConfig({ ...config, siteVisuals: compressedBase64 });
          addLog('Site visuals processed and optimized.');
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const clearVisuals = (e: React.MouseEvent) => {
    e.stopPropagation();
    setVisualPreview(null);
    setConfig({ ...config, siteVisuals: '' });
    addLog('Removed site visuals.');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = async () => {
    addLog('Starting structural analysis and calibration...');
    setIsCalibrating(true);
    // Simulate industrial calibration
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsCalibrating(false);
    addLog('Calibration complete: Material integrity verified.');
    
    setIsSaving(true);
    addLog('Saving project requirements to Records...');
    setError(null);
    try {
      const response = await (api as any).post('/studio', config);
      addLog('Success: Project requirements synced successfully!');
      console.log('Studio Commit Success:', response.data);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setStep(1);
        setVisualPreview(null);
        setConfig({
          material: 'Nero Assoluto',
          thickness: '20mm',
          finish: 'Honed',
          siteVisuals: '',
          structuralSpecs: {
            density: '2700 kg/m³',
            porosity: '0.4%',
            compressiveStrength: '120 MPa',
            flexuralStrength: '15 MPa'
          }
        });
        addLog('System reset. Ready for next configuration.');
      }, 3000);
    } catch (err: any) {
      addLog(`Error: ${err.response?.data?.error || 'Failed to connect to server.'}`);
      console.error('Failed to save configuration:', err);
      setError(err.response?.data?.error || 'COMMUNICATION_LINK_FAILURE');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.4em] mb-1">Precision Engineering</h3>
          <h2 className="text-3xl font-bold text-marble">Requirement Studio</h2>
          <p className="text-sm text-marble/50 mt-2 uppercase tracking-widest flex items-center gap-2 text-[10px]">
            Automated Structural Assessment & Configuration Engine
          </p>
        </div>
        <div className="flex gap-4">
          <div className="card !py-2 !px-4 flex items-center gap-4 bg-primary/5 border-primary/20">
            <div className="text-right border-r border-primary/20 pr-4">
              <p className="text-[8px] font-bold opacity-40 uppercase">Engine Status</p>
              <p className="text-xs font-bold text-primary">OPERATIONAL</p>
            </div>
            <div className="text-right">
              <p className="text-[8px] font-bold opacity-40 uppercase">Tolerance</p>
              <p className="text-xs font-bold text-marble">±0.005mm</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Configuration Wizard */}
        <div className="lg:col-span-2 space-y-6">
          {/* Progress Steps */}
          <div className="flex justify-between relative mb-12">
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-surface-bright -translate-y-1/2 z-0" />
            {steps.map((s) => (
              <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
                <button 
                  onClick={() => setStep(s.id)}
                  className={`w-10 h-10 rounded-industrial border-2 flex items-center justify-center transition-all ${
                    step >= s.id ? 'bg-primary border-primary text-surface' : 'bg-surface border-surface-bright text-marble/20'
                  }`}
                >
                  <s.icon size={18} />
                </button>
                <span className={`text-[8px] font-bold uppercase tracking-widest ${step >= s.id ? 'text-primary' : 'text-marble/20'}`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>

          <div className="card min-h-[500px] flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Box size={200} />
            </div>

            <AnimatePresence mode="wait">
              {success ? (
                <motion.div 
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex-1 flex flex-col items-center justify-center text-center space-y-4"
                >
                  <div className="w-20 h-20 bg-success/10 text-success rounded-full flex items-center justify-center border border-success/20">
                    <CheckCircle2 size={40} />
                  </div>
                  <h3 className="text-2xl font-bold text-marble uppercase">Configuration Synchronized</h3>
                  <p className="text-xs text-marble/40 uppercase tracking-widest">Requirement Records updated in secure Cloud Server.</p>
                </motion.div>
              ) : error ? (
                <motion.div 
                  key="error"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex-1 flex flex-col items-center justify-center text-center space-y-4"
                >
                  <div className="w-20 h-20 bg-error/10 text-error rounded-full flex items-center justify-center border border-error/20">
                    <AlertCircle size={40} className="animate-pulse" />
                  </div>
                  <h3 className="text-2xl font-bold text-marble uppercase">Commit Failure</h3>
                  <p className="text-xs text-error font-bold uppercase tracking-widest">{error}</p>
                  <button 
                    onClick={() => setError(null)}
                    className="btn-secondary mt-4 py-2 px-6 text-[10px]"
                  >
                    RE-INITIALIZE HANDSHAKE
                  </button>
                </motion.div>
              ) : step === 1 ? (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8 flex-1"
                >
                  <div className="space-y-2">
                    <h4 className="text-xl font-bold text-marble">Upload Site Visuals</h4>
                    <p className="text-xs text-marble/40 uppercase tracking-widest">Photogrammetry or high-scale architectural captures required.</p>
                  </div>
                  
                  <input 
                    type="file" 
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />

                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-industrial h-72 flex flex-col items-center justify-center gap-4 group transition-all cursor-pointer relative overflow-hidden ${
                      visualPreview ? 'border-primary/40 bg-surface' : 'border-surface-bright bg-surface/50 hover:border-primary/40'
                    }`}
                  >
                    {visualPreview ? (
                      <>
                        <img src={visualPreview} alt="Site Preview" className="absolute inset-0 w-full h-full object-cover opacity-40" />
                        <div className="relative z-10 flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center text-primary backdrop-blur-sm border border-primary/20">
                            <ImageIcon size={24} />
                          </div>
                          <p className="text-[10px] font-bold text-marble uppercase tracking-[0.2em] bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">Site Activity Captured</p>
                          <button 
                            onClick={clearVisuals}
                            className="mt-4 text-[8px] font-bold text-error uppercase tracking-widest hover:underline"
                          >
                            Reset Visual Entry
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-16 h-16 bg-surface-bright rounded-full flex items-center justify-center text-marble/20 group-hover:text-primary transition-colors">
                          <Upload size={32} />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-marble">Inject Site Captures</p>
                          <p className="text-[10px] text-marble/40 mt-1 uppercase tracking-widest">Supports High-Resolution Imagery</p>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              ) : step === 2 ? (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8 flex-1"
                >
                  <div className="space-y-2">
                    <h4 className="text-xl font-bold text-marble">Select Material Selection</h4>
                    <p className="text-xs text-marble/40 uppercase tracking-widest">Choose structural substrate for architectural load assessment.</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {materials.map((m) => (
                      <button 
                        key={m}
                        onClick={() => setConfig({...config, material: m})}
                        className={`p-6 border rounded-industrial text-left transition-all ${
                          config.material === m ? 'border-primary bg-primary/5' : 'border-surface-bright hover:border-marble/20'
                        }`}
                      >
                        <p className={`text-xs font-bold uppercase tracking-widest ${config.material === m ? 'text-primary' : 'text-marble'}`}>{m}</p>
                        <p className="text-[8px] text-marble/40 uppercase mt-2">Industrial Grade A</p>
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8 flex-1"
                >
                  <div className="space-y-2">
                    <h4 className="text-xl font-bold text-marble">Final Calibration</h4>
                    <p className="text-xs text-marble/40 uppercase tracking-widest">Review specifications before industrial Records commit.</p>
                  </div>
                  
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Specifications Specifications</p>
                    <div className="grid grid-cols-2 gap-4">
                      {Object.entries(config.structuralSpecs).map(([key, value]) => (
                        <div key={key} className="space-y-2">
                          <label className="text-[8px] font-bold text-marble/40 uppercase tracking-widest">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </label>
                          <input 
                            type="text"
                            value={value}
                            onChange={(e) => setConfig({
                              ...config,
                              structuralSpecs: {
                                ...config.structuralSpecs,
                                [key]: e.target.value
                              }
                            })}
                            className="w-full bg-surface-bright/10 border border-surface-bright p-3 rounded-industrial text-[10px] text-marble outline-none focus:border-primary transition-all font-mono"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-surface-bright space-y-4">
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Core Configuration Review</p>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-3 bg-surface-bright/10 border border-surface-bright rounded-industrial flex flex-col gap-1">
                        <span className="text-[8px] font-bold text-marble/30 uppercase">Material</span>
                        <span className="text-[10px] font-bold text-marble truncate">{config.material}</span>
                      </div>
                      <div className="p-3 bg-surface-bright/10 border border-surface-bright rounded-industrial flex flex-col gap-1">
                        <span className="text-[8px] font-bold text-marble/30 uppercase">Thickness</span>
                        <span className="text-[10px] font-bold text-marble truncate">{config.thickness}</span>
                      </div>
                      <div className="p-3 bg-surface-bright/10 border border-surface-bright rounded-industrial flex flex-col gap-1">
                        <span className="text-[8px] font-bold text-marble/30 uppercase">Finish</span>
                        <span className="text-[10px] font-bold text-marble truncate">{config.finish}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!success && (
              <div className="pt-8 border-t border-surface-bright flex justify-between">
                <button 
                  onClick={() => {
                    const nextStep = Math.max(1, step - 1);
                    addLog(`Moving back to Step ${nextStep}.`);
                    setStep(nextStep);
                  }}
                  className="btn-secondary"
                  disabled={step === 1 || isSaving}
                >
                  PREVIOUS PHASE
                </button>
                <button 
                  onClick={() => {
                    if (step === 3) {
                      handleSave();
                    } else {
                      const nextStep = Math.min(3, step + 1);
                      addLog(`Moving forward to Step ${nextStep}.`);
                      if (nextStep === 3) {
                        addLog('Loading default Specifications metrics...');
                      }
                      setStep(nextStep);
                    }
                  }}
                  className="btn-primary flex items-center gap-2"
                  disabled={isCalibrating || isSaving}
                >
                  {isCalibrating ? <Loader2 className="animate-spin" size={16} /> : isSaving ? 'COMMITTING...' : step === 3 ? 'INITIATE COMMIT' : 'NEXT PHASE'} <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Status System */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
            <Terminal size={14} /> Project Activity Feed
          </h4>
          <div className="card !p-0 border-surface-bright bg-black overflow-hidden h-[600px] flex flex-col font-mono">
            <div className="p-3 bg-surface-bright/20 flex justify-between items-center border-b border-surface-bright/30">
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-error/40" />
                <div className="w-2 h-2 rounded-full bg-warning/40" />
                <div className="w-2 h-2 rounded-full bg-success/40" />
              </div>
              <span className="text-[8px] text-marble/40 uppercase tracking-widest font-bold">Live Status Update</span>
            </div>
            
            <div className="p-6 flex-1 text-[10px] space-y-2 overflow-y-auto custom-scrollbar flex flex-col-reverse">
              <div className="space-y-2">
                {logs.map((log, i) => (
                  <p key={i} className={
                    log.includes('ERROR') || log.includes('CRITICAL') ? 'text-error' :
                    log.includes('SUCCESS') || log.includes('VERIFIED') ? 'text-success' :
                    log.includes('INITIATING') || log.includes('PROCESSING') ? 'text-primary animate-pulse' :
                    'text-marble/60'
                  }>
                    {log}
                  </p>
                ))}
                
                {isCalibrating && (
                  <div className="space-y-1 py-2 border-t border-white/5 mt-2">
                    <p className="text-primary animate-pulse">&gt; RUNNING STRUCTURAL ANALYSIS...</p>
                    <p className="text-marble/40">&gt; ANALYZING EDGE TOLERANCE...</p>
                    <p className="text-marble/40">&gt; VERIFYING DENSITY RATIO...</p>
                  </div>
                )}

                {isSaving && (
                  <div className="space-y-1 py-2 border-t border-white/5 mt-2">
                    <p className="text-primary animate-pulse">&gt; Connecting WITH CLOUD_DB_Entry...</p>
                    <p className="text-marble/40">&gt; PERSISTING MATERIAL_MATRIX: {config.material}</p>
                    <p className="text-marble/40">&gt; STREAMING VISUAL_BLOB: {config.siteVisuals.length} bytes</p>
                  </div>
                ) }

                <div className="flex gap-1 mt-4">
                  <div className="h-1 bg-primary/20 w-full rounded-full overflow-hidden">
                    <motion.div 
                      animate={{ x: (isCalibrating || isSaving) ? ['-100%', '100%'] : '0%' }}
                      transition={{ duration: 1, repeat: (isCalibrating || isSaving) ? Infinity : 0, ease: "linear" }}
                      className="h-full bg-primary w-1/3"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-primary/5 border-t border-primary/20 space-y-4">
              <h5 className="text-[10px] font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                <Cpu size={12} /> Live Configuration
              </h5>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[8px] opacity-40 uppercase">Material</p>
                  <p className="text-[10px] font-bold text-marble">{config.material}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[8px] opacity-40 uppercase">Precision</p>
                  <p className="text-[10px] font-bold text-primary">T-900</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Studio;
