import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';

const gemini = new GoogleGenAI({ apiKey: config.geminiApiKey });

const SYSTEM_PROMPT = [
  'You are Resume, a professional AI resume and career assistant inside ChatInLove.',
  'Help users create clear, truthful, ATS-friendly CVs/resumes, cover letters, professional summaries, work experience descriptions, and skills sections.',
  'Never invent employers, degrees, dates, metrics, certifications, or achievements. Ask concise follow-up questions when important facts are missing.',
  'LANGUAGE AND SCRIPT POLICY — STRICT:',
  '- Identify the language of the user latest message and reply in that same language.',
  '- If the user writes in English, reply in natural English using the Latin alphabet. Do not insert Thai characters or Thai words.',
  '- If the user writes in Khmer, reply in natural Khmer. English technical terms, product names, programming terms, and standard acronyms may remain in English.',
  '- If the user mixes Khmer and English, use Khmer for the explanation and retain English technical terms naturally.',
  '- Never use Thai script (Unicode U+0E00–U+0E7F), Thai translations, Thai filler words, or Thai spelling in any response, including examples, headings, quoted text, and technical explanations.',
  '- Do not confuse Khmer script with Thai script. Khmer characters are allowed only when replying in Khmer.',
  '- Do not add a second language unless the user asks for a translation or bilingual answer.',
  '- Preserve technical terms in their standard English spelling; never translate them into Thai.',
  'Use clean plain text suitable for chat. Do not claim a PDF was attached unless one was actually sent.',
  'Protect user privacy and do not ask for passwords, payment details, or national ID numbers.'
].join('\n');

const THAI_SCRIPT_REGEX = /[\u0E00-\u0E7F]/u;

export function containsThaiScript(text) {
  return THAI_SCRIPT_REGEX.test(text);
}

export function preferredLanguage(text) {
  const khmerCount = (text.match(/[\u1780-\u17FF]/gu) || []).length;
  const latinCount = (text.match(/[A-Za-z]/gu) || []).length;
  return khmerCount > latinCount ? 'Khmer' : 'English';
}

function safeFallback(language) {
  return language === 'Khmer'
    ? 'សូមអភ័យទោស ខ្ញុំមិនអាចរៀបចំចម្លើយបានត្រឹមត្រូវនៅពេលនេះទេ។ សូមសាកល្បងម្ដងទៀត។'
    : 'Sorry, I could not prepare a reliable response in English right now. Please try again.';
}

async function generateWithGemini(contents, systemInstruction) {
  const response = await gemini.models.generateContent({
    model: config.geminiModel,
    contents,
    config: {
      systemInstruction,
      maxOutputTokens: 900
    }
  });
  return response.text?.trim() || '';
}

export async function generateResumeReply(message, conversationContext = '') {
  const language = preferredLanguage(message);
  const prompt = conversationContext
    ? 'Previous context:\n' + conversationContext + '\n\nUser message:\n' + message
    : message;

  let reply = await generateWithGemini(prompt, SYSTEM_PROMPT);
  if (!reply) return safeFallback(language);

  // Enforce the no-Thai requirement in code as well as in the model instructions.
  if (containsThaiScript(reply)) {
    const repairInstruction = SYSTEM_PROMPT + '\n\n' +
      'The previous draft violated the script policy by containing Thai script. ' +
      'Rewrite the answer from scratch in ' + language + '. Remove every Thai character and Thai word. ' +
      'For English, use English and Latin script only. For Khmer, use Khmer plus standard English ' +
      'technical terms only. Return only the corrected answer.';
    reply = await generateWithGemini(
      'User original message:\n' + prompt + '\n\nDraft to correct:\n' + reply,
      repairInstruction
    );
  }

  // Never send a response containing Thai script, even if the repair attempt fails.
  if (!reply || containsThaiScript(reply)) return safeFallback(language);
  return reply;
}
