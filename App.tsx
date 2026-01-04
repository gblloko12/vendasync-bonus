
import React, { useState, useMemo, useEffect } from 'react';
import { 
  Zap, Package, Briefcase, Hammer, PartyPopper, 
  CalendarClock, MonitorPlay, Sparkles, User, 
  Target, Flame, Loader2, Copy, Check, Headphones,
  AlertCircle, BrainCircuit, Rocket, TrendingUp, ChevronRight,
  ShieldCheck, Globe, Settings, X, Key, Smartphone, MessageCircle, Send,
  Lock, MousePointer2
} from 'lucide-react';
import { SalesStrategy, ToneOfVoice, AppState, DealFinancials } from './types';
import { DealFinancialsCard } from './components/DealFinancials';
import { ObjectionHandler } from './components/ObjectionHandler';
import { generateSalesScript } from './services/geminiService';

const STRATEGIES = [
  { id: SalesStrategy.EVENTS, name: 'Eventos', icon: PartyPopper, color: 'text-pink-400' },
  { id: SalesStrategy.HEALTH_BEAUTY, name: 'Saúde/Estética', icon: CalendarClock, color: 'text-emerald-400' },
  { id: SalesStrategy.LEGAL_CONSULTING, name: 'Consultoria', icon: Briefcase, color: 'text-blue-400' },
  { id: SalesStrategy.TRADES_CONSTRUCTION, name: 'Serviços/Obras', icon: Hammer, color: 'text-orange-400' },
  { id: SalesStrategy.RETAIL_DELIVERY, name: 'Varejo/Loja', icon: Package, color: 'text-purple-400' },
  { id: SalesStrategy.DIGITAL_INFO, name: 'Infoproduto', icon: MonitorPlay, color: 'text-cyan-400' }
];

export default function App() {
  const [state, setState] = useState<AppState>({
    productName: '',
    price: '',
    cost: '',
    extraInfo: '',
    targetAudience: '',
    strategy: SalesStrategy.DIGITAL_INFO,
    tone: ToneOfVoice.DIRECT,
    generatedScript: null,
    isGenerating: false
  });

  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<Record<number, boolean>>({});
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(localStorage.getItem('VENDASYNC_KEY') || '');
  const [isKeyActive, setIsKeyActive] = useState(!!(process.env.API_KEY || localStorage.getItem('VENDASYNC_KEY')));

  const saveKey = () => {
    localStorage.setItem('VENDASYNC_KEY', apiKeyInput);
    setIsKeyActive(true);
    setShowKeyModal(false);
    window.location.reload();
  };

  const financials = useMemo((): DealFinancials => {
    const p = parseFloat(state.price.replace(',', '.')) || 0;
    const c = parseFloat(state.cost.replace(',', '.')) || 0;
    const profit = p - c;
    const margin = p > 0 ? (profit / p) * 100 : 0;
    return {
      fullPrice: p,
      cashPrice: p * 0.9,
      cost: c,
      profit,
      margin,
      installments: `12x de R$ ${((p * 1.05) / 12).toFixed(2)}`,
      health: margin < 15 ? 'critical' : margin < 30 ? 'warning' : 'good'
    };
  }, [state.price, state.cost]);

  const handleCreateScript = async () => {
    if (!isKeyActive) { setShowKeyModal(true); return; }
    setState(prev => ({ ...prev, isGenerating: true }));
    setError(null);
    try {
      const script = await generateSalesScript({
        ...state,
        priceFormatted: financials.fullPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
        cashPriceFormatted: financials.cashPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
        installmentsFormatted: financials.installments
      });
      setState(prev => ({ ...prev, generatedScript: script }));
    } catch (err: any) {
      if (err.message === "MISSING_KEY") setShowKeyModal(true);
      else setError("Falha na conexão com a IA. Verifique sua chave.");
    } finally {
      setState(prev => ({ ...prev, isGenerating: false }));
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopyStatus({ ...copyStatus, [index]: true });
    setTimeout(() => setCopyStatus(prev => ({ ...prev, [index]: false })), 2000);
  };

  // Onboarding View
  if (!isKeyActive && !showKeyModal) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#050505] p-6 overflow-hidden">
        <div className="max-w-md w-full glass p-12 rounded-[3rem] text-center space-y-8 animate-in zoom-in-95 duration-700">
           <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-10">
              <Lock className="w-10 h-10 text-emerald-500" />
           </div>
           <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase">VendaSync <span className="text-emerald-500">Active</span></h1>
           <p className="text-sm text-neutral-500 font-medium leading-relaxed">Sua engine de vendas está offline. Para começar a converter chats em lucro, insira sua chave de ativação.</p>
           <button 
            onClick={() => setShowKeyModal(true)}
            className="w-full py-6 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-3"
           >
             <Key className="w-4 h-4" /> Ativar Sistema Agora
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#050505] flex flex-col font-sans selection:bg-emerald-500/30">
      
      {/* Top Bar */}
      <header className="h-20 shrink-0 glass flex items-center justify-between px-10 z-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg shadow-white/5">
            <Zap className="w-6 h-6 text-black fill-black" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter text-white uppercase italic">VendaSync <span className="text-emerald-500">OS</span></h1>
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
               <p className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest">IA Command Center v2.5</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
             <p className="text-[10px] font-black text-white uppercase tracking-widest">Faturamento Estimado</p>
             <p className="text-sm font-bold text-emerald-500">R$ {(financials.profit * 10).toLocaleString()} <span className="text-[9px] text-neutral-600">/ 10 vends</span></p>
          </div>
          <button 
            onClick={() => setShowKeyModal(true)}
            className="p-3 glass rounded-xl hover:bg-white/10 transition-all text-neutral-400"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Control Panel */}
        <aside className="w-[450px] shrink-0 glass-emerald border-r border-white/5 overflow-y-auto p-10 space-y-10 custom-scrollbar">
          <div className="space-y-8">
            <section>
              <h3 className="text-[10px] font-black text-neutral-500 uppercase tracking-[0.3em] mb-6">1. Parâmetros de Oferta</h3>
              <DealFinancialsCard data={financials} />
            </section>

            <section className="space-y-4">
              <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest px-1">Nicho do Negócio</label>
              <div className="grid grid-cols-2 gap-3">
                {STRATEGIES.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setState(p => ({ ...p, strategy: s.id }))}
                    className={`flex items-center gap-4 p-5 rounded-2xl border transition-all duration-300 ${state.strategy === s.id ? 'bg-white border-white' : 'glass hover:border-white/20'}`}
                  >
                    <s.icon className={`w-5 h-5 shrink-0 ${state.strategy === s.id ? 'text-black' : s.color}`} />
                    <span className={`text-[10px] font-bold uppercase tracking-tighter ${state.strategy === s.id ? 'text-black' : 'text-neutral-400'}`}>{s.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-6 glass p-8 rounded-[2rem]">
               <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black text-neutral-600 uppercase tracking-widest px-1 italic">Nome do Produto</label>
                    <input 
                      type="text" 
                      value={state.productName}
                      onChange={e => setState(p => ({ ...p, productName: e.target.value }))}
                      placeholder="Ex: Mentoria Elite"
                      className="w-full bg-black/40 border border-white/5 rounded-xl px-5 py-4 text-xs text-white focus:border-emerald-500/50 outline-none transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-neutral-600 uppercase tracking-widest px-1">Preço Final</label>
                      <input 
                        type="text" 
                        value={state.price}
                        onChange={e => setState(p => ({ ...p, price: e.target.value }))}
                        placeholder="R$ 0,00"
                        className="w-full bg-black/40 border border-white/5 rounded-xl px-5 py-4 text-xs text-white focus:border-emerald-500/50 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-neutral-600 uppercase tracking-widest px-1">Custo</label>
                      <input 
                        type="text" 
                        value={state.cost}
                        onChange={e => setState(p => ({ ...p, cost: e.target.value }))}
                        placeholder="R$ 0,00"
                        className="w-full bg-black/40 border border-white/5 rounded-xl px-5 py-4 text-xs text-white focus:border-red-500/50 outline-none transition-all"
                      />
                    </div>
                  </div>
               </div>
               <button 
                onClick={handleCreateScript}
                disabled={state.isGenerating || !state.productName || !state.price}
                className="w-full bg-emerald-500 text-black py-6 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] hover:bg-emerald-400 transition-all shadow-[0_15px_40px_rgba(16,185,129,0.2)] flex items-center justify-center gap-3 disabled:opacity-30 active:scale-[0.98]"
              >
                {state.isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Rocket className="w-5 h-5" />}
                {state.isGenerating ? "Gerando Engenharia..." : "Gerar Roteiro Vencedor"}
              </button>
            </section>

            <ObjectionHandler productName={state.productName} tone={state.tone} />
          </div>
        </aside>

        {/* Center Canvas */}
        <section className="flex-1 bg-[radial-gradient(circle_at_50%_50%,_rgba(16,185,129,0.03),_transparent)] relative overflow-hidden flex flex-col items-center justify-center p-12">
          
          {!state.generatedScript && !state.isGenerating && (
             <div className="text-center space-y-8 max-w-lg animate-in fade-in duration-1000">
                <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mx-auto blur-sm">
                   <Target className="w-16 h-16 text-neutral-800" />
                </div>
                <h2 className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none">Pronto para <br/>vender?</h2>
                <p className="text-sm text-neutral-600 font-medium tracking-wide">Configure sua oferta ao lado e deixe a inteligência artificial orquestrar sua conversão.</p>
             </div>
          )}

          {state.isGenerating && (
            <div className="space-y-8 text-center animate-in fade-in">
               <div className="relative inline-block">
                  <div className="w-24 h-24 border-2 border-emerald-500/20 rounded-full animate-ping absolute inset-0" />
                  <div className="w-24 h-24 glass rounded-full flex items-center justify-center relative z-10">
                     <BrainCircuit className="w-10 h-10 text-emerald-500 animate-pulse" />
                  </div>
               </div>
               <p className="text-[12px] font-black text-white uppercase tracking-[0.6em]">Processando Gatilhos Mentais</p>
            </div>
          )}

          {state.generatedScript && (
             <div className="w-full h-full flex gap-12 animate-in slide-in-from-bottom-12 duration-700">
                {/* Timeline Panel */}
                <div className="flex-1 space-y-8 overflow-y-auto pr-6 custom-scrollbar">
                   {state.generatedScript.map((step, idx) => (
                      <div key={idx} className="glass p-10 rounded-[3rem] relative group hover:border-emerald-500/30 transition-all">
                         <div className="absolute -left-4 top-10 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center font-black text-xs shadow-xl">
                            {idx + 1}
                         </div>
                         <div className="flex items-center justify-between mb-6">
                            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{step.stage}</span>
                            {step.type === 'audio' && <Headphones className="w-4 h-4 text-cyan-400" />}
                         </div>
                         <p className="text-xl text-neutral-100 font-medium leading-relaxed mb-8 italic">"{step.content}"</p>
                         <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 text-[10px] font-bold text-neutral-500 bg-black/40 px-4 py-2 rounded-xl">
                               <Sparkles className="w-3 h-3 text-emerald-500" /> Gatilho: {step.tip}
                            </div>
                            <button 
                              onClick={() => copyToClipboard(step.content, idx)}
                              className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${copyStatus[idx] ? 'bg-emerald-500 text-black' : 'bg-white text-black hover:bg-emerald-400'}`}
                            >
                               {copyStatus[idx] ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                               {copyStatus[idx] ? "Copiado" : "Copiar"}
                            </button>
                         </div>
                      </div>
                   ))}
                </div>

                {/* WhatsApp Mock Preview */}
                <div className="w-[380px] shrink-0 h-fit sticky top-0 hidden xl:block">
                   <div className="w-full aspect-[9/18.5] bg-[#0b141a] rounded-[3.5rem] border-[8px] border-neutral-900 whatsapp-shadow relative overflow-hidden flex flex-col">
                      <div className="h-24 bg-[#202c33] shrink-0 flex items-center gap-4 px-6 pt-4">
                         <div className="w-10 h-10 rounded-full bg-neutral-700 flex items-center justify-center">
                            <User className="w-6 h-6 text-neutral-500" />
                         </div>
                         <div>
                            <p className="text-sm font-bold text-white tracking-tight">Potencial Cliente</p>
                            <p className="text-[9px] text-emerald-500">online</p>
                         </div>
                      </div>
                      <div className="flex-1 p-6 space-y-4 overflow-y-auto custom-scrollbar bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat">
                         {state.generatedScript.map((step, idx) => (
                            <div key={idx} className={`max-w-[85%] p-3 rounded-lg shadow-sm text-[11px] leading-relaxed relative ${step.type === 'message' || step.type === 'audio' ? 'bg-[#005c4b] text-white self-end rounded-tr-none' : 'bg-[#202c33] text-neutral-200 self-start rounded-tl-none hidden'}`}>
                               {step.content}
                               <span className="block text-[8px] text-emerald-300 text-right mt-1 opacity-50">12:00</span>
                            </div>
                         ))}
                      </div>
                      <div className="h-16 bg-[#202c33] shrink-0 flex items-center px-6 gap-4">
                         <div className="flex-1 h-10 bg-[#2a3942] rounded-full" />
                         <div className="w-10 h-10 bg-[#00a884] rounded-full flex items-center justify-center">
                            <Send className="w-5 h-5 text-black" />
                         </div>
                      </div>
                   </div>
                   <p className="text-center mt-6 text-[10px] font-black text-neutral-700 uppercase tracking-[0.4em]">WhatsApp Preview Active</p>
                </div>
             </div>
          )}
        </section>
      </main>

      {/* Activation Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl animate-in fade-in">
          <div className="max-w-md w-full glass p-12 rounded-[3.5rem] space-y-10 relative overflow-hidden shadow-[0_0_150px_rgba(16,185,129,0.1)] border-emerald-500/20">
             <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-emerald-500/10 rounded-2xl">
                   <Key className="w-6 h-6 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Ativação de Sistema</h2>
             </div>
             <p className="text-sm text-neutral-500 leading-relaxed">
               Este SaaS usa a engine Gemini para orquestrar suas vendas. Insira sua chave para liberar o processamento.
             </p>
             <div className="space-y-4">
                <input 
                  type="password"
                  value={apiKeyInput}
                  onChange={e => setApiKeyInput(e.target.value)}
                  placeholder="Insira sua Gemini API Key..."
                  className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-5 text-sm text-emerald-400 font-mono outline-none focus:border-emerald-500 transition-all"
                />
                <a 
                  href="https://aistudio.google.com/app/apikey" 
                  target="_blank" 
                  className="block text-[10px] font-black text-emerald-500 uppercase tracking-widest hover:text-white transition-colors text-center"
                >
                  Obter chave grátis no Google AI Studio →
                </a>
             </div>
             <button 
                onClick={saveKey}
                className="w-full py-6 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:bg-emerald-400 transition-all shadow-2xl active:scale-95"
             >
               Salvar e Inicializar Engine
             </button>
             <button 
                onClick={() => setShowKeyModal(false)}
                className="w-full text-[10px] font-black text-neutral-600 uppercase tracking-widest hover:text-white transition-colors"
             >
               Cancelar
             </button>
          </div>
        </div>
      )}
    </div>
  );
}
