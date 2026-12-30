"use client";

import { ArrowRight, Heart } from "lucide-react";
import { CHARACTERS } from "@/data/characters";
import { useChat } from "@/context/ChatContext";
import type { Character } from "@/types/chat";

interface CharacterSelectProps {
  onSelect: () => void;
}

export default function CharacterSelect({ onSelect }: CharacterSelectProps) {
  const { selectCharacter } = useChat();

  function handleSelect(character: Character) {
    selectCharacter(character);
    onSelect();
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#FFF1F4] via-[#FDE8EF] to-[#F3E8FF] px-5 py-12">
      <div className="mx-auto max-w-[900px]">
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-sm text-[#D2658A] shadow-sm ring-1 ring-pink-100">
            <Heart className="size-4 fill-current" />
            纸片人男友
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#4A3340] sm:text-4xl">
            今天，想和谁聊聊？
          </h1>
          <p className="mt-3 text-sm text-[#9B7B8A]">选一个他，开始你们的对话</p>
        </header>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {CHARACTERS.map((character) => (
            <button
              key={character.id}
              type="button"
              onClick={() => handleSelect(character)}
              className="group flex items-center gap-4 rounded-3xl bg-white/85 p-5 text-left shadow-[0_8px_30px_rgba(190,120,150,0.12)] ring-1 ring-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(190,120,150,0.22)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={character.avatar}
                alt={character.name}
                className="size-20 shrink-0 rounded-full object-cover shadow-md ring-4 ring-white"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-[#432E38]">
                    {character.name}
                  </h2>
                  <ArrowRight className="size-5 text-pink-300 transition-transform group-hover:translate-x-1" />
                </div>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#8B7280]">
                  {character.tagline}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {character.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-pink-50 px-2.5 py-1 text-xs text-[#C06B8C]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-[#B79AA8]">
          文字 · 语音 · 偶尔一张照片
        </p>
      </div>
    </main>
  );
}
