import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ARCHIVE_BY_ID, ARCHIVE_DOCUMENTS } from '../src/data/archives';
import { LocalBM25Engine } from '../src/engine/bm25Engine';
import { verifyUniqueTopologicalOrder } from '../src/engine/dagValidator';
import { verifyWebmailSecurityAnswers } from '../src/engine/mailRecoveryValidator';
import { computeCharacterMyersDiff } from '../src/engine/myersDiff';

console.log('=== 《截面 0417》30卷殿堂级重构版 · 全链路自动化审计 ===\n');

// 0. 扫描 src/ 全部源码：反 AI 文案黑名单 + 反 SaaS 样式 + 零旧版残留
const BANNED_PROSE_PATTERNS: { label: string; regex: RegExp }[] = [
  { label: '仿佛', regex: /仿佛/ },
  { label: '宛如', regex: /宛如/ },
  { label: '似乎在诉说', regex: /似乎在诉说/ },
  { label: '空气中弥漫', regex: /空气中弥漫/ },
  { label: '命运的齿轮', regex: /命运的齿轮/ },
  { label: '时空的裂隙', regex: /时空的裂隙/ },
  { label: '眼神中透着', regex: /眼神中透着/ },
  { label: '泪水模糊', regex: /泪水模糊/ },
  { label: '声音颤抖', regex: /声音颤抖/ },
  { label: '毛骨悚然', regex: /毛骨悚然/ },
  { label: '诡异', regex: /诡异/ },
  { label: '细思极恐', regex: /细思极恐/ },
  { label: '微弱的灯光', regex: /微弱的灯光/ },
  { label: '冰冷的屏幕', regex: /冰冷的屏幕/ },
  { label: '沉默良久', regex: /沉默良久/ },
  { label: '不禁陷入沉思', regex: /不禁陷入沉思/ },
  { label: '不仅…而且', regex: /不仅[^。！？\n]{1,30}而且/ },
  { label: '与其说…不如说', regex: /与其说[^。！？\n]{1,30}不如说/ },
  { label: '总而言之', regex: /总而言之/ },
  { label: '值得注意的是', regex: /值得注意的是/ },
];

const BANNED_SAAS_CLASSES = [
  'rounded-xl',
  'rounded-2xl',
  'shadow-md',
  'shadow-lg',
  'shadow-xl',
  'backdrop-blur',
  'bg-gradient-to-',
];

const BANNED_LEGACY_DOC_TRACES = [
  '/docs/ayu-0417',
  'TimelineDocPage',
  '存至在线文档',
  '摘录本页',
  '寻人线索整理_阿屿0417',
];

function collectFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const srcFiles = collectFiles(path.resolve('src'));
for (const file of srcFiles) {
  const content = fs.readFileSync(file, 'utf-8');
  const rel = path.relative(process.cwd(), file);

  for (const rule of BANNED_PROSE_PATTERNS) {
    assert.equal(
      rule.regex.test(content),
      false,
      `[反AI文案违规] ${rel} 出现了黑名单词/句式：「${rule.label}」`
    );
  }

  for (const cls of BANNED_SAAS_CLASSES) {
    assert.equal(
      content.includes(cls),
      false,
      `[反SaaS视觉违规] ${rel} 出现了禁用样式类：「${cls}」`
    );
  }

  for (const oldTrace of BANNED_LEGACY_DOC_TRACES) {
    assert.equal(
      content.includes(oldTrace),
      false,
      `[旧版共享文档残留] ${rel} 仍残留字段：「${oldTrace}」`
    );
  }
}
console.log(
  `[PASS] 反 AI 文案黑名单 + 反 SaaS 样式 + 零旧版残留扫描 (${srcFiles.length} 个源码文件 0 违规)`
);

// 1. 馆藏体量核验（>= 30 卷：8 core + 9 clue + 14 noise = 31 卷）
assert.ok(
  ARCHIVE_DOCUMENTS.length >= 30,
  `馆藏总卷数应不少于 30 卷，实际: ${ARCHIVE_DOCUMENTS.length}`
);
console.log(`[PASS] 馆藏档案库体量核验通过：共 ${ARCHIVE_DOCUMENTS.length} 卷（含双 Diff 卷与陈阿屿重名红鲱鱼）`);

// 2. 校验 1958 报纸中缝无穿越超链接且带原报扫描切片标记
const doc1958 = ARCHIVE_BY_ID['CH-1958-CB1109'];
assert.ok(doc1958.content.includes('canghai.net.cn') || doc1958.notes.includes('canghai.net.cn'));
assert.equal(Boolean(doc1958.externalMirrorRoute), false, '1958 报纸档案不得直接硬挂 #/mail 穿越链接');
assert.equal(doc1958.hasNewspaper1958Scan, true, '1958 报纸档案必须启用缩微原片中缝切片');
console.log('[PASS] 1958《沧海日报》中缝原报切片与去穿越超链接核验通过');

// 3. 校验两处 Wayback 1999 vs 2021 语义平滑 Myers Diff 无损还原且无碎字乱码
for (const diffDocId of ['CH-1968-FX0417', 'CH-1959-CB0115']) {
  const d = ARCHIVE_BY_ID[diffDocId];
  assert.ok(d?.legacyContent1999, `${diffDocId} 必须包含 1999 快照文本`);
  const diff = computeCharacterMyersDiff(d.legacyContent1999!, d.content);
  assert.equal(
    diff.segments.filter((s) => s.type !== 'insert').map((s) => s.text).join(''),
    d.legacyContent1999,
    `${diffDocId} Diff 旧版还原不一致`
  );
  assert.equal(
    diff.segments.filter((s) => s.type !== 'delete').map((s) => s.text).join(''),
    d.content,
    `${diffDocId} Diff 新版还原不一致`
  );
  // 确认中间没有夹杂 1 字孤立 equal 碎块
  const midTinyEquals = diff.segments.filter(
    (s, i) =>
      s.type === 'equal' &&
      Array.from(s.text).length === 1 &&
      !/[。！？\n【】]/.test(s.text) &&
      i > 0 &&
      i < diff.segments.length - 1
  );
  assert.equal(midTinyEquals.length, 0, `${diffDocId} Diff 仍存在单字碎块穿插`);
}
console.log('[PASS] 双卷宗 (1968渡口 + 1959报刊清点卡) 语义平滑 Myers Diff 无损无碎字校验通过');

// 4. 校验 BM25 防空搜遍历漏洞、口语时间归一化及无 04 月份误召回
const engine = new LocalBM25Engine(ARCHIVE_DOCUMENTS);

const emptyDecadeAttempt = engine.search('', { decade: '1950s', topK: 5 });
assert.equal(emptyDecadeAttempt.results.length, 0, '未输入关键词按年代空搜必须拦截返回 0 条');
assert.ok(emptyDecadeAttempt.blockedReason, '必须返回防拖库提示信息');

const defaultLanding = engine.search('', { decade: 'ALL', topK: 5 });
assert.equal(defaultLanding.results.length, 5);
assert.ok(
  defaultLanding.results.every((r) => ARCHIVE_BY_ID[r.id].tier === 'noise'),
  '默认空查询首页展示的 5 条必须全部是纯日常 noise 档案，严禁泄露线索或主档'
);
console.log('[PASS] BM25 年代下拉框空搜遍历漏洞已封堵，默认首页 0 剧透');

// 搜索 04:17 / 4:17 / 四时十七分 / 四点十七 不得误命中 1986-04-12 疫苗卡
for (const timeQuery of ['04:17', '4:17', '4点17分', '四时十七分', '四点十七']) {
  const res = engine.search(timeQuery, { topK: 5 });
  const ids = res.results.map((r) => r.id);
  assert.ok(ids.includes('CH-1968-FX0417'), `时间词「${timeQuery}」应命中 1968 渡口档`);
  assert.equal(
    ids.includes('CH-1986-WS0412'),
    false,
    `时间词「${timeQuery}」不得误命中 4 月份预防接种卡 CH-1986-WS0412`
  );
}
// 搜索邮箱账号前缀 ayu0417 应稳定命中 1958 报纸，不被 04:17 权重挤出
const ayuPrefixRes = engine.search('ayu0417', { topK: 5 });
assert.ok(
  ayuPrefixRes.results.map((r) => r.id).includes('CH-1958-CB1109'),
  `搜索账号前缀 ayu0417 未命中 CH-1958-CB1109，当前: ${ayuPrefixRes.results.map((r) => r.id).join(', ')}`
);
console.log('[PASS] 口语时刻归一化（含“四点十七”）、ayu0417 账号检索及零月份误召回验证通过');

// 时光机快照历史时间边界过滤校验
const snap1999Test = engine.search('2003 城东旧货市场', { snapshotYear: 1999, topK: 5 });
assert.equal(
  snap1999Test.results.some((r) => r.id.startsWith('CH-2003')),
  false,
  '1999 年快照下绝不可穿越搜出 2003 年立卷的档案'
);
const snap1999MaTest = engine.search('马长根', { snapshotYear: 1999, topK: 5 });
assert.equal(
  snap1999MaTest.results.some((r) => r.id === 'CH-1968-FX0417'),
  false,
  '1999 年快照下 CH-1968-FX0417 正文与标签均无马长根，不得误召回'
);
const snap2003Test = engine.search('林知微 养老金', { snapshotYear: 2003, topK: 5 });
assert.equal(
  snap2003Test.results.some((r) => r.id === 'CH-2011-RS0308'),
  false,
  '2003 年快照下绝不可搜出 2011 年养老金表'
);
const snap2021NurseTest = engine.search('14床 安宁病区', {
  snapshotYear: 2021,
  unlockedFlags: ['nurse_s1_unlocked'],
  topK: 5,
});
assert.equal(
  snap2021NurseTest.results.some((r) => r.id === 'CH-2026-AN1215'),
  false,
  '2021 年快照下绝不可搜出 2026 年护士交班本 CH-2026-AN1215'
);
console.log('[PASS] 全年份时光机快照（1999 / 2003 / 2021）历史时间边界及 1999 标签隔离验证通过');

// 多跳检索链路 Top-5 100% 命中测试
const multiHopQueries: { q: string; id: string }[] = [
  { q: '城南小学 林知微 1968', id: 'CH-1968-RS0901' },
  { q: '城南渡口 三号洪峰', id: 'CH-1968-FX0417' },
  { q: '海鸥照相馆 1974 沧海灯塔', id: 'CH-1974-GH0803' },
  { q: '1982 收养 林知微', id: 'CH-1982-MZ0416' },
  { q: '红星机械厂 厂史档案室 火情', id: 'CH-1982-XF0322' },
  { q: '市一院 呼吸科 1996', id: 'CH-1996-ZY0522' },
  { q: '公用IC卡终端 沧海热土BBS', id: 'CH-1996-NET0520' },
  { q: '市图书馆 1958 沧海日报', id: 'CH-1993-TS1103' },
  { q: '城东旧货市场 上海牌1120', id: 'CH-2003-ZA1014A' },
  { q: '城西物资回收总站 1958合订本', id: 'CH-2003-DA1014B' },
  { q: '58年 三版中缝 黑油纸伞', id: 'CH-1958-CB1109' },
  { q: 'canghai.net.cn 96169', id: 'CH-1998-YD0618' },
  { q: 'oldmail.canghai.net.cn 密码保护问题', id: 'CH-2002-YD0315' },
  { q: '陈阿屿 沧海灯塔', id: 'CH-1989-MZ0612' },
];

for (const item of multiHopQueries) {
  const res = engine.search(item.q, { topK: 5 });
  const ids = res.results.map((r) => r.id);
  assert.ok(
    ids.includes(item.id),
    `多跳检索「${item.q}」未在 Top-5 命中 ${item.id}，当前 Top-5: ${ids.join(', ')}`
  );
}
console.log(`[PASS] 全量 ${multiHopQueries.length} 组多跳推理词在 30 卷库中 100% 稳定命中 Top-5`);

// 5. 校验 2002 电信老邮局 CGI 密保（报错严禁泄题喂饭）
const wrongSec = verifyWebmailSecurityAnswers({
  firstMeetYearMonth: '1958-11',
  watchBrokenPlace: '沧海灯塔',
  cuffBurnYear: '1974',
  cuffMendYear: '1982',
  buttonLostPlace: '城东旧货市场',
});
assert.equal(wrongSec.ok, false);
const combinedErrText = JSON.stringify(wrongSec.fieldErrors);
assert.equal(
  /1982|1974|城西|馆藏|急诊/.test(combinedErrText),
  false,
  `密保报错信息严禁泄露答案线索: ${combinedErrText}`
);

const rightSec = verifyWebmailSecurityAnswers({
  firstMeetYearMonth: '2026-12',
  watchBrokenPlace: '城南渡口',
  cuffBurnYear: '1982',
  cuffMendYear: '1974',
  buttonLostPlace: '城西物资回收总站',
});
assert.equal(rightSec.ok, true);
console.log('[PASS] 2002 电信老邮局 CGI 密保校验（零泄题报错 + 正确因果核验）通过');

// 6. 校验底层三物理时钟 DAG 唯一拓扑全序
const topo = verifyUniqueTopologicalOrder();
assert.equal(topo.isAcyclic, true);
assert.equal(topo.isUniqueTotalOrder, true);
assert.deepEqual(topo.order, ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8']);
console.log(`[PASS] 底层三物理时钟 DAG 唯一拓扑序核验通过: ${topo.order.join(' -> ')}`);

console.log('\n=== 全部 30 卷审计、反喂饭校验与核心引擎单测 100% 通过！ ===');
