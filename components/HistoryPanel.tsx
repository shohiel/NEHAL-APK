import React from 'react';
import { HistoryEntry, RiskLevel } from '../types';
import { 
    ClockIcon, TrashIcon, XIcon, ShieldCheckIcon, 
    ShieldExclamationIcon, ShieldXIcon 
} from './Icons';

interface HistoryPanelProps {
  isOpen: boolean;
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
  onClose: () => void;
}

const riskConfig = {
    [RiskLevel.SAFE]: { Icon: ShieldCheckIcon, color: 'text-green-300' },
    [RiskLevel.CAUTION]: { Icon: ShieldExclamationIcon, color: 'text-yellow-300' },
    [RiskLevel.DANGEROUS]: { Icon: ShieldXIcon, color: 'text-red-400' },
    [RiskLevel.UNKNOWN]: { Icon: ShieldExclamationIcon, color: 'text-slate-400' }
};

const HistoryItem: React.FC<{ entry: HistoryEntry; onSelect: (entry: HistoryEntry) => void; }> = ({ entry, onSelect }) => {
    const { report, url, timestamp } = entry;
    const { Icon, color } = riskConfig[report.overallRisk];
    
    const formattedDate = new Intl.DateTimeFormat('en-US', {
        year: 'numeric', month: 'short', day: 'numeric', 
        hour: 'numeric', minute: '2-digit', hour12: true
    }).format(new Date(timestamp));

    return (
        <button 
            onClick={() => onSelect(entry)}
            className="w-full text-left p-3 rounded-lg hover:bg-fuchsia-500/10 transition-colors duration-200"
        >
            <div className="flex items-center gap-3">
                <Icon className={`w-6 h-6 flex-shrink-0 ${color}`} />
                <div className="flex-grow overflow-hidden">
                    <p className="text-sm font-semibold text-slate-200 truncate">{url}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                        <ClockIcon className="w-3 h-3" />
                        <span>{formattedDate}</span>
                    </div>
                </div>
            </div>
        </button>
    );
};

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, history, onSelect, onClear, onClose }) => {
    return (
        <>
            {/* Backdrop */}
            <div
                onClick={onClose}
                className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                aria-hidden="true"
            />
            
            {/* Panel */}
            <aside className={`fixed top-0 right-0 h-full w-full max-w-md bg-black/50 backdrop-blur-xl border-l border-fuchsia-500/20 z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-fuchsia-500/20 flex-shrink-0">
                        <h2 className="text-lg font-semibold text-slate-100">Analysis History</h2>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onClear}
                                disabled={history.length === 0}
                                className="p-2 text-slate-400 rounded-full hover:bg-black/20 hover:text-red-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-slate-400 transition-colors"
                                aria-label="Clear history"
                            >
                                <TrashIcon className="w-5 h-5" />
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 text-slate-400 rounded-full hover:bg-black/20 hover:text-white transition-colors"
                                aria-label="Close panel"
                            >
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                    
                    {/* Content */}
                    <div className="flex-grow p-2 overflow-y-auto">
                        {history.length > 0 ? (
                            <div className="space-y-1">
                                {history.map(entry => <HistoryItem key={entry.id} entry={entry} onSelect={onSelect} />)}
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full text-center text-slate-500">
                                <p>No analysis history yet.<br/>Scanned links will appear here.</p>
                            </div>
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
};