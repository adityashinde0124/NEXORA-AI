import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { connectDB, getDBStatus } from './config/db.js';
import { getGeminiConfig } from './config/gemini.js';
import { PERSONALITIES } from './services/personalityService.js';
import { sessionMiddleware } from './middleware/sessionMiddleware.js';
import { errorHandler } from './middleware/errorHandler.js';
import chatRoutes from './routes/chatRoutes.js';
import conversationRoutes from './routes/conversationRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// 1. Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

// 2. CORS configuration
const allowedOrigins = [CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'];
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // Dev flexible
      }
    },
    credentials: true,
    exposedHeaders: ['x-session-id'],
  })
);

// 3. Body parsers with safe limits
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// 4. Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // max 200 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests from this IP address, please try again after 15 minutes.',
  },
});
app.use('/api/', limiter);

// 5. Session isolation middleware
app.use('/api/', sessionMiddleware);

// 6. API Routes
app.use('/api/chat', chatRoutes);
app.use('/api/conversations', conversationRoutes);
app.use('/api/upload', uploadRoutes);

// Personalities catalog endpoint
app.get('/api/personalities', (req, res) => {
  res.json({
    success: true,
    data: Object.values(PERSONALITIES).map(({ id, name, tagline, icon }) => ({
      id,
      name,
      tagline,
      icon,
    })),
  });
});

// Health & System status check
app.get('/api/health', (req, res) => {
  const geminiConfig = getGeminiConfig();
  const dbStatus = getDBStatus();

  res.json({
    status: 'healthy',
    product: 'NEXORA AI',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    gemini: {
      isConfigured: geminiConfig.isConfigured,
      model: geminiConfig.modelName,
    },
  });
});

// 7. Global Error Handler
app.use(errorHandler);

// Connect DB and listen
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`\n==================================================`);
    console.log(`🌌 NEXORA AI Backend Engine Live on port: ${PORT}`);
    console.log(`✨ Tagline: Beyond Answers. Into Intelligence.`);
    console.log(`🔗 API Base: http://localhost:${PORT}/api`);
    console.log(`==================================================\n`);
  });
};

startServer();

export default app;

