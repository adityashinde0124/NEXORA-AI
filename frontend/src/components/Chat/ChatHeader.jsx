import React, { useState } from 'react';
import { useChat } from '../../context/ChatContext.jsx';
import { ShortcutsModal } from '../Modals/ShortcutsModal.jsx';
import {
  Menu,
  Plus,
  Settings,
  Sparkles,
  Download,
  Keyboard,
  FileDown,
  Check,
} from 'lucide-react';

export const ChatHeader = () => {
  const {
    activeConversation,
    activeConversationId,
    personality,
    messages,
    setIsSidebarOpen,
    setIsSettingsOpen,
    createNewChat,
    showToast,
  } = useChat();

  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // Export as Markdown
  const exportAsMarkdown = () => {
    if (!messages || messages.length === 0) {
      showToast('No messages to export', 'info');
      return;
    }

    const title = activeConversation?.title || 'NEXORA_Chat_Export';
    let md = `# ${title}\n\n*Exported from NEXORA AI on ${new Date().toLocaleString()}*\n\n---\n\n`;

    messages.forEach((m) => {
      const sender = m.role === 'user' ? '👤 **You**' : '🌌 **NEXORA AI**';
      md += `### ${sender}\n\n${m.content}\n\n---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setIsExportMenuOpen(false);
    showToast('Exported as Markdown (.md)', 'success');
  };

  // Export as JSON
  const exportAsJSON = () => {
    if (!messages || messages.length === 0) {
      showToast('No messages to export', 'info');
      return;
    }

    const title = activeConversation?.title || 'NEXORA_Chat_Export';
    const payload = {
      product: 'NEXORA AI',
      exportedAt: new Date().toISOString(),
      conversationId: activeConversationId,
      title,
      personality,
      messages,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setIsExportMenuOpen(false);
    showToast('Exported as JSON (.json)', 'success');
  };

  return (
    <>
      <header className="h-14 border-b border-white/5 bg-nexora-black/50 backdrop-blur-md px-4 flex items-center justify-between select-none z-10 shrink-0">
        {/* Left: Hamburger (Mobile) + Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden p-1.5 rounded-lg text-nexora-muted hover:text-white hover:bg-white/5 transition"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <h2 className="font-display font-semibold text-sm text-white truncate max-w-[180px] sm:max-w-xs md:max-w-md">
              {activeConversation ? activeConversation.title : 'NEXORA AI'}
            </h2>

            {/* Personality Badge */}
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-nexora-surface border border-nexora-surfaceBorder text-nexora-cyan capitalize">
              <Sparkles className="w-3 h-3 text-nexora-cyan" />
              {personality} Mode
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5">
          {/* Export Dropdown (Only visible if chat is active) */}
          {activeConversationId && (
            <div className="relative">
              <button
                onClick={() => setIsExportMenuOpen((prev) => !prev)}
                className="p-2 rounded-lg text-nexora-muted hover:text-white hover:bg-white/5 transition"
                title="Export conversation"
              >
                <Download className="w-4 h-4" />
              </button>

              {isExportMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl bg-nexora-charcoal border border-white/10 shadow-2xl py-1 z-50 text-xs">
                  <button
                    onClick={exportAsMarkdown}
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-nexora-muted hover:text-white hover:bg-white/5 transition"
                  >
                    <FileDown className="w-3.5 h-3.5 text-nexora-cyan" />
                    <span>Export Markdown (.md)</span>
                  </button>
                  <button
                    onClick={exportAsJSON}
                    className="flex items-center gap-2 w-full px-3 py-2 text-left text-nexora-muted hover:text-white hover:bg-white/5 transition"
                  >
                    <FileDown className="w-3.5 h-3.5 text-nexora-violet" />
                    <span>Export JSON (.json)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Shortcuts Modal Trigger */}
          <button
            onClick={() => setIsShortcutsOpen(true)}
            className="p-2 rounded-lg text-nexora-muted hover:text-white hover:bg-white/5 transition hidden sm:inline-block"
            title="Keyboard shortcuts (?)"
          >
            <Keyboard className="w-4 h-4" />
          </button>

          {/* New Chat Button */}
          {activeConversationId && (
            <button
              onClick={createNewChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-white transition active:scale-95 border border-white/5"
              title="Start a new chat"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Chat</span>
            </button>
          )}

          {/* Settings Trigger */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 rounded-lg text-nexora-muted hover:text-white hover:bg-white/5 transition"
            title="Open Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Keyboard Shortcuts Modal */}
      <ShortcutsModal isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
    </>
  );
};
