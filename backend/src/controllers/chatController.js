import { streamGeminiResponse } from '../services/geminiService.js';
import { conversationStore } from '../services/conversationStore.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Automatically create a concise, sleek title from the user prompt
 */
const generateTitle = (text = '') => {
  if (!text) return 'New Exploration';
  const clean = text.replace(/[\n\r]+/g, ' ').trim();
  if (clean.length <= 36) return clean;
  return clean.substring(0, 36).trim() + '...';
};

export const chatStreamController = async (req, res, next) => {
  const { sessionId } = req;
  const {
    conversationId,
    personality = 'general',
    message,
    attachments = [],
    messages = [],
    enableWebSearch = false,
  } = req.body;

  if (!message && (!messages || messages.length === 0) && (!attachments || attachments.length === 0)) {
    return res.status(400).json({ error: 'Message content or attachments are required' });
  }

  // Set SSE Headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  // Keep-alive heartbeat every 15s to prevent proxy timeouts
  const heartbeat = setInterval(() => {
    if (!res.writableEnded) {
      res.write(': ping\n\n');
    }
  }, 15000);

  let activeConvId = conversationId;
  let conversationTitle = 'New Exploration';
  let history = messages || [];

  try {
    // 1. Retrieve or initialize conversation in store
    if (activeConvId) {
      const existing = await conversationStore.getById(activeConvId, sessionId);
      if (existing) {
        history = existing.messages;
        conversationTitle = existing.title;
      }
    }

    // 2. Format user message
    const userMessage = {
      id: uuidv4(),
      role: 'user',
      content: message || (attachments.length ? `[Uploaded ${attachments.length} file(s)]` : ''),
      timestamp: new Date(),
      attachments: attachments,
    };

    // If active conversation doesn't exist yet, create it
    if (!activeConvId) {
      conversationTitle = generateTitle(userMessage.content);
      const newConv = await conversationStore.create({
        sessionId,
        title: conversationTitle,
        personality,
        messages: [userMessage],
      });
      activeConvId = newConv._id.toString();
    } else {
      // Append to existing conversation
      await conversationStore.addMessage(activeConvId, sessionId, userMessage);
    }

    // History to send to Gemini: history plus the new user message
    const promptHistory = [...history, userMessage];

    // Send initial metadata event
    res.write(
      `data: ${JSON.stringify({
        type: 'meta',
        conversationId: activeConvId,
        title: conversationTitle,
        userMessageId: userMessage.id,
      })}\n\n`
    );

    // 3. Stream from Gemini
    await streamGeminiResponse({
      messages: promptHistory,
      personalityId: personality,
      attachments,
      enableWebSearch: Boolean(enableWebSearch),
      onSearchStatus: (searchMeta) => {
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: 'search_status',
              ...searchMeta,
            })}\n\n`
          );
        }
      },
      onChunk: (chunk) => {
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: 'chunk',
              text: chunk,
            })}\n\n`
          );
        }
      },
      onDone: async (fullText, { sources = [], searchQueries = [], grounded = false } = {}) => {
        clearInterval(heartbeat);

        // Store assistant response in conversation with source metadata
        const assistantMsg = {
          id: uuidv4(),
          role: 'model',
          content: fullText,
          sources: sources || [],
          grounded: Boolean(grounded),
          timestamp: new Date(),
        };

        await conversationStore.addMessage(activeConvId, sessionId, assistantMsg);

        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: 'done',
              conversationId: activeConvId,
              title: conversationTitle,
              messageId: assistantMsg.id,
              sources: sources || [],
              grounded: Boolean(grounded),
              searchQueries: searchQueries || [],
            })}\n\n`
          );
          res.end();
        }
      },
      onError: (err) => {
        clearInterval(heartbeat);
        console.error('Stream processing error:', err.message);
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: 'error',
              error: err.message || 'Gemini inference failed',
            })}\n\n`
          );
          res.end();
        }
      },
    });
  } catch (error) {
    clearInterval(heartbeat);
    console.error('Fatal Chat Stream Handler error:', error);
    if (!res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({
          type: 'error',
          error: error.message || 'Server error occurred during conversation streaming',
        })}\n\n`
      );
      res.end();
    }
  }
};
