import { DEFAULT_LANDING_NOISE_IDS } from '../data/archives';
import {
  ArchiveDocument,
  BM25SearchResponse,
  BM25SearchResult,
  DecadeFilter,
} from '../types/schema';

const STOP_WORDS = new Set([
  '的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个',
  '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好',
  '自己', '这', '那', '与', '及', '等', '为', '于', '其', '被', '将', '后', '中',
  '之', '或', '由', '对', '并', '已', '但', '而', '个', '名', '约', '某', '处',
  '年', '月', '日', '时', '分', '号', '市', '区',
]);

const K1 = 1.5;
const B = 0.75;

const FIELD_WEIGHTS = {
  title: 3.0,
  meta: 2.0,
  content: 1.0,
  notes: 0.8,
} as const;

type FieldKey = keyof typeof FIELD_WEIGHTS;

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('zh-CN', { granularity: 'word' })
    : null;

const SHORT_YEAR_MAP: Record<string, string> = {
  '56': '1956',
  '58': '1958',
  '59': '1959',
  '64': '1964',
  '67': '1967',
  '68': '1968',
  '69': '1969',
  '73': '1973',
  '74': '1974',
  '75': '1975',
  '78': '1978',
  '80': '1980',
  '82': '1982',
  '84': '1984',
  '86': '1986',
  '89': '1989',
  '93': '1993',
  '96': '1996',
  '97': '1997',
  '98': '1998',
  '99': '1999',
  '00': '2000',
  '02': '2002',
  '03': '2003',
  '04': '2004',
  '08': '2008',
  '11': '2011',
  '14': '2014',
  '19': '2019',
  '21': '2021',
  '26': '2026',
};

const CN_DIGIT_MAP: Record<string, string> = {
  〇: '0',
  零: '0',
  一: '1',
  二: '2',
  三: '3',
  四: '4',
  五: '5',
  六: '6',
  七: '7',
  八: '8',
  九: '9',
};

/**
 * 原生 Intl.Segmenter 中文分词 + 时刻/年代口语归一化（4:17 / 4点17分 / 四时十七分 -> 0417；58年 -> 1958）。
 * 同时剔除由日期月份拆出的孤立两位数字（如 1986-04-12 中的 04），消除搜 04:17 误中 4 月份档案的噪音。
 */
export function tokenizeText(raw: string): string[] {
  let normalized = raw.toLowerCase().trim();
  if (!normalized) return [];

  const tokens: string[] = [];

  // 1. 转换中文大写四位年份（如 一九五八 -> 1958，一九六八 -> 1968）
  normalized = normalized.replace(/[〇零一二三四五六七八九]{4}年/g, (m) => {
    const digits = Array.from(m.slice(0, 4))
      .map((c) => CN_DIGIT_MAP[c] ?? c)
      .join('');
    tokens.push(digits);
    return ` ${digits}年 `;
  });

  // 2. 归一化所有 4:17 口语及公文变体 -> 唯一锚点 0417（排除 ayu0417 等字母前缀账号，避免串扰）
  if (/(?:(?<![a-z0-9])0?4\s*[:：点时]\s*17\s*分?|四[时点]十七分?|(?<![a-z0-9])0417(?![a-z0-9]))/.test(normalized)) {
    tokens.push('0417');
    tokens.push('04:17');
    normalized = normalized.replace(
      /(?:(?<![a-z0-9])0?4\s*[:：点时]\s*17\s*分?|四[时点]十七分?)/g,
      ' 0417 '
    );
  }

  // 3. 口语简称年份归一（如 58年 / 七四年 -> 1958 / 1974）
  normalized = normalized.replace(
    /([一二三四五六七八九〇零]{2})年/g,
    (full, cnPair: string) => {
      const two = Array.from(cnPair)
        .map((c) => CN_DIGIT_MAP[c] ?? '')
        .join('');
      if (SHORT_YEAR_MAP[two]) {
        tokens.push(SHORT_YEAR_MAP[two]);
      }
      return full;
    }
  );
  const shortYrMatches = normalized.match(/(?<!\d)(\d{2})\s*年/g);
  if (shortYrMatches) {
    for (const m of shortYrMatches) {
      const two = m.replace(/\D/g, '');
      if (SHORT_YEAR_MAP[two]) {
        tokens.push(SHORT_YEAR_MAP[two]);
      }
    }
  }

  // 4. 提取完整档案号、域名与 ISO 日期（剥离 ISO 日期中的月/日两位数防止误召回）
  const archiveCodes = normalized.match(/[a-z]{2}-\d{4}-[a-z0-9]+/g);
  if (archiveCodes) {
    for (const code of archiveCodes) {
      tokens.push(code);
      tokens.push(code.replace(/-/g, ''));
    }
  }

  const domains = normalized.match(/[a-z0-9_]+@[a-z0-9.]+|[a-z0-9-]+\.canghai\.[a-z.]+/g);
    if (domains) {
    for (const dm of domains) {
      tokens.push(dm);
      if (dm.includes('@')) {
        tokens.push(dm.split('@')[0]);
      }
      if (dm.includes('canghai.net.cn')) {
        tokens.push('canghai.net.cn');
      }
    }
  }

  normalized = normalized.replace(/(\d{4})-(\d{2})-(\d{2})/g, (_full, yr, mo, dy) => {
    tokens.push(`${yr}-${mo}-${dy}`);
    tokens.push(`${yr}${mo}${dy}`);
    tokens.push(yr);
    return ` ${yr} `;
  });

  // 5. Intl.Segmenter 标准切词 + 3字以上复合中文词相邻二元切分
  if (segmenter) {
    for (const seg of segmenter.segment(normalized)) {
      if (!seg.isWordLike) continue;
      const word = seg.segment.trim();
      if (!word || STOP_WORDS.has(word)) continue;
      // 忽略孤立的 1~2 位纯数字（除非在上方已被映射为年份），杜绝床号/月份串扰
      if (/^\d{1,2}$/.test(word) && word !== '14') continue;
      tokens.push(word);

      if (/^[\u4e00-\u9fa5]{3,}$/.test(word)) {
        for (let i = 0; i < word.length - 1; i++) {
          const bi = word.slice(i, i + 2);
          if (!STOP_WORDS.has(bi)) {
            tokens.push(bi);
          }
        }
      }
    }
  } else {
    const parts = normalized.match(/[\u4e00-\u9fa5]+|[a-z0-9]+/g) || [];
    for (const p of parts) {
      if (STOP_WORDS.has(p)) continue;
      if (/^\d{1,2}$/.test(p) && p !== '14') continue;
      tokens.push(p);
      if (/^[\u4e00-\u9fa5]{2,}$/.test(p)) {
        for (let i = 0; i < p.length - 1; i++) {
          tokens.push(p.slice(i, i + 2));
        }
      }
    }
  }

  return tokens;
}

interface IndexedField {
  length: number;
  tf: Map<string, number>;
}

interface IndexedDoc {
  doc: ArchiveDocument;
  docYear: number;
  fields2021: Record<FieldKey, IndexedField>;
  fields1999: Record<FieldKey, IndexedField>;
}

export class LocalBM25Engine {
  private indexedDocs: IndexedDoc[] = [];
  private docFreq = new Map<string, number>();
  private avgFieldLengths: Record<FieldKey, number> = {
    title: 1,
    meta: 1,
    content: 1,
    notes: 1,
  };

  constructor(documents: ArchiveDocument[]) {
    this.reindex(documents);
  }

  private buildFieldMap(
    doc: ArchiveDocument,
    use1999Text: boolean
  ): { fields: Record<FieldKey, IndexedField>; terms: Set<string> } {
    const isAltered1999 = Boolean(use1999Text && doc.legacyContent1999);
    const bodyText = isAltered1999 ? doc.legacyContent1999! : doc.content;
    const titleText =
      isAltered1999 && doc.id === 'CH-1968-FX0417'
        ? '城南渡口三号洪峰抢险人员伤情简报'
        : doc.title;
    const tagsText = isAltered1999
      ? doc.tags.filter((t) => bodyText.includes(t) || titleText.includes(t)).join(' ')
      : doc.tags.join(' ');
    const fieldRaw: Record<FieldKey, string> = {
      title: titleText,
      meta: `${doc.id} ${doc.date} ${doc.category} ${doc.department} ${tagsText}`,
      content: bodyText,
      notes: isAltered1999 ? '' : doc.notes,
    };

    const terms = new Set<string>();
    const fields = {} as Record<FieldKey, IndexedField>;

    (Object.keys(FIELD_WEIGHTS) as FieldKey[]).forEach((fk) => {
      const toks = tokenizeText(fieldRaw[fk]);
      const tf = new Map<string, number>();
      for (const t of toks) {
        tf.set(t, (tf.get(t) ?? 0) + 1);
        terms.add(t);
      }
      fields[fk] = { length: toks.length, tf };
    });

    return { fields, terms };
  }

  public reindex(documents: ArchiveDocument[]): void {
    this.indexedDocs = [];
    this.docFreq.clear();

    const totalFieldLengths: Record<FieldKey, number> = {
      title: 0,
      meta: 0,
      content: 0,
      notes: 0,
    };

    for (const doc of documents) {
      const docYear = Number(doc.date.slice(0, 4)) || 2000;
      const map2021 = this.buildFieldMap(doc, false);
      const map1999 = this.buildFieldMap(doc, true);

      (Object.keys(FIELD_WEIGHTS) as FieldKey[]).forEach((fk) => {
        totalFieldLengths[fk] += map2021.fields[fk].length;
      });

      const unionTerms = new Set([...map2021.terms, ...map1999.terms]);
      for (const term of unionTerms) {
        this.docFreq.set(term, (this.docFreq.get(term) ?? 0) + 1);
      }

      this.indexedDocs.push({
        doc,
        docYear,
        fields2021: map2021.fields,
        fields1999: map1999.fields,
      });
    }

    const n = Math.max(1, this.indexedDocs.length);
    (Object.keys(FIELD_WEIGHTS) as FieldKey[]).forEach((fk) => {
      this.avgFieldLengths[fk] = Math.max(1, totalFieldLengths[fk] / n);
    });
  }

  public search(
    rawQuery: string,
    options?: {
      decade?: DecadeFilter;
      unlockedFlags?: string[];
      topK?: number;
      snapshotYear?: number;
    }
  ): BM25SearchResponse {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const decade = options?.decade ?? 'ALL';
    const unlocked = new Set(options?.unlockedFlags ?? []);
    const topK = options?.topK ?? 5;
    const snapshotYear = options?.snapshotYear ?? 2021;
    const is1999Mode = snapshotYear <= 1999;

    const visibleDocs = this.indexedDocs.filter(({ doc, docYear }) => {
      if (doc.requiresUnlockFlag && !unlocked.has(doc.requiresUnlockFlag)) {
        return false;
      }
      // 严格按 Wayback 快照年份过滤未来卷宗（同时确保 2026 医院内部交班本绝不混入 <=2021 的市政时光机快照）
      if (docYear > snapshotYear) {
        return false;
      }
      if (decade !== 'ALL' && doc.decade !== decade) {
        return false;
      }
      return true;
    });

    const trimmedQuery = rawQuery.trim();

    // 【关键防遍历漏洞机制】：若未输入任何检索词却试图切换年代下拉框枚举目录，按 2003 防拖库规则拦截！
    if (!trimmedQuery && decade !== 'ALL') {
      const elapsedMs = Number(
        ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0).toFixed(2)
      );
      return {
        query: rawQuery,
        tokens: [],
        elapsedMs,
        totalMatched: 0,
        results: [],
        blockedReason:
          '系统提示：为防止批量遍历导出馆藏目录，按年代区间筛选时必须同时输入至少 1 个检索词。',
      };
    }

    const queryTokens = Array.from(new Set(tokenizeText(trimmedQuery)));

    // 空查询且为 ALL 时：仅展示固定的 5 份纯日常民生示范档案（绝不泄漏核心档或跳板档）
    if (!trimmedQuery || queryTokens.length === 0) {
      const landingSet = new Set(DEFAULT_LANDING_NOISE_IDS);
      const landingDocs = visibleDocs
        .filter(({ doc }) => landingSet.has(doc.id))
        .slice(0, topK)
        .map(({ doc }) => ({
          id: doc.id,
          title: doc.title,
          date: doc.date,
          decade: doc.decade,
          category: doc.category,
          department: doc.department,
          tags: doc.tags,
          score: 0,
          matchedTerms: [],
          snippet: this.buildSnippet(doc, [], is1999Mode),
          hasLegacyDiff: Boolean(doc.legacyContent1999),
        }));

      const elapsedMs = Number(
        ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0).toFixed(2)
      );
      return {
        query: rawQuery,
        tokens: [],
        elapsedMs,
        totalMatched: landingDocs.length,
        results: landingDocs,
      };
    }

    const N = Math.max(1, this.indexedDocs.length);
    const scored: BM25SearchResult[] = [];
    const normalizedIdQuery = trimmedQuery.toUpperCase();

    for (const { doc, fields2021, fields1999 } of visibleDocs) {
      const activeFields = is1999Mode ? fields1999 : fields2021;
      let score = 0;
      const matchedTerms = new Set<string>();

      if (doc.id.toUpperCase() === normalizedIdQuery) {
        score += 60;
        matchedTerms.add(doc.id);
      }

      for (const term of queryTokens) {
        const df = this.docFreq.get(term) ?? 0;
        if (df === 0) continue;

        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        let termMatched = false;

        (Object.keys(FIELD_WEIGHTS) as FieldKey[]).forEach((fk) => {
          const field = activeFields[fk];
          const tf = field.tf.get(term) ?? 0;
          if (tf <= 0) return;

          termMatched = true;
          const avgDl = this.avgFieldLengths[fk];
          const normDenominator = tf + K1 * (1 - B + B * (field.length / avgDl));
          const fieldScore = idf * ((tf * (K1 + 1)) / normDenominator);
          score += FIELD_WEIGHTS[fk] * fieldScore;
        });

        if (termMatched) {
          matchedTerms.add(term);
        }
      }

      if (score > 0) {
        const termsArr = Array.from(matchedTerms);
        scored.push({
          id: doc.id,
          title: doc.title,
          date: doc.date,
          decade: doc.decade,
          category: doc.category,
          department: doc.department,
          tags: doc.tags,
          score: Number(score.toFixed(4)),
          matchedTerms: termsArr,
          snippet: this.buildSnippet(doc, termsArr, is1999Mode),
          hasLegacyDiff: Boolean(doc.legacyContent1999),
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);

    const elapsedMs = Number(
      ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0).toFixed(2)
    );

    return {
      query: rawQuery,
      tokens: queryTokens,
      elapsedMs,
      totalMatched: scored.length,
      results: scored.slice(0, topK),
    };
  }

  private buildSnippet(
    doc: ArchiveDocument,
    matchedTerms: string[],
    is1999Mode: boolean
  ): string {
    const body = is1999Mode && doc.legacyContent1999 ? doc.legacyContent1999 : doc.content;
    const notes = is1999Mode && doc.legacyContent1999 ? '' : doc.notes;
    const cleanText = `${body} ${notes}`.replace(/\s+/g, ' ').trim();

    if (matchedTerms.length === 0) {
      return cleanText.slice(0, 124) + (cleanText.length > 124 ? '……' : '');
    }

    const lower = cleanText.toLowerCase();
    let bestPos = -1;
    for (const term of matchedTerms) {
      if (term.length < 2) continue;
      const idx = lower.indexOf(term.toLowerCase());
      if (idx !== -1) {
        bestPos = idx;
        break;
      }
    }

    if (bestPos === -1) {
      return cleanText.slice(0, 124) + (cleanText.length > 124 ? '……' : '');
    }

    const start = Math.max(0, bestPos - 34);
    const end = Math.min(cleanText.length, start + 132);
    const prefix = start > 0 ? '……' : '';
    const suffix = end < cleanText.length ? '……' : '';
    return `${prefix}${cleanText.slice(start, end)}${suffix}`;
  }
}
