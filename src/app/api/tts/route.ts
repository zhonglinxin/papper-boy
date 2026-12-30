import { NextResponse } from 'next/server';
import { IS_DEMO_MODE, MINIMAX_ENDPOINTS, callMiniMax } from '@/lib/minimax';
import { cleanTextForSpeech } from '@/utils/cleanText';

export const runtime = 'nodejs';

interface TtsRequest {
  text: string;
  speaker: string;
  uid?: string;
}

interface TtsResponse {
  data?: { audio?: string };
  extra_info?: { audio_size?: number };
  base_resp?: { status_code?: number; status_msg?: string };
}

export async function POST(request: Request) {
  try {
    const { text, speaker } = (await request.json()) as TtsRequest;
    const clean = cleanTextForSpeech(text ?? '');

    if (!clean) {
      return NextResponse.json({ audioUri: null, audioSize: 0 });
    }

    // 演示模式：前端识别 tts:// 后用浏览器语音朗读
    if (IS_DEMO_MODE) {
      return NextResponse.json({
        audioUri: `tts://${encodeURIComponent(clean)}`,
        audioSize: 0,
      });
    }

    try {
      const data = await callMiniMax<TtsResponse>(
        MINIMAX_ENDPOINTS.tts,
        {
          model: 'speech-2.8-turbo',
          text: clean,
          stream: false,
          voice_setting: {
            voice_id: speaker || 'male-qn-qingse',
            speed: 1,
            vol: 1,
            pitch: 0,
          },
          audio_setting: {
            sample_rate: 32000,
            bitrate: 128000,
            format: 'mp3',
            channel: 1,
          },
          output_format: 'url',
        },
        15_000,
      );

      if (data.base_resp?.status_code !== 0) {
        throw new Error(data.base_resp?.status_msg ?? '语音合成失败');
      }

      return NextResponse.json({
        audioUri: data.data?.audio ?? null,
        audioSize: data.extra_info?.audio_size ?? 0,
      });
    } catch (error) {
      // TTS 失败静默跳过，不影响文字显示
      console.error('[api/tts] 语音生成失败:', error);
      return NextResponse.json({ audioUri: null, audioSize: 0 });
    }
  } catch (error) {
    console.error('[api/tts] 请求解析失败:', error);
    return NextResponse.json({ audioUri: null, audioSize: 0 });
  }
}
