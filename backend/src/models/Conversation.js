import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'model', 'assistant', 'system'],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  attachments: [
    {
      name: String,
      mimeType: String,
      size: Number,
      previewUrl: String,
      extractedText: String,
    },
  ],
  sources: [
    {
      title: String,
      url: String,
      domain: String,
    },
  ],
  grounded: {
    type: Boolean,
    default: false,
  },
  rating: {
    type: String,
    enum: ['like', 'dislike', null],
    default: null,
  },
});

const ConversationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New Exploration',
      trim: true,
    },
    personality: {
      type: String,
      default: 'general',
    },
    messages: [MessageSchema],
  },
  {
    timestamps: true,
  }
);

// Indexes for faster lookups per user session
ConversationSchema.index({ sessionId: 1, updatedAt: -1 });

export const Conversation = mongoose.model('Conversation', ConversationSchema);

