"use client";

import { ArrowLeft, RotateCcw, Send } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import MessageBubble from "@/components/MessageBubble";
import TypingIndicator from "@/components/TypingIndicator";
import { useChat } from "@/context/ChatContext";

interface ChatScreenProps {
  onBack: () => void;
}

export default function ChatScreen({ onBack }: ChatScreenProps) {
  const { chatState, sendMessage, resetChat } = useChat();
  const { character, messages, isTyping, isHistoryLoading } = chatState;
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isTyping) return;
    sendMessage(text);
    setInput("");
    inputRef.current?.focus();
  }, [input, isTyping, sendMessage]);

  if (!character) return null;

  return (
    <main className="flex h-screen w-full items-center justify-center bg-[#D9D9D9] sm:py-6">
      <div className="flex h-full w-full max-w-[600px] flex-col overflow-hidden bg-[#EDEDED] shadow-2xl sm:h-[calc(100vh-3rem)] sm:rounded-2xl">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-black/5 bg-[#F7F7F7] px-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回角色选择"
            className="-ml-2 flex size-9 items-center justify-center rounded-full transition hover:bg-black/5"
          >
            <ArrowLeft className="size-5 text-[#4A4A4A]" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={character.avatar} alt="" className="size-9 rounded-full object-cover" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[15px] font-semibold text-[#222]">
              {character.name}
            </h1>
            <p className="text-[11px] text-[#9A9A9A]">
              {isTyping ? "正在输入..." : "在线"}
            </p>
          </div>
          <button
            type="button"
            onClick={resetChat}
            title="重新开始"
            aria-label="重新开始对话"
            className="flex size-9 items-center justify-center rounded-full transition hover:bg-black/5"
          >
            <RotateCcw className="size-[18px] text-[#7A7A7A]" />
          </button>
        </header>

        <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto py-5">
          {isHistoryLoading && (
            <div className="mx-auto mt-16 text-center text-xs text-[#9A9A9A]">
              正在加载聊天记录...
            </div>
          )}
          {!isHistoryLoading && messages.length === 0 && (
            <div className="mx-auto mt-16 max-w-xs rounded-2xl bg-white/70 px-4 py-3 text-center text-xs leading-relaxed text-[#9A9A9A]">
              和 {character.name} 说点什么吧
              <br />
              他听得见，也记得住
            </div>
          )}
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              character={character}
            />
          ))}
          {isTyping && (
            <TypingIndicator name={character.name} avatar={character.avatar} />
          )}
          <div ref={messagesEndRef} className="h-1" />
        </div>

        <footer className="flex shrink-0 items-end gap-2 border-t border-black/5 bg-[#F7F7F7] px-3 py-2.5">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                handleSend();
              }
            }}
            placeholder={`发消息给 ${character.name}...`}
            className="max-h-28 min-h-10 flex-1 resize-none rounded-xl bg-white px-4 py-2.5 text-[15px] leading-5 text-[#222] outline-none ring-1 ring-black/5 placeholder:text-[#B0B0B0] focus:ring-2 focus:ring-[#95EC69]"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            aria-label="发送消息"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#95EC69] text-[#1A1A1A] shadow-sm transition hover:bg-[#88dc5d] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="size-[18px]" />
          </button>
        </footer>
        <div className="h-[env(safe-area-inset-bottom)] bg-[#F7F7F7]" />
      </div>
    </main>
  );
}
