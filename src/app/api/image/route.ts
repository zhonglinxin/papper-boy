import { NextResponse } from 'next/server';
import { IS_DEMO_MODE, MINIMAX_ENDPOINTS, callMiniMax } from '@/lib/minimax';

export const runtime = 'nodejs';

interface ImageRequest {
  prompt: string;
  uid?: string;
  appearance?: string;
}

interface ImageResponse {
  data?: {
    url?: string;
    error?: { code: string; message: string };
  }[];
}

const PLACEHOLDER = '/placeholder.svg';
// 官方文档：服务端最长等待 600s；超时或断连仍会完成并计费，且不支持幂等，超时不能设短
const IMAGE_TIMEOUT_MS = 600_000;

export async function POST(request: Request) {
  try {
    const { prompt, appearance } = (await request.json()) as ImageRequest;

    if (!prompt) {
      return NextResponse.json({ imageUri: PLACEHOLDER, failed: true });
    }

    if (IS_DEMO_MODE) {
      return NextResponse.json({ imageUri: PLACEHOLDER });
    }

    try {
      const enhanced = `${prompt}。画风要求：高质量，精细，人物外貌与描述严格一致，${appearance ?? ''}。不要出现文字。`;

      const data = await callMiniMax<ImageResponse>(
        MINIMAX_ENDPOINTS.image,
        {
          model: 'MiniMax-H3-Image-Highspeed',
          prompt: enhanced.slice(0, 32000),
          n: 1,
          aspect_ratio: '3:4',
          area: '1K',
          output_format: 'jpeg',
          response_format: 'url',
          // 关掉 Prompt 增强：我们的描述已足够细，增强反而会改写人物特征
          disable_prompt_enhanced: true,
        },
        IMAGE_TIMEOUT_MS,
      );

      const imageUrl = data.data?.[0]?.url;
      if (!imageUrl) {
        throw new Error(data.data?.[0]?.error?.message ?? '图片生成失败');
      }

      return NextResponse.json({ imageUri: imageUrl });
    } catch (error) {
      console.error('[api/image] 图片生成失败:', error);
      return NextResponse.json({ imageUri: PLACEHOLDER, failed: true });
    }
  } catch (error) {
    console.error('[api/image] 请求解析失败:', error);
    return NextResponse.json({ imageUri: PLACEHOLDER, failed: true });
  }
}
