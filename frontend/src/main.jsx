import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ChatProvider } from './context/ChatContext.jsx';
import { VoiceProvider } from './context/VoiceContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <VoiceProvider>
        <ChatProvider>
          <App />
        </ChatProvider>
      </VoiceProvider>
    </ThemeProvider>
  </React.StrictMode>
);
