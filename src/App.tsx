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
    <label htmlFor={id} className="text-[10px] uppercase tracking-[0.2em] font-black text-[var(--fg)] ml-1 border-l-2 border-bau-red pl-2 transition-colors">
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
  
  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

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

  return (
    <div className="min-h-screen p-0 md:p-0 lg:p-0 overflow-x-hidden bg-[var(--bg)] selection:bg-bau-yellow selection:text-bau-black transition-colors duration-300">
      
      {/* Bauhaus Header / Navigation */}
      <nav className="border-b-2 border-[var(--border)] bg-[var(--card-bg)] p-3 lg:p-4 flex flex-col md:flex-row items-center justify-between gap-4 relative z-50 transition-colors">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-3">
            <div className="w-8 h-8 bau-circle bg-bau-red border-2 border-bau-black z-30" />
            <div className="w-8 h-8 bg-bau-blue border-2 border-bau-black z-20" />
            <div className="w-8 h-8 bg-bau-yellow border-2 border-bau-black rotate-45 z-10" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-black uppercase leading-none tracking-tighter text-[var(--fg)]">
              Ratio<span className="text-bau-red">Master</span>
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="h-0.5 w-6 bg-[var(--border)]" />
              <p className="text-[8px] font-black tracking-[0.4em] text-gray-500 uppercase">Constructivist Precision</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
           <button 
            onClick={() => setIsDark(!isDark)}
            className="bau-btn bg-[var(--card-bg)] text-[var(--fg)] flex items-center justify-center p-0 w-10 h-10"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button 
            onClick={clear}
            className="bau-btn bg-bau-red text-white flex items-center justify-center p-0 w-10 h-10 active:shadow-none"
            title="Wipe Composition"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </nav>

      {/* Main Construct */}
      <div className="flex flex-col lg:grid lg:grid-cols-[40%_60%] min-h-[calc(100vh-80px)]">
        
        {/* INPUT ZONE (Mobile: Top / Desktop: Split) */}
        <div className="flex flex-col lg:contents">
          
          {/* Reference Column (Left Top on Desktop) */}
          <div className="order-1 lg:row-start-1 lg:col-start-1 border-b-2 lg:border-b-0 lg:border-r-2 border-[var(--border)] p-4 lg:p-6 space-y-4 bg-[var(--card-bg)] transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 bg-bau-blue border-2 border-bau-black" />
              <h2 className="text-lg font-black uppercase tracking-tighter text-[var(--fg)]">Reference</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-3 pb-2">
              <RatioInput 
                label="Base W" 
                id="w1" 
                value={w1} 
                onChange={(v) => handleUpdate('w1', v)} 
                symbol="W1"
              />
              <RatioInput 
                label="Base H" 
                id="h1" 
                value={h1} 
                onChange={(v) => handleUpdate('h1', v)} 
                symbol="H1"
              />
            </div>
          </div>

          {/* Results/Target Zone (Mobile: 2nd / Desktop: Right Side) */}
          <div className="order-2 lg:row-start-1 lg:row-span-2 lg:col-start-2 relative overflow-hidden bg-[var(--bg)] flex flex-col border-b-2 lg:border-b-0 border-[var(--border)]">
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-[var(--pattern-opacity)]" 
                 style={{ backgroundImage: `radial-gradient(var(--pattern-color) 2px, transparent 2px)`, backgroundSize: '30px 30px' }} />
            
            <div className="flex-1 p-4 lg:p-8 flex flex-col relative z-10 justify-center">
              <div className="flex items-center justify-between mb-4 lg:mb-8">
                <div className="bau-card bg-[var(--card-bg)] px-3 py-1.5 flex items-center gap-3 border-2 border-[var(--border)]">
                   <div className="flex flex-col">
                     <span className="text-[7px] font-black uppercase tracking-[0.2em] text-gray-500">Ratio</span>
                     <span className="text-lg font-mono font-black text-bau-blue">
                       {w1 && h1 ? (parseFloat(w1) / parseFloat(h1)).toFixed(2) : '0.00'}:1
                     </span>
                   </div>
                   <div className="w-[2px] h-6 bg-bau-red" />
                   <Maximize2 size={16} className="text-bau-red stroke-[3px]" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:gap-6 w-full max-w-lg mx-auto">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-bau-red">Width (X)</label>
                  <div className="relative">
                    <input 
                      type="text"
                      inputMode="decimal"
                      value={w2}
                      onChange={(e) => handleUpdate('w2', e.target.value)}
                      className="w-full bg-[var(--card-bg)] border-2 border-[var(--border)] p-3 lg:p-5 text-3xl lg:text-5xl font-black font-mono text-[var(--fg)] outline-none focus:bg-bau-blue/5 transition-all shadow-[var(--bau-shadow)]"
                    />
                    {w2 && (
                      <button 
                        onClick={() => copyToClipboard('w2', w2)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[var(--fg)] hover:text-bau-blue transition-all"
                      >
                        {copied === 'w2' ? <Check size={18} className="text-bau-red" /> : <Copy size={18} />}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-bau-blue">Height (Y)</label>
                  <div className="relative">
                    <input 
                      type="text"
                      inputMode="decimal"
                      value={h2}
                      onChange={(e) => handleUpdate('h2', e.target.value)}
                      className="w-full bg-[var(--card-bg)] border-2 border-[var(--border)] p-3 lg:p-5 text-3xl lg:text-5xl font-black font-mono text-[var(--fg)] outline-none focus:bg-bau-red/5 transition-all shadow-[var(--bau-shadow)]"
                    />
                    {h2 && (
                      <button 
                        onClick={() => copyToClipboard('h2', h2)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-[var(--fg)] hover:text-bau-red transition-all"
                      >
                        {copied === 'h2' ? <Check size={18} className="text-bau-red" /> : <Copy size={18} />}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Footprint (Desktop Only in this col ideally, but let's keep it simple) */}
            <div className="bg-[var(--border)] p-2 px-3 hidden lg:flex justify-between items-center border-t-2 border-[var(--border)] transition-colors">
                <div className="flex items-center gap-2">
                  <p className="text-[7px] font-black text-[var(--bg)] tracking-[0.4em] uppercase">
                    Mathematical Equilibrium
                  </p>
                  <span className="text-[7px] font-black text-[var(--bg)] opacity-40 uppercase tracking-[0.4em]">|</span>
                  <a href="https://waseemanjum.com" target="_blank" rel="noopener noreferrer" className="text-[7px] font-black text-[var(--bg)] tracking-[0.4em] uppercase hover:underline">
                    Build by Waseem Anjum
                  </a>
                </div>
                <div className="flex gap-2">
                  <div className="w-6 h-3 border border-[var(--card-bg)] opacity-30 px-1 flex items-center justify-center">
                    <span className="text-[5px] font-bold text-[var(--card-bg)]">v2.0</span>
                  </div>
                  <div className="w-6 h-3 bg-bau-red" />
                  <div className="w-6 h-3 bg-bau-blue" />
                </div>
            </div>
          </div>

          {/* Control Utility Zone (Mobile: 3rd / Desktop: Left Bottom) */}
          <div className="order-3 lg:row-start-2 lg:col-start-1 lg:border-r-2 border-[var(--border)] p-4 lg:p-6 bg-[var(--card-bg)] space-y-6">
            <div className="space-y-4">
              <div className="flex flex-col gap-4">
                <button 
                  onClick={swap}
                  className="bau-btn w-full bg-bau-yellow text-bau-black flex items-center justify-center gap-3 py-2.5 shadow-[var(--bau-shadow)]"
                >
                  <ArrowRightLeft size={16} className="stroke-[3px]" />
                  <span className="font-black tracking-widest text-[10px]">SWAP AXES</span>
                </button>

                <div className="space-y-2">
                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-500 border-l-2 border-bau-yellow pl-2">Quick Scale</span>
                  <div className="grid grid-cols-6 lg:grid-cols-3 gap-1.5">
                    {[0.5, 1.5, 2, 3, 4, 8].map((mult, i) => {
                      const colors = ['bg-bau-red', 'bg-bau-blue', 'bg-bau-yellow', 'bg-bau-blue', 'bg-bau-red', 'bg-bau-yellow'];
                      return (
                        <button
                          key={mult}
                          onClick={() => scaleAll(mult)}
                          className={`bau-btn ${colors[i % colors.length]} ${i % 3 === 2 ? 'text-bau-black' : 'text-white'} border-2 text-[8px] font-black p-1.5 hover:scale-105 active:shadow-none`}
                        >
                          {mult}x
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t-2 border-[var(--border)]">
              <h3 className="text-[9px] font-black uppercase tracking-[0.3em] text-gray-400">Presets</h3>
              <div className="grid grid-cols-3 gap-1.5">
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
                    className="group relative flex flex-col p-2.5 border-2 border-[var(--border)] bau-card !shadow-[var(--preset-shadow)] hover:bg-bau-blue hover:text-white transition-all overflow-hidden"
                  >
                    <div className={`absolute top-0 right-0 w-4 h-4 ${preset.color} border-l-2 border-b-2 border-[var(--border)] group-hover:bg-white`} />
                    <span className="text-xs font-black text-[var(--fg)] group-hover:text-white">{preset.name}</span>
                    <span className="text-[7px] font-mono font-bold uppercase tracking-widest mt-0.5 opacity-60 text-[var(--fg)] group-hover:text-white">
                      {preset.w}×{preset.h}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-Only Footer */}
      <div className="lg:hidden bg-[var(--border)] p-3 flex justify-between items-center transition-colors">
        <div className="flex flex-col">
          <p className="text-[8px] font-black text-[var(--bg)] tracking-[0.3em] uppercase">
            Mathematical Equilibrium
          </p>
          <a href="https://waseemanjum.com" target="_blank" rel="noopener noreferrer" className="text-[7px] font-black text-[var(--bg)] tracking-[0.3em] uppercase opacity-60 mt-1">
            Build by Waseem Anjum
          </a>
        </div>
        <div className="flex gap-2">
          <div className="w-8 h-4 bg-bau-red" />
          <div className="w-8 h-4 bg-bau-blue" />
        </div>
      </div>
    </div>
  );
}
