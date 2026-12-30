"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface VoicePlayerProps {
  audioUri: string;
  text: string;
}

const BAR_HEIGHTS = [7, 13, 9, 17, 11, 8, 15, 10, 12, 6];

export default function VoicePlayer({ audioUri, text }: VoicePlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(() =>
    Math.max(2, Math.ceil(text.length / 4)),
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isBrowserTts = audioUri.startsWith("tts://");

  useEffect(
    () => () => {
      if (isBrowserTts && typeof window !== "undefined") {
        window.speechSynthesis.cancel();
      }
      audioRef.current?.pause();
    },
    [isBrowserTts],
  );

  function toggle() {
    if (playing) {
      if (isBrowserTts) window.speechSynthesis.cancel();
      else audioRef.current?.pause();
      setPlaying(false);
      return;
    }

    if (isBrowserTts) {
      const utterance = new SpeechSynthesisUtterance(
        decodeURIComponent(audioUri.slice(6)),
      );
      utterance.lang = "zh-CN";
      utterance.rate = 1;
      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setPlaying(true);
      return;
    }

    if (!audioRef.current) {
      const audio = new Audio(audioUri);
      audio.onended = () => setPlaying(false);
      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration)) setDuration(Math.ceil(audio.duration));
      };
      audioRef.current = audio;
    }
    void audioRef.current
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "暂停语音" : "播放语音"}
      className="flex min-w-32 items-center gap-2.5 text-[#2b2b2b]"
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#d8d8d8]/70">
        {playing ? (
          <Pause className="size-3.5 fill-current" />
        ) : (
          <Play className="size-3.5 translate-x-px fill-current" />
        )}
      </span>
      <span className="flex h-5 flex-1 items-center gap-[3px]">
        {BAR_HEIGHTS.map((height, index) => (
          <span
            key={index}
            className="w-[2px] shrink-0 rounded-full bg-[#6b6b6b]"
            style={{
              height,
              transformOrigin: "center",
              animation: playing
                ? `wave-bar 0.85s ease-in-out ${index * 0.07}s infinite`
                : "none",
            }}
          />
        ))}
      </span>
      <span className="shrink-0 text-xs text-[#8b8b8b]">{duration}&quot;</span>
    </button>
  );
}
