import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../../context/ChatContext.jsx';
import { groupConversationsByDate } from '../../utils/formatters.js';
import { getSessionId } from '../../utils/session.js';
import {
  Plus,
  Search,
  MessageSquare,
  Edit2,
  Trash2,
  Settings as SettingsIcon,
  X,
  Sparkles,
  Database,
  Check,
  ChevronRight,
} from 'lucide-react';

export const Sidebar = () => {
  const {
    conversations,
    activeConversationId,
    selectConversation,
    createNewChat,
    renameConversation,
    deleteConversation,
    isSidebarOpen,
    setIsSidebarOpen,
    setIsSettingsOpen,
    systemHealth,
  } = useChat();

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const filteredConversations = conversations.filter((c) =>
    (c.title || 'New Exploration').toLowerCase().includes(search.toLowerCase())
  );

  const grouped = groupConversationsByDate(filteredConversations);

  const startEditing = (conv, e) => {
    e.stopPropagation();
    setEditingId(conv._id);
    setEditTitle(conv.title);
  };

  const handleSaveRename = (id, e) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      renameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this conversation?')) {
      deleteConversation(id);
    }
  };

  const isDBConnected = systemHealth?.database?.connected;

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-72 bg-nexora-charcoal/95 border-r border-white/5 flex flex-col justify-between transition-transform duration-300 ease-in-out md:translate-x-0 backdrop-blur-xl ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Header & Actions */}
        <div className="flex flex-col p-4 border-b border-white/5 space-y-4">
          {/* Logo & Close for Mobile */}
          <div className="flex items-center justify-between">
            <div
              onClick={createNewChat}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-nexora-violet to-nexora-cyan p-0.5 shadow-[0_0_15px_rgba(155,109,255,0.4)]">
                <div className="w-full h-full bg-nexora-charcoal rounded-[10px] flex items-center justify-center">
                  <span className="font-display font-extrabold text-xs text-transparent bg-clip-text bg-gradient-to-r from-nexora-violet to-nexora-cyan">
                    N
                  </span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-base text-white tracking-tight flex items-center gap-1.5">
                  NEXORA <span className="text-nexora-cyan text-xs font-semibold px-1 py-0.5 rounded bg-nexora-cyan/10 border border-nexora-cyan/20">AI</span>
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden p-1.5 rounded-lg text-nexora-muted hover:text-white hover:bg-white/5"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* New Chat Primary Action Button */}
          <button
            onClick={() => {
              createNewChat();
              setIsSidebarOpen(false);
            }}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-nexora-violet via-nexora-violetDark to-nexora-cyan text-white text-sm font-semibold shadow-[0_0_20px_rgba(155,109,255,0.3)] hover:brightness-110 active:scale-98 transition duration-200"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Chat</span>
          </button>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-nexora-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-nexora-surface/80 border border-white/5 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-nexora-muted focus:outline-none focus:border-nexora-violet/40 transition"
            />
          </div>
        </div>

        {/* Scrollable Conversation History */}
        <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
          {conversations.length === 0 ? (
            <div className="text-center py-10 px-4 text-nexora-muted text-xs">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30 text-nexora-violet" />
              <p>No chat history yet.</p>
              <p className="mt-1 text-[11px] text-nexora-muted/70">
                Explore an idea or ask NEXORA anything!
              </p>
            </div>
          ) : (
            Object.entries(grouped).map(([timeGroup, items]) => {
              if (items.length === 0) return null;

              return (
                <div key={timeGroup} className="space-y-1">
                  <span className="px-3 text-[10px] font-semibold text-nexora-muted/60 uppercase tracking-wider">
                    {timeGroup}
                  </span>

                  <div className="space-y-0.5">
                    {items.map((conv) => {
                      const isActive = activeConversationId === conv._id;
                      const isEditingThis = editingId === conv._id;

                      return (
                        <div
                          key={conv._id}
                          onClick={() => {
                            selectConversation(conv._id);
                            setIsSidebarOpen(false);
                          }}
                          className={`group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer transition-all duration-150 ${
                            isActive
                              ? 'bg-nexora-surface border border-nexora-violet/30 text-white shadow-sm font-medium'
                              : 'text-nexora-muted hover:text-white hover:bg-white/[0.04]'
                          }`}
                        >
                          {/* Active Indicator Bar */}
                          {isActive && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 bg-nexora-cyan rounded-r-full shadow-[0_0_8px_#4DD9FF]" />
                          )}

                          {isEditingThis ? (
                            <div
                              className="flex items-center gap-1.5 w-full"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(conv._id, e)}
                                autoFocus
                                className="w-full bg-nexora-charcoal border border-nexora-cyan/40 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none"
                              />
                              <button
                                onClick={(e) => handleSaveRename(conv._id, e)}
                                className="p-1 text-emerald-400 hover:bg-white/10 rounded"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center gap-2 truncate pr-2">
                                <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-nexora-cyan' : 'text-nexora-muted'}`} />
                                <span className="truncate">{conv.title || 'New Exploration'}</span>
                              </div>

                              {/* Hover Action Buttons */}
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                <button
                                  onClick={(e) => startEditing(conv, e)}
                                  className="p-1 rounded hover:bg-white/10 text-nexora-muted hover:text-white transition"
                                  title="Rename"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={(e) => handleDelete(conv._id, e)}
                                  className="p-1 rounded hover:bg-white/10 text-nexora-muted hover:text-red-400 transition"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Profile & Settings Section */}
        <div className="p-3 border-t border-white/5 space-y-2">
          {/* Storage / Database Status Pill */}
          <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-nexora-surface/50 border border-white/5 text-[11px] text-nexora-muted">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isDBConnected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-amber-400'}`} />
              <span className="font-mono">{isDBConnected ? 'MongoDB Live' : 'Session Memory'}</span>
            </div>
            <span className="font-mono text-[9px] text-nexora-muted/60">v1.0</span>
          </div>

          {/* Settings Trigger */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-xs text-nexora-muted hover:text-white hover:bg-white/[0.04] transition"
          >
            <SettingsIcon className="w-4 h-4 text-nexora-muted" />
            <span>Settings & Model Info</span>
          </button>
        </div>
      </aside>
    </>
  );
};

