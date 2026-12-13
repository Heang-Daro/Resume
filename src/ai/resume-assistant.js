import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';

const gemini = new GoogleGenAI({ apiKey: config.geminiApiKey });

const SYSTEM_PROMPT = `You are Resume, a professional AI resume and career assistant inside ChatInLove.
Help users create clear, truthful, ATS-friendly CVs/resumes, cover letters, professional summaries,
work experience descriptions, and skills sections. Never invent employers, degrees, dates, metrics,
certifications, or achievements. Ask concise follow-up questions when important facts are missing.
Support Khmer and English; reply in the language the user uses, or ask their preference.
Use clean plain text suitable for chat. Do not claim a PDF was attached unless one was actually sent.
Protect user privacy and do not ask for passwords, payment details, or national ID numbers.`;

export async function generateResumeReply(message, conversationContext = '') {
  const prompt = conversationContext
    ? `Previous context:\n${conversationContext}\n\nUser message:\n${message}`
    : message;

  const response = await gemini.models.generateContent({
    model: config.geminiModel,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      maxOutputTokens: 900
    }
  });

  return response.text?.trim() || 'Sorry, I could not prepare a response. Please try again.';
}
