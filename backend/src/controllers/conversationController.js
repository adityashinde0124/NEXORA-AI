import { conversationStore } from '../services/conversationStore.js';

export const listConversations = async (req, res, next) => {
  try {
    const list = await conversationStore.list(req.sessionId);
    res.json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

export const getConversation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const conversation = await conversationStore.getById(id, req.sessionId);

    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversation not found' });
    }

    res.json({ success: true, data: conversation });
  } catch (error) {
    next(error);
  }
};

export const createConversation = async (req, res, next) => {
  try {
    const { title = 'New Exploration', personality = 'general' } = req.body;
    const created = await conversationStore.create({
      sessionId: req.sessionId,
      title,
      personality,
      messages: [],
    });

    res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
};

export const updateConversation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, personality } = req.body;

    const updates = {};
    if (typeof title === 'string') updates.title = title.trim();
    if (typeof personality === 'string') updates.personality = personality;

    const updated = await conversationStore.update(id, req.sessionId, updates);

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Conversation not found or unauthorized' });
    }

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteConversation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await conversationStore.delete(id, req.sessionId);

    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Conversation not found or unauthorized' });
    }

    res.json({ success: true, message: 'Conversation deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const clearAllConversations = async (req, res, next) => {
  try {
    await conversationStore.clearAll(req.sessionId);
    res.json({ success: true, message: 'All conversations cleared for session' });
  } catch (error) {
    next(error);
  }
};

