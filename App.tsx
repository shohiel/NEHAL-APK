import React, { useState, useCallback, useEffect, useRef } from 'react';
import { URLInput } from './components/URLInput';
import { AnalysisDisplay } from './components/AnalysisDisplay';
import { Loader } from './components/Loader';
import { HistoryPanel } from './components/HistoryPanel';
import { analyzeApkUrl } from './services/geminiService';
import { AnalysisReport, HistoryEntry } from './types';
import { ShieldIcon, HistoryIcon } from './components/Icons';

export type AnalysisStage = 'deconstructing' | 'analyzing' | 'scanning' | null;

const IntroContent: React.FC = () => (
  <div className="text-center p-8 max-w-2xl mx-auto my-12">
    <div className="bg-black/20 p-6 rounded-full inline-block mb-6 border-2 border-fuchsia-500/30">
      <ShieldIcon className="w-16 h-16 text-fuchsia-400" />
    </div>
    <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 to-cyan-400 mb-4">
      Nehal APK Sentinel
    </h1>
    <p className="text-slate-400 text-lg">
      Our AI performs a deep forensic analysis, simulating the unpacking, decompiling, and security auditing of the APK to uncover hidden threats.
    </p>
  </div>
);

const App: React.FC = () => {
  const [url, setUrl] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisStage, setAnalysisStage] = useState<AnalysisStage>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isHistoryPanelOpen, setIsHistoryPanelOpen] = useState(false);

  const stageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('apkSentinelHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to parse history from localStorage", e);
      localStorage.removeItem('apkSentinelHistory');
    }

    return () => {
      if (stageTimerRef.current) {
        clearInterval(stageTimerRef.current);
      }
    };
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!url.trim()) {
      setError('Please enter a valid URL.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    setAnalysisStage('deconstructing');

    const stages: AnalysisStage[] = ['analyzing', 'scanning'];
    let currentStageIndex = 0;
    stageTimerRef.current = window.setInterval(() => {
      if (currentStageIndex < stages.length) {
        setAnalysisStage(stages[currentStageIndex]);
        currentStageIndex++;
      }
    }, 2000);

    try {
      const result = await analyzeApkUrl(url);
      setAnalysisResult(result);
      
      const newEntry: HistoryEntry = {
        id: Date.now().toString(),
        url: url,
        report: result,
        timestamp: new Date().toISOString(),
      };

      setHistory(prevHistory => {
        const updatedHistory = [newEntry, ...prevHistory].slice(0, 20); // Keep last 20
        localStorage.setItem('apkSentinelHistory', JSON.stringify(updatedHistory));
        return updatedHistory;
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
      setAnalysisResult(null);
    } finally {
      setIsLoading(false);
      setAnalysisStage(null);
      if (stageTimerRef.current) {
        clearInterval(stageTimerRef.current);
      }
    }
  }, [url]);

  const handleSelectHistory = (entry: HistoryEntry) => {
    setUrl(entry.url);
    setAnalysisResult(entry.report);
    setError(null);
    setIsLoading(false);
    setIsHistoryPanelOpen(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('apkSentinelHistory');
  };

  return (
    <div className="min-h-screen bg-grid-fuchsia-500/[0.1] flex flex-col items-center p-4 selection:bg-fuchsia-500 selection:text-white">
      <HistoryPanel
        isOpen={isHistoryPanelOpen}
        history={history}
        onSelect={handleSelectHistory}
        onClear={handleClearHistory}
        onClose={() => setIsHistoryPanelOpen(false)}
      />
      <main className="w-full max-w-4xl mx-auto p-4 md:p-8">
        <header className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <ShieldIcon className="w-8 h-8 text-fuchsia-400" />
              <h1 className="text-2xl font-bold text-slate-200">Nehal APK Sentinel</h1>
            </div>
            <button
              onClick={() => setIsHistoryPanelOpen(true)}
              className="p-2 rounded-full text-slate-400 hover:bg-black/20 hover:text-fuchsia-400 transition-colors"
              aria-label="View analysis history"
            >
              <HistoryIcon className="w-6 h-6" />
            </button>
        </header>

        {!isLoading && !analysisResult && !error && <IntroContent />}
        
        <div className="bg-black/20 backdrop-blur-xl border border-fuchsia-500/30 rounded-xl shadow-2xl shadow-black/50 p-6 md:p-8 transition-all duration-500">
          <URLInput 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onSubmit={handleAnalyze}
            isLoading={isLoading}
          />

          {isLoading && (
            <div className="mt-8">
              <Loader stage={analysisStage} />
            </div>
          )}

          {error && (
            <div className="mt-8 text-center p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg">
              <p className="font-semibold">Analysis Failed</p>
              <p className="text-sm">{error}</p>
            </div>
          )}

          {analysisResult && (
            <div className="mt-8">
              <AnalysisDisplay report={analysisResult} />
            </div>
          )}
        </div>
        <footer className="text-center mt-8 text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Nehal APK Sentinel. AI-powered forensic analysis.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;