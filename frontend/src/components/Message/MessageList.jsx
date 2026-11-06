import React, { useEffect, useRef } from 'react';
import { MessageItem } from './MessageItem.jsx';
import { TypingIndicator } from './TypingIndicator.jsx';
import { useChat } from '../../context/ChatContext.jsx';

export const MessageList = () => {
  const { messages, isGenerating } = useChat();
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Filter out the initial empty model message before tokens arrive
  const displayMessages = messages.filter(
    (m, i) => m.content || m.role === 'user' || (i === messages.length - 1 && isGenerating)
  );

  const showTypingIndicator =
    isGenerating &&
    messages.length > 0 &&
    messages[messages.length - 1].role === 'model' &&
    messages[messages.length - 1].content === '';

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 overflow-y-auto space-y-4">
      {displayMessages.map((msg, index) => (
        <MessageItem
          key={msg.id || index}
          message={msg}
          isLastMessage={index === displayMessages.length - 1}
        />
      ))}

      {showTypingIndicator && (
        <div className="flex justify-start px-2 py-2">
          <TypingIndicator />
        </div>
      )}

      <div ref={bottomRef} className="h-4" />
    </div>
  );
};

