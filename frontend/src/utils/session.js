import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'nexora_session_id';

export const getSessionId = () => {
  let sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = `nex_${uuidv4()}`;
    localStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
};

export const resetSessionId = () => {
  const newSessionId = `nex_${uuidv4()}`;
  localStorage.setItem(SESSION_KEY, newSessionId);
  return newSessionId;
};

