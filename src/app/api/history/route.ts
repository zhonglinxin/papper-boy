import { NextResponse } from 'next/server';
import { getCharacterById } from '@/data/characters';
import { clearHistory, getHistory } from '@/db/queries';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function parseCharacterId(request: Request): string | null {
  const value = new URL(request.url).searchParams.get('characterId');
  return value && getCharacterById(value) ? value : null;
}

export async function GET(request: Request) {
  const characterId = parseCharacterId(request);
  if (!characterId) {
    return NextResponse.json({ error: 'invalid characterId' }, { status: 400 });
  }
  return NextResponse.json({ messages: getHistory(characterId) });
}

export async function DELETE(request: Request) {
  const characterId = parseCharacterId(request);
  if (!characterId) {
    return NextResponse.json({ error: 'invalid characterId' }, { status: 400 });
  }
  clearHistory(characterId);
  return NextResponse.json({ ok: true });
}
