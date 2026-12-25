export type DecadeFilter =
  | 'ALL'
  | '1950s'
  | '1960s'
  | '1970s'
  | '1980s'
  | '1990s'
  | '2000s'
  | '2020s';

export type SliceId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8';

export type ArchiveCategory =
  | '市政抢险卷'
  | '公安消防卷'
  | '工商户籍卷'
  | '医疗卫生卷'
  | '报刊出版卷'
  | '城域网络卷'
  | '社会民生卷';

export interface PhysicalClockVector {
  eyebrow: 0 | 1 | 2 | 3 | 4;
  eyebrowLabel: string;
  watch: 0 | 1 | 2 | 3;
  watchLabel: string;
  cuff: 0 | 1 | 2 | 3 | 4 | 5;
  cuffLabel: string;
}

export interface SliceCardMeta {
  sliceId: SliceId;
  subjectiveDay: number;
  ceTimestamp: string;
  locationTitle: string;
  summary: string;
  quoteSnippet: string;
  clocks: PhysicalClockVector;
}

export interface ArchiveDocument {
  id: string;
  title: string;
  date: string;
  decade: Exclude<DecadeFilter, 'ALL'>;
  category: ArchiveCategory;
  department: string;
  tags: string[];
  content: string;
  notes: string;
  legacyContent1999?: string;
  externalMirrorRoute?: string;
  externalMirrorLabel?: string;
  /** 是否在档案页内嵌 1958 铅字报纸中缝微缩胶片切片 */
  hasNewspaper1958Scan?: boolean;
  tier: 'core' | 'clue' | 'noise';
  slice?: SliceCardMeta;
  requiresUnlockFlag?: string;
}

export interface BM25SearchResult {
  id: string;
  title: string;
  date: string;
  decade: Exclude<DecadeFilter, 'ALL'>;
  category: ArchiveCategory;
  department: string;
  tags: string[];
  score: number;
  matchedTerms: string[];
  snippet: string;
  hasLegacyDiff: boolean;
}

export interface BM25SearchResponse {
  query: string;
  tokens: string[];
  elapsedMs: number;
  totalMatched: number;
  results: BM25SearchResult[];
  /** 当未输入关键词却试图按年代遍历目录时返回防拖库拦截信息 */
  blockedReason?: string;
}

export type TiebaAvatarKey =
  | 'xiaoman'
  | 'angler'
  | 'watchmaker'
  | 'noodles'
  | 'darkroom'
  | 'wind'
  | 'librarian'
  | 'bookstall'
  | 'security'
  | 'player';

export interface CommunityFloorReply {
  floorNumber: number;
  id: string;
  author: string;
  authorRole: 'host' | 'netizen' | 'player';
  avatarSeed: TiebaAvatarKey;
  level: number;
  levelTitle: string;
  client?: string;
  ip?: string;
  timestamp: string;
  content: string;
  submittedArchiveId?: string;
  attachmentType?: 's1-nurse-note' | 'oldmail-link';
}

export interface PersistedGameState {
  version: number;
  viewedArchiveIds: string[];
  diffInspectedIds: string[];
  submittedArchiveIds: string[];
  flags: string[];
  dynamicReplies: CommunityFloorReply[];
  unreadCommunityCount: number;
  /** 单调递增的贴吧叙事分钟偏移量（基于 2026-12-17 01:35 起算，杜绝时间倒流） */
  narrativeMinuteOffset: number;
  searchHistory: string[];
  mailUnlocked: boolean;
  mailUnlockedAtIso?: string;
  readMailIds: string[];
}
