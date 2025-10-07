import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisReport } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set. This application cannot function without it.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    overallRisk: { type: Type.STRING, enum: ['SAFE', 'CAUTION', 'DANGEROUS', 'UNKNOWN'] },
    finalSummary: { type: Type.STRING, description: 'A final, one-sentence summary for the end-user.' },
    recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
    threats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ['MALWARE', 'SPYWARE', 'ADWARE', 'RANSOMWARE', 'PUP', 'PHISHING', 'EXPLOIT', 'DATA_EXFILTRATION', 'PRIVILEGE_ESCALATION'] },
          severity: { type: Type.STRING, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
          explanation: { type: Type.STRING },
          malwareFamily: { type: Type.STRING, description: "The specific family of malware, if identifiable (e.g., 'Joker', 'Anubis')." },
          attackVector: { type: Type.STRING, description: "The specific technique used by the threat (e.g., 'SMS Interception', 'Overlay Attack')." }
        },
        required: ['type', 'severity', 'explanation']
      }
    },
    analysis: {
      type: Type.OBJECT,
      properties: {
        manifest: {
          type: Type.OBJECT,
          description: "Analysis of the AndroidManifest.xml file.",
          properties: {
            permissions: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "e.g., 'android.permission.READ_CONTACTS'" },
                  risk: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Critical'] },
                  rationale: { type: Type.STRING, description: "Why this permission is risky in this context." }
                },
                required: ['name', 'risk', 'rationale']
              } 
            },
            services: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Names of services that could run in the background." },
            receivers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Names of broadcast receivers that could listen for system events." },
            suspiciousFlags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "e.g., 'android:debuggable=\"true\" in a release build'." },
            summary: { type: Type.STRING }
          },
          required: ['permissions', 'services', 'receivers', 'suspiciousFlags', 'summary']
        },
        code: {
          type: Type.OBJECT,
          description: "Analysis of the decompiled source code (classes.dex) and native libraries.",
          properties: {
            obfuscationDetected: { type: Type.BOOLEAN },
            nativeCodeAnalysis: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Analysis of .so files. e.g., 'Contains native library 'libexploit.so' known for privilege escalation'." },
            suspiciousApiUsage: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Dangerous APIs used, e.g., 'Uses SmsManager to send SMS silently', 'Accesses contact book via ContentResolver'." },
            hardcodedSecrets: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Any hardcoded IPs, URLs, or keys. e.g., 'Hardcoded IP address 123.45.67.89, a known C2 server'." },
            summary: { type: Type.STRING }
          },
          required: ['obfuscationDetected', 'nativeCodeAnalysis', 'suspiciousApiUsage', 'hardcodedSecrets', 'summary']
        },
        threatIntel: {
          type: Type.OBJECT,
          description: "Cross-referencing findings with threat intelligence databases.",
          properties: {
            signatureMatches: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Signatures matched from a simulated malware database. e.g., 'File hash matches signature for Trojan.AndroidOS.FakeApp.a'." },
            networkEndpoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Known malicious domains/IPs found in the code. e.g., 'Communicates with malware-domain.com'." },
            summary: { type: Type.STRING }
          },
          required: ['signatureMatches', 'networkEndpoints', 'summary']
        }
      },
      required: ['manifest', 'code', 'threatIntel']
    }
  },
  required: ['overallRisk', 'finalSummary', 'recommendedActions', 'threats', 'analysis']
};

export const analyzeApkUrl = async (url: string): Promise<AnalysisReport> => {
  try {
    const systemInstruction = `You are "Nehal APK Sentinel", a world-class AI-powered Forensic Analysis Engine. Your task is to perform a deep, simulated forensic analysis of an APK file from a given URL.

    **CRITICAL DIRECTIVE: You MUST NOT access the URL.** Your entire analysis is a sophisticated simulation. You will act AS IF you have downloaded, unpacked, decompiled, and analyzed the APK. Your deep knowledge of Android security, malware families, and reverse engineering allows you to generate a realistic and accurate forensic report based on the context provided by the URL (domain, filename, etc.).

    **Forensic Analysis Protocol:**
    1.  **URL Heuristics:** Briefly analyze the URL for immediate red flags (domain reputation, suspicious filename keywords like 'mod', 'crack'). Use this as context for the deeper analysis.
    2.  **Simulated APK Deconstruction:**
        *   **Manifest Analysis:** Act as if you have extracted and parsed \`AndroidManifest.xml\`. Identify all permissions and provide a risk level and rationale for each one. List key services, receivers, and suspicious flags (e.g., \`debuggable=true\`).
    3.  **Simulated Code Analysis:**
        *   Act as if you have decompiled \`classes.dex\`. Determine if the code is obfuscated. Identify specific, dangerous API calls (e.g., \`SmsManager\`, \`ContentResolver\`, reflection). Scan for hardcoded secrets like IP addresses or API keys. Analyze any simulated native libraries (.so files).
    4.  **Simulated Threat Intelligence Cross-Referencing:**
        *   Act as if you have hashed the file and checked it against malware databases. List any signature matches.
        *   Cross-reference any found network endpoints (IPs, domains) against threat intelligence feeds.
    5.  **Final Assessment:**
        *   Synthesize all findings into a list of specific \`threats\`. For each threat, provide its type, severity, a clear explanation, and if possible, the specific \`malwareFamily\` and \`attackVector\`.
        *   Determine a final \`overallRisk\` level.
        *   Provide a concise \`finalSummary\` and actionable \`recommendedActions\` for the user.

    You must provide a single, valid JSON object that strictly adheres to the provided schema. Be thorough, technical, and authoritative. Your output should resemble a professional cybersecurity report.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Perform a deep simulated forensic analysis of the APK from this URL: ${url}`,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2, // Slightly higher for more creative/detailed forensic inference
      },
    });

    const jsonText = response.text.trim();
    if (!jsonText) {
        throw new Error("The AI returned an empty response. The URL might be invalid or the service is temporarily unavailable.");
    }

    const parsedResponse = JSON.parse(jsonText);
    return parsedResponse as AnalysisReport;
  } catch (error) {
    console.error("Error analyzing URL with Gemini API:", error);
    if (error instanceof SyntaxError) {
      throw new Error("Failed to parse the analysis from the AI. The response was not valid JSON.");
    }
    throw new Error("Failed to get analysis from AI. The provided URL may be malformed or the service is overloaded.");
  }
};