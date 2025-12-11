import React, { useState, useCallback } from 'react';
import ThreeScene from './components/ThreeScene';
import Terminal from './components/Terminal';
import Overlay from './components/Overlay';
import RelativityDerivation from './components/RelativityDerivation';
import { sendMessageStreamToGemini } from './services/geminiService';
import { ChatMessage, MessageRole } from './types';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  
  const handleSendMessage = useCallback(async (text: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);
    setStreamingContent('');

    let fullResponse = '';

    try {
      const stream = sendMessageStreamToGemini(text);
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        setStreamingContent((prev) => prev + chunk);
      }

      const modelMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.MODEL,
        text: fullResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (error) {
       console.error(error);
       const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.SYSTEM,
        text: "System Alert: Navigation computation failed.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
      setStreamingContent('');
    }
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      {/* 1. Background Layer: The 3D Three.js Scene */}
      <ThreeScene />

      {/* 2. HUD Layer: Static decorative elements */}
      <Overlay />
      
      {/* 2.5 Physics Analysis Layer */}
      <RelativityDerivation />
      
      {/* 3. Interaction Layer: The Chat Terminal */}
      <Terminal 
        messages={messages} 
        onSendMessage={handleSendMessage} 
        isLoading={isLoading}
        streamingContent={streamingContent}
      />
      
      {/* Decorative Vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.3)_100%)] z-0"></div>
    </div>
  );
}

export default App;
