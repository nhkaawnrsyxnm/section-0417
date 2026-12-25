export interface WebmailContentBundle {
  keywordA: string;
  keywordB: string;
  loginTimeFormatted: string;
  grandma2014Body: string[];
  ayu2003DraftPart1: string[];
  ayuOverwriteDivider: string;
  ayu2003DraftPart2: string[];
}

/**
 * 保证叙事时钟自洽：若玩家电脑系统时间早于 2026-12-17，则锁定叙事日期为 2026-12-17 并保留玩家真实时分，
 * 杜绝与信中“2026年12月15日病房初见已发生”产生日期穿帮。
 */
export function formatNarrativeLoginTime(unlockedAtIso?: string): string {
  const raw = unlockedAtIso ? new Date(unlockedAtIso) : new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const hh = raw.getHours();
  const mm = raw.getMinutes();
  const minNarrativeDate = new Date('2026-12-17T01:45:00');

  let yearMonthDay: string;
  if (raw.getTime() < minNarrativeDate.getTime()) {
    // 若玩家在凌晨 00:00~01:44 游玩，顺延至次日凌晨 2026-12-18，确保严晚于贴吧 1 楼 (12-17 00:48) 且保留真实时分
    yearMonthDay = hh < 1 || (hh === 1 && mm < 45) ? '2026-12-18' : '2026-12-17';
  } else {
    yearMonthDay = `${raw.getFullYear()}-${pad(raw.getMonth() + 1)}-${pad(raw.getDate())}`;
  }
  return `${yearMonthDay} ${pad(hh)}:${pad(mm)}`;
}

/**
 * 构建 ayu0417@canghai.net.cn 的核心信件：
 * 1) 2014-08-03 65岁尚未彻底失智的外婆林知微发来的未读信；
 * 2) 2003-10-14 17:41 城西网吧草稿 + 离开 1958 雨巷重返高维后的 04:17:00 非网关扇区覆写附言（彻底解决第26天尚在局中的全知悖论！）。
 */
export function buildWebmailLetters(
  searchHistory: string[],
  unlockedAtIso?: string
): WebmailContentBundle {
  const queries = searchHistory.filter((q) => q.trim().length > 0);
  const keywordA = queries[0] ?? '沧海灯塔';
  const keywordB = queries[1] ?? '04:17';
  const loginTimeFormatted = formatNarrativeLoginTime(unlockedAtIso);

  const grandma2014Body = [
    '阿屿：',
    '上礼拜市档案馆把五八年的旧《沧海日报》重新托裱开放，我去三版中缝里翻到了你留的这串信箱字码。九六年市一院那位小徐医生早跟我提过你在大厅电脑发帖的事，这回我让淑敏教我在家里电脑上申请了个号，试着给你写封信，也不知道零三年以后的你回去了没有，还能不能登上来收信。',
    '上个月去市一院神经内科拍了片子，大夫跟我交底说脑子开始萎缩了，近处的事慢慢会记不住，往后几年兴许连淑敏和小满都认不全。我倒不怕别的，就怕你在九六年帖子里记的那句——你说你第一天夜里走错走廊，是在安宁病区 14 床门口碰见七十七岁的我。',
    '我这几天一直在拿本子记日子。要是到了 2026 年冬天我真糊涂得不记事了，万一哪天夜里清醒过来哪怕半个钟头、正好撞见刚落下来啥也不知道的你，我一定忍着不哭，把六八年城南渡口的大水、七四年八月灯塔借藏青线补袖口、还有八二年机械厂二楼反锁的火，一样一样清楚报给你听，省得你往回找我的时候摸不着门。',
    '那块停在四点十七分的上海表我天天带在身边，走哪儿都不会弄丢。你别替我难过，这一辈子挺好的。',
    '知微  2014年8月3日午后（灯塔四十年）',
  ];

  // 上半封：2003-10-14 17:41 第 26 天在城西网吧写下的局内平实存稿（无任何超前全知视角）
  const ayu2003DraftPart1 = [
    '留给 2026 年 12 月中旬以后打开这个信箱的朋友：',
    '现在是 2003 年 10 月 14 日傍晚五点四十，我在城西物资回收总站斜对面的小网吧里。半个钟头前在化浆车间拆铁丝抢救五八年旧报纸的时候，把右袖口那颗黄铜扣刮掉进地磅缝里了，没来得及捡。算上今天是我的第二十六天，还剩最后四天，去完 1958 年 11 月 9 日下午的报社我就该走了。',
    '设这四道密保问题不是故意绕人，只是怕早年有人误翻报纸登进来把信删了，或者提前拿去吓着知微。你能把第一天填成 2026 年 12 月、把八二年火场烧焦和七四年灯塔补袖口的先后顺序对上，说明 2026 年 12 月 15 号晚上 14 床那场头一回见面已经发生过了——那天夜里她把六八年渡口被木头砸伤的事讲给我听，我才敢在第六天冲进渡口木棚替她把横梁顶住。',
  ];

  const ayuOverwriteDivider =
    '--- [WebMail 磁盘扇区校验日志：检测到非网关追加写入 · 时间戳 0000-00-00 04:17:00 · 来源 IP: 0.0.0.0] ---';

  // 下半封：第 30 天走出 1958 北巷冬雨、抽身回到高维桌面之后俯瞰全时间轴追加的破壁附言
  const ayu2003DraftPart2 = [
    '补记：我已经走完 1958 年 11 月 9 日那场雨了。落进日历纸里的那三十天，我和寻常人一样只看得见眼前一寸；直到把黑油纸伞塞给九岁的她、抽身离开纸面的这一刻，整叠六十八年的日历才同时摊开在同一张桌面上。',
    `从这个角度顺着纸页折痕望下去，我刚读到了知微在 2014 年八月给我发来的那封信，也看见了在 ${loginTimeFormatted} 登上这个快要停服清库的老邮局的你——我看见你刚才在旧档网搜索框里敲下「${keywordA}」和「${keywordB}」，在一页页泛黄公文、九九年与二一年的快照差异和贴吧楼层之间，把散落的这三十天替她拼了回来。`,
    '麻烦回沧海吧帮我给她的外孙女带句话：别心疼外婆等了一辈子。对住在纸页上的人来说是六十八年，可在纸页外面，1974 年八月台风停航那四天从来没有翻过去——煤油灯还亮着，她低头替我咬断藏青棉线的那个下午，一直停在原处。',
    '多谢你今晚替她跑这一趟。—— 阿屿',
  ];

  return {
    keywordA,
    keywordB,
    loginTimeFormatted,
    grandma2014Body,
    ayu2003DraftPart1,
    ayuOverwriteDivider,
    ayu2003DraftPart2,
  };
}

/**
 * 原生 HTML Canvas 导出 2002 IE6 网页邮件打印存根长图（跨平台字体栈加固，零压字）
 */
export function renderWebmailPrintoutCanvas(params: {
  searchHistory: string[];
  unlockedAtIso?: string;
}): string {
  const bundle = buildWebmailLetters(params.searchHistory, params.unlockedAtIso);

  const dpr = 2;
  const width = 800;
  const height = 1520;

  const canvas = document.createElement('canvas');
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);

  const serifStack = 'SimSun, "Songti SC", "Noto Serif SC", serif';
  const monoStack = 'Consolas, "Courier New", monospace';

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#444444';
  ctx.font = `12px ${serifStack}`;
  ctx.fillText('沧海电信 96169 公众免费邮局 - 信件打印存根 (ayu0417@canghai.net.cn)', 44, 34);
  ctx.textAlign = 'right';
  ctx.fillText('页码 1/1', width - 44, 34);
  ctx.textAlign = 'left';

  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(44, 46);
  ctx.lineTo(width - 44, 46);
  ctx.stroke();

  const wrapText = (
    text: string,
    x: number,
    startY: number,
    maxWidth: number,
    lineHeight: number
  ) => {
    let line = '';
    let currY = startY;
    for (const ch of Array.from(text)) {
      const testLine = line + ch;
      if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
        ctx.fillText(line, x, currY);
        line = ch;
        currY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, currY);
      currY += lineHeight;
    }
    return currY;
  };

  // ==================== 信件一：2014 外婆未读来信 ====================
  let y = 70;
  ctx.fillStyle = '#EFEFEF';
  ctx.fillRect(44, y, width - 88, 84);
  ctx.strokeStyle = '#808080';
  ctx.strokeRect(44, y, width - 88, 84);

  ctx.fillStyle = '#000000';
  ctx.font = `bold 14px ${serifStack}`;
  ctx.fillText('【收件箱】主 题：趁今天还记事给你留封信', 58, y + 24);
  ctx.font = `12px ${serifStack}`;
  ctx.fillText('发件人：lin_zw1949@canghai.net.cn (林知微)    收件人：ayu0417@canghai.net.cn', 58, y + 47);
  ctx.fillText('投递时间：2014-08-03 15:17:04 (投递时该信箱已连续 11 年未登录)', 58, y + 69);

  y += 110;
  ctx.fillStyle = '#111111';
  ctx.font = `13.5px ${serifStack}`;
  for (const para of bundle.grandma2014Body) {
    y = wrapText(para, 52, y, width - 104, 22) + 8;
  }

  y += 10;
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#666666';
  ctx.beginPath();
  ctx.moveTo(44, y);
  ctx.lineTo(width - 44, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // ==================== 信件二：2003 阿屿草稿箱 + 扇区覆写 ====================
  y += 22;
  ctx.fillStyle = '#EFEFEF';
  ctx.fillRect(44, y, width - 88, 84);
  ctx.strokeStyle = '#808080';
  ctx.strokeRect(44, y, width - 88, 84);

  ctx.fillStyle = '#000000';
  ctx.font = `bold 14px ${serifStack}`;
  ctx.fillText('【草稿箱 · 草稿自动保存】主 题：留给 2026 年 12 月帮知微查完旧档的人', 58, y + 24);
  ctx.font = `12px ${serifStack}`;
  ctx.fillText('初存时间：2003-10-14 17:41:52    接入IP：61.155.14.89 (沧海城西网吧专线)', 58, y + 47);
  ctx.fillText(
    `本次打印会话：${bundle.loginTimeFormatted}    检索校验记录：「${bundle.keywordA}」「${bundle.keywordB}」`,
    58,
    y + 69
  );

  y += 110;
  ctx.fillStyle = '#111111';
  ctx.font = `13.5px ${serifStack}`;
  for (const para of bundle.ayu2003DraftPart1) {
    y = wrapText(para, 52, y, width - 104, 22) + 8;
  }

  y += 4;
  ctx.fillStyle = '#555555';
  ctx.font = `11.5px ${monoStack}`;
  y = wrapText(bundle.ayuOverwriteDivider, 52, y, width - 104, 18) + 8;

  ctx.fillStyle = '#111111';
  ctx.font = `13.5px ${serifStack}`;
  for (const para of bundle.ayu2003DraftPart2) {
    y = wrapText(para, 52, y, width - 104, 22) + 8;
  }

  ctx.strokeStyle = '#000000';
  ctx.beginPath();
  ctx.moveTo(44, height - 50);
  ctx.lineTo(width - 44, height - 50);
  ctx.stroke();

  ctx.fillStyle = '#444444';
  ctx.font = `12px ${monoStack}`;
  ctx.fillText('http://oldmail.canghai.net.cn/webmail/print_dossier.jsp?uid=ayu0417', 44, height - 28);
  ctx.textAlign = 'right';
  ctx.fillText(bundle.loginTimeFormatted, width - 44, height - 28);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}
