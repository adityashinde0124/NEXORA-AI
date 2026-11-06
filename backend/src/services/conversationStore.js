import { Conversation } from '../models/Conversation.js';
import { getDBStatus } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

// In-memory fallback repository when MongoDB is not connected
const memoryStore = new Map();

export const conversationStore = {
  async list(sessionId) {
    if (getDBStatus().connected) {
      return await Conversation.find({ sessionId }).sort({ updatedAt: -1 }).select('-messages');
    }
    const sessionConversations = Array.from(memoryStore.values())
      .filter((c) => c.sessionId === sessionId)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .map(({ messages, ...rest }) => ({
        ...rest,
        messageCount: messages ? messages.length : 0,
      }));
    return sessionConversations;
  },

  async getById(id, sessionId) {
    if (getDBStatus().connected) {
      return await Conversation.findOne({ _id: id, sessionId });
    }
    const conv = memoryStore.get(id);
    if (!conv || conv.sessionId !== sessionId) return null;
    return conv;
  },

  async create({ sessionId, title = 'New Exploration', personality = 'general', messages = [] }) {
    if (getDBStatus().connected) {
      return await Conversation.create({
        sessionId,
        title,
        personality,
        messages,
      });
    }

    const id = uuidv4();
    const newConv = {
      _id: id,
      sessionId,
      title,
      personality,
      messages: messages.map((m) => ({ ...m, id: m.id || uuidv4(), timestamp: m.timestamp || new Date() })),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryStore.set(id, newConv);
    return newConv;
  },

  async update(id, sessionId, updates) {
    if (getDBStatus().connected) {
      return await Conversation.findOneAndUpdate(
        { _id: id, sessionId },
        { ...updates, updatedAt: new Date() },
        { new: true }
      );
    }

    const conv = memoryStore.get(id);
    if (!conv || conv.sessionId !== sessionId) return null;

    const updated = {
      ...conv,
      ...updates,
      updatedAt: new Date(),
    };
    memoryStore.set(id, updated);
    return updated;
  },

  async addMessage(id, sessionId, message) {
    const formattedMsg = {
      id: message.id || uuidv4(),
      role: message.role,
      content: message.content,
      timestamp: new Date(),
      attachments: message.attachments || [],
      sources: message.sources || [],
      grounded: Boolean(message.grounded),
      rating: message.rating || null,
    };

    if (getDBStatus().connected) {
      return await Conversation.findOneAndUpdate(
        { _id: id, sessionId },
        {
          $push: { messages: formattedMsg },
          $set: { updatedAt: new Date() },
        },
        { new: true }
      );
    }

    const conv = memoryStore.get(id);
    if (!conv || conv.sessionId !== sessionId) return null;

    conv.messages.push(formattedMsg);
    conv.updatedAt = new Date();
    memoryStore.set(id, conv);
    return conv;
  },

  async delete(id, sessionId) {
    if (getDBStatus().connected) {
      const result = await Conversation.deleteOne({ _id: id, sessionId });
      return result.deletedCount > 0;
    }

    const conv = memoryStore.get(id);
    if (!conv || conv.sessionId !== sessionId) return false;
    return memoryStore.delete(id);
  },

  async clearAll(sessionId) {
    if (getDBStatus().connected) {
      await Conversation.deleteMany({ sessionId });
      return true;
    }

    for (const [key, conv] of memoryStore.entries()) {
      if (conv.sessionId === sessionId) {
        memoryStore.delete(key);
      }
    }
    return true;
  },
};

