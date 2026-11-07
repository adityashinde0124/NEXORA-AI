import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useChat } from './context/ChatContext.jsx';
import { IntroLoader } from './components/Common/IntroLoader.jsx';
import { AnimatedShaderBackground } from './components/visual/AnimatedShaderBackground.jsx';
import { Sidebar } from './components/Sidebar/Sidebar.jsx';
import { ChatHeader } from './components/Chat/ChatHeader.jsx';
import { SettingsModal } from './components/Modals/SettingsModal.jsx';
import { VoiceConversationModal } from './components/Modals/VoiceConversationModal.jsx';
import { Toast } from './components/Common/Toast.jsx';
import { Home } from './pages/Home.jsx';
import { ChatPage } from './pages/ChatPage.jsx';

export default function App() {
  const [hasLoaded, setHasLoaded] = useState(false);
  const { messages } = useChat();

  const isChatActive = messages.length > 0;

  return (
    <div className="relative min-h-screen bg-nexora-black text-nexora-highlight flex overflow-hidden font-sans">
      {/* 1. Cinematic Initial Intro Loader */}
      {!hasLoaded && <IntroLoader onComplete={() => setHasLoaded(true)} />}

      {/* 2. WebGL2 Procedural Animated Shader Background */}
      <AnimatedShaderBackground isChatActive={isChatActive} />

      {/* 3. Left Navigation Sidebar */}
      <Sidebar />

      {/* 4. Main Application Viewport */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden relative z-10">
        <ChatHeader />

        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <AnimatePresence mode="wait">
            {!isChatActive ? <Home key="home-view" /> : <ChatPage key="chat-view" />}
          </AnimatePresence>
        </main>
      </div>

      {/* 5. Modals & Notifications */}
      <SettingsModal />
      <VoiceConversationModal />
      <Toast />
    </div>
  );
}
