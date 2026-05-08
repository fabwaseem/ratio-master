import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Maximize2, 
  ArrowRightLeft, 
  Copy, 
  Trash2, 
  Link as LinkIcon, 
  Smartphone, 
  Monitor, 
  Tablet,
  Check,
  Sun,
  Moon,
  Move
} from 'lucide-react';

type InputId = 'w1' | 'h1' | 'w2' | 'h2';

interface RatioInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  id: string;
  placeholder?: string;
  symbol?: string;
}

const RatioInput = ({ label, value, onChange, id, placeholder, symbol }: RatioInputProps) => (
  <div className="flex flex-col gap-2 w-full">
    <label htmlFor={id} className="text-[11px] uppercase tracking-[0.15em] font-bold text-gray-400 dark:text-gray-500 ml-1">
      {label}
    </label>
    <div className="relative group">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => {
          const val = e.target.value.replace(/[^0-9.]/g, '');
          if (val === '' || !isNaN(Number(val))) {
            onChange(val);
          }
        }}
        placeholder={placeholder || "0"}
        className="tactile-input w-full"
      />
      {symbol && (
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-600 font-mono pointer-events-none group-focus-within:text-[var(--accent)] font-bold">
          {symbol}
        </span>
      )}
    </div>
  </div>
);

const PRESETS = [
  { name: '16:9', w: 1920, h: 1080, icon: Monitor },
  { name: '4:3', w: 1024, h: 768, icon: Monitor },
  { name: '1:1', w: 1080, h: 1080, icon: Tablet },
  { name: '3:2', w: 1500, h: 1000, icon: Monitor },
  { name: '9:16', w: 1080, h: 1920, icon: Smartphone },
  { name: '21:9', w: 3440, h: 1440, icon: Monitor },
];

export default function App() {
  const [w1, setW1] = useState('1920');
  const [h1, setH1] = useState('1080');
  const [w2, setW2] = useState('1280');
  const [h2, setH2] = useState('720');
  const [isDark, setIsDark] = useState(false);
  const [copied, setCopied] = useState<InputId | null>(null);
  
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setCanvasSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height
        });
      }
    });
    if (canvasRef.current) observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, []);

  const solve = useCallback((id: InputId, val: string, vals: { w1: string, h1: string, w2: string, h2: string }) => {
    const current = { ...vals, [id]: val };
    const num = (k: keyof typeof current) => parseFloat(current[k]) || 0;
    
    const w1n = num('w1');
    const h1n = num('h1');
    const w2n = num('w2');
    const h2n = num('h2');

    const calculate = (target: InputId) => {
      let result = 0;
      if (target === 'w1' && h2n && h1n && w2n) result = (w2n * h1n) / h2n;
      if (target === 'h1' && w1n && h2n && w2n) result = (w1n * h2n) / w2n;
      if (target === 'w2' && w1n && h2n && h1n) result = (w1n * h2n) / h1n;
      if (target === 'h2' && w2n && h1n && w1n) result = (w2n * h1n) / w1n;

      if (result && isFinite(result)) {
        const sResult = result % 1 === 0 ? result.toString() : result.toFixed(2);
        if (target === 'w1') setW1(sResult);
        if (target === 'h1') setH1(sResult);
        if (target === 'w2') setW2(sResult);
        if (target === 'h2') setH2(sResult);
      }
    };

    const filledCount = ['w1', 'h1', 'w2', 'h2'].filter(f => num(f as any) > 0).length;

    if (filledCount >= 3) {
      if (id === 'w1' || id === 'h1') calculate('h2');
      else if (id === 'w2') calculate('h2');
      else if (id === 'h2') calculate('w2');
    }
  }, []);

  const handleUpdate = (id: InputId, val: string) => {
    if (id === 'w1') setW1(val);
    if (id === 'h1') setH1(val);
    if (id === 'w2') setW2(val);
    if (id === 'h2') setH2(val);
    solve(id, val, { w1, h1, w2, h2 });
  };

  const swap = () => {
    const oldW1 = w1, oldH1 = h1, oldW2 = w2, oldH2 = h2;
    setW1(oldH1); setH1(oldW1);
    setW2(oldH2); setH2(oldW2);
  };

  const clear = () => {
    setW1(''); setH1(''); setW2(''); setH2('');
  };

  const copyToClipboard = async (id: InputId, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const getPreviewStyles = (w: string, h: string) => {
    const width = parseFloat(w) || 0;
    const height = parseFloat(h) || 0;
    if (width === 0 || height === 0) return { width: 0, height: 0 };
    
    // Scale to fit canvas while maintaining aspect ratio
    const ratio = width / height;
    const canvasRatio = (canvasSize.width || 1) / (canvasSize.height || 1);

    let finalW, finalH;
    if (ratio > canvasRatio) {
      finalW = canvasSize.width * 0.8;
      finalH = finalW / ratio;
    } else {
      finalH = canvasSize.height * 0.8;
      finalW = finalH * ratio;
    }

    return { width: finalW, height: finalH };
  };

  const targetStyle = getPreviewStyles(w2, h2);
  const refStyle = getPreviewStyles(w1, h1);

  const startWidth = useRef(0);

  const handleDragStart = () => {
    startWidth.current = parseFloat(w2) || 0;
  };

  const handleDrag = (_: any, info: any) => {
    if (!startWidth.current) return;
    
    // Scale factor from visual px to actual units
    const visualWidth = targetStyle.width || 1;
    const pxToUnit = startWidth.current / visualWidth;
    
    const deltaUnits = info.offset.x * pxToUnit;
    const newW = Math.max(1, Math.round(startWidth.current + deltaUnits));
    
    handleUpdate('w2', newW.toString());
  };

  return (
    <div className="min-h-screen p-4 md:p-8 lg:p-12 overflow-x-hidden">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Navigation Bar */}
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Maximize2 size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight dark:text-white">RatioMaster</h2>
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold">V 2.0 • Precision Engine</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             <button 
              onClick={() => setIsDark(!isDark)}
              className="w-10 h-10 flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card-bg)] text-gray-500 hover:text-blue-500 transition-all active:scale-95 shadow-sm"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="h-6 w-[1px] bg-gray-200 dark:bg-gray-800 mx-2" />
            <button 
              onClick={clear}
              className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors rounded-xl"
              title="Factory reset"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </nav>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
          
          {/* Main Controls - Left Column (Bento Tile) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Reference Box */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-8 flex flex-col gap-8 relative overflow-hidden group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 bg-blue-500/5 px-3 py-1 rounded-full border border-blue-500/20">
                  REF • SOURCE
                </span>
                <span className="text-xs font-mono text-gray-300 dark:text-gray-700">#001</span>
              </div>
              
              <div className="space-y-6">
                <RatioInput 
                  label="Reference Width" 
                  id="w1" 
                  value={w1} 
                  onChange={(v) => handleUpdate('w1', v)} 
                  symbol="WX"
                />
                <RatioInput 
                  label="Reference Height" 
                  id="h1" 
                  value={h1} 
                  onChange={(v) => handleUpdate('h1', v)} 
                  symbol="HX"
                />
              </div>

              {/* Multipliers moved here */}
              <div className="space-y-3">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">Quick Scale</span>
                <div className="flex flex-wrap gap-2">
                  {[0.25, 0.5, 1.5, 2, 3, 4].map((mult) => (
                    <button
                      key={mult}
                      onClick={() => {
                        const baseW = parseFloat(w1) || 0;
                        if (baseW) {
                          const nextW = Math.round(baseW * mult);
                          handleUpdate('w1', nextW.toString());
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] hover:border-blue-500/50 hover:bg-blue-500/5 text-[11px] font-mono font-bold text-gray-500 hover:text-blue-500 transition-all active:scale-95 shadow-sm"
                    >
                      {mult}x
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={swap}
                className="w-full py-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-center gap-2 text-sm font-bold text-gray-600 dark:text-gray-300 hover:bg-blue-500 hover:text-white transition-all group/btn"
              >
                <ArrowRightLeft size={16} className="group-hover/btn:rotate-180 transition-transform duration-500" />
                Swap Axis
              </button>
            </motion.div>

            {/* Presets Box */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-8 space-y-6"
            >
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">Standard Presets</h3>
              <div className="grid grid-cols-2 gap-3">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => {
                      setW1(preset.w.toString());
                      setH1(preset.h.toString());
                      if (w2) {
                        const res = (parseFloat(w2) * preset.h) / preset.w;
                        setH2(res.toString().includes('.') ? res.toFixed(2) : res.toString());
                      }
                    }}
                    className="flex items-center gap-3 p-3 border border-gray-100 dark:border-gray-800 rounded-2xl hover:border-blue-500 hover:bg-blue-500/5 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-400 group-hover:text-blue-500 transition-colors">
                      <preset.icon size={16} />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold dark:text-white">{preset.name}</p>
                      <p className="text-[10px] font-mono text-gray-400">{preset.w}x{preset.h}</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Visualization Canvas - Center/Right Column (Bento Tile) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Draggable Solution Box */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="glass-card bg-[var(--card-bg)] p-4 lg:p-8 flex flex-col gap-6 min-h-[600px] relative overflow-hidden"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="w-4 h-4 bg-emerald-500 rounded-full animate-pulse" />
                  <div>
                    <h3 className="font-bold tracking-tight dark:text-white">Active Solution Canvas</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Linked & Syncing</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 bg-[var(--bg)] border border-[var(--border)] p-1.5 rounded-2xl">
                  <div className="px-4 py-2 bg-[var(--card-bg)] rounded-xl border border-[var(--border)] flex flex-col items-center">
                    <span className="text-[8px] text-gray-500 uppercase font-bold">SOLVER RATIO</span>
                    <span className="text-sm font-mono text-[var(--accent)] font-bold">
                       {w1 && h1 ? (parseFloat(w1) / parseFloat(h1)).toFixed(2) : '0.00'}:1
                    </span>
                  </div>
                </div>
              </div>

              {/* Draggable Viewport */}
              <div 
                ref={canvasRef}
                className="flex-1 relative rounded-[1.5rem] bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center p-12 overflow-hidden shadow-inner"
              >
                <div className="absolute inset-0 opacity-[0.2] dark:opacity-[0.03]" style={{ backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`, backgroundSize: '40px 40px', color: isDark ? 'white' : 'black' }} />
                
                {/* Reference Shadow */}
                {refStyle.width > 0 && (
                  <div 
                    style={{ 
                      width: `${refStyle.width}px`, 
                      height: `${refStyle.height}px`,
                    }}
                    className="absolute border border-blue-500/20 bg-blue-500/5 rounded-2xl pointer-events-none flex items-start p-4 transition-all duration-700"
                  >
                    <span className="text-[10px] font-black text-blue-500 opacity-50 uppercase tracking-widest">System Reference</span>
                  </div>
                )}

                {/* Target Draggable Rect */}
                <AnimatePresence>
                  {targetStyle.width > 0 && (
                    <motion.div
                      layout
                      style={{ 
                        width: `${targetStyle.width}px`, 
                        height: `${targetStyle.height}px`,
                      }}
                      className="relative border-2 border-emerald-500 bg-emerald-500/10 rounded-2xl shadow-[0_0_40px_rgba(16,185,129,0.1)] flex items-center justify-center group/rect transition-all duration-300"
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Active Scale</span>
                        <span className="text-xl font-mono text-emerald-600 dark:text-white font-bold">{w2} × {h2}</span>
                      </div>

                      {/* Resize Handle */}
                      <motion.div
                        drag
                        dragMomentum={false}
                        dragElastic={0}
                        onDragStart={handleDragStart}
                        onDrag={handleDrag}
                        className="drag-handle bottom-[-16px] right-[-16px] z-50 flex items-center justify-center group-active/rect:scale-110"
                      >
                         <Move size={12} className="rotate-45" />
                      </motion.div>
                      
                      {/* Dimension Labels */}
                      <div className="absolute -left-12 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] text-emerald-500/50 font-bold tracking-widest font-mono">
                        {h2}PX
                      </div>
                      <div className="absolute top-[-30px] left-1/2 -translate-x-1/2 text-[10px] text-emerald-500/50 font-bold tracking-widest font-mono">
                        {w2}PX
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Target Inputs */}
              <div className="space-y-4 mt-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <RatioInput 
                      label="Target Width" 
                      id="w2" 
                      value={w2} 
                      onChange={(v) => handleUpdate('w2', v)} 
                      symbol="W2"
                    />
                    {w2 && (
                      <button 
                        onClick={() => copyToClipboard('w2', w2)}
                        className="absolute right-12 bottom-4 p-1 text-gray-500 hover:text-emerald-500 transition-colors"
                      >
                        {copied === 'w2' ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <RatioInput 
                      label="Target Height" 
                      id="h2" 
                      value={h2} 
                      onChange={(v) => handleUpdate('h2', v)} 
                      symbol="H2"
                    />
                    {h2 && (
                      <button 
                        onClick={() => copyToClipboard('h2', h2)}
                        className="absolute right-12 bottom-4 p-1 text-gray-500 hover:text-emerald-500 transition-colors"
                      >
                        {copied === 'h2' ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Tooltip Bar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500/5 rounded-2xl flex items-center justify-center text-blue-500">
                  <Monitor size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-bold dark:text-white">Pixel Perfect</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Dimensions are computed with sub-pixel precision before rounding for display.</p>
                </div>
              </div>
              <div className="glass-card p-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/5 rounded-2xl flex items-center justify-center text-emerald-500">
                  <LinkIcon size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-bold dark:text-white">Smart Link</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">The "Target" dimensions are automatically constrained by your "Reference" ratio.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
