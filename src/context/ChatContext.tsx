'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { parseReply } from '@/utils/parseReply';
import type { Character, ChatState, Message } from '@/types/chat';

interface ChatContextType {
  chatState: ChatState;
  selectCharacter: (character: Character) => void;
  sendMessage: (content: string) => void;
  resetChat: () => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

const INITIAL_STATE: ChatState = {
  character: null,
  messages: [],
  isTyping: false,
  isGeneratingImage: false,
  isHistoryLoading: false,
};

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** 逐条 upsert 到 SQLite，写入失败只记录日志，不打断聊天 */
async function persistMessage(characterId: string, message: Message): Promise<void> {
  if (message.isError) return;
  try {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ characterId, message }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  } catch (error) {
    console.error('[ChatContext] 保存消息失败:', error);
  }
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [chatState, setChatState] = useState<ChatState>(INITIAL_STATE);
  const messagesRef = useRef<Message[]>([]);
  const characterRef = useRef<Character | null>(null);
  const isGeneratingRef = useRef(false);

  const patch = useCallback((partial: Partial<ChatState>) => {
    setChatState((prev) => ({ ...prev, ...partial }));
  }, []);

  // 用 ref 保存最新消息，避免异步回调里拿到过期 state
  const setMessages = useCallback(
    (updater: (prev: Message[]) => Message[]) => {
      const next = updater(messagesRef.current);
      messagesRef.current = next;
      patch({ messages: next });
    },
    [patch],
  );

  const selectCharacter = useCallback(
    (character: Character) => {
      characterRef.current = character;
      messagesRef.current = [];
      isGeneratingRef.current = false;
      setChatState({ ...INITIAL_STATE, character, isHistoryLoading: true });

      fetch(`/api/history?characterId=${encodeURIComponent(character.id)}`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<{ messages: Message[] }>;
        })
        .then(({ messages }) => {
          // 切了角色或用户已开始输入，就不要覆盖当前消息
          if (characterRef.current?.id !== character.id || messagesRef.current.length > 0) return;
          setMessages(() => messages);
        })
        .catch((error) => {
          console.error('[ChatContext] 加载聊天记录失败:', error);
        })
        .finally(() => {
          if (characterRef.current?.id === character.id) patch({ isHistoryLoading: false });
        });
    },
    [patch, setMessages],
  );

  const resetChat = useCallback(async () => {
    const characterId = characterRef.current?.id;
    if (!characterId) return;
    try {
      const res = await fetch(
        `/api/history?characterId=${encodeURIComponent(characterId)}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch (error) {
      console.error('[ChatContext] 清空聊天记录失败:', error);
      return;
    }
    messagesRef.current = [];
    isGeneratingRef.current = false;
    setChatState((prev) => ({ ...INITIAL_STATE, character: prev.character }));
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      const text = content.trim();
      const character = characterRef.current;
      if (!text || !character || isGeneratingRef.current) return;

      isGeneratingRef.current = true;

      const userMessage: Message = {
        id: createId('user'),
        role: 'user',
        type: 'text',
        content: text,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMessage]);
      persistMessage(character.id, userMessage);
      patch({ isTyping: true });

      const currentMessages = messagesRef.current;
      const history = currentMessages
        .filter((message) => !message.isError)
        .map((message) => ({
          role: message.role === 'character' ? ('assistant' as const) : ('user' as const),
          content: message.content,
        }));
      const recentImageCount = currentMessages
        .slice(-8)
        .filter((message) => message.type === 'image' && message.status === 'done').length;

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            characterId: character.id,
            systemPrompt: character.systemPrompt,
            messages: history,
            recentImageCount,
          }),
        });
        if (!response.ok) throw new Error('chat request failed');

        const { reply, error } = (await response.json()) as {
          reply: string;
          error?: boolean;
        };
        if (characterRef.current?.id !== character.id) return;

        const { text: replyText, imagePrompt } = parseReply(reply);
        patch({ isTyping: false });

        // 接口失败提示只展示，不入库、不生成语音图片、不带进下一轮对话
        if (error) {
          setMessages((prev) => [
            ...prev,
            {
              id: createId('error'),
              role: 'character',
              type: 'text',
              content: replyText || '网络不太好，等一下再试试～',
              isError: true,
              timestamp: Date.now(),
            },
          ]);
          return;
        }

        // LLM 偶尔只回 [IMAGE: ...] 不给正文，这时不产生文字/语音气泡，只发图
        const hasText = replyText.length > 0;
        const anchorId = hasText ? createId('char') : null;
        if (anchorId) {
          const characterMessage: Message = {
            id: anchorId,
            role: 'character',
            type: 'text',
            content: replyText,
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, characterMessage]);
          persistMessage(character.id, characterMessage);
        }
        const uid = anchorId ?? createId('char');
        const pendingImage = imagePrompt
          ? { id: createId('image'), prompt: imagePrompt, timestamp: Date.now() }
          : null;

        // 先占位，固定「文字 → 语音 → 图片」的顺序
        if (pendingImage) {
          patch({ isGeneratingImage: true });
          const placeholder: Message = {
            id: pendingImage.id,
            role: 'character',
            type: 'image',
            content: pendingImage.prompt,
            imagePrompt: pendingImage.prompt,
            status: 'loading',
            timestamp: pendingImage.timestamp,
          };
          setMessages((prev) => [...prev, placeholder]);
          persistMessage(character.id, placeholder);
        }

        // 语音、图片并行生成（没有正文时跳过 TTS）
        if (hasText) {
          void fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: replyText, speaker: character.speaker, uid }),
          })
            .then((res) => res.json())
            .then(({ audioUri }: { audioUri: string | null }) => {
              if (!audioUri || characterRef.current?.id !== character.id) return;
              const voiceMessage: Message = {
                id: createId('voice'),
                role: 'character',
                type: 'voice',
                content: replyText,
                audioUri,
                timestamp: Date.now(),
              };
              setMessages((prev) => {
                const index = prev.findIndex((message) => message.id === anchorId);
                if (index < 0) return prev;
                const next = [...prev];
                next.splice(index + 1, 0, voiceMessage);
                return next;
              });
              persistMessage(character.id, voiceMessage);
            })
            .catch(() => {
              // TTS 失败静默跳过，文字已经显示
            });
        }

        if (pendingImage) {
          const targetId = pendingImage.id;
          void fetch('/api/image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: pendingImage.prompt,
              uid,
              appearance: character.appearance,
            }),
          })
            .then((res) => res.json())
            .then(
              ({ imageUri, failed }: { imageUri: string; failed?: boolean }) => {
                if (characterRef.current?.id !== character.id) return;
                const completed: Message = {
                  id: targetId,
                  role: 'character',
                  type: 'image',
                  content: pendingImage.prompt,
                  imagePrompt: pendingImage.prompt,
                  imageUri,
                  status: failed ? 'error' : 'done',
                  timestamp: pendingImage.timestamp,
                };
                setMessages((prev) =>
                  prev.map((message) => (message.id === targetId ? completed : message)),
                );
                persistMessage(character.id, completed);
              },
            )
            .catch(() => {
              if (characterRef.current?.id !== character.id) return;
              const failedImage: Message = {
                id: targetId,
                role: 'character',
                type: 'image',
                content: pendingImage.prompt,
                imagePrompt: pendingImage.prompt,
                imageUri: '/placeholder.svg',
                status: 'error',
                timestamp: pendingImage.timestamp,
              };
              setMessages((prev) =>
                prev.map((message) => (message.id === targetId ? failedImage : message)),
              );
              persistMessage(character.id, failedImage);
            })
            .finally(() => patch({ isGeneratingImage: false }));
        }
      } catch {
        if (characterRef.current?.id !== character.id) return;
        patch({ isTyping: false });
        setMessages((prev) => [
          ...prev,
          {
            id: createId('char'),
            role: 'character',
            type: 'text',
            content: '网络不太好，等一下再试试～',
            isError: true,
            timestamp: Date.now(),
          },
        ]);
      } finally {
        isGeneratingRef.current = false;
      }
    },
    [patch, setMessages],
  );

  const value = useMemo(
    () => ({ chatState, selectCharacter, sendMessage, resetChat }),
    [chatState, selectCharacter, sendMessage, resetChat],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextType {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat 必须在 ChatProvider 内使用');
  return context;
}
