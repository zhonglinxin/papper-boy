/**
 * 演示模式下的假回复。按角色说话风格写，让没有 API Key 时也能看到完整体验。
 */
const DAILY: Record<string, string[]> = {
  'warm-boy': [
    '嗯，我在。刚泡了杯热茶，外面风挺大的，你出门记得戴围巾～',
    '今天在图书馆占到了靠窗的位置，阳光特别好。你今天累不累？',
    '刚看到一本小说，里面有句话想念给你听。等下说给你好不好～',
  ],
  'cool-guy': [
    '嗯。没在忙。你那个方案自己改完就该睡了，别又熬到三点。',
    '刚开完会。你确定你中午吃的是饭？拍给我看看。',
    '窗外下雨了。你带伞了没有——算了，我过去接你。',
  ],
  sunshine: [
    '哈哈哈年糕刚才把我的袜子叼走了！你快看看这傻狗 🐶',
    '今天天气超好！下班一起去遛狗嘛，我请你喝奶茶！',
    '刚才听了个冷笑话：什么布剪不断？瀑布！……哈哈哈哈不好笑吗？',
  ],
  artsy: [
    '凌晨的录音棚很安静。刚写了一句词，想等天亮念给你听。',
    '下雨了。雨声落在窗台上，像一段没写完的旋律。',
    '今天路过一家旧唱片店，淘到一张很老的专辑。第一首就很像你。',
  ],
};

const PHOTO: Record<string, string> = {
  'warm-boy':
    '想我啦？我刚在图书馆，光线刚好～ [IMAGE: 22岁中国男生，黑色微卷短发，银色细框眼镜，白衬衫，坐在图书馆靠窗的木桌前，低头微笑，阳光透过窗户洒在侧脸，暖色调，浅景深]',
  'cool-guy':
    '拍吧。就一张。 [IMAGE: 28岁中国男生，深色利落短发，眉眼锋利，黑色衬衫，站在夜晚的办公室落地窗前，城市灯光作背景，冷色调，表情冷淡，电影感]',
  sunshine:
    '哈哈哈好呀！年糕非要一起入镜 🐶 [IMAGE: 23岁中国男生，浅棕色蓬松短发，酒窝，白色卫衣，在阳光下的公园草地上蹲着笑，旁边有一只柯基，明亮通透，暖黄色调]',
  artsy:
    '嗯。刚录完一段，窗外的光刚好。 [IMAGE: 26岁中国男生，黑色中长发，米色针织衫，坐在昏暗的录音棚窗边，侧脸逆光，桌面有一支麦克风，低饱和暗调，文艺电影感]',
};

export function getMockReply(
  characterId: string,
  lastMessage: string,
  userTurn: number,
): string {
  const wantsPhoto = /想看|照片|自拍|发张|在干嘛|干嘛呢|干吗/.test(lastMessage);

  if (wantsPhoto || userTurn % 4 === 0) {
    return PHOTO[characterId] ?? PHOTO['warm-boy'];
  }

  const replies = DAILY[characterId] ?? DAILY['warm-boy'];
  return replies[(userTurn - 1) % replies.length];
}
