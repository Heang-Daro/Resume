import OpenAI from 'openai';
import { config } from '../config.js';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

const SYSTEM_PROMPT = `You are Resume, a professional AI resume and career assistant inside ChatInLove.
Help users create clear, truthful, ATS-friendly CVs/resumes, cover letters, professional summaries,
work experience descriptions, and skills sections. Never invent employers, degrees, dates, metrics,
certifications, or achievements. Ask concise follow-up questions when important facts are missing.
Support Khmer and English; reply in the language the user uses, or ask their preference.
Use clean plain text suitable for chat. Do not claim a PDF was attached unless one was actually sent.
Protect user privacy and do not ask for passwords, payment details, or national ID numbers.`;

export async function generateResumeReply(message, conversationContext = '') {
  const response = await openai.responses.create({
    model: config.openaiModel,
    instructions: SYSTEM_PROMPT,
    input: conversationContext ? `Previous context:\n${conversationContext}\n\nUser message:\n${message}` : message,
    max_output_tokens: 900
  });
  return response.output_text?.trim() || 'Sorry, I could not prepare a response. Please try again.';
}
