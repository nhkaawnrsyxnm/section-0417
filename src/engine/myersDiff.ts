export type DiffOpType = 'equal' | 'delete' | 'insert';

export interface DiffSegment {
  type: DiffOpType;
  text: string;
}

export interface DiffReport {
  segments: DiffSegment[];
  deletedChars: number;
  insertedChars: number;
  unchangedChars: number;
  divergencePercent: number;
}

/**
 * 语义块平滑整理（消除单字偶然重合造成的“左锁眉骨骨裂”乱码穿插，同时 100% 保持原串无损还原不变量）
 */
function cleanupSemanticHunks(rawSegments: DiffSegment[]): DiffSegment[] {
  let segs = rawSegments.filter((s) => s.text.length > 0);
  let changed = true;

  while (changed) {
    changed = false;
    const next: DiffSegment[] = [];

    for (let i = 0; i < segs.length; i++) {
      const curr = segs[i];
      const prev = next[next.length - 1];
      const after = segs[i + 1];

      // 若一段 <= 3 字的极短 equal 孤岛夹在两个编辑块之间，将其吸纳拆解为先删后增，保证整句连贯可读
      if (
        curr.type === 'equal' &&
        Array.from(curr.text).length <= 3 &&
        !/[。！？\n【】]/.test(curr.text) &&
        prev &&
        prev.type !== 'equal' &&
        after &&
        after.type !== 'equal'
      ) {
        next.push({ type: 'delete', text: curr.text });
        next.push({ type: 'insert', text: curr.text });
        changed = true;
        continue;
      }

      next.push({ ...curr });
    }

    // 规范化相邻编辑顺序（统一先排连续 delete，再排连续 insert）并合并同类块
    const normalized: DiffSegment[] = [];
    let idx = 0;
    while (idx < next.length) {
      if (next[idx].type === 'equal') {
        const last = normalized[normalized.length - 1];
        if (last && last.type === 'equal') {
          last.text += next[idx].text;
        } else {
          normalized.push({ ...next[idx] });
        }
        idx++;
      } else {
        let delBuf = '';
        let insBuf = '';
        while (idx < next.length && next[idx].type !== 'equal') {
          if (next[idx].type === 'delete') delBuf += next[idx].text;
          else insBuf += next[idx].text;
          idx++;
        }
        if (delBuf) normalized.push({ type: 'delete', text: delBuf });
        if (insBuf) normalized.push({ type: 'insert', text: insBuf });
      }
    }

    segs = normalized;
  }

  return segs;
}

/**
 * 标准 Eugene W. Myers (1986) O(ND) 最短编辑脚本字符级比对 + 语义孤岛合并平滑。
 */
export function computeCharacterMyersDiff(oldText: string, newText: string): DiffReport {
  const a = Array.from(oldText);
  const b = Array.from(newText);
  const n = a.length;
  const m = b.length;
  const max = n + m;

  if (max === 0) {
    return {
      segments: [],
      deletedChars: 0,
      insertedChars: 0,
      unchangedChars: 0,
      divergencePercent: 0,
    };
  }

  const v = new Int32Array(2 * max + 1);
  const offset = max;
  const trace: Int32Array[] = [];

  let found = false;
  for (let d = 0; d <= max; d++) {
    trace.push(v.slice());

    for (let k = -d; k <= d; k += 2) {
      let x: number;
      if (k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])) {
        x = v[offset + k + 1];
      } else {
        x = v[offset + k - 1] + 1;
      }

      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }

      v[offset + k] = x;

      if (x >= n && y >= m) {
        found = true;
        break;
      }
    }
    if (found) break;
  }

  const ops: { type: DiffOpType; char: string }[] = [];
  let x = n;
  let y = m;

  for (let d = trace.length - 1; d >= 0; d--) {
    const vPrev = trace[d];
    const k = x - y;

    let prevK: number;
    if (k === -d || (k !== d && vPrev[offset + k - 1] < vPrev[offset + k + 1])) {
      prevK = k + 1;
    } else {
      prevK = k - 1;
    }

    const prevX = d === 0 ? 0 : vPrev[offset + prevK];
    const prevY = prevX - prevK;

    while (x > prevX && y > prevY) {
      ops.push({ type: 'equal', char: a[x - 1] });
      x--;
      y--;
    }

    if (d > 0) {
      if (x === prevX) {
        ops.push({ type: 'insert', char: b[y - 1] });
        y--;
      } else {
        ops.push({ type: 'delete', char: a[x - 1] });
        x--;
      }
    }
  }

  ops.reverse();

  const rawSegments: DiffSegment[] = [];
  for (const op of ops) {
    const last = rawSegments[rawSegments.length - 1];
    if (last && last.type === op.type) {
      last.text += op.char;
    } else {
      rawSegments.push({ type: op.type, text: op.char });
    }
  }

  const segments = cleanupSemanticHunks(rawSegments);

  let deletedChars = 0;
  let insertedChars = 0;
  let unchangedChars = 0;
  for (const seg of segments) {
    const len = Array.from(seg.text).length;
    if (seg.type === 'delete') deletedChars += len;
    else if (seg.type === 'insert') insertedChars += len;
    else unchangedChars += len;
  }

  const totalSpan = Math.max(1, unchangedChars + Math.max(deletedChars, insertedChars));
  const divergencePercent = Number(
    (((deletedChars + insertedChars) / (2 * totalSpan)) * 100).toFixed(1)
  );

  return {
    segments,
    deletedChars,
    insertedChars,
    unchangedChars,
    divergencePercent,
  };
}
