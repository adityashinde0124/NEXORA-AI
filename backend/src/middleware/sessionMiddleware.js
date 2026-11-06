import { v4 as uuidv4 } from 'uuid';

export const sessionMiddleware = (req, res, next) => {
  let sessionId = req.headers['x-session-id'] || req.query.sessionId;

  if (!sessionId || typeof sessionId !== 'string' || sessionId.trim().length === 0) {
    // Generate an isolated guest session identifier if none provided
    sessionId = `guest_${uuidv4()}`;
  }

  // Ensure header is returned so client can persist it
  req.sessionId = sessionId.trim();
  res.setHeader('x-session-id', req.sessionId);
  next();
};

