import { NextResponse } from 'next/server';
import { IS_DEMO_MODE, MINIMAX_ENDPOINTS, callMiniMax } from '@/lib/minimax';
import { getMockReply } from '@/lib/mock';

export const runtime = 'nodejs';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  characterId: string;
  systemPrompt: string;
  messages: ChatMessage[];
  recentImageCount?: number;
}

interface ContentBlock {
  type: string;
  text?: string;
}

interface ChatResponse {
  content?: ContentBlock[];
}

const FALLBACK_REPLY = '网络不太好，等一下再试试～';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ChatRequest;
    const { characterId, systemPrompt, messages, recentImageCount = 0 } = body;

    if (!systemPrompt || !Array.isArray(messages)) {
      return NextResponse.json({ reply: FALLBACK_REPLY, error: true }, { status: 400 });
    }

    const userTurn = messages.filter((message) => message.role === 'user').length;
    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === 'user')?.content ?? '';

    if (IS_DEMO_MODE) {
      return NextResponse.json({
        reply: getMockReply(characterId, lastUserMessage, userTurn),
      });
    }

    try {
      // 最近发过太多图时，这轮明确禁止发图
      const system =
        recentImageCount >= 2
          ? `${systemPrompt}\n\n【本轮特别规则】这轮不要发图，不要输出 [IMAGE: ] 标记。`
          : systemPrompt;

      const data = await callMiniMax<ChatResponse>(
        MINIMAX_ENDPOINTS.chat,
        {
          model: 'MiniMax-M3',
          max_tokens: 1024,
          system,
          messages: messages.slice(-20),
        },
        30_000,
      );

      const reply =
        data.content
          ?.filter((block) => block.type === 'text')
          .map((block) => block.text ?? '')
          .join('') ?? '';

      return NextResponse.json({ reply: reply.trim() || '嗯…我刚刚走神了，你再说一遍？' });
    } catch (error) {
      console.error('[api/chat] MiniMax 调用失败:', error);
      return NextResponse.json({ reply: FALLBACK_REPLY, error: true });
    }
  } catch (error) {
    console.error('[api/chat] 请求解析失败:', error);
    return NextResponse.json({ reply: FALLBACK_REPLY, error: true });
  }
}
