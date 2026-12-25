import { buildPhysicalClockDAG } from './dagValidator';

export interface SecurityQuestionAnswers {
  /** 问题1：我这三十天里的第一天，是在哪一年哪一月见到你的？（2026-12） */
  firstMeetYearMonth: string;
  /** 问题2：左腕上那块上海牌1120机械表，是在哪处地点撞停在04:17的？（城南渡口） */
  watchBrokenPlace: string;
  /** 问题3A：右袖口破洞较早一回是在哪一年被火烧焦的？（1982） */
  cuffBurnYear: string;
  /** 问题3B：隔了些日子又是在哪一年借藏青棉线打上十字补丁的？（1974） */
  cuffMendYear: string;
  /** 问题4：2003-10-14 16:17同一分钟第26天的我在哪家单位弄丢右袖口铜扣？（城西物资回收总站/城西废品站） */
  buttonLostPlace: string;
}

export interface RecoveryValidationResult {
  ok: boolean;
  fieldErrors: Partial<Record<keyof SecurityQuestionAnswers | 'cuffOrder', string>>;
  summaryMessage: string;
}

function normalizeCompact(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, '');
}

function normalizeFourDigitYear(raw: string): string {
  const clean = raw.trim().replace(/[年.]/g, '');
  if (/^\d{2}$/.test(clean)) {
    const num = Number(clean);
    return num >= 40 ? `19${clean}` : `20${clean}`;
  }
  return clean;
}

/**
 * 2002 沧海电信 WebMail v2.18 密码保护问题 CGI 校验器。
 * 严格遵循年代服务器冷峻报错风格：绝不在报错信息中泄露馆藏档案内容或替玩家做题！
 */
export function verifyWebmailSecurityAnswers(
  input: SecurityQuestionAnswers
): RecoveryValidationResult {
  const fieldErrors: RecoveryValidationResult['fieldErrors'] = {};
  const dagEdges = buildPhysicalClockDAG();

  // 1. 问题一：第一天起点（S1: 2026-12）
  const q1 = normalizeCompact(input.firstMeetYearMonth);
  const validQ1 = new Set([
    '2026-12',
    '2026.12',
    '2026/12',
    '202612',
    '2026年12月',
    '2026-12-15',
    '2026.12.15',
    '2026/12/15',
    '20261215',
    '2026年12月15日',
    '26年12月',
    '26-12',
  ]);

  if (!q1) {
    fieldErrors.firstMeetYearMonth = 'ERR_EMPTY: 密保答案不能为空';
  } else if (!validQ1.has(q1)) {
    fieldErrors.firstMeetYearMonth =
      'ERR_QA_01: 输入的年月与开户预留密保记录不匹配（请按 YYYY-MM 格式核对）';
  }

  // 2. 问题二：手表撞停 04:17 的地点（S3: 城南渡口）
  const q2 = normalizeCompact(input.watchBrokenPlace);
  if (!q2) {
    fieldErrors.watchBrokenPlace = 'ERR_EMPTY: 密保答案不能为空';
  } else if (!q2.includes('渡口')) {
    fieldErrors.watchBrokenPlace = 'ERR_QA_02: 地点名称与开户预留密保记录不匹配';
  }

  // 3. 问题三：右袖口因果先后（底层调用 DAG 校验 S4[1982] -> S5[1974] 不可逆边）
  const hasCuffCausalEdge = dagEdges.some(
    (e) => e.from === 'S4' && e.to === 'S5' && e.clock === 'cuff'
  );
  const burnYr = normalizeFourDigitYear(input.cuffBurnYear);
  const mendYr = normalizeFourDigitYear(input.cuffMendYear);

  if (!burnYr || !mendYr) {
    fieldErrors.cuffOrder = 'ERR_EMPTY: 请填写完整的两个四位年份';
  } else if (!hasCuffCausalEdge || burnYr !== '1982' || mendYr !== '1974') {
    fieldErrors.cuffOrder =
      'ERR_QA_03: 两个年份或先后次序与开户预留密保记录不匹配';
  }

  // 4. 问题四：2003-10-14 16:17 丢失铜扣单位（S7: 城西物资回收总站 / 城西废品站）
  const q4 = normalizeCompact(input.buttonLostPlace);
  const validQ4Keywords = ['废品', '物资回收', '回收总站', '回收站'];
  if (!q4) {
    fieldErrors.buttonLostPlace = 'ERR_EMPTY: 密保答案不能为空';
  } else if (
    q4.includes('城东') ||
    q4.includes('旧货') ||
    !validQ4Keywords.some((kw) => q4.includes(kw))
  ) {
    fieldErrors.buttonLostPlace = 'ERR_QA_04: 单位或场地名称与开户预留密保记录不匹配';
  }

  const hasError = Object.keys(fieldErrors).length > 0;
  return {
    ok: !hasError,
    fieldErrors,
    summaryMessage: hasError
      ? '系统拒绝 [CODE 403]：预留密码保护问题核验未通过，请重新核实后提交。'
      : '核验通过 [CODE 200]：已授予临时会话访问权限。',
  };
}
