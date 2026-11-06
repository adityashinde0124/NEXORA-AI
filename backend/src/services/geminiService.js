import { getGeminiConfig } from '../config/gemini.js';
import { getPersonality } from './personalityService.js';
import { GoogleGenAI } from '@google/genai';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Temporal or search-intent triggers for automatic web grounding
const TIME_SENSITIVE_REGEX = /\b(latest|current|today|today's|news|recently|recent|this week|this month|release|version|price|who is currently|what happened|update|2025|2026)\b/i;

/**
 * Format conversation history into standard Gemini content parts
 */
export const formatGeminiHistory = (messages, maxHistory = 16) => {
  if (!Array.isArray(messages) || messages.length === 0) {
    return [];
  }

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
 * Extract clean sources from Gemini GroundingMetadata
 */
export const extractGroundingSources = (groundingMetadata) => {
  if (!groundingMetadata) return { sources: [], searchQueries: [] };

  const searchQueries = groundingMetadata.webSearchQueries || [];
  const sources = [];
  const seenUrls = new Set();

  if (Array.isArray(groundingMetadata.groundingChunks)) {
    for (const chunk of groundingMetadata.groundingChunks) {
      if (chunk.web?.uri) {
        const uri = chunk.web.uri;
        if (!seenUrls.has(uri)) {
          seenUrls.add(uri);
          let domain = '';
          try {
            domain = new URL(uri).hostname.replace(/^www\./, '');
          } catch (e) {
            domain = uri;
          }

          sources.push({
            title: chunk.web.title || domain || 'Web Source',
            url: uri,
            domain: domain,
          });
        }
      }
    }
  }

  return { sources, searchQueries };
};

/**
 * Stream Gemini Response via Server-Sent Events with optional Google Search Grounding
 */
export const streamGeminiResponse = async ({
  messages,
  personalityId = 'general',
  attachments = [],
  enableWebSearch = false,
  onSearchStatus,
  onChunk,
  onDone,
  onError,
}) => {
  const config = getGeminiConfig();
  const personality = getPersonality(personalityId);

  if (!config.isConfigured) {
    const errorMsg = 'Gemini API key is not configured in backend/.env. Please configure GEMINI_API_KEY.';
    console.error('❌ [Gemini Error]:', errorMsg);
    onError(new Error(errorMsg));
    return;
  }

  // Format history
  const contents = formatGeminiHistory(messages);

  // Attach multimodal parts to the latest user message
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

  // Detect whether to attempt Google Search Grounding
  const lastUserText = messages.length > 0 ? messages[messages.length - 1]?.content || '' : '';
  const shouldSearch = enableWebSearch || TIME_SENSITIVE_REGEX.test(lastUserText);

  // Candidate models
  const candidateModels = [
    config.modelName,
    'gemini-3.5-flash',
    'gemini-3.8-flash',
  ].filter((m, idx, arr) => m && arr.indexOf(m) === idx);

  const ai = new GoogleGenAI({ apiKey: config.apiKey });

  // 1. Attempt Search-Grounded Generation if requested
  if (shouldSearch) {
    if (onSearchStatus) {
      onSearchStatus({
        searching: true,
        stage: 'searching_web',
        message: 'Searching the web with Google Search...',
      });
    }

    for (const modelToTry of candidateModels) {
      let fullResponseText = '';
      let collectedMetadata = null;
      let streamStarted = false;

      try {
        const stream = await ai.models.generateContentStream({
          model: modelToTry,
          contents: contents,
          config: {
            systemInstruction: personality.systemInstruction,
            temperature: 0.7,
            tools: [{ googleSearch: {} }],
          },
        });

        for await (const chunk of stream) {
          streamStarted = true;
          const text = chunk.text || '';
          if (text) {
            fullResponseText += text;
            onChunk(text);
          }

          if (chunk.candidates?.[0]?.groundingMetadata) {
            collectedMetadata = chunk.candidates[0].groundingMetadata;
          }
        }

        const { sources, searchQueries } = extractGroundingSources(collectedMetadata);

        if (onSearchStatus) {
          onSearchStatus({
            searching: false,
            stage: 'answer_ready',
            message: sources.length > 0 ? `Read ${sources.length} sources` : 'Answer ready',
            sources,
            searchQueries,
          });
        }

        onDone(fullResponseText, {
          sources,
          searchQueries,
          grounded: sources.length > 0,
        });
        return;
      } catch (searchError) {
        console.warn(`⚠️ [Google Search Grounding] Model ${modelToTry} search error: ${searchError.message}`);

        // If chunks were already transmitted, don't restart mid-stream
        if (streamStarted) {
          onError(searchError);
          return;
        }

        // Check if 429 quota exhausted or tool unsupported
        const isQuotaOrToolIssue =
          searchError.message?.includes('429') ||
          searchError.message?.includes('quota') ||
          searchError.message?.includes('RESOURCE_EXHAUSTED') ||
          searchError.message?.includes('tools');

        if (isQuotaOrToolIssue) {
          console.warn('⚠️ Google Search Grounding quota exhausted or unavailable for this key. Falling back to core intelligence.');
          if (onSearchStatus) {
            onSearchStatus({
              searching: false,
              stage: 'search_fallback',
              failed: true,
              message: 'Live search grounding quota exceeded for this tier. Answering with core model intelligence.',
            });
          }
          break; // Break search loop and proceed to standard generation
        }
      }
    }
  }

  // 2. Standard Generation (without search grounding)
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

      onDone(fullResponseText, { sources: [], searchQueries: [], grounded: false });
      return;
    } catch (err) {
      lastError = err;
      console.warn(`⚠️ [Gemini @google/genai] Model ${modelToTry} error: ${err.message}`);

      if (startedStreaming) {
        onError(err);
        return;
      }
    }
  }

  // 3. Fallback to @google/generative-ai
  try {
    console.warn('⚠️ Attempting fallback via @google/generative-ai...');
    const genAI = new GoogleGenerativeAI(config.apiKey);
    const model = genAI.getGenerativeModel({
      model: config.modelName || 'gemini-3.5-flash',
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

    onDone(fullResponseText, { sources: [], searchQueries: [], grounded: false });
    return;
  } catch (fallbackError) {
    console.error('❌ [Gemini Error]: All model fallbacks exhausted:', lastError?.message || fallbackError.message);
    onError(lastError || fallbackError);
  }
};
