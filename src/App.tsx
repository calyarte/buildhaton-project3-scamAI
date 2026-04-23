/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Search, 
  Upload, 
  Mic, 
  History as HistoryIcon, 
  Settings,
  Info,
  ChevronRight,
  ShieldAlert,
  ShieldX,
  X,
  Trash2,
  FileAudio,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Fingerprint,
  Plus,
  Minus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeContent, analyzePattern, PatternAnalysisPayload } from './services/aiService';

type AnalysisResult = {
  id: string;
  timestamp: string;
  type: 'text' | 'audio';
  content: string;
  riskScore: number;
  riskLevel: 'CRITIQUE' | 'ÉLEVÉ' | 'MODÉRÉ' | 'FAIBLE';
  findings: string[];
  recommendations: string[];
  explanation?: string;
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'history' | 'patterns'>('home');
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [showAdvice, setShowAdvice] = useState(false);
  
  // Patterns States
  const [witnessMessages, setWitnessMessages] = useState<string[]>(['']);
  const [testMessage, setTestMessage] = useState('');
  const [patternResult, setPatternResult] = useState<PatternAnalysisPayload | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getStatusConfig = (level: string) => {
    switch(level) {
      case 'CRITIQUE': return { color: 'text-red-600', bg: 'bg-red-600', bgSoft: 'bg-red-50', border: 'border-red-200', icon: <ShieldX className="w-8 h-8" />, label: 'Arnaque Confirmée' };
      case 'ÉLEVÉ': return { color: 'text-orange-600', bg: 'bg-orange-600', bgSoft: 'bg-orange-50', border: 'border-orange-200', icon: <AlertCircle className="w-8 h-8" />, label: 'Risque Élevé' };
      case 'MODÉRÉ': return { color: 'text-amber-600', bg: 'bg-amber-600', bgSoft: 'bg-amber-50', border: 'border-amber-200', icon: <Info className="w-8 h-8" />, label: 'Doute Modéré' };
      case 'FAIBLE': return { color: 'text-emerald-600', bg: 'bg-emerald-600', bgSoft: 'bg-emerald-50', border: 'border-emerald-200', icon: <CheckCircle2 className="w-8 h-8" />, label: 'Probablement Sûr' };
      default: return { color: 'text-slate-500', bg: 'bg-slate-500', bgSoft: 'bg-slate-50', border: 'border-slate-200', icon: <Search className="w-8 h-8" />, label: 'Inconnu' };
    }
  };

  const handleAnalyzeText = async () => {
    if (!inputText.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const aiResponse = await analyzeContent(inputText, 'text');
      
      const result: AnalysisResult = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: 'text',
        content: inputText,
        ...aiResponse
      };
      
      setCurrentResult(result);
      setHistory(prev => [result, ...prev]);
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    try {
      const base64 = await fileToBase64(file);
      const aiResponse = await analyzeContent({ mimeType: file.type, data: base64 }, 'audio');
      
      const result: AnalysisResult = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: 'audio',
        content: `Fichier audio: ${file.name}`,
        ...aiResponse
      };
      
      setCurrentResult(result);
      setHistory(prev => [result, ...prev]);
    } catch (error) {
      console.error("Audio analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result?.toString().split(',')[1];
        if (base64String) resolve(base64String);
        else reject(new Error("Failed to convert file to base64"));
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const clearHistory = () => {
    setHistory([]);
    setCurrentPage('home');
  };

  const selectFromHistory = (result: AnalysisResult) => {
    setCurrentResult(result);
    setCurrentPage('home');
  };

  const handleAnalyzePattern = async () => {
    const validWitnesses = witnessMessages.filter(m => m.trim().length > 0);
    if (validWitnesses.length === 0 || !testMessage.trim()) return;
    
    setIsAnalyzing(true);
    try {
      const result = await analyzePattern(validWitnesses, testMessage);
      setPatternResult(result);
    } catch (error) {
      console.error("Pattern analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const addWitnessField = () => setWitnessMessages([...witnessMessages, '']);
  const removeWitnessField = (index: number) => {
    if (witnessMessages.length > 1) {
      const newWitnesses = [...witnessMessages];
      newWitnesses.splice(index, 1);
      setWitnessMessages(newWitnesses);
    }
  };
  const updateWitnessField = (index: number, val: string) => {
    const newWitnesses = [...witnessMessages];
    newWitnesses[index] = val;
    setWitnessMessages(newWitnesses);
  };

  const renderHome = () => (
    <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Input Panel */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-10 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Search className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Analyse de Message</h2>
            </div>
            <div className="text-[10px] bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-100 font-bold uppercase tracking-widest">Système Prêt</div>
          </div>

          <div className="space-y-6">
            <div className="relative">
              <textarea 
                className="w-full h-64 bg-slate-50 border border-slate-200 rounded-2xl p-6 text-slate-800 placeholder:text-slate-400 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none transition-all resize-none leading-relaxed text-base"
                placeholder="Copiez-collez ici le message suspect (SMS, email, offre d'emploi)..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <div className="absolute bottom-4 right-4 text-[10px] text-slate-400 font-medium uppercase tracking-widest">Analyse ShieldAI</div>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4">
              <button 
                onClick={handleAnalyzeText}
                disabled={isAnalyzing || !inputText.trim()}
                className="flex-[3] bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] tracking-tight text-lg"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyse en cours...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Lancer l'expertise
                  </>
                )}
              </button>

              <div className="flex-[1] flex gap-3">
                <input 
                  type="file" 
                  accept="audio/*" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                  className="flex-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl transition-all text-slate-600 flex flex-col items-center justify-center gap-1 group py-3" 
                  title="Analyse audio"
                >
                  <Upload className="w-5 h-5 group-hover:scale-110 transition-transform text-blue-600" />
                  <span className="text-[10px] font-bold uppercase tracking-tight">Audio</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content Suggestions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {[
             { title: "Exemple SMS Banquaire", content: "URGENT : Votre virement de 1250€ a été suspendu pour activité suspecte. Cliquez ici pour valider : https://bit.ly/secure-bank-now" },
             { title: "Exemple Offre d'Emploi", content: "Bonjour, suite à votre candidature, nous vous proposons un CDI en télétravail payé 4500€/mois. Fournissez votre RIB et copie de CNI immédiatement." }
           ].map((ex, idx) => (
             <div 
              key={idx}
              onClick={() => setInputText(ex.content)}
              className="bg-white border border-slate-200 p-5 rounded-2xl cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 transition-all group"
             >
               <div className="flex items-center justify-between mb-2">
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{ex.title}</p>
                 <ArrowRight className="w-3 h-3 text-slate-300 group-hover:text-blue-500 transition-colors" />
               </div>
               <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">"{ex.content}"</p>
             </div>
           ))}
        </div>
      </div>

      {/* Results Panel */}
      <div className="lg:col-span-5">
        <AnimatePresence mode="wait">
          {currentResult ? (
            <motion.div 
              key={currentResult.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white border border-slate-200 rounded-3xl p-8 h-full flex flex-col relative overflow-hidden"
            >
              <div className={`absolute top-0 left-0 right-0 h-1.5 ${getStatusConfig(currentResult.riskLevel).bg}`} />

              <div className="flex items-center justify-between mb-8">
                <div className="flex flex-col">
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Diagnostic <span className="text-blue-600">ShieldAI</span></h2>
                  <span className="text-[10px] text-slate-400 font-mono mt-1 uppercase">ID: {currentResult.id.toUpperCase()}</span>
                </div>
                {currentResult.type === 'audio' && <FileAudio className="w-5 h-5 text-blue-500" />}
              </div>

              <div className="flex flex-col items-center text-center space-y-6 mb-8">
                <div className="relative">
                  <svg className="w-40 h-40 -rotate-90">
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                    <motion.circle 
                      cx="80" cy="80" r="70" 
                      stroke="currentColor" strokeWidth="8" fill="transparent" 
                      strokeDasharray="440"
                      initial={{ strokeDashoffset: 440 }}
                      animate={{ strokeDashoffset: 440 - (440 * currentResult.riskScore) / 100 }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      className={getStatusConfig(currentResult.riskLevel).color}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-slate-900">{currentResult.riskScore}%</span>
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Risque</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-widest ${getStatusConfig(currentResult.riskLevel).bgSoft} ${getStatusConfig(currentResult.riskLevel).color} ${getStatusConfig(currentResult.riskLevel).border}`}>
                    {getStatusConfig(currentResult.riskLevel).label}
                  </div>
                  {currentResult.explanation && (
                    <p className="text-slate-600 text-sm leading-relaxed px-4 italic">
                     "{currentResult.explanation}"
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-6 flex-grow overflow-y-auto custom-scrollbar pr-2">
                {currentResult.findings.length > 0 && (
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <h4 className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-400 mb-4 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" /> Analyse des Menaces
                    </h4>
                    <ul className="space-y-3">
                      {currentResult.findings.map((f, i) => (
                        <li key={i} className="flex gap-3 text-sm text-slate-700">
                          <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${getStatusConfig(currentResult.riskLevel).color}`} />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-blue-600 p-6 rounded-2xl text-white">
                  <h4 className="text-[11px] font-bold uppercase tracking-[0.1em] text-blue-100 mb-4 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" /> Protocole Recommandé
                  </h4>
                  <ul className="space-y-3">
                    {currentResult.recommendations.map((r, i) => (
                      <li key={i} className="flex gap-3 text-sm font-medium">
                        <ChevronRight className="w-4 h-4 shrink-0 mt-0.5 text-blue-200" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 h-full flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center">
                <ShieldAlert className="w-10 h-10 text-slate-300" />
              </div>
              <div className="space-y-2">
                <h3 className="text-slate-400 font-bold uppercase tracking-widest text-xs">Analyseur ShieldAI</h3>
                <p className="text-slate-500 text-sm max-w-[240px] leading-relaxed">
                  Fournissez une preuve pour lancer le moteur de détection.
                </p>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );

  const renderPatterns = () => (
    <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-10 relative">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Fingerprint className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Liste Témoin (Auteur)</h2>
              <p className="text-xs text-slate-500 font-medium">Ajoutez des messages confirmés de l'auteur pour créer son empreinte stylistique.</p>
            </div>
          </div>

          <div className="space-y-4">
            {witnessMessages.map((msg, idx) => (
              <div key={idx} className="flex gap-2">
                <textarea 
                  className="flex-grow min-h-[60px] bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-purple-500/10 outline-none transition-all resize-none"
                  placeholder={`Message témoin ${idx + 1}...`}
                  value={msg}
                  onChange={(e) => updateWitnessField(idx, e.target.value)}
                />
                <button 
                  onClick={() => removeWitnessField(idx)}
                  className="p-2 h-fit bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all"
                  disabled={witnessMessages.length <= 1}
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button 
              onClick={addWitnessField}
              className="w-full py-3 border border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-purple-400 hover:text-purple-600 transition-all flex items-center justify-center gap-2 text-sm font-bold"
            >
              <Plus className="w-4 h-4" /> Ajouter un témoin
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-10 relative">
          <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-blue-50 rounded-lg">
               <Search className="w-5 h-5 text-blue-600" />
             </div>
             <h2 className="text-xl font-bold text-slate-900 tracking-tight">Message à Tester</h2>
          </div>
          <textarea 
            className="w-full h-32 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 focus:ring-2 focus:ring-blue-500/10 outline-none transition-all resize-none mb-6"
            placeholder="Copiez ici le message dont vous souhaitez vérifier l'origine..."
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
          />
          <button 
            onClick={handleAnalyzePattern}
            disabled={isAnalyzing || !testMessage.trim() || witnessMessages.filter(m => m.trim()).length === 0}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all"
          >
            {isAnalyzing ? "Analyse stylographique..." : "Vérifier la similarité"}
          </button>
        </div>
      </div>

      <div className="lg:col-span-5">
        <AnimatePresence mode="wait">
          {patternResult ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-3xl p-8 h-full flex flex-col"
            >
              <div className={`absolute top-0 left-0 right-0 h-1.5 ${patternResult.isSameAuthor ? 'bg-emerald-500' : 'bg-red-500'}`} />
              <div className="flex items-center justify-between mb-8">
                 <h2 className="text-xl font-bold text-slate-900 tracking-tight">Verdict Empreinte</h2>
                 <Fingerprint className={`w-8 h-8 ${patternResult.isSameAuthor ? 'text-emerald-500' : 'text-red-500'}`} />
              </div>

              <div className="flex flex-col items-center text-center space-y-6 mb-8">
                <div className="w-32 h-32 rounded-full border-8 border-slate-50 flex items-center justify-center relative">
                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                    <motion.circle 
                      cx="64" cy="64" r="56" 
                      stroke="currentColor" strokeWidth="8" fill="transparent" 
                      strokeDasharray="351"
                      initial={{ strokeDashoffset: 351 }}
                      animate={{ strokeDashoffset: 351 - (351 * patternResult.similarityScore) / 100 }}
                      className={patternResult.isSameAuthor ? 'text-emerald-500' : 'text-red-500'}
                    />
                  </svg>
                  <span className="text-3xl font-black">{patternResult.similarityScore}%</span>
                </div>
                <div>
                   <h3 className={`text-2xl font-black uppercase tracking-tight ${patternResult.isSameAuthor ? 'text-emerald-600' : 'text-red-600'}`}>
                    {patternResult.isSameAuthor ? "Même Auteur" : "Auteur Différent"}
                   </h3>
                   <p className="text-slate-500 text-sm mt-3 px-4 italic leading-relaxed">"{patternResult.explanation}"</p>
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex-grow">
                 <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Points de Concordance Stylistique</h4>
                 <ul className="space-y-3">
                   {patternResult.stylisticMatch.map((match, i) => (
                     <li key={i} className="flex gap-3 text-sm text-slate-700">
                       <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${patternResult.isSameAuthor ? 'text-emerald-500' : 'text-slate-400'}`} />
                       {match}
                     </li>
                   ))}
                 </ul>
              </div>
            </motion.div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-3xl p-12 h-full flex flex-col items-center justify-center text-center space-y-6">
              <Fingerprint className="w-12 h-12 text-slate-200" />
              <p className="text-slate-500 text-sm max-w-[240px]">Remplissez la liste témoin et le message de test pour comparer les signatures stylistiques.</p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );

  const renderHistory = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Historique des Scans</h2>
          <p className="text-slate-500 mt-1">Retrouvez toutes vos analyses locales sécurisées</p>
        </div>
        {history.length > 0 && (
          <button 
            onClick={clearHistory}
            className="flex items-center gap-2 text-sm font-bold text-red-600 hover:bg-red-50 px-4 py-2 rounded-xl transition-all"
          >
            <Trash2 className="w-4 h-4" /> Effacer tout
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="py-32 bg-white border border-dashed border-slate-200 rounded-3xl text-center space-y-4">
          <HistoryIcon className="w-12 h-12 text-slate-200 mx-auto" />
          <p className="text-slate-400 font-medium tracking-tight">Aucun scan enregistré pour le moment.</p>
          <button 
            onClick={() => setCurrentPage('home')}
            className="text-blue-600 font-bold text-sm hover:underline"
          >
            Lancer une première analyse
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {history.map((item) => (
            <motion.div 
              layoutId={item.id}
              key={item.id} 
              onClick={() => selectFromHistory(item)}
              className="bg-white border border-slate-200 p-6 rounded-3xl cursor-pointer hover:border-blue-300 transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusConfig(item.riskLevel).bgSoft} ${getStatusConfig(item.riskLevel).color}`}>
                  {item.riskLevel}
                </div>
                <span className="text-[10px] text-slate-400 font-mono">{item.timestamp}</span>
              </div>
              <p className="text-sm font-bold text-slate-800 line-clamp-2 mb-4 leading-relaxed h-10">
                {item.type === 'audio' && <FileAudio className="inline w-4 h-4 text-blue-500 mr-2 mb-1" />}
                {item.content}
              </p>
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full border-2 border-slate-100 flex items-center justify-center text-[10px] font-black text-slate-900">
                    {item.riskScore}%
                  </div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Risque</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-blue-100">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-16 gap-6">
          <div className="flex items-center gap-4 group cursor-pointer" onClick={() => setCurrentPage('home')}>
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105">
              <ShieldCheck className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Shield<span className="text-blue-600">AI</span></h1>
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.2em] leading-none mt-1">Protocole de confiance</p>
            </div>
          </div>
          
          <nav className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-slate-200">
            <button 
              onClick={() => setCurrentPage('home')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                currentPage === 'home' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Search className="w-4 h-4" />
              Analyse
            </button>
            <button 
              onClick={() => setCurrentPage('patterns')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                currentPage === 'patterns' ? 'bg-purple-600 text-white' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Fingerprint className="w-4 h-4" />
              Patterns
            </button>
            <button 
              onClick={() => setCurrentPage('history')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                currentPage === 'history' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <HistoryIcon className="w-4 h-4" />
              Historique
            </button>
            <div className="w-px h-6 bg-slate-200 mx-2" />
            <button 
              onClick={() => setShowAdvice(true)}
              className="p-2.5 hover:bg-slate-50 rounded-xl text-slate-500 hover:text-blue-600 transition-all"
              title="Conseils de sécurité"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </nav>
        </header>

        {currentPage === 'home' ? renderHome() : currentPage === 'patterns' ? renderPatterns() : renderHistory()}

        {/* Advice Modal */}
        <AnimatePresence>
          {showAdvice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAdvice(false)}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="relative bg-white w-full max-w-4xl rounded-[2.5rem] overflow-hidden flex flex-col max-h-[90vh]"
              >
                <div className="p-10 pb-0 flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-4xl font-bold tracking-tight text-slate-900">Check-list de Protection</h2>
                    <p className="text-blue-600 font-bold uppercase tracking-widest text-[10px]">Agissez avant qu'il ne soit trop tard</p>
                  </div>
                  <button onClick={() => setShowAdvice(false)} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all group">
                    <X className="w-6 h-6 text-slate-400 group-hover:text-slate-900" />
                  </button>
                </div>

                <div className="p-10 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-8 custom-scrollbar">
                  {[
                    { 
                      title: "Contactez via un canal officiel", 
                      desc: "Si une banque vous appelle, raccrochez et rappelez le numéro qui figure au dos de votre carte bancaire personnelle.",
                      icon: Search,
                      color: "text-blue-600",
                      bg: "bg-blue-50"
                    },
                    { 
                      title: "Refusez l'Urgence", 
                      desc: "Le sentiment d'urgence est l'arme n°1. Prenez toujours 10 minutes pour respirer et analyser la situation froidement.",
                      icon: AlertTriangle,
                      color: "text-orange-600",
                      bg: "bg-orange-50"
                    },
                    { 
                      title: "Jamais de Coordonnées par SMS", 
                      desc: "Aucune administration légitime ne demande vos identifiants ou codes OTP via un message texte ou un appel sortant.",
                      icon: ShieldAlert,
                      color: "text-red-600",
                      bg: "bg-red-50"
                    },
                    { 
                      title: "Signalez l'arnaque", 
                      desc: "Transférez les SMS frauduleux au 33700 et signalez les sites de phishing sur 'Phishing Initiative'.",
                      icon: ShieldX,
                      color: "text-slate-600",
                      bg: "bg-slate-50"
                    }
                  ].map((item, i) => (
                    <div key={i} className="bg-slate-50/50 border border-slate-100 p-8 rounded-[2rem] space-y-4 hover:bg-slate-100/50 transition-all">
                      <div className={`w-14 h-14 p-3 rounded-2xl flex items-center justify-center ${item.bg} ${item.color}`}>
                        <item.icon className="w-full h-full" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 tracking-tight">{item.title}</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                  
                  <div className="md:col-span-2 bg-slate-900 rounded-[2rem] p-10 flex flex-col md:flex-row items-center justify-between gap-8 mt-4 text-white">
                    <div className="space-y-2">
                        <h4 className="text-2xl font-bold tracking-tight">Signalement Cyber</h4>
                        <p className="text-slate-400 text-sm leading-relaxed max-w-lg">
                          Si vous avez déjà été victime, déposez immédiatement une plainte via la plateforme officielle THÉSÉE sur <span className="text-blue-400 font-bold underline cursor-pointer">service-public.fr</span>.
                        </p>
                    </div>
                    <button className="bg-blue-600 text-white font-bold px-8 py-4 rounded-2xl tracking-tight text-sm hover:bg-blue-500 transition-all shrink-0">
                      Urgences Cybermalveillance
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Global Styles for Scrollbar */}
        <style dangerouslySetInnerHTML={{ __html: `
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #E2E8F0;
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #CBD5E1;
          }
          body {
             overflow-y: scroll;
          }
        `}} />
      </div>
    </div>
  );
}
