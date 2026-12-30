/**
 * TTS 前的文本清理：去掉图片标记、括号内容和特殊符号，避免被念出来。
 */
export function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\[IMAGE:\s*.+?\]/g, '')
    .replace(/（[^）]*）/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/[「」『』]/g, '')
    .trim();
}
