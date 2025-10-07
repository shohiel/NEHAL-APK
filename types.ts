export enum RiskLevel {
    SAFE = 'SAFE',
    CAUTION = 'CAUTION',
    DANGEROUS = 'DANGEROUS',
    UNKNOWN = 'UNKNOWN',
}

export enum ThreatType {
    MALWARE = 'MALWARE',
    SPYWARE = 'SPYWARE',
    ADWARE = 'ADWARE',
    RANSOMWARE = 'RANSOMWARE',
    PUP = 'PUP', // Potentially Unwanted Program
    PHISHING = 'PHISHING',
    EXPLOIT = 'EXPLOIT',
    DATA_EXFILTRATION = 'DATA_EXFILTRATION',
    PRIVILEGE_ESCALATION = 'PRIVILEGE_ESCALATION',
}

export enum Severity {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    CRITICAL = 'CRITICAL'
}

export interface ThreatDetail {
    type: ThreatType;
    severity: Severity;
    explanation: string;
    malwareFamily?: string; // e.g., "Joker", "Anubis", "Pegasus"
    attackVector?: string; // e.g., "SMS Interception", "Overlay Attack", "Contact Scraping"
}

export interface PermissionDetail {
    name: string;
    risk: 'Low' | 'Medium' | 'High' | 'Critical';
    rationale: string;
}

export interface ManifestAnalysis {
    permissions: PermissionDetail[];
    services: string[];
    receivers: string[];
    suspiciousFlags: string[];
    summary: string;
}

export interface CodeAnalysis {
    obfuscationDetected: boolean;
    nativeCodeAnalysis: string[];
    suspiciousApiUsage: string[];
    hardcodedSecrets: string[];
    summary: string;
}

export interface ThreatIntelligence {
    signatureMatches: string[];
    networkEndpoints: string[];
    summary: string;
}


export interface AnalysisReport {
    overallRisk: RiskLevel;
    finalSummary: string;
    threats: ThreatDetail[];
    recommendedActions: string[];
    analysis: {
        manifest: ManifestAnalysis;
        code: CodeAnalysis;
        threatIntel: ThreatIntelligence;
    }
}

export interface HistoryEntry {
  id: string; // Using timestamp as a unique ID
  url: string;
  report: AnalysisReport;
  timestamp: string; // ISO string for sorting and display
}
