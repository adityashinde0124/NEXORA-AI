import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { api } from '../services/api.js';
import { useVoice } from './VoiceContext.jsx';
import { v4 as uuidv4 } from 'uuid';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [personality, setPersonality] = useState('general');
  const [isGenerating, setIsGenerating] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [systemHealth, setSystemHealth] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeToast, setActiveToast] = useState(null);

  // Live Internet Search Grounding State
  const [isWebSearchEnabled, setIsWebSearchEnabled] = useState(false);
  const [searchStatus, setSearchStatus] = useState(null);

  // Voice Conversation Mode State
  const [isVoiceConvMode, setIsVoiceConvMode] = useState(false);

  const { isVoiceEnabled, speakText, stopSpeech } = useVoice();
  const isVoiceEnabledRef = useRef(isVoiceEnabled);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    isVoiceEnabledRef.current = isVoiceEnabled;
  }, [isVoiceEnabled]);

  const showToast = useCallback((message, type = 'info') => {
    setActiveToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setActiveToast((prev) => (prev && prev.message === message ? null : prev));
    }, 4000);
  }, []);

  // 1. Initial Load: Fetch health and conversations
  const loadConversations = useCallback(async () => {
    try {
      const res = await api.getConversations();
      if (res.success && Array.isArray(res.data)) {
        setConversations(res.data);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }, []);

  const loadHealth = useCallback(async () => {
    try {
      const res = await api.getHealth();
      setSystemHealth(res);
    } catch (err) {
      console.warn('System health endpoint unreachable:', err);
    }
  }, []);

  useEffect(() => {
    loadConversations();
    loadHealth();
  }, [loadConversations, loadHealth]);

  // 2. Select / Switch Conversation
  const selectConversation = async (id) => {
    if (isGenerating && abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
    }
    stopSpeech();

    try {
      const res = await api.getConversation(id);
      if (res.success && res.data) {
        setActiveConversationId(id);
        setMessages(res.data.messages || []);
        if (res.data.personality) {
          setPersonality(res.data.personality);
        }
      }
    } catch (err) {
      showToast('Failed to load conversation history', 'error');
    }
  };

  // 3. New Chat / Return to Home
  const createNewChat = () => {
    if (isGenerating && abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
    }
    stopSpeech();
    setActiveConversationId(null);
    setMessages([]);
    setAttachments([]);
    setSearchStatus(null);
  };

  // 4. Send Message & Stream Response
  const sendMessage = async (rawContent = '', options = {}) => {
    const content = rawContent.trim();
    if (!content && attachments.length === 0) return;
    if (isGenerating) return;

    // Stop previous voice output when sending a new prompt
    stopSpeech();

    // Build user message
    const userMsgId = uuidv4();
    const stagedAttachments = [...attachments];
    const userMsg = {
      id: userMsgId,
      role: 'user',
      content: content,
      timestamp: new Date().toISOString(),
      attachments: stagedAttachments,
    };

    // Placeholder model message
    const modelMsgId = uuidv4();
    const initialModelMsg = {
      id: modelMsgId,
      role: 'model',
      content: '',
      sources: [],
      grounded: false,
      timestamp: new Date().toISOString(),
    };

    // Optimistically update UI
    const updatedMessages = [...messages, userMsg];
    setMessages([...updatedMessages, initialModelMsg]);
    setAttachments([]);
    setIsGenerating(true);
    setSearchStatus(null);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const useSearch = options.enableWebSearch !== undefined ? options.enableWebSearch : isWebSearchEnabled;
    let accumulatedResponseText = '';

    try {
      await api.streamChat({
        conversationId: activeConversationId,
        personality,
        message: content,
        attachments: stagedAttachments,
        enableWebSearch: useSearch,
        signal: controller.signal,
        onMeta: (meta) => {
          if (!activeConversationId && meta.conversationId) {
            setActiveConversationId(meta.conversationId);
          }
          loadConversations();
        },
        onSearchStatus: (searchMeta) => {
          setSearchStatus(searchMeta);
        },
        onChunk: (chunk) => {
          accumulatedResponseText += chunk;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === modelMsgId
                ? { ...msg, content: msg.content + chunk }
                : msg
            )
          );
        },
        onDone: (doneData) => {
          setIsGenerating(false);
          setSearchStatus(null);

          // Update the message with sources and grounded flag
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === modelMsgId
                ? {
                    ...msg,
                    content: accumulatedResponseText || msg.content,
                    sources: doneData.sources || [],
                    grounded: Boolean(doneData.grounded),
                    searchQueries: doneData.searchQueries || [],
                  }
                : msg
            )
          );

          loadConversations();

          // Auto-speak complete response cleanly outside state updaters
          if (isVoiceEnabledRef.current) {
            const finalFullText = (accumulatedResponseText || '').trim();
            if (finalFullText) {
              speakText(finalFullText, modelMsgId);
            }
          }
        },
        onError: (err) => {
          setIsGenerating(false);
          setSearchStatus(null);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === modelMsgId
                ? {
                    ...msg,
                    content:
                      msg.content ||
                      `⚠️ **Request Encountered an Issue**: ${err.message || 'Unable to complete response. Please check your network and Gemini API configuration.'}`,
                    isError: true,
                  }
                : msg
            )
          );
          showToast('Inference interrupted or error returned', 'error');
        },
      });
    } catch (err) {
      setIsGenerating(false);
      setSearchStatus(null);
      console.error('Send message error:', err);
    }
  };

  // 5. Abort Generation
  const abortGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
      setSearchStatus(null);
      showToast('Generation halted');
    }
  };

  // 6. Regenerate response
  const regenerateResponse = async () => {
    if (isGenerating || messages.length === 0) return;
    let lastUserIndex = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserIndex = i;
        break;
      }
    }
    if (lastUserIndex === -1) return;

    const lastUserMsg = messages[lastUserIndex];
    setMessages(messages.slice(0, lastUserIndex));
    sendMessage(lastUserMsg.content);
  };

  // 7. Rate message
  const rateMessage = (messageId, rating) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? { ...msg, rating: msg.rating === rating ? null : rating }
          : msg
      )
    );
    showToast(rating === 'like' ? 'Thank you for your feedback!' : 'Feedback recorded.');
  };

  // 8. Rename conversation
  const renameConversation = async (id, newTitle) => {
    if (!newTitle || !newTitle.trim()) return;
    try {
      const res = await api.updateConversation(id, { title: newTitle.trim() });
      if (res.success) {
        setConversations((prev) =>
          prev.map((c) => (c._id === id ? { ...c, title: newTitle.trim() } : c))
        );
        showToast('Conversation renamed');
      }
    } catch (err) {
      showToast('Failed to rename conversation', 'error');
    }
  };

  // 9. Delete conversation
  const deleteConversation = async (id) => {
    try {
      const res = await api.deleteConversation(id);
      if (res.success) {
        setConversations((prev) => prev.filter((c) => c._id !== id));
        if (activeConversationId === id) {
          createNewChat();
        }
        showToast('Conversation deleted');
      }
    } catch (err) {
      showToast('Failed to delete conversation', 'error');
    }
  };

  // 10. Clear All
  const clearAllHistory = async () => {
    try {
      await api.clearAllConversations();
      setConversations([]);
      createNewChat();
      showToast('All chat history cleared');
    } catch (err) {
      showToast('Failed to clear history', 'error');
    }
  };

  // Attachments helper
  const addAttachment = (item) => {
    setAttachments((prev) => [...prev, item]);
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversationId,
        activeConversation: conversations.find((c) => c._id === activeConversationId),
        messages,
        personality,
        setPersonality,
        isGenerating,
        attachments,
        searchQuery,
        setSearchQuery,
        systemHealth,
        isSidebarOpen,
        setIsSidebarOpen,
        isSettingsOpen,
        setIsSettingsOpen,
        activeToast,
        showToast,
        isWebSearchEnabled,
        setIsWebSearchEnabled,
        searchStatus,
        isVoiceConvMode,
        setIsVoiceConvMode,
        selectConversation,
        createNewChat,
        sendMessage,
        abortGeneration,
        regenerateResponse,
        rateMessage,
        renameConversation,
        deleteConversation,
        clearAllHistory,
        addAttachment,
        removeAttachment,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
