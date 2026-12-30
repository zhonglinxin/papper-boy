const API_KEY = process.env.MINIMAX_API_KEY;

/** 没有 API Key 时进入演示模式，全部流程仍可走通 */
export const IS_DEMO_MODE = !API_KEY;

export const MINIMAX_ENDPOINTS = {
  chat: 'https://api.minimax.cn/anthropic/v1/messages',
  tts: 'https://api.minimax.cn/v1/t2a_v2',
  image: 'https://api.minimax.cn/v1/images/generations',
} as const;

export async function callMiniMax<T>(
  url: string,
  body: Record<string, unknown>,
  timeoutMs: number,
): Promise<T> {
  if (!API_KEY) throw new Error('MINIMAX_API_KEY 未配置');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`MiniMax 返回 ${response.status}: ${await response.text()}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}
