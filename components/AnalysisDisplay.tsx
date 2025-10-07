import React, { useState } from 'react';
import { AnalysisReport, RiskLevel, Severity, ThreatDetail, ThreatType, PermissionDetail } from '../types';
import { 
    ShieldCheckIcon, ShieldExclamationIcon, ShieldXIcon, VirusIcon, SpywareIcon, 
    AdwareIcon, PhishingIcon, PupIcon, WarningIcon, ListChecksIcon, ChevronDownIcon, 
    CodeIcon, NetworkIcon, RansomwareIcon, DataExfiltrationIcon, PrivilegeEscalationIcon,
    FileCodeIcon, TerminalIcon
} from './Icons';

// --- CONFIGURATION OBJECTS ---

const riskConfig = {
    [RiskLevel.SAFE]: { Icon: ShieldCheckIcon, label: 'Safe', bg: 'bg-green-500/20', border: 'border-green-500/50', text: 'text-green-300' },
    [RiskLevel.CAUTION]: { Icon: ShieldExclamationIcon, label: 'Caution', bg: 'bg-yellow-400/20', border: 'border-yellow-400/50', text: 'text-yellow-300' },
    [RiskLevel.DANGEROUS]: { Icon: ShieldXIcon, label: 'Dangerous', bg: 'bg-red-500/20', border: 'border-red-500/50', text: 'text-red-400' },
    [RiskLevel.UNKNOWN]: { Icon: ShieldExclamationIcon, label: 'Unknown', bg: 'bg-slate-500/20', border: 'border-slate-500/50', text: 'text-slate-400' }
};

const threatIconConfig: { [key in ThreatType]?: React.FC<{className: string}> } = {
    [ThreatType.MALWARE]: VirusIcon,
    [ThreatType.SPYWARE]: SpywareIcon,
    [ThreatType.ADWARE]: AdwareIcon,
    [ThreatType.RANSOMWARE]: RansomwareIcon,
    [ThreatType.PUP]: PupIcon,
    [ThreatType.PHISHING]: PhishingIcon,
    [ThreatType.EXPLOIT]: TerminalIcon,
    [ThreatType.DATA_EXFILTRATION]: DataExfiltrationIcon,
    [ThreatType.PRIVILEGE_ESCALATION]: PrivilegeEscalationIcon
};

const severityConfig = {
    [Severity.LOW]: 'border-l-sky-500',
    [Severity.MEDIUM]: 'border-l-yellow-500',
    [Severity.HIGH]: 'border-l-orange-500',
    [Severity.CRITICAL]: 'border-l-red-500',
};

const permissionRiskConfig = {
    'Low': 'text-sky-400',
    'Medium': 'text-yellow-400',
    'High': 'text-orange-400',
    'Critical': 'text-red-400',
};

// --- SUB-COMPONENTS ---

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button onClick={onClick} className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 ${active ? 'bg-fuchsia-600 text-white' : 'text-slate-300 hover:bg-black/20'}`}>
        {children}
    </button>
);

const Accordion: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => {
    const [isOpen, setIsOpen] = useState(true);
    return (
        <div className="bg-black/20 rounded-lg border border-purple-800/30">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-4 text-left">
                <h3 className="text-md font-semibold text-fuchsia-400 flex items-center gap-3">{icon}{title}</h3>
                <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-[1000px]' : 'max-h-0'}`}>
                <div className="p-4 border-t border-purple-800/30 space-y-3">{children}</div>
            </div>
        </div>
    );
};

const InfoBlock: React.FC<{ label: string; value: string | boolean | string[] | null | undefined }> = ({ label, value }) => {
    if (!value || (Array.isArray(value) && value.length === 0)) {
        return (
            <div>
                <p className="font-semibold text-slate-300">{label}:</p>
                <p className="text-slate-500 text-sm pl-2">None detected.</p>
            </div>
        );
    }

    let displayValue: React.ReactNode;
    if (typeof value === 'boolean') {
        displayValue = <span className={value ? 'text-red-400 font-bold' : 'text-green-400 font-bold'}>{value ? 'Yes' : 'No'}</span>;
    } else if (Array.isArray(value)) {
        displayValue = <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-400">{value.map((item, i) => <li key={i}><code className="text-xs bg-slate-800 p-1 rounded">{item}</code></li>)}</ul>;
    } else {
        displayValue = <span className="text-slate-400">{value}</span>;
    }

    return (
        <div>
            <p className="font-semibold text-slate-300">{label}:</p>
            <div className="text-sm pl-2">{displayValue}</div>
        </div>
    );
};

const PermissionCard: React.FC<{ perm: PermissionDetail }> = ({ perm }) => (
    <div className={`p-3 rounded-md bg-black/30 border-l-4 ${permissionRiskConfig[perm.risk].replace('text-', 'border-')}`}>
        <p className="font-mono text-xs font-semibold text-slate-300">{perm.name}</p>
        <p className="text-sm text-slate-400 mt-1"><span className={`font-bold ${permissionRiskConfig[perm.risk]}`}>{perm.risk} Risk:</span> {perm.rationale}</p>
    </div>
);

const ThreatCard: React.FC<{ threat: ThreatDetail }> = ({ threat }) => {
    const Icon = threatIconConfig[threat.type] || WarningIcon;
    return (
        <div className={`bg-black/30 p-4 rounded-lg border-l-4 ${severityConfig[threat.severity]} flex items-start gap-4`}>
            <div className="flex-shrink-0 pt-1"><Icon className="w-6 h-6 text-slate-400" /></div>
            <div>
                <h4 className="font-bold text-slate-100 flex items-center gap-2">
                    {threat.type} 
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-700">{threat.severity}</span>
                </h4>
                <p className="text-slate-300 text-sm mt-1">{threat.explanation}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {threat.malwareFamily && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-900/50 text-red-300">
                            <VirusIcon className="w-3 h-3" />
                            <strong>Family:</strong> {threat.malwareFamily}
                        </span>
                    )}
                    {threat.attackVector && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-blue-900/50 text-blue-300">
                            <TerminalIcon className="w-3 h-3" />
                            <strong>Vector:</strong> {threat.attackVector}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- MAIN DISPLAY COMPONENT ---

export const AnalysisDisplay: React.FC<{ report: AnalysisReport }> = ({ report }) => {
    const [activeTab, setActiveTab] = useState<'summary' | 'details'>('summary');
    const { overallRisk, finalSummary, threats, recommendedActions, analysis } = report;
    const config = riskConfig[overallRisk];
    const { manifest, code, threatIntel } = analysis;

    const summaryContent = (
      <div className="space-y-6">
          <div className={`p-6 rounded-lg border ${config.bg} ${config.border}`}>
              <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                  <config.Icon className={`w-16 h-16 ${config.text} flex-shrink-0`} />
                  <div>
                      <h2 className={`text-2xl font-bold ${config.text}`}>{config.label}</h2>
                      <p className="text-slate-300 mt-1">{finalSummary}</p>
                  </div>
              </div>
          </div>

          {threats.length > 0 && (
              <div>
                  <h3 className="text-lg font-semibold text-fuchsia-400 mb-3">Key Threats Identified</h3>
                  <div className="space-y-3">{threats.map((t, i) => <ThreatCard key={i} threat={t} />)}</div>
              </div>
          )}

          <div className="bg-black/20 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-fuchsia-400 mb-3 flex items-center gap-2"><ListChecksIcon className="w-5 h-5" />Recommended Actions</h3>
              <ul className="list-disc pl-5 space-y-1 text-slate-300 text-sm">{recommendedActions.map((action, i) => <li key={i}>{action}</li>)}</ul>
          </div>
      </div>
    );

    const detailsContent = (
      <div className="space-y-4">
          <Accordion title="Manifest Analysis" icon={<FileCodeIcon className="w-5 h-5" />}>
              <InfoBlock label="Summary" value={manifest.summary} />
              <div>
                <p className="font-semibold text-slate-300 mb-2">Permissions Analysis:</p>
                <div className="space-y-2">
                    {manifest.permissions.length > 0 ? manifest.permissions.map((p, i) => <PermissionCard key={i} perm={p} />) : <p className="text-slate-500 text-sm pl-2">No high-risk permissions detected.</p>}
                </div>
              </div>
              <InfoBlock label="Suspicious Services" value={manifest.services} />
              <InfoBlock label="Suspicious Receivers" value={manifest.receivers} />
              <InfoBlock label="Suspicious Manifest Flags" value={manifest.suspiciousFlags} />
          </Accordion>
          <Accordion title="Code & Resource Analysis" icon={<CodeIcon className="w-5 h-5" />}>
              <InfoBlock label="Summary" value={code.summary} />
              <InfoBlock label="Obfuscation Detected" value={code.obfuscationDetected} />
              <InfoBlock label="Suspicious Native Code" value={code.nativeCodeAnalysis} />
              <InfoBlock label="Dangerous API Usage" value={code.suspiciousApiUsage} />
              <InfoBlock label="Hardcoded Secrets" value={code.hardcodedSecrets} />
          </Accordion>
          <Accordion title="Threat Intelligence" icon={<NetworkIcon className="w-5 h-5" />}>
              <InfoBlock label="Summary" value={threatIntel.summary} />
              <InfoBlock label="Malware Signature Matches" value={threatIntel.signatureMatches} />
              <InfoBlock label="Connections to Malicious Endpoints" value={threatIntel.networkEndpoints} />
          </Accordion>
      </div>
    );
    
    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center space-x-2 p-1 bg-black/20 rounded-lg self-start">
                <TabButton active={activeTab === 'summary'} onClick={() => setActiveTab('summary')}>Summary</TabButton>
                <TabButton active={activeTab === 'details'} onClick={() => setActiveTab('details')}>Forensic Details</TabButton>
            </div>
            
            <div>
                {activeTab === 'summary' ? summaryContent : detailsContent}
            </div>
        </div>
    );
};