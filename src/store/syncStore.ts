import { useSyncExternalStore } from 'react';
import { ARCHIVE_BY_ID } from '../data/archives';
import { CommunityFloorReply, PersistedGameState } from '../types/schema';

const STORAGE_KEY = 'section_0417_state_v4';
const CHANNEL_NAME = 'section_0417_sync';

const DEFAULT_STATE: PersistedGameState = {
  version: 4,
  viewedArchiveIds: [],
  diffInspectedIds: [],
  submittedArchiveIds: [],
  flags: [],
  dynamicReplies: [],
  unreadCommunityCount: 0,
  narrativeMinuteOffset: 0,
  searchHistory: [],
  mailUnlocked: false,
  readMailIds: ['mail_welcome_2003', 'mail_shutdown_2026'],
};

type SyncMessage = {
  type: 'STATE_UPDATED';
  state: PersistedGameState;
  sourceTabId: string;
};

const TAB_ID =
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `tab_${Math.random().toString(36).slice(2, 10)}`;

function loadFromStorage(): PersistedGameState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedGameState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      viewedArchiveIds: Array.isArray(parsed.viewedArchiveIds) ? parsed.viewedArchiveIds : [],
      diffInspectedIds: Array.isArray(parsed.diffInspectedIds) ? parsed.diffInspectedIds : [],
      submittedArchiveIds: Array.isArray(parsed.submittedArchiveIds)
        ? parsed.submittedArchiveIds
        : [],
      flags: Array.isArray(parsed.flags) ? parsed.flags : [],
      dynamicReplies: Array.isArray(parsed.dynamicReplies) ? parsed.dynamicReplies : [],
      searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
      readMailIds: Array.isArray(parsed.readMailIds)
        ? parsed.readMailIds
        : ['mail_welcome_2003', 'mail_shutdown_2026'],
      mailUnlocked: Boolean(parsed.mailUnlocked),
      narrativeMinuteOffset:
        typeof parsed.narrativeMinuteOffset === 'number' ? parsed.narrativeMinuteOffset : 0,
      unreadCommunityCount:
        typeof parsed.unreadCommunityCount === 'number' ? parsed.unreadCommunityCount : 0,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

let currentState: PersistedGameState = loadFromStorage();
const listeners = new Set<() => void>();

const channel: BroadcastChannel | null =
  typeof window !== 'undefined' && 'BroadcastChannel' in window
    ? new BroadcastChannel(CHANNEL_NAME)
    : null;

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

if (channel) {
  channel.onmessage = (event: MessageEvent<SyncMessage>) => {
    const msg = event.data;
    if (msg?.type === 'STATE_UPDATED' && msg.sourceTabId !== TAB_ID) {
      currentState = msg.state;
      emitChange();
    }
  };
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      currentState = loadFromStorage();
      emitChange();
    }
  });
}

function saveAndBroadcast(next: PersistedGameState): void {
  currentState = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  if (channel) {
    channel.postMessage({
      type: 'STATE_UPDATED',
      state: next,
      sourceTabId: TAB_ID,
    } satisfies SyncMessage);
  }
  emitChange();
}

/**
 * 生成严格单调递增的贴吧时间戳（8楼固定为 2026-12-17 01:33，后续动态楼层从 01:36 起每次递增 2~3 分钟），
 * 彻底根治玩家在凌晨 00:00-01:32 游玩时出现 9 楼时间早于 8 楼的时间倒流 Bug。
 */
function nextNarrativeTimestamp(baseOffset: number, addMinutes = 2): {
  timestamp: string;
  nextOffset: number;
} {
  const nextOffset = baseOffset + addMinutes;
  const startTotalMinutes = 1 * 60 + 34 + nextOffset; // 01:34 + offset
  const dayCarry = Math.floor(startTotalMinutes / (24 * 60));
  const rem = startTotalMinutes % (24 * 60);
  const hh = Math.floor(rem / 60);
  const mm = rem % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = 17 + dayCarry;
  return {
    timestamp: `2026-12-${pad(day)} ${pad(hh)}:${pad(mm)}`,
    nextOffset,
  };
}

function currentlyOnCommunityRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    !document.hidden &&
    (window.location.hash.startsWith('#/post/') ||
      window.location.hash === '' ||
      window.location.hash === '#/')
  );
}

/**
 * 触发小满去护士站拍回 12-15 夜班护理交班记录（CH-2026-AN1215）：
 * 仅在玩家主动向贴吧回帖提及 96年BBS/14床/安宁病区，或累计提交 >= 3 份核心卷宗时触发（取消仅打开BBS就后台刷帖的跳跃感）。
 */
function maybeAppendNurseS1Unlock(
  draft: PersistedGameState,
  explicitMention14Bed: boolean
): PersistedGameState {
  if (draft.flags.includes('nurse_s1_unlocked') || draft.flags.includes('timeline_solved')) {
    return draft;
  }

  const coreSubmittedCount = draft.submittedArchiveIds.filter(
    (id) => ARCHIVE_BY_ID[id]?.tier === 'core'
  ).length;

  const has96Submitted = draft.submittedArchiveIds.includes('CH-1996-NET0520');
  if (!explicitMention14Bed && !has96Submitted && coreSubmittedCount < 3) {
    return draft;
  }

  const t = nextNarrativeTimestamp(draft.narrativeMinuteOffset, 3);
  const nextFloor = 9 + draft.dynamicReplies.length;
  const nurseReply: CommunityFloorReply = {
    floorNumber: nextFloor,
    id: 'reply_unlock_s1_nurse',
    author: '小满要早睡',
    authorRole: 'host',
    avatarSeed: 'xiaoman',
    level: 3,
    levelTitle: '初来乍到',
    client: '来自Android客户端',
    ip: 'IP属地:江苏',
    timestamp: t.timestamp,
    content:
      explicitMention14Bed || has96Submitted
        ? '等一下！！96年那篇热土BBS帖子里怎么会写“安宁病区14床、七十七岁的老太太”？？\n市一院安宁病区是前两年才新开的 我外婆今年正好七十七岁 就住在14床啊！！\n前天（12月15号）晚上我回家拿换洗被子不在医院 我刚才冲去护士站问那天值大夜班的陈姐 陈姐把15号晚上的交班本翻出来给我看 我现在手抖得打不出字——\n15号晚上十点真有个穿挺括新灰布夹克的年轻男的来问14床 眉眼干干净净一点疤都没有 挽袖倒水时两只手腕光洁也没戴表 外婆那天突然清醒了一个多钟头 把68年城南渡口 74年灯塔补袖口 82年厂里起火的事从头跟他说了一遍 那男的居然拿纸记着还追问是哪一年 像完全不认识我外婆一样 第二天早上外婆醒了就全忘了\n我把陈姐交班本上的原文照抄在下面了：'
        : '各位 我刚去护士站借充电器 越想你们发来的这几条倒过来的年份越觉得不对劲 顺嘴问了值夜班的陈姐前天（12月15号）晚上我回家拿被子那会儿14床有没有人来过\n陈姐把15号晚上的交班本翻出来给我看 我在走廊站了半天没敢进屋——15号晚上十点真有个穿新灰夹克的年轻男的来问14床 眉骨没疤 两腕光洁没戴表 外婆把68年渡口 74年灯塔还有82年着火的事全跟他说了一遍 那男的追着问年份地名 像头一回见我外婆一样 第二天早上外婆就啥也不记得了\n我把交班本原文抄在下面了：',
    attachmentType: 's1-nurse-note',
  };

  return {
    ...draft,
    narrativeMinuteOffset: t.nextOffset,
    flags: [...draft.flags, 'nurse_s1_unlocked'],
    dynamicReplies: [...draft.dynamicReplies, nurseReply],
    unreadCommunityCount: currentlyOnCommunityRoute()
      ? draft.unreadCommunityCount
      : draft.unreadCommunityCount + 1,
  };
}

/**
 * 当玩家将城东买表（ZA1014A）与城西废品站（DA1014B）两份 2003-10-14 16:17 档案均发到贴吧后，
 * 才触发小满发现“同一分钟异地双人”的震撼跟帖（杜绝单交一份就剧透另一份的 Bug！）。
 */
function maybeAppend2003CollisionRealization(draft: PersistedGameState): PersistedGameState {
  if (
    draft.flags.includes('collision_2003_posted') ||
    draft.flags.includes('timeline_solved')
  ) {
    return draft;
  }

  const hasEast = draft.submittedArchiveIds.includes('CH-2003-ZA1014A');
  const hasWest = draft.submittedArchiveIds.includes('CH-2003-DA1014B');
  if (!hasEast || !hasWest) return draft;

  const t = nextNarrativeTimestamp(draft.narrativeMinuteOffset, 2);
  const nextFloor = 9 + draft.dynamicReplies.length;
  const collisionReply: CommunityFloorReply = {
    floorNumber: nextFloor,
    id: 'reply_2003_same_minute_collision',
    author: '小满要早睡',
    authorRole: 'host',
    avatarSeed: 'xiaoman',
    level: 3,
    levelTitle: '初来乍到',
    client: '来自Android客户端',
    ip: 'IP属地:江苏',
    timestamp: t.timestamp,
    content:
      '不对 你们把刚才这两张2003年的单子放在一块看时间——\n城东旧货市场警务室调解完出门抓拍是 2003-10-14 16:17，城西物资回收总站地磅监控收旧报纸也是 2003-10-14 16:17，精确到同一分钟！！\n而且城东那个他眉骨没疤、袖口完好、刚买上那块上海1120表；同一分钟城西那个他眉骨已经是浅白旧疤、手腕没表只剩一圈白印子、右袖口打着藏青十字补丁还把铜扣崩进地磅缝里了……同一分钟的沧海市里怎么会有两个新旧不一样的同一个人？？',
  };

  return {
    ...draft,
    narrativeMinuteOffset: t.nextOffset,
    flags: [...draft.flags, 'collision_2003_posted'],
    dynamicReplies: [...draft.dynamicReplies, collisionReply],
    unreadCommunityCount: currentlyOnCommunityRoute()
      ? draft.unreadCommunityCount
      : draft.unreadCommunityCount + 1,
  };
}

export function recordSearchQuery(rawQuery: string): void {
  const clean = rawQuery.trim();
  if (clean.length < 2) return;
  const filtered = currentState.searchHistory.filter((q) => q !== clean);
  saveAndBroadcast({
    ...currentState,
    searchHistory: [clean, ...filtered].slice(0, 16),
  });
}

export function recordArchiveViewed(archiveId: string): void {
  if (!ARCHIVE_BY_ID[archiveId]) return;
  const filtered = currentState.viewedArchiveIds.filter((id) => id !== archiveId);
  saveAndBroadcast({
    ...currentState,
    viewedArchiveIds: [archiveId, ...filtered].slice(0, 64),
  });
}

export function recordBbsVisited(): void {
  if (currentState.flags.includes('bbs_1996_visited')) return;
  saveAndBroadcast({
    ...currentState,
    flags: [...currentState.flags, 'bbs_1996_visited'],
  });
}

export function recordDiffInspected(archiveId: string): void {
  if (currentState.diffInspectedIds.includes(archiveId)) return;

  let draft: PersistedGameState = {
    ...currentState,
    diffInspectedIds: [...currentState.diffInspectedIds, archiveId],
  };

  // 若贴吧尚未结帖，首次在时光机点开 1968 Changes 对比时，考据吧友与小满实时跟帖
  if (
    archiveId === 'CH-1968-FX0417' &&
    !draft.flags.includes('diff_1968_reply_posted') &&
    !draft.flags.includes('timeline_solved')
  ) {
    const t1 = nextNarrativeTimestamp(draft.narrativeMinuteOffset, 2);
    const t2 = nextNarrativeTimestamp(t1.nextOffset, 2);
    const nextFloor = 9 + draft.dynamicReplies.length;

    const netizenReply: CommunityFloorReply = {
      floorNumber: nextFloor,
      id: 'reply_diff_1968_netizen',
      author: '城南旧书摊',
      authorRole: 'netizen',
      avatarSeed: 'bookstall',
      level: 9,
      levelTitle: '老城街坊',
      ip: 'IP属地:江苏',
      timestamp: t1.timestamp,
      content:
        '刚在时光机里翻到 CH-1968-FX0417 那页城南渡口防汛简报 点顶栏那个 Changes 对比1999年和2021年两次快照 怪了 99年缩微胶片版写林知微老师那天凌晨被断木砸成左锁骨骨裂 棚里根本没外人；21年原件重扫版居然变成一个28岁穿灰工装夹克的男的冲进来把木头顶住了 上海牌1120表也是那一下撞停在04:17的',
    };
    const hostReply: CommunityFloorReply = {
      floorNumber: nextFloor + 1,
      id: 'reply_diff_1968_host',
      author: '小满要早睡',
      authorRole: 'host',
      avatarSeed: 'xiaoman',
      level: 3,
      levelTitle: '初来乍到',
      client: '来自Android客户端',
      ip: 'IP属地:江苏',
      timestamp: t2.timestamp,
      content:
        '不是 等一下 我刚拿手机点开99年跟21年的对比看了两遍 头皮有点发麻\n档案馆录错字也不可能凭空多出两百多个字吧？？而且我外婆左锁骨真没受过伤 我小时候夏天帮她擦背从来没见过骨裂的痕 难道99年那版是以前存档弄错了？可68年他就28岁 到74年灯塔拍照怎么看着还是一模一样 我去护士站接点热水 手有点凉',
    };

    draft = {
      ...draft,
      narrativeMinuteOffset: t2.nextOffset,
      flags: [...draft.flags, 'diff_1968_reply_posted'],
      dynamicReplies: [...draft.dynamicReplies, netizenReply, hostReply],
      unreadCommunityCount: currentlyOnCommunityRoute()
        ? draft.unreadCommunityCount
        : draft.unreadCommunityCount + 2,
    };
  }

  saveAndBroadcast(draft);
}

export function clearCommunityUnread(): void {
  if (currentState.unreadCommunityCount === 0) return;
  saveAndBroadcast({
    ...currentState,
    unreadCommunityCount: 0,
  });
}

/**
 * 玩家在沧海吧底部回帖框发表回复：支持自然输入文字 + 识别其中包含的 CH- 档案号或关键线索词（如 14床 / ayu0417@canghai.net.cn）
 */
export function submitTiebaReplyText(rawText: string): {
  ok: boolean;
  message: string;
} {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, message: '请先输入回帖内容或粘贴查到的 CH- 档案编号' };
  }

  // 【终局结帖后状态锁】：外婆安详离世、小满进病房送最后一程后，绝不再让小满OOC诈尸回帖！
  if (currentState.flags.includes('timeline_solved')) {
    const t1 = nextNarrativeTimestamp(currentState.narrativeMinuteOffset, 2);
    const t2 = nextNarrativeTimestamp(t1.nextOffset, 1);
    const baseFloor = 9 + currentState.dynamicReplies.length;

    const playerPost: CommunityFloorReply = {
      floorNumber: baseFloor,
      id: `post_after_close_${baseFloor}`,
      author: '贴吧用户_0417',
      authorRole: 'player',
      avatarSeed: 'player',
      level: 5,
      levelTitle: '热心吧友',
      ip: 'IP属地:江苏',
      timestamp: t1.timestamp,
      content: trimmed,
    };

    const repliesToAdd: CommunityFloorReply[] = [playerPost];
    if (!currentState.flags.includes('post_close_bystander_reminded')) {
      repliesToAdd.push({
        floorNumber: baseFloor + 1,
        id: 'reply_bystander_after_close',
        author: '人民路保安',
        authorRole: 'netizen',
        avatarSeed: 'security',
        level: 7,
        levelTitle: '正式吧友',
        client: '来自Android客户端',
        ip: 'IP属地:江苏',
        timestamp: t2.timestamp,
        content: '楼主已经进病房送老人最后一程了 别再回帖艾特她啦 愿林老师一路走好',
      });
    }

    saveAndBroadcast({
      ...currentState,
      narrativeMinuteOffset: t2.nextOffset,
      flags: currentState.flags.includes('post_close_bystander_reminded')
        ? currentState.flags
        : [...currentState.flags, 'post_close_bystander_reminded'],
      dynamicReplies: [...currentState.dynamicReplies, ...repliesToAdd],
    });
    return { ok: true, message: '回帖已发出（楼主已结帖进病房陪护）' };
  }

  const codeMatch = trimmed.match(/CH-\d{4}-[A-Z0-9]+/i);
  const normalizedId = codeMatch ? codeMatch[0].toUpperCase() : '';
  const mentions14Bed = /(?:14床|安宁病区|七十七岁)/.test(trimmed);
  const mentionsEmail = /(?:ayu0417|canghai\.net\.cn)/.test(trimmed.toLowerCase());

  if (!normalizedId && !mentions14Bed && !mentionsEmail) {
    return {
      ok: false,
      message: '回帖中附上旧档网查到的具体馆藏档号（如 CH-XXXX-XXXXXX）方便楼主核对',
    };
  }

  // 若玩家直接留言提到了 14床/安宁病区（读完96年BBS直接回来报信）
  if (!normalizedId && mentions14Bed) {
    const t1 = nextNarrativeTimestamp(currentState.narrativeMinuteOffset, 2);
    const baseFloor = 9 + currentState.dynamicReplies.length;
    const playerReply: CommunityFloorReply = {
      floorNumber: baseFloor,
      id: `player_mention_14bed_${baseFloor}`,
      author: '贴吧用户_0417',
      authorRole: 'player',
      avatarSeed: 'player',
      level: 5,
      levelTitle: '热心吧友',
      ip: 'IP属地:江苏',
      timestamp: t1.timestamp,
      content: trimmed,
    };
    let draft: PersistedGameState = {
      ...currentState,
      narrativeMinuteOffset: t1.nextOffset,
      dynamicReplies: [...currentState.dynamicReplies, playerReply],
    };
    draft = maybeAppendNurseS1Unlock(draft, true);
    saveAndBroadcast(draft);
    return { ok: true, message: '回帖已发送，楼主去护士站核实了！' };
  }

  // 若玩家直接留言提到了 1958 报纸上的邮箱地址
  if (!normalizedId && mentionsEmail) {
    const t1 = nextNarrativeTimestamp(currentState.narrativeMinuteOffset, 2);
    const t2 = nextNarrativeTimestamp(t1.nextOffset, 2);
    const baseFloor = 9 + currentState.dynamicReplies.length;
    const playerReply: CommunityFloorReply = {
      floorNumber: baseFloor,
      id: `player_mention_email_${baseFloor}`,
      author: '贴吧用户_0417',
      authorRole: 'player',
      avatarSeed: 'player',
      level: 5,
      levelTitle: '热心吧友',
      ip: 'IP属地:江苏',
      timestamp: t1.timestamp,
      content: trimmed,
    };
    const tipReply: CommunityFloorReply = {
      floorNumber: baseFloor + 1,
      id: `netizen_email_portal_${baseFloor}`,
      author: '市图编目临时工',
      authorRole: 'netizen',
      avatarSeed: 'librarian',
      level: 10,
      levelTitle: '考据达人',
      ip: 'IP属地:江苏',
      timestamp: t2.timestamp,
      content:
        '@canghai.net.cn 是98年沧海邮电局开通96169沧海热线时的免费信箱后缀（你如果在时光机顶栏地址框敲 www.canghai.net.cn 也能翻到98年门户黄页）。电信前阵子发通知说这个老邮局月底12月31号停服清库，现网迁转入口还能登：',
      attachmentType: 'oldmail-link',
    };
    saveAndBroadcast({
      ...currentState,
      narrativeMinuteOffset: t2.nextOffset,
      flags: currentState.flags.includes('oldmail_tip_posted')
        ? currentState.flags
        : [...currentState.flags, 'oldmail_tip_posted'],
      dynamicReplies: [...currentState.dynamicReplies, playerReply, tipReply],
    });
    return { ok: true, message: '回帖已发送，8楼考据吧友回复了老邮箱线索' };
  }

  const doc = ARCHIVE_BY_ID[normalizedId];
  if (!doc) {
    return {
      ok: false,
      message: `馆藏库查无此编号（${normalizedId}），请核对档号拼写`,
    };
  }

  if (currentState.submittedArchiveIds.includes(normalizedId)) {
    return {
      ok: false,
      message: `编号 ${normalizedId} 前面楼层已经核对过了`,
    };
  }

  const tPlayer = nextNarrativeTimestamp(currentState.narrativeMinuteOffset, 2);
  const tHost = nextNarrativeTimestamp(tPlayer.nextOffset, 2);
  const baseFloor = 9 + currentState.dynamicReplies.length;

  const userDisplayContent =
    trimmed.toUpperCase() === normalizedId
      ? `在旧档网翻到一条 ${normalizedId}《${doc.title}》（${doc.date.slice(0, 10)}），楼主看看能不能对上`
      : trimmed;

  const playerReply: CommunityFloorReply = {
    floorNumber: baseFloor,
    id: `player_submit_${normalizedId}`,
    author: '贴吧用户_0417',
    authorRole: 'player',
    avatarSeed: 'player',
    level: 5,
    levelTitle: '热心吧友',
    ip: 'IP属地:江苏',
    timestamp: tPlayer.timestamp,
    submittedArchiveId: normalizedId,
    content: userDisplayContent,
  };

  let hostText = '';
  switch (normalizedId) {
    case 'CH-1974-GH0803':
      hostText =
        '对上了就是这张！！74年8月3号海鸥照相馆在沧海灯塔拍的 原来他右边袖口那排藏青色十字线是我外婆借守塔值班房的针线给他补的火烧洞\n不过守塔老头记的那句“前后一共只有三十天假 今天算第十六天”是啥意思 还有底下备注说96年市一院呼吸科病案里夹过同号副片 96年我外婆得肺炎住院那回他也去过吗';
      break;
    case 'CH-1968-FX0417':
      hostText = currentState.flags.includes('diff_1968_reply_posted')
        ? '对 刚才99年和21年的快照对比我又反复看了好几遍 68年城南渡口冲进木棚顶住断木、把上海1120表撞停在04:17的肯定就是他 可68年他就28岁了 隔了六年到74年灯塔拍照怎么还是一模一样的28岁……'
        : '等一下 我盯着这个 CH-1968-FX0417 看了半天 心里有点发毛\n68年城南渡口发大水他就28岁了？？手表也是那天凌晨4点17分顶木头撞停的 可68年到74年隔了六年 他在照相馆登记怎么还是28岁 顺便这卷备考写有1999年初扫本和2021年重扫本两份文本 你们切时光机顶上的年份看了吗';
      break;
    case 'CH-1982-XF0322':
      hostText =
        '我刚把手机拿进屋给我妈看了一眼82年这份红星机械厂保卫科笔录 我妈直接蒙了 她身份证生日真是82年3月19号 外婆以前只说是在厂门口捡的她 从来没提过反锁的二楼档案室着火这事\n但最讲不通的是后面那段 外婆拽住他袖口问74年灯塔约好的事 他居然反问“什么七四年灯塔 我没去过灯塔”？？而且74年照片上他右袖口明明已经缝好藏青十字补丁了 怎么到了82年急诊单里反而是刚被火烧焦、查无缝补线迹？？总不能有人日子是倒着过的吧';
      break;
    case 'CH-1996-NET0520':
      hostText =
        '原来外婆抓着不放的这块破上海1120表 是96年5月20号晚上他在市一院呼吸科解下来放3床枕头边的\n底下那个 bbs.canghai.net.cn 的存档网址你们点进去看了吗 他那天半夜在一楼大厅刷IC卡到底发了啥';
      break;
    case 'CH-2003-ZA1014A':
      hostText =
        '2003年10月14号下午四点多在城东旧货市场买表？？他居然在2003年掏出一张印着“2019年”的百元钞票被摊主当假币报警了……而且你看体貌记录 那天他眉骨没疤 右袖口也是完好的 那块上海牌1120机械表是2003年那天下午才刚从钟表摊换来戴上的？？2003年买的表怎么会出现在1968年的渡口啊';
      break;
    case 'CH-2003-DA1014B':
      hostText =
        '城西物资回收总站（西郊煤场对面那个城西废品站）？？2003年10月14号 16:17 他跑去化浆车间皮带前把1958年第四季度的《沧海日报》合订本截下来捐给档案馆了 拆生锈铁丝的时候右袖口那颗黄铜扣当场崩进地磅缝里没捡 眉骨也是浅白旧疤 手腕只剩白表印……他那么拼命保下来的 1958年11月9日第三版中缝到底印了什么';
      break;
    case 'CH-1958-CB1109':
      hostText =
        '我人看傻了……1958年11月9号我外婆才九岁上小学二年级啊 他在老报社门廊把黑油纸伞留给避雨的外婆 进报社时右袖口那颗铜扣就已经缺了\n最吓人的是那张58年报纸三版中缝切片——五八年的铅字报纸上居然印着一行电子邮箱 ayu0417@canghai.net.cn ？？1958年怎么可能有人知道电子邮箱！！';
      break;
    case 'CH-1989-MZ0612':
      hostText =
        '吓我一跳 看到东沙渔业社这个1945年生的“陈阿屿”我还以为真找到了 结果我刚点开二楼第一张74年灯塔合照滚轮放大到最大看他的手——照片里他两只手全搭在麻石栏杆上 右手无名指和小指完完整整的！档案里这个陈阿屿67年起锚就轧断右手两根指头了 肯定不是同一个人 白高兴一场';
      break;
    case 'CH-1993-TS1103':
      hostText =
        '93年市图书馆的催还单！我外婆一辈子教语文的 93年居然跑去借《四维空间与高维几何浅释》和《上海牌机械手表擒纵调校手册》……而且你们看柜台顺记 她那时候就在打听1958年冬天《沧海日报》的下落 馆员告诉她清退去西郊城西物资回收总站了！';
      break;
    case 'CH-1959-CB0115':
      hostText =
        '这份59年的报刊清点卡也有1999和2021两版快照差异！！99年那版写58年11月9号第三版早就霉烂残缺、复本拉去城西物资回收总站待化浆无存了；21年那版却变成了2003年10月14号被人从化浆线抢救回来补扫入库了……';
      break;
    case 'CH-1968-RS0901':
    case 'CH-1982-MZ0416':
    case 'CH-1996-ZY0522':
    case 'CH-1998-YD0618':
    case 'CH-2002-YD0315':
    case 'CH-2003-JT1014':
    case 'CH-1999-DA0105':
      hostText = `收到 ${normalizedId} 了！这条里头提到的具体地点和日期能当跳板顺藤摸瓜往下查 我先记在本子上`;
      break;
    default:
      hostText = `谢谢老哥帮忙翻档 我刚核对了一下 这条 ${normalizedId} 是常规单位/街道台账 还没直接提照片里那个男的 可以顺着已经出来的具体年份和地点换词组合搜搜看`;
      break;
  }

  const hostReply: CommunityFloorReply = {
    floorNumber: baseFloor + 1,
    id: `host_reply_${normalizedId}`,
    author: '小满要早睡',
    authorRole: 'host',
    avatarSeed: 'xiaoman',
    level: 3,
    levelTitle: '初来乍到',
    client: '来自Android客户端',
    ip: 'IP属地:江苏',
    timestamp: tHost.timestamp,
    content: hostText,
  };

  let nextOffset = tHost.nextOffset;
  const appendedReplies: CommunityFloorReply[] = [playerReply, hostReply];
  let nextFlags = [...currentState.flags];

  // 若玩家把 1958 报纸或 2002 邮局维护公告发到贴吧，8楼考据老哥跟帖给出老邮箱现网登录入口
  if (
    (normalizedId === 'CH-1958-CB1109' || normalizedId === 'CH-2002-YD0315') &&
    !nextFlags.includes('oldmail_tip_posted')
  ) {
    const tTip = nextNarrativeTimestamp(nextOffset, 2);
    nextOffset = tTip.nextOffset;
    nextFlags.push('oldmail_tip_posted');
    appendedReplies.push({
      floorNumber: baseFloor + 2,
      id: 'reply_oldmail_portal_tip',
      author: '市图编目临时工',
      authorRole: 'netizen',
      avatarSeed: 'librarian',
      level: 10,
      levelTitle: '考据达人',
      ip: 'IP属地:江苏',
      timestamp: tTip.timestamp,
      content:
        '58年原报铅字压痕假不了！@canghai.net.cn 是98年沧海邮电局开通96169沧海热线时的免费信箱后缀（在时光机地址栏输 www.canghai.net.cn 还能看到当年门户黄页）。电信公告说老邮局服务器这个月31号彻底关停销库，老用户迁转登录端现在还能打开：',
      attachmentType: 'oldmail-link',
    });
  }

  let draft: PersistedGameState = {
    ...currentState,
    narrativeMinuteOffset: nextOffset,
    flags: nextFlags,
    submittedArchiveIds: [...currentState.submittedArchiveIds, normalizedId],
    dynamicReplies: [...currentState.dynamicReplies, ...appendedReplies],
  };

  draft = maybeAppend2003CollisionRealization(draft);
  draft = maybeAppendNurseS1Unlock(draft, mentions14Bed);
  saveAndBroadcast(draft);

  return {
    ok: true,
    message: '回帖已发表，楼主已跟帖回复',
  };
}

export function markWebmailUnlocked(): void {
  if (currentState.mailUnlocked) return;
  saveAndBroadcast({
    ...currentState,
    mailUnlocked: true,
    mailUnlockedAtIso: new Date().toISOString(),
  });
}

export function markMailItemRead(mailId: string): void {
  const nextRead = currentState.readMailIds.includes(mailId)
    ? currentState.readMailIds
    : [...currentState.readMailIds, mailId];

  let draft: PersistedGameState = {
    ...currentState,
    readMailIds: nextRead,
  };

  // 仅当玩家同时读完【2014外婆来信】与【2003阿屿草稿】两封核心信件后，才同步触发贴吧终局结帖（不跳过任何一封信！）
  const hasReadBothCoreLetters =
    nextRead.includes('mail_grandma_2014') && nextRead.includes('mail_ayu_draft_2003');

  if (hasReadBothCoreLetters && !draft.flags.includes('timeline_solved')) {
    draft = buildFinaleTiebaState(draft);
  }

  saveAndBroadcast(draft);
}

function buildFinaleTiebaState(draft: PersistedGameState): PersistedGameState {
  if (draft.flags.includes('timeline_solved')) return draft;

  const t1 = nextNarrativeTimestamp(draft.narrativeMinuteOffset, 3);
  const t2 = nextNarrativeTimestamp(t1.nextOffset, 4);
  const nextFloor = 9 + draft.dynamicReplies.length;

  const playerForward: CommunityFloorReply = {
    floorNumber: nextFloor,
    id: 'reply_player_mail_forward',
    author: '贴吧用户_0417',
    authorRole: 'player',
    avatarSeed: 'player',
    level: 5,
    levelTitle: '热心吧友',
    ip: 'IP属地:江苏',
    timestamp: t1.timestamp,
    content:
      '通过密保登进 ayu0417@canghai.net.cn 了。收件箱里有一封你外婆2014年8月3号还没失智时发给他的未读信，草稿箱里还有阿屿留下的存稿，两封信我都原样截图私信发你后台了，你快看一眼。',
  };

  const finalHost: CommunityFloorReply = {
    floorNumber: nextFloor + 1,
    id: 'reply_finale_solved',
    author: '小满要早睡',
    authorRole: 'host',
    avatarSeed: 'xiaoman',
    level: 3,
    levelTitle: '初来乍到',
    client: '来自Android客户端',
    ip: 'IP属地:江苏',
    timestamp: t2.timestamp,
    content:
      '私信两封信我都看完了 手机差点没拿住\n原来我外婆2014年刚查出脑萎缩那会儿 去档案馆翻到过58年的报纸 她怕自己到了2026年老糊涂认不出第一天落下来的他 十几年前就已经拿本子记着要把年轻时候的事从头讲给他听了……前天晚上14床那一个钟头 她不是临终说胡话 她是撑着最后一点清醒给他指路呢\n刚凌晨查房护士出来喊我们全家进去 外婆呼吸慢下来了 攥了一整晚的手松开了 那块停在4点17分的旧上海表就放在枕头边上 人很安静 没再哭了\n不回了 进去陪她最后一程 谢谢今晚吧里帮忙查旧档的各位 好人一生平安',
  };

  return {
    ...draft,
    narrativeMinuteOffset: t2.nextOffset,
    flags: [...draft.flags, 'timeline_solved'],
    dynamicReplies: [...draft.dynamicReplies, playerForward, finalHost],
    unreadCommunityCount: currentlyOnCommunityRoute()
      ? draft.unreadCommunityCount
      : draft.unreadCommunityCount + 2,
  };
}

export function notifyTiebaFromWebmail(): void {
  if (currentState.flags.includes('timeline_solved')) return;
  saveAndBroadcast(buildFinaleTiebaState(currentState));
}

export function resetAllProgress(): void {
  saveAndBroadcast({
    ...DEFAULT_STATE,
  });
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot(): PersistedGameState {
  return currentState;
}

export function useGameState(): PersistedGameState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
