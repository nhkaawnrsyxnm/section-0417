import { ARCHIVE_DOCUMENTS } from '../data/archives';
import { SliceCardMeta, SliceId } from '../types/schema';

export type ClockDimension = 'eyebrow' | 'watch' | 'cuff';

export interface CausalEdge {
  from: SliceId;
  to: SliceId;
  clock: ClockDimension;
  clockName: string;
  fromStateLabel: string;
  toStateLabel: string;
}

export interface CausalViolation {
  earlierInPlayerList: SliceId;
  laterInPlayerList: SliceId;
  clock: ClockDimension;
  clockName: string;
  message: string;
}

export interface DAGValidationResult {
  isComplete: boolean;
  isValid: boolean;
  missingSlices: SliceId[];
  violations: CausalViolation[];
}

const ALL_SLICE_IDS: SliceId[] = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'];

const CLOCK_NAMES: Record<ClockDimension, string> = {
  eyebrow: '左眉骨伤痕演化',
  watch: '上海牌机械表状态',
  cuff: '灰夹克右袖口损耗',
};

function getSliceMap(): Map<SliceId, SliceCardMeta> {
  const map = new Map<SliceId, SliceCardMeta>();
  for (const doc of ARCHIVE_DOCUMENTS) {
    if (doc.slice) {
      map.set(doc.slice.sliceId, doc.slice);
    }
  }
  return map;
}

/**
 * 由三条单调不可逆物理时钟自动推导有向无环因果图（DAG）边集。
 * 若切片 u 在某条物理时钟上的损耗阶段严格早于切片 v（state(u) < state(v)），则存在有向边 u -> v。
 */
export function buildPhysicalClockDAG(): CausalEdge[] {
  const sliceMap = getSliceMap();
  const slices = Array.from(sliceMap.values());
  const edges: CausalEdge[] = [];

  for (const u of slices) {
    for (const v of slices) {
      if (u.sliceId === v.sliceId) continue;

      if (u.clocks.eyebrow < v.clocks.eyebrow) {
        edges.push({
          from: u.sliceId,
          to: v.sliceId,
          clock: 'eyebrow',
          clockName: CLOCK_NAMES.eyebrow,
          fromStateLabel: u.clocks.eyebrowLabel,
          toStateLabel: v.clocks.eyebrowLabel,
        });
      }

      if (u.clocks.watch < v.clocks.watch) {
        edges.push({
          from: u.sliceId,
          to: v.sliceId,
          clock: 'watch',
          clockName: CLOCK_NAMES.watch,
          fromStateLabel: u.clocks.watchLabel,
          toStateLabel: v.clocks.watchLabel,
        });
      }

      if (u.clocks.cuff < v.clocks.cuff) {
        edges.push({
          from: u.sliceId,
          to: v.sliceId,
          clock: 'cuff',
          clockName: CLOCK_NAMES.cuff,
          fromStateLabel: u.clocks.cuffLabel,
          toStateLabel: v.clocks.cuffLabel,
        });
      }
    }
  }

  return edges;
}

/**
 * 使用 Kahn 拓扑排序校验：三条物理时钟合并后的 DAG 是否无环且收敛为唯一拓扑全序 S1 -> S8。
 */
export function verifyUniqueTopologicalOrder(): {
  isAcyclic: boolean;
  isUniqueTotalOrder: boolean;
  order: SliceId[];
} {
  const edges = buildPhysicalClockDAG();
  const adj = new Map<SliceId, Set<SliceId>>();
  const inDegree = new Map<SliceId, number>();

  for (const id of ALL_SLICE_IDS) {
    adj.set(id, new Set());
    inDegree.set(id, 0);
  }

  for (const e of edges) {
    const neighbors = adj.get(e.from)!;
    if (!neighbors.has(e.to)) {
      neighbors.add(e.to);
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
    }
  }

  const queue: SliceId[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const order: SliceId[] = [];
  let isUniqueTotalOrder = true;

  while (queue.length > 0) {
    if (queue.length > 1) {
      isUniqueTotalOrder = false;
    }
    const curr = queue.shift()!;
    order.push(curr);

    for (const next of adj.get(curr)!) {
      const nextDeg = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, nextDeg);
      if (nextDeg === 0) {
        queue.push(next);
      }
    }
  }

  const isAcyclic = order.length === ALL_SLICE_IDS.length;
  return {
    isAcyclic,
    isUniqueTotalOrder: isAcyclic && isUniqueTotalOrder,
    order,
  };
}

/**
 * 校验任意时间截面序列的物理因果一致性，精确返回违反了哪条物理时钟的不可逆边。
 */
export function validatePlayerTimeline(playerOrder: SliceId[]): DAGValidationResult {
  const presentSet = new Set(playerOrder);
  const missingSlices = ALL_SLICE_IDS.filter((id) => !presentSet.has(id));

  if (missingSlices.length > 0 || playerOrder.length !== ALL_SLICE_IDS.length) {
    return {
      isComplete: false,
      isValid: false,
      missingSlices,
      violations: [],
    };
  }

  const sliceMap = getSliceMap();
  const posMap = new Map<SliceId, number>();
  playerOrder.forEach((id, idx) => posMap.set(id, idx));

  const edges = buildPhysicalClockDAG();
  const violations: CausalViolation[] = [];
  const reportedPairKeys = new Set<string>();

  // 优先检查相邻或最近逆序对，给出最直观的物理证据矛盾反馈
  for (let i = 0; i < playerOrder.length; i++) {
    for (let j = i + 1; j < playerOrder.length; j++) {
      const placedEarlier = playerOrder[i];
      const placedLater = playerOrder[j];

      // 如果 DAG 中存在边 placedLater -> placedEarlier，说明玩家把后发生的状态排到了前面！
      const reversedEdge = edges.find(
        (e) => e.from === placedLater && e.to === placedEarlier
      );

      if (reversedEdge) {
        const pairKey = `${placedEarlier}->${placedLater}:${reversedEdge.clock}`;
        if (reportedPairKeys.has(pairKey)) continue;
        reportedPairKeys.add(pairKey);

        const earlierMeta = sliceMap.get(placedEarlier)!;
        const laterMeta = sliceMap.get(placedLater)!;

        violations.push({
          earlierInPlayerList: placedEarlier,
          laterInPlayerList: placedLater,
          clock: reversedEdge.clock,
          clockName: reversedEdge.clockName,
          message: `【${reversedEdge.clockName}逆转】你将「${earlierMeta.ceTimestamp} · ${earlierMeta.locationTitle.split(' · ')[0]}」（${reversedEdge.toStateLabel}）排在了「${laterMeta.ceTimestamp} · ${laterMeta.locationTitle.split(' · ')[0]}」（${reversedEdge.fromStateLabel}）之前——物理损耗不可逆原。`,
        });
      }
    }
  }

  return {
    isComplete: true,
    isValid: violations.length === 0,
    missingSlices: [],
    violations: violations.slice(0, 4), // 每次最多提示前 4 条核心矛盾，保留推理乐趣
  };
}
