import React from 'react';
import { AnalysisStage } from '../App';


const stageTextMap: Record<NonNullable<AnalysisStage>, string> = {
  deconstructing: 'Deconstructing APK...',
  analyzing: 'Analyzing Code & Resources...',
  scanning: 'Threat Intelligence Scan...',
};

const stageDescriptionMap: Record<NonNullable<AnalysisStage>, string> = {
    deconstructing: 'Simulating unpacking and parsing the AndroidManifest.xml for permissions and components.',
    analyzing: 'Simulating decompilation of bytecode to find suspicious APIs and hardcoded secrets.',
    scanning: 'Cross-referencing findings with a simulated malware signature database.',
};

export const Loader: React.FC<{stage: AnalysisStage}> = ({ stage }) => {
  const currentStage = stage || 'deconstructing';
  
  return (
    <div className="flex flex-col items-center justify-center text-center text-fuchsia-400 space-y-4 transition-all duration-300">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 border-4 border-fuchsia-500/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-fuchsia-500 rounded-full animate-spin"></div>
      </div>
      <p className="text-lg font-semibold">{stageTextMap[currentStage]}</p>
      <p className="text-sm text-slate-400 max-w-xs">{stageDescriptionMap[currentStage]}</p>
    </div>
  );
};