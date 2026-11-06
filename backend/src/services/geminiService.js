import { getGeminiConfig } from '../config/gemini.js';
import { getPersonality } from './personalityService.js';
import { GoogleGenAI } from '@google/genai';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Format conversation history into standard Gemini content parts
 */
export const formatGeminiHistory = (messages, maxHistory = 16) => {
  if (!Array.isArray(messages) || messages.length === 0) {
    return [];
  }

  // Take the most recent messages up to maxHistory
  const recentMessages = messages.slice(-maxHistory);
  const contents = [];

  for (const msg of recentMessages) {
    const role = msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user';
    const parts = [];

    // Attach any extracted document text or metadata
    if (msg.attachments && Array.isArray(msg.attachments)) {
      for (const att of msg.attachments) {
        if (att.extractedText) {
          parts.push({
            text: `[Attached Document: "${att.name}"]:\n${att.extractedText}\n--- End of document ---\n`,
          });
        }
        if (att.inlineData) {
          parts.push({
            inlineData: att.inlineData,
          });
        }
      }
    }

    if (msg.content && msg.content.trim()) {
      parts.push({ text: msg.content.trim() });
    }

    if (parts.length > 0) {
      contents.push({ role, parts });
    }
  }

  return contents;
};

/**
 * Stream Gemini Response via Server-Sent Events or callback
 */
export const streamGeminiResponse = async ({
  messages,
  personalityId = 'general',
  attachments = [],
  onChunk,
  onDone,
  onError,
}) => {
  const config = getGeminiConfig();
  const personality = getPersonality(personalityId);

  // If Gemini API Key is not configured, inform caller
  if (!config.isConfigured) {
    const errorMsg = 'Gemini API key is not configured in backend/.env. Please configure GEMINI_API_KEY.';
    console.error('❌ [Gemini Error]:', errorMsg);
    onError(new Error(errorMsg));
    return;
  }

  // Format history
  const contents = formatGeminiHistory(messages);

  // If the last message needs additional attachments from the current request
  if (attachments && attachments.length > 0 && contents.length > 0) {
    const lastContent = contents[contents.length - 1];
    if (lastContent.role === 'user') {
      for (const att of attachments) {
        if (att.extractedText) {
          lastContent.parts.unshift({
            text: `[Attached Document: "${att.name}"]:\n${att.extractedText}\n--- End of Document ---\n`,
          });
        }
        if (att.inlineData) {
          lastContent.parts.push({
            inlineData: att.inlineData,
          });
        }
      }
    }
  }

  // Candidate models with configured model first
  const candidateModels = [
    config.modelName,
    'gemini-3.5-flash',
    'gemini-3.8-flash',
  ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

  const ai = new GoogleGenAI({ apiKey: config.apiKey });
  let lastError = null;

  for (const modelToTry of candidateModels) {
    let fullResponseText = '';
    let startedStreaming = false;

    try {
      const responseStream = await ai.models.generateContentStream({
        model: modelToTry,
        contents: contents,
        config: {
          systemInstruction: personality.systemInstruction,
          temperature: 0.7,
        },
      });

      for await (const chunk of responseStream) {
        const text = chunk.text || '';
        if (text) {
          startedStreaming = true;
          fullResponseText += text;
          onChunk(text);
        }
      }

      // Successful completion!
      onDone(fullResponseText);
      return;
    } catch (err) {
      lastError = err;
      console.warn(`⚠️ [Gemini @google/genai] Model ${modelToTry} error: ${err.message}`);

      // If we already sent chunks to user, do not restart with another model mid-stream
      if (startedStreaming) {
        onError(err);
        return;
      }
      // Otherwise, continue to try next candidate model
    }
  }

  // Fallback to @google/generative-ai if all primary models in @google/genai failed
  try {
    console.warn('⚠️ Attempting fallback via @google/generative-ai...');
    const genAI = new GoogleGenerativeAI(config.apiKey);
    const model = genAI.getGenerativeModel({
      model: config.modelName || 'gemini-1.5-flash',
      systemInstruction: personality.systemInstruction,
    });

    const result = await model.generateContentStream({ contents });
    let fullResponseText = '';

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        fullResponseText += text;
        onChunk(text);
      }
    }

    onDone(fullResponseText);
    return;
  } catch (fallbackError) {
    console.error('❌ [Gemini Error]: All models and SDK fallbacks exhausted:', lastError?.message || fallbackError.message);
    onError(lastError || fallbackError);
  }
};
