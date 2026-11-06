import React from 'react';
import { useChat } from '../../context/ChatContext.jsx';
import { Sparkles, Code2, GraduationCap, PenTool, Cpu } from 'lucide-react';

const PERSONALITY_OPTIONS = [
  { id: 'general', name: 'General', icon: Sparkles, color: 'text-nexora-violet' },
  { id: 'coding', name: 'Coding', icon: Code2, color: 'text-nexora-cyan' },
  { id: 'study', name: 'Study', icon: GraduationCap, color: 'text-amber-400' },
  { id: 'creative', name: 'Creative', icon: PenTool, color: 'text-pink-400' },
  { id: 'technical', name: 'Technical', icon: Cpu, color: 'text-emerald-400' },
];

export const PersonalitySelector = () => {
  const { personality, setPersonality } = useChat();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none select-none">
      {PERSONALITY_OPTIONS.map((item) => {
        const Icon = item.icon;
        const isActive = personality === item.id;

        return (
          <button
            key={item.id}
            onClick={() => setPersonality(item.id)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-200 shrink-0 ${
              isActive
                ? 'bg-nexora-surface border border-nexora-cyan/40 text-white shadow-[0_0_12px_rgba(77,217,255,0.2)]'
                : 'bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 text-nexora-muted hover:text-white'
            }`}
            title={`Switch to ${item.name} Assistant`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-nexora-cyan' : item.color}`} />
            <span>{item.name}</span>
          </button>
        );
      })}
    </div>
  );
};

