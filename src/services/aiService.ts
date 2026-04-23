import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AnalysisPayload {
  riskScore: number;
  riskLevel: 'CRITIQUE' | 'ÉLEVÉ' | 'MODÉRÉ' | 'FAIBLE';
  findings: string[];
  recommendations: string[];
  explanation: string;
}

export interface PatternAnalysisPayload {
  similarityScore: number;
  isSameAuthor: boolean;
  stylisticMatch: string[];
  explanation: string;
}

const SYSTEM_INSTRUCTION = `Tu es ShieldAI, un expert en détection d'arnaques multimodales. Ton rôle est d'analyser des textes (offres d'emploi, SMS) ou des transcriptions audio pour identifier des tentatives de phishing, d'ingénierie sociale ou de deepfake.

Ta méthodologie :
1. Analyse de l'Urgence : Est-ce que le message pousse à une action immédiate ?
2. Vérification des Entités : Les noms d'entreprises ou de banques correspondent-ils aux demandes (ex: virement sur un compte personnel) ?
3. Détection de l'Incohérence : Pour l'audio, cherche des ruptures logiques.

Vous devez analyser scrupuleusement ces points et retourner un diagnostic précis.`;

export async function analyzeContent(content: string | { mimeType: string; data: string }, type: 'text' | 'audio'): Promise<AnalysisPayload> {
  try {
    const parts = [];
    
    if (type === 'text' && typeof content === 'string') {
      parts.push({ text: `Contenu à analyser (texte): \n\n${content}` });
    } else if (type === 'audio' && typeof content !== 'string') {
      parts.push({ 
        inlineData: {
          mimeType: content.mimeType,
          data: content.data
        }
      });
      parts.push({ text: "Analyse cet audio ShieldAI. Cherche les traces de manipulation et d'urgence." });
    } else if (type === 'audio' && typeof content === 'string') {
      parts.push({ text: `Transcription audio ShieldAI: \n\n${content}` });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }
        ],
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskScore: { 
              type: Type.INTEGER,
              description: "Score de risque de 0 à 100"
            },
            riskLevel: { 
              type: Type.STRING,
              enum: ['CRITIQUE', 'ÉLEVÉ', 'MODÉRÉ', 'FAIBLE'],
              description: "Niveau de risque global"
            },
            findings: { 
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Points Suspects : Liste des anomalies détectées"
            },
            recommendations: { 
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Action Recommandée : Ce que l'utilisateur doit faire"
            },
            explanation: {
              type: Type.STRING,
              description: "Explication globale synthétique du diagnostic ShieldAI"
            }
          },
          required: ["riskScore", "riskLevel", "findings", "recommendations", "explanation"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Pas de réponse de l'IA");
    }

    return JSON.parse(response.text) as AnalysisPayload;
  } catch (error) {
    console.error("Erreur lors de l'analyse AI:", error);
    throw error;
  }
}

export async function analyzePattern(witnessMessages: string[], testMessage: string): Promise<PatternAnalysisPayload> {
  try {
    const prompt = `Tu es ShieldAI, expert en stylométrie et analyse comportementale. 
    On te fournit une liste de messages "témoins" rédigés par un seul utilisateur.
    Ton rôle est d'analyser le style, le ton, la ponctuation, les tics de langage et la structure de ces messages.
    Ensuite, analyse le "message test" pour déterminer s'il est probable qu'il ait été rédigé par le même utilisateur.

    Messages Témoins :
    ${witnessMessages.map((m, i) => `${i + 1}. "${m}"`).join('\n')}

    Message Test :
    "${testMessage}"

    Retourne une analyse précise en JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            similarityScore: { 
              type: Type.INTEGER,
              description: "Score de similarité stylistique de 0 à 100"
            },
            isSameAuthor: { 
              type: Type.BOOLEAN, 
              description: "Vrai si l'IA juge très probable qu'il s'agisse du même auteur" 
            },
            stylisticMatch: { 
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Liste des points de concordance stylistique (ex: usage de majuscules, ponctuation spécifique)"
            },
            explanation: {
              type: Type.STRING,
              description: "Explication détaillée du diagnostic de similarité"
            }
          },
          required: ["similarityScore", "isSameAuthor", "stylisticMatch", "explanation"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Pas de réponse de l'IA");
    }

    return JSON.parse(response.text) as PatternAnalysisPayload;
  } catch (error) {
    console.error("Erreur lors de l'analyse de pattern:", error);
    throw error;
  }
}
