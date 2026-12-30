"use client";

import { useState } from "react";
import CharacterSelect from "@/components/CharacterSelect";
import ChatScreen from "@/components/ChatScreen";
import { ChatProvider, useChat } from "@/context/ChatContext";

function App() {
  const { chatState } = useChat();
  const [backToSelect, setBackToSelect] = useState(false);

  if (!chatState.character || backToSelect) {
    return <CharacterSelect onSelect={() => setBackToSelect(false)} />;
  }

  return <ChatScreen onBack={() => setBackToSelect(true)} />;
}

export default function Home() {
  return (
    <ChatProvider>
      <App />
    </ChatProvider>
  );
}
