/**
 * 从 LLM 回复中提取 [IMAGE: ...] 标记，返回纯文字和图片描述。
 */
export function parseReply(reply: string): {
  text: string;
  imagePrompt: string | null;
} {
  const imageMatch = reply.match(/\[IMAGE:\s*([\s\S]+?)\]/);
  const text = reply.replace(/\[IMAGE:\s*[\s\S]+?\]/g, '').trim();

  return {
    text,
    imagePrompt: imageMatch ? imageMatch[1].trim() : null,
  };
}
