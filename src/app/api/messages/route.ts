import { NextResponse } from 'next/server';
import { getCharacterById } from '@/data/characters';
import { upsertMessage } from '@/db/queries';
import type { Message } from '@/types/chat';

export const runtime = 'nodejs';

interface MessagesRequest {
  characterId: string;
  message: Message;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MessagesRequest;
    if (!body?.characterId || !getCharacterById(body.characterId) || !body.message?.id) {
      return NextResponse.json({ error: 'invalid payload' }, { status: 400 });
    }
    upsertMessage(body.characterId, body.message);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[api/messages] 写入失败:', error);
    return NextResponse.json({ error: 'write failed' }, { status: 500 });
  }
}
