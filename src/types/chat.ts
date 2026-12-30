// 角色 ID
export type CharacterId = 'warm-boy' | 'cool-guy' | 'sunshine' | 'artsy';

// 角色信息
export interface Character {
  id: CharacterId;
  name: string;
  tagline: string;
  tags: string[];
  avatar: string;
  /** MiniMax Speech 2.8 音色 ID */
  speaker: string;
  systemPrompt: string;
  /** 用于生图时保持人物一致性 */
  appearance: string;
}

// 消息类型
export type MessageType = 'text' | 'voice' | 'image';

// 消息
export interface Message {
  id: string;
  role: 'user' | 'character';
  type: MessageType;
  content: string;
  audioUri?: string;
  imageUri?: string;
  imagePrompt?: string;
  /** 图片生成中 / 完成 / 失败，用于加载动画 */
  status?: 'loading' | 'done' | 'error';
  /** 接口失败提示，不入库、不进入 LLM 对话历史 */
  isError?: boolean;
  timestamp: number;
}

// 聊天状态
export interface ChatState {
  character: Character | null;
  messages: Message[];
  isTyping: boolean;
  isGeneratingImage: boolean;
  isHistoryLoading: boolean;
}
