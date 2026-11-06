import React from 'react';
import { motion } from 'framer-motion';
import { useChat } from '../../context/ChatContext.jsx';
import {
  Code2,
  BookOpen,
  Lightbulb,
  FileSearch,
  Sparkles,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

const SUGGESTIONS = [
  {
    icon: Code2,
    title: 'Help me write code',
    subtitle: 'Generate clean, idiomatic solutions or debug algorithms',
    prompt: 'Can you help me design an optimized caching layer in Node.js and TypeScript?',
    accent: 'border-nexora-cyan/30 text-nexora-cyan',
  },
  {
    icon: BookOpen,
    title: 'Explain a complex topic',
    subtitle: 'Deconstruct quantum mechanics or distributed consensus',
    prompt: 'Explain how the Raft consensus algorithm works with a step-by-step intuitive example.',
    accent: 'border-nexora-violet/30 text-nexora-violet',
  },
  {
    icon: Lightbulb,
    title: 'Generate creative ideas',
    subtitle: 'Brainstorm novel product features or worldbuilding lore',
    prompt: 'Brainstorm 5 innovative, futuristic product concepts combining spatial computing and generative AI.',
    accent: 'border-amber-400/30 text-amber-400',
  },
  {
    icon: FileSearch,
    title: 'Summarize a document',
    subtitle: 'Upload a PDF or paste text to extract actionable takeaways',
    prompt: 'What are the best practices for structuring an executive summary of a technical whitepaper?',
    accent: 'border-emerald-400/30 text-emerald-400',
  },
  {
    icon: Sparkles,
    title: 'Teach me something new',
    subtitle: 'Master the Feynman technique for deep conceptual learning',
    prompt: 'Teach me how Transformer neural networks utilize self-attention mechanisms in simple analogies.',
    accent: 'border-purple-400/30 text-purple-400',
  },
  {
    icon: HelpCircle,
    title: 'Help me solve a problem',
    subtitle: 'Analyze architectural bottlenecks and edge cases',
    prompt: 'How do I resolve database connection pooling saturation in high-concurrency microservices?',
    accent: 'border-sky-400/30 text-sky-400',
  },
];

export const SuggestedPrompts = () => {
  const { sendMessage } = useChat();

  return (
    <div className="w-full max-w-4xl mx-auto px-4 my-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SUGGESTIONS.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.button
              key={index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.4 }}
              onClick={() => sendMessage(item.prompt)}
              className="group text-left p-4 rounded-xl nexora-glass-card hover:-translate-y-1 transition-all duration-200 relative overflow-hidden flex flex-col justify-between"
            >
              {/* Subtle top accent line */}
              <div className="flex items-start justify-between w-full mb-3">
                <div className={`p-2 rounded-lg bg-white/5 border ${item.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <ArrowRight className="w-4 h-4 text-nexora-muted opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white group-hover:text-nexora-cyan transition-colors mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-nexora-muted line-clamp-2 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

