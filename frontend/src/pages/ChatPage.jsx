import React from 'react';
import { motion } from 'framer-motion';
import { MessageList } from '../components/Message/MessageList.jsx';
import { ChatInput } from '../components/Input/ChatInput.jsx';

export const ChatPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex-1 flex flex-col justify-between w-full h-[calc(100vh-3.5rem)] overflow-hidden z-10"
    >
      <div className="flex-1 overflow-y-auto">
        <MessageList />
      </div>

      <div className="shrink-0 pt-2 bg-gradient-to-t from-nexora-black via-nexora-black/80 to-transparent">
        <ChatInput />
      </div>
    </motion.div>
  );
};

