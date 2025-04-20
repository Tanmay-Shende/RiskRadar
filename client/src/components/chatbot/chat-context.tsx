import React, { createContext, useContext, useState, useEffect } from 'react';
import { RiskAssistantWidget } from './chat-widget';

// Interface for the chat context
interface ChatContextType {
  isChatEnabled: boolean;
  toggleChatEnabled: () => void;
}

// Create context with default values
const ChatContext = createContext<ChatContextType>({
  isChatEnabled: false,
  toggleChatEnabled: () => {},
});

// Custom hook to use the chat context
export const useChatAssistant = () => useContext(ChatContext);

// Chat provider component
export function ChatAssistantProvider({ children }: { children: React.ReactNode }) {
  // Use localStorage to persist the chat preference
  const [isChatEnabled, setIsChatEnabled] = useState<boolean>(() => {
    // Check if localStorage is available (browser environment)
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem('riskguard-chat-enabled');
      return stored === 'true';
    }
    return false;
  });

  // Update localStorage when preference changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('riskguard-chat-enabled', isChatEnabled.toString());
    }
  }, [isChatEnabled]);

  const toggleChatEnabled = () => {
    setIsChatEnabled((prev) => !prev);
  };

  return (
    <ChatContext.Provider value={{ isChatEnabled, toggleChatEnabled }}>
      {children}
      {isChatEnabled && <RiskAssistantWidget />}
    </ChatContext.Provider>
  );
}