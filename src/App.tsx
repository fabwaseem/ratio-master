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
  <div className="flex flex-col gap-3 w-full group">
    <label htmlFor={id} className="text-[12px] uppercase tracking-[0.2em] font-black text-[var(--fg)] ml-1 border-l-4 border-bau-red pl-2 transition-colors">
      {label}
    </label>
    <div className="relative">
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
        className="bau-input w-full"
      />
      {symbol && (
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-mono pointer-events-none group-focus-within:text-bau-red font-black text-sm">
          {symbol}
        </span>
      )}
    </div>
  </div>
);

const PRESETS = [
  { name: '16:9', w: 1920, h: 1080, color: 'bg-bau-blue' },
  { name: '4:3', w: 1024, h: 768, color: 'bg-bau-red' },
  { name: '1:1', w: 1080, h: 1080, color: 'bg-bau-yellow' },
  { name: '3:2', w: 1500, h: 1000, color: 'bg-bau-blue' },
  { name: '9:16', w: 1080, h: 1920, color: 'bg-bau-red' },
  { name: '21:9', w: 3440, h: 1440, color: 'bg-bau-yellow' },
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

  const scaleAll = (mult: number) => {
    const vW1 = parseFloat(w1) || 0;
    const vH1 = parseFloat(h1) || 0;
    const vW2 = parseFloat(w2) || 0;
    const vH2 = parseFloat(h2) || 0;

    if (vW1 && vH1) {
      const nw1 = Math.round(vW1 * mult).toString();
      const nh1 = Math.round(vH1 * mult).toString();
      setW1(nw1);
      setH1(nh1);
      
      if (vW2 && vH2) {
        const nw2 = Math.round(vW2 * mult).toString();
        const nh2 = Math.round(vH2 * mult).toString();
        setW2(nw2);
        setH2(nh2);
      }
    }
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
    
    const ratio = width / height;
    const canvasRatio = (canvasSize.width || 1) / (canvasSize.height || 1);

    let finalW, finalH;
    if (ratio > canvasRatio) {
      finalW = canvasSize.width * 0.7;
      finalH = finalW / ratio;
    } else {
      finalH = canvasSize.height * 0.7;
      finalW = finalH * ratio;
    }

    return { width: finalW, height: finalH };
  };

  const targetStyle = getPreviewStyles(w2, h2);
  const refStyle = getPreviewStyles(w1, h1);

  const startWidth = useRef(0);
  const startHeight = useRef(0);

  const handleDragStart = () => {
    startWidth.current = parseFloat(w2) || 0;
    startHeight.current = parseFloat(h2) || 0;
  };

  const handleDrag = (_: any, info: any) => {
    if (!startWidth.current || !startHeight.current) return;
    
    // We calculate based on the total offset from the start of the drag
    // total pixels moved by cursor = info.offset.x / y
    const visualWidth = targetStyle.width || 1;
    const visualHeight = targetStyle.height || 1;
    
    const pxToUnitX = startWidth.current / visualWidth;
    const pxToUnitY = startHeight.current / visualHeight;
    
    // Calculate new units directly from cumulative cursor displacement
    const newW = Math.round(startWidth.current + (info.offset.x * pxToUnitX));
    const newH = Math.round(startHeight.current + (info.offset.y * pxToUnitY));
    
    const clampedW = Math.max(1, newW);
    const clampedH = Math.max(1, newH);
    
    const sW = clampedW.toString();
    const sH = clampedH.toString();
    
    // Update both to sync ratio design
    setW2(sW);
    setH2(sH);
    setW1(sW);
    setH1(sH);
  };

  return (
    <div className="min-h-screen p-0 md:p-0 lg:p-0 overflow-x-hidden bg-[var(--bg)] selection:bg-bau-yellow selection:text-bau-black transition-colors duration-300">
      
      {/* Bauhaus Header / Navigation */}
      <nav className="border-b-4 border-[var(--border)] bg-[var(--card-bg)] p-6 lg:p-10 flex flex-col md:flex-row items-center justify-between gap-8 relative z-50 transition-colors">
        <div className="flex items-center gap-6">
          <div className="flex -space-x-4">
            <div className="w-12 h-12 bau-circle bg-bau-red border-4 border-bau-black z-30" />
            <div className="w-12 h-12 bg-bau-blue border-4 border-bau-black z-20" />
            <div className="w-12 h-12 bg-bau-yellow border-4 border-bau-black rotate-45 z-10" />
          </div>
          <div>
            <h1 className="text-4xl lg:text-5xl font-black uppercase leading-none tracking-tighter text-[var(--fg)]">
              Ratio<span className="text-bau-red">Master</span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="h-1 w-12 bg-[var(--border)]" />
              <p className="text-[10px] font-black tracking-[0.4em] text-gray-500 uppercase">Constructivist Precision • v2.0</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <button 
            onClick={() => setIsDark(!isDark)}
            className="bau-btn bg-[var(--card-bg)] text-[var(--fg)] flex items-center justify-center p-0 w-14 h-14"
          >
            {isDark ? <Sun size={24} /> : <Moon size={24} />}
          </button>
          <button 
            onClick={clear}
            className="bau-btn bg-bau-red text-white flex items-center justify-center p-0 w-14 h-14 active:shadow-none"
            title="Wipe Composition"
          >
            <Trash2 size={24} />
          </button>
        </div>
      </nav>

      {/* Main Construct */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-140px)]">
        
        {/* Sidebar Controls */}
        <div className="lg:col-span-4 border-r-0 lg:border-r-4 border-[var(--border)] p-8 lg:p-12 space-y-12 bg-[var(--card-bg)] transition-colors">
          
          {/* Reference Input Block */}
          <div className="space-y-10 group">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-bau-blue border-4 border-bau-black" />
              <h2 className="text-2xl font-black uppercase tracking-tighter text-[var(--fg)]">The Reference</h2>
            </div>
            
            <div className="space-y-8">
              <RatioInput 
                label="Base Width" 
                id="w1" 
                value={w1} 
                onChange={(v) => handleUpdate('w1', v)} 
                symbol="W1"
              />
              <RatioInput 
                label="Base Height" 
                id="h1" 
                value={h1} 
                onChange={(v) => handleUpdate('h1', v)} 
                symbol="H1"
              />
            </div>

              {/* Multipliers Block */}
              <div className="space-y-4">
                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-500">Quick Scale Factor</span>
                <div className="grid grid-cols-3 gap-3">
                  {[0.5, 1.5, 2, 3, 4, 8].map((mult, i) => {
                    const colors = ['bg-bau-red', 'bg-bau-blue', 'bg-bau-yellow', 'bg-bau-blue', 'bg-bau-red', 'bg-bau-yellow'];
                    return (
                      <button
                        key={mult}
                        onClick={() => scaleAll(mult)}
                        className={`bau-btn ${colors[i % colors.length]} ${i % 3 === 2 ? 'text-bau-black' : 'text-white'} border-2 text-xs font-black p-3 hover:scale-105 active:scale-95`}
                      >
                        {mult}x
                      </button>
                    );
                  })}
                </div>
              </div>

            <button 
              onClick={swap}
              className="bau-btn w-full bg-bau-yellow text-bau-black flex items-center justify-center gap-3 py-5 shadow-[var(--bau-shadow)]"
            >
              <ArrowRightLeft size={20} className="stroke-[3px]" />
              SWAP DIMENSIONS
            </button>
          </div>

          {/* Preset Sector */}
          <div className="space-y-8 pt-10 border-t-4 border-[var(--border)]">
            <h3 className="text-sm font-black uppercase tracking-[0.3em] text-gray-400">Standard Primitives</h3>
            <div className="grid grid-cols-2 gap-4">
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
                  className="group relative flex flex-col p-5 border-2 md:border-4 border-[var(--border)] bau-card !shadow-[var(--preset-shadow)] hover:bg-bau-blue hover:text-white transition-all overflow-hidden"
                >
                  <div className={`absolute top-0 right-0 w-12 h-12 ${preset.color} border-l-2 md:border-l-4 border-b-2 md:border-b-4 border-[var(--border)] group-hover:bg-white`} />
                  <span className="text-xl font-black text-[var(--fg)] group-hover:text-white">{preset.name}</span>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest mt-1 opacity-60 text-[var(--fg)] group-hover:text-white">
                    {preset.w} × {preset.h}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visualization Sector */}
        <div className="lg:col-span-8 flex flex-col relative overflow-hidden bg-[var(--bg)]">
          
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[var(--pattern-opacity)]" 
               style={{ backgroundImage: `radial-gradient(var(--pattern-color) 2px, transparent 2px)`, backgroundSize: '30px 30px' }} />

          {/* Canvas Body */}
          <div className="flex-1 p-8 lg:p-20 flex flex-col relative z-10">
            
            <div className="flex items-center justify-between mb-12">
              <div className="flex flex-col">
                <span className="text-[10px] font-black border-l-4 border-bau-red pl-2 uppercase tracking-[0.4em] text-[var(--fg)]">Visual Composition</span>
                <span className="text-4xl font-black tracking-tighter text-[var(--fg)] mt-1">THE SOLVER</span>
              </div>
              <div className="bau-card bg-[var(--card-bg)] px-6 py-4 flex items-center gap-6">
                 <div className="flex flex-col">
                   <span className="text-[8px] font-black uppercase tracking-[0.2em] text-gray-500">Fixed Ratio</span>
                   <span className="text-2xl font-mono font-black text-bau-blue">
                     {w1 && h1 ? (parseFloat(w1) / parseFloat(h1)).toFixed(2) : '0.00'}:1
                   </span>
                 </div>
                 <div className="w-[2px] h-10 bg-[var(--border)] opacity-20" />
                 <Maximize2 className="text-bau-red stroke-[3px]" />
              </div>
            </div>

            {/* Draggable Area */}
            <div 
              ref={canvasRef}
              className="flex-1 bau-card !bg-[var(--card-bg)] relative flex items-center justify-center p-12 overflow-hidden overflow-x-hidden min-h-[500px]"
            >
              {/* Reference Ghost */}
              {refStyle.width > 0 && (
                <div 
                  style={{ width: `${refStyle.width}px`, height: `${refStyle.height}px` }}
                  className="absolute border-4 border-bau-blue/40 border-dashed bg-bau-blue/5 pointer-events-none flex items-start p-6 transition-all duration-500"
                >
                  <span className="text-[10px] font-black text-bau-blue uppercase tracking-[0.4em] scale-110 ml-2">REFERENCE_BOUNDS</span>
                </div>
              )}

              {/* Active Target Rect */}
              <AnimatePresence>
                {targetStyle.width > 0 && (
                  <motion.div
                    layout
                    style={{ width: `${targetStyle.width}px`, height: `${targetStyle.height}px` }}
                    className="relative bg-bau-red/10 border-4 border-bau-red bau-card flex items-center justify-center group/rect transition-all duration-300"
                  >
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bau-circle bg-bau-red text-white mb-4 border-4 border-bau-black rotate-45">
                        <Maximize2 size={24} />
                      </div>
                      <span className="text-3xl font-mono font-black text-[var(--fg)]">{w2} × {h2}</span>
                      <span className="text-[10px] font-black text-bau-red mt-2 tracking-[0.2em] uppercase">Active Variable Scale</span>
                    </div>

                    {/* Resize Handle (Circle) */}
                    <motion.div
                      drag
                      dragMomentum={false}
                      dragElastic={0}
                      onDragStart={handleDragStart}
                      onDrag={handleDrag}
                      // Key to perfection: we reset the handle's local transform to 0 
                      // because the parent is resizing in real-time to match the mouse position
                      style={{ x: 0, y: 0 }}
                      className="bau-handle bottom-[-20px] right-[-20px]"
                    >
                       <Move size={20} className="stroke-[3px] rotate-45" />
                    </motion.div>
                    
                    {/* Architectural Labels */}
                    <div className="absolute -left-16 top-1/2 -translate-y-1/2 -rotate-90 text-[11px] text-bau-black font-black tracking-[0.4em] bg-bau-yellow border-2 border-bau-black px-2 py-1">
                      H2_{h2}PX
                    </div>
                    <div className="absolute top-[-36px] left-1/2 -translate-x-1/2 text-[11px] text-white font-black tracking-[0.4em] bg-bau-blue border-2 border-bau-black px-2 py-1">
                      W2_{w2}PX
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Target Input Strip */}
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8 relative z-20">
              <div className="relative">
                <RatioInput 
                  label="Target Width" 
                  id="w2" 
                  value={w2} 
                  onChange={(v) => handleUpdate('w2', v)} 
                  symbol="X"
                />
                {w2 && (
                  <button 
                    onClick={() => copyToClipboard('w2', w2)}
                    className="absolute right-12 bottom-5 p-1 text-[var(--fg)] hover:text-bau-blue transition-colors"
                  >
                    {copied === 'w2' ? <Check size={20} className="text-bau-red" /> : <Copy size={20} />}
                  </button>
                )}
              </div>
              <div className="relative">
                <RatioInput 
                  label="Target Height" 
                  id="h2" 
                  value={h2} 
                  onChange={(v) => handleUpdate('h2', v)} 
                  symbol="Y"
                />
                {h2 && (
                  <button 
                    onClick={() => copyToClipboard('h2', h2)}
                    className="absolute right-12 bottom-5 p-1 text-[var(--fg)] hover:text-bau-blue transition-colors"
                  >
                    {copied === 'h2' ? <Check size={20} className="text-bau-red" /> : <Copy size={20} />}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Footprint */}
          <div className="bg-[var(--border)] p-6 flex flex-col md:flex-row justify-between items-center gap-6 border-t-4 border-[var(--border)] transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bau-circle bg-bau-yellow" />
                <p className="text-[10px] font-black text-[var(--bg)] tracking-widest max-w-[200px]">
                  FORM FOLLOWS FUNCTION • ARCHITECTURAL GRID ALIGNED
                </p>
              </div>
              <div className="flex gap-4">
                <div className="w-12 h-6 border-2 border-[var(--card-bg)] opacity-30" />
                <div className="w-12 h-6 bg-bau-red" />
                <div className="w-12 h-6 bg-bau-blue" />
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}
