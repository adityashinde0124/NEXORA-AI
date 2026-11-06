import { getSessionId } from '../utils/session.js';

const API_BASE = '/api';

const getHeaders = (extra = {}) => {
  return {
    'Content-Type': 'application/json',
    'x-session-id': getSessionId(),
    ...extra,
  };
};

export const api = {
  // System Health
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  // Personalities
  async getPersonalities() {
    const res = await fetch(`${API_BASE}/personalities`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  // Conversations CRUD
  async getConversations() {
    const res = await fetch(`${API_BASE}/conversations`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  async getConversation(id) {
    const res = await fetch(`${API_BASE}/conversations/${id}`, {
      headers: getHeaders(),
    });
    return res.json();
  },

  async createConversation(data = {}) {
    const res = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateConversation(id, data) {
    const res = await fetch(`${API_BASE}/conversations/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async deleteConversation(id) {
    const res = await fetch(`${API_BASE}/conversations/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  async clearAllConversations() {
    const res = await fetch(`${API_BASE}/conversations`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return res.json();
  },

  // File Upload
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: {
        'x-session-id': getSessionId(),
      },
      body: formData,
    });

    return res.json();
  },

  // SSE Chat Streaming
  async streamChat({
    conversationId,
    personality = 'general',
    message,
    attachments = [],
    enableWebSearch = false,
    signal,
    onMeta,
    onSearchStatus,
    onChunk,
    onDone,
    onError,
  }) {
    try {
      const response = await fetch(`${API_BASE}/chat/stream`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          conversationId,
          personality,
          message,
          attachments,
          enableWebSearch,
        }),
        signal,
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep remainder

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(':')) continue; // Ignore heartbeats/empty

          if (trimmed.startsWith('data: ')) {
            const dataStr = trimmed.slice(6);
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.type === 'meta' && onMeta) {
                onMeta(parsed);
              } else if (parsed.type === 'search_status' && onSearchStatus) {
                onSearchStatus(parsed);
              } else if (parsed.type === 'chunk' && onChunk) {
                onChunk(parsed.text);
              } else if (parsed.type === 'done' && onDone) {
                onDone(parsed);
              } else if (parsed.type === 'error' && onError) {
                onError(new Error(parsed.error || 'Stream error'));
              }
            } catch (jsonErr) {
              console.warn('Could not parse SSE JSON chunk:', dataStr);
            }
          }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        console.log('Stream generation aborted by user.');
      } else {
        onError && onError(err);
      }
    }
  },
};

