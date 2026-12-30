"use client";

import { ImageOff, Loader2 } from "lucide-react";
import { useState } from "react";
import ImageViewer from "@/components/ImageViewer";
import VoicePlayer from "@/components/VoicePlayer";
import type { Character, Message } from "@/types/chat";

interface MessageBubbleProps {
  message: Message;
  character: Character;
}

export default function MessageBubble({ message, character }: MessageBubbleProps) {
  const [viewerOpen, setViewerOpen] = useState(false);

  if (message.role === "user") {
    return (
      <div className="animate-fade-in-up flex justify-end gap-2.5 px-4">
        <div className="max-w-[75%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-[#95EC69] px-3.5 py-2.5 text-[15px] leading-relaxed text-[#1a1a1a] shadow-sm">
          {message.content}
        </div>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#5B9BD5] text-sm font-medium text-white shadow-sm">
          我
        </div>
      </div>
    );
  }

  const canPreview = message.status === "done" && Boolean(message.imageUri);

  return (
    <div className="animate-fade-in-up flex justify-start gap-2.5 px-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={character.avatar}
        alt={character.name}
        className="size-10 shrink-0 rounded-full object-cover shadow-sm"
      />
      <div className="max-w-[75%]">
        {message.type === "text" && (
          <div className="whitespace-pre-wrap break-words rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-[#222] shadow-sm">
            {message.content}
          </div>
        )}

        {message.type === "voice" && message.audioUri && (
          <div className="rounded-2xl rounded-tl-md bg-white px-3.5 py-3 shadow-sm">
            <VoicePlayer audioUri={message.audioUri} text={message.content} />
          </div>
        )}

        {message.type === "image" && (
          <button
            type="button"
            onClick={() => canPreview && setViewerOpen(true)}
            aria-label={canPreview ? "查看照片" : "照片生成中"}
            className={`relative block overflow-hidden rounded-xl ${
              canPreview ? "cursor-zoom-in" : "cursor-default"
            }`}
          >
            {message.status === "loading" && (
              <div className="flex h-44 w-52 flex-col items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-pink-100 via-rose-100 to-purple-100">
                <Loader2 className="size-6 animate-spin text-pink-400" />
                <span className="text-xs text-pink-400">他正在拍照...</span>
              </div>
            )}
            {message.imageUri && message.status !== "loading" && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={message.imageUri}
                  alt="他发来的照片"
                  className={`max-h-72 w-auto max-w-60 rounded-xl object-cover shadow-sm transition duration-500 ${
                    message.status === "error" ? "opacity-60" : ""
                  }`}
                />
                {message.status === "error" && (
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/55 py-1 text-[11px] text-white">
                    <ImageOff className="size-3" /> 图片加载失败
                  </span>
                )}
              </>
            )}
          </button>
        )}
      </div>

      {viewerOpen && message.imageUri && (
        <ImageViewer src={message.imageUri} onClose={() => setViewerOpen(false)} />
      )}
    </div>
  );
}
