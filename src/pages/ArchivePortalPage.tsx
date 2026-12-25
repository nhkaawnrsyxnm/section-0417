import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Newspaper1958Clipping } from '../components/Newspaper1958Clipping';
import { SnapshotYear, WaybackShell } from '../components/WaybackShell';
import { ARCHIVE_BY_ID, ARCHIVE_DOCUMENTS } from '../data/archives';
import { computeCharacterMyersDiff } from '../engine/myersDiff';
import { useBM25Worker } from '../hooks/useBM25Worker';
import {
  recordArchiveViewed,
  recordDiffInspected,
  recordSearchQuery,
  useGameState,
} from '../store/syncStore';
import { DecadeFilter } from '../types/schema';

const DECADES: { value: DecadeFilter; label: string }[] = [
  { value: 'ALL', label: '--全部年代--' },
  { value: '1950s', label: '1950年代 (50-59)' },
  { value: '1960s', label: '1960年代 (60-69)' },
  { value: '1970s', label: '1970年代 (70-79)' },
  { value: '1980s', label: '1980年代 (80-89)' },
  { value: '1990s', label: '1990年代 (90-99)' },
  { value: '2000s', label: '2000年代 (00-09)' },
  { value: '2020s', label: '2010年以后补录' },
];

function highlightSimsunTerms(text: string, terms: string[]): React.ReactNode {
  const valid = Array.from(new Set(terms.filter((t) => t.trim().length >= 2))).sort(
    (a, b) => b.length - a.length
  );
  if (valid.length === 0) return text;

  const escaped = valid.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  return text.split(regex).map((part, idx) => {
    const matched = valid.some((t) => t.toLowerCase() === part.toLowerCase());
    return matched ? (
      <span key={idx} className="bg-[#FFFF00] text-[#CC0000]">
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    );
  });
}

export const ArchivePortalPage: React.FC = () => {
  const state = useGameState();
  const [searchParams, setSearchParams] = useSearchParams();
  const { searchResponse, executeSearch } = useBM25Worker(state.flags);

  const [inputQuery, setInputQuery] = useState('');
  const [activeDecade, setActiveDecade] = useState<DecadeFilter>('ALL');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [snapshotYear, setSnapshotYear] = useState<SnapshotYear>(2021);
  const [showDiff, setShowDiff] = useState(false);
  const [deadNavMsg, setDeadNavMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Wayback Machine - http://memory.canghai.org/';
  }, []);

  // 支持从 Wayback 地址栏直接跳转 ?doc=CH-XXXX
  useEffect(() => {
    const docParam = searchParams.get('doc');
    if (docParam && ARCHIVE_BY_ID[docParam.toUpperCase()]) {
      const upper = docParam.toUpperCase();
      setSelectedDocId(upper);
      recordArchiveViewed(upper);
    }
  }, [searchParams]);

  useEffect(() => {
    executeSearch(inputQuery, activeDecade, snapshotYear);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.flags.length, snapshotYear]);

  const selectedDoc = selectedDocId ? ARCHIVE_BY_ID[selectedDocId] ?? null : null;

  const diffReport = useMemo(() => {
    if (!selectedDoc?.legacyContent1999) return null;
    return computeCharacterMyersDiff(selectedDoc.legacyContent1999, selectedDoc.content);
  }, [selectedDoc]);

  const handleSearchSubmit = (
    e?: React.FormEvent,
    overrideQ?: string,
    overrideDec?: DecadeFilter
  ) => {
    if (e) e.preventDefault();
    const q = overrideQ !== undefined ? overrideQ : inputQuery;
    const d = overrideDec !== undefined ? overrideDec : activeDecade;
    setSelectedDocId(null);
    setShowDiff(false);
    if (searchParams.has('doc')) {
      setSearchParams({});
    }
    executeSearch(q, d, snapshotYear);
    if (q.trim().length >= 2) {
      recordSearchQuery(q.trim());
    }
  };

  const handleOpenDoc = (id: string) => {
    const doc = ARCHIVE_BY_ID[id];
    if (!doc) {
      setDeadNavMsg(`馆藏索引未收录编号 ${id}。`);
      return;
    }
    const docYear = Number(doc.date.slice(0, 4));
    if (docYear > snapshotYear) {
      const nextValid = ([1999, 2003, 2012, 2021] as SnapshotYear[]).find(
        (yr) => yr >= docYear
      );
      if (nextValid) setSnapshotYear(nextValid);
    }
    setSelectedDocId(id);
    setShowDiff(false);
    setDeadNavMsg(null);
    recordArchiveViewed(id);
  };

  const handleSelectSnapshotYear = (yr: SnapshotYear) => {
    setSnapshotYear(yr);
    setShowDiff(false);
    if (selectedDoc?.legacyContent1999 && yr === 1999) {
      recordDiffInspected(selectedDoc.id);
    }
  };

  const handleToggleChangesDiff = () => {
    if (!selectedDoc?.legacyContent1999) return;
    const next = !showDiff;
    setShowDiff(next);
    if (next) {
      recordDiffInspected(selectedDoc.id);
    }
  };

  const handleCopyDocCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore
    }
    setCopiedId(code);
    setTimeout(() => setCopiedId((p) => (p === code ? null : p)), 1500);
  };

  const archivedUrl = selectedDoc
    ? `http://memory.canghai.org/doc/${selectedDoc.id}.htm`
    : 'http://memory.canghai.org/search.asp';

  const selectedDocYear = selectedDoc ? Number(selectedDoc.date.slice(0, 4)) : 1950;
  const availableYears: SnapshotYear[] = selectedDoc
    ? selectedDoc.legacyContent1999
      ? [1999, 2021]
      : ([1999, 2003, 2012, 2021] as SnapshotYear[]).filter(
          (yr) => yr >= selectedDocYear
        )
    : [1999, 2003, 2012, 2021];

  const captureSummary = selectedDoc?.legacyContent1999
    ? 'Saved 2 times between Nov 04, 1999 and Jun 18, 2021'
    : availableYears.length === 1
    ? `Saved 1 time in ${availableYears[0]}`
    : `Saved ${availableYears.length} times between ${
        availableYears[0] === 1999 ? 'Nov 04, 1999' : availableYears[0]
      } and Jun 18, 2021`;

  const effectiveDocTitle =
    selectedDoc && snapshotYear === 1999 && selectedDoc.id === 'CH-1968-FX0417'
      ? '城南渡口三号洪峰抢险人员伤情简报'
      : selectedDoc?.title ?? '';

  const totalPublicDocs = ARCHIVE_DOCUMENTS.filter((d) => {
    if (d.requiresUnlockFlag) return false;
    if (snapshotYear <= 1999 && Number(d.date.slice(0, 4)) > 1999) return false;
    return true;
  }).length;

  return (
    <WaybackShell
      archivedUrl={archivedUrl}
      captureSummary={captureSummary}
      activeYear={snapshotYear}
      availableYears={availableYears}
      onSelectYear={handleSelectSnapshotYear}
      hasChangesDiff={Boolean(selectedDoc?.legacyContent1999)}
      isDiffActive={showDiff}
      onToggleDiff={handleToggleChangesDiff}
      onNavigateDocId={handleOpenDoc}
    >
      <div className="min-h-[calc(100vh-68px)] bg-[#DCDCDC] py-3 px-2 font-simsun text-[12px] text-black overflow-x-auto">
        <div className="w-[780px] mx-auto bg-white border border-[#666666]">
          {/* 1. 藏青色 #003366 粗顶条 */}
          <div className="bg-[#003366] text-white px-3.5 py-2.5 border-b-2 border-[#990000]">
            <div className="flex items-end justify-between">
              <div>
                <div className="text-[20px] font-bold tracking-[0.12em]">
                  沧海市文献档案与报刊数字化查询系统
                </div>
                <div className="text-[11px] text-[#CCD9E8] mt-0.5 font-mono">
                  CANGHAI MUNICIPAL DIGITAL ARCHIVES PORTAL (http://memory.canghai.org)
                </div>
              </div>
              <div className="text-right text-[11px] text-[#E0E8F0] font-mono">
                <div>ENCODING: GB2312 | SNAPSHOT: {snapshotYear}</div>
                <div className="font-simsun">
                  外网公开摘编：{totalPublicDocs} 卷 / 馆藏缩微总库：14,820 卷
                </div>
              </div>
            </div>
          </div>

          {/* 2. 传统表格导航栏 + IE6 缺失 Flash 挂件痕迹 */}
          <div className="bg-[#E4E9F0] border-b border-[#808080] px-3 py-1.5 flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedDocId(null);
                  setShowDiff(false);
                  setDeadNavMsg(null);
                }}
                className="legacy-link font-bold"
              >
                [检索首页]
              </button>
              <span>|</span>
              {['本馆概况', '报刊缩微库', '查档须知', '地方志编纂', '馆长信箱', '内网登录'].map(
                (nav) => (
                  <React.Fragment key={nav}>
                    <button
                      type="button"
                      onClick={() =>
                        setDeadNavMsg(
                          `Wayback Machine: 子页面“/${nav}.asp”未包含在 ${snapshotYear} 年外部爬虫归档中。`
                        )
                      }
                      className="legacy-link"
                    >
                      {nav}
                    </button>
                    <span>|</span>
                  </React.Fragment>
                )
              )}
            </div>
            <span className="text-[11px] font-mono text-[#666666]" title="Flash clock widget missing">
              [× clock.swf]
            </span>
          </div>

          {/* 3. 馆务公告灰条 */}
          <div className="bg-[#F3F3F3] border-b border-[#999999] px-3 py-1.5 text-[12px] text-[#333333]">
            <span className="text-[#990000] font-bold">【查档须知】</span>
            本系统提供本市历年报刊、防汛、保卫、卫生及工商摘编全文检索；因专线带宽受限，单次查询
            <strong className="text-black">仅返回相关度排名前 5 条之卷宗</strong>
            ，请组合输入具体机构、场地、年份或器物词缩小范围。
          </div>

          {deadNavMsg && (
            <div className="m-2.5 px-3 py-1.5 bg-[#FFFFE0] border border-[#808080] text-[12px] text-[#333333] flex items-center justify-between">
              <span>{deadNavMsg}</span>
              <button
                type="button"
                onClick={() => setDeadNavMsg(null)}
                className="legacy-link"
              >
                [关闭]
              </button>
            </div>
          )}

          {/* 4. Windows 2000 凸起边框搜索栏（纯中性 Placeholder，绝不喂答案！） */}
          <form
            onSubmit={(e) => handleSearchSubmit(e)}
            className="m-2.5 p-2.5 bg-[#EFEFEF] border border-[#808080] space-y-2"
          >
            <div className="flex items-center gap-2 whitespace-nowrap">
              <label htmlFor="legacy-q" className="font-bold">
                检索关键词：
              </label>
              <input
                id="legacy-q"
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder="请输入检索词（支持多词空格组合，如：单位 地点 年份）"
                className="win2k-input w-[285px]"
              />

              <label htmlFor="legacy-decade" className="font-bold ml-1">
                年代：
              </label>
              <select
                id="legacy-decade"
                value={activeDecade}
                onChange={(e) => {
                  const val = e.target.value as DecadeFilter;
                  setActiveDecade(val);
                  handleSearchSubmit(undefined, inputQuery, val);
                }}
                className="win2k-input w-[132px]"
              >
                {DECADES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>

              <button type="submit" className="win2k-btn font-bold">
                开始检索
              </button>

              {(inputQuery || activeDecade !== 'ALL' || selectedDoc) && (
                <button
                  type="button"
                  onClick={() => {
                    setInputQuery('');
                    setActiveDecade('ALL');
                    handleSearchSubmit(undefined, '', 'ALL');
                  }}
                  className="win2k-btn"
                >
                  重置
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between text-[12px] text-[#444444] pt-1 border-t border-dotted border-[#AAAAAA]">
              <div>
                {!inputQuery.trim() && activeDecade === 'ALL' ? (
                  <span>当前显示：近期数字化公开民生档案示范摘编（共 5 件）</span>
                ) : searchResponse.blockedReason ? (
                  <span className="text-[#990000]">{searchResponse.blockedReason}</span>
                ) : (
                  <span>
                    检索完成：匹配 <strong>{searchResponse.totalMatched}</strong> 卷（页面仅截断输出前{' '}
                    <strong>{searchResponse.results.length}</strong> 卷，索引耗时{' '}
                    {searchResponse.elapsedMs} ms）
                  </span>
                )}
              </div>
              {state.searchHistory.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <span>近期查询：</span>
                  {state.searchHistory.slice(0, 4).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setInputQuery(q);
                        handleSearchSubmit(undefined, q, activeDecade);
                      }}
                      className="legacy-link"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </form>

          {/* 5. 宋体细黑线目录表 / 全文调阅表 */}
          <div className="px-2.5 pb-4">
            {!selectedDoc ? (
              <table className="w-full border-collapse border border-[#666666] text-[12px]">
                <thead>
                  <tr className="bg-[#D8E0EA] text-black">
                    <th className="border border-[#666666] px-2 py-1.5 w-[40px] text-center">
                      序号
                    </th>
                    <th className="border border-[#666666] px-2 py-1.5 w-[124px] text-left">
                      馆藏档号
                    </th>
                    <th className="border border-[#666666] px-2 py-1.5 text-left">
                      卷宗题名与正文摘录（点击题名调阅原卷）
                    </th>
                    <th className="border border-[#666666] px-2 py-1.5 w-[88px] text-center">
                      成文日期
                    </th>
                    <th className="border border-[#666666] px-2 py-1.5 w-[72px] text-center">
                      卷别
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {searchResponse.results.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="border border-[#666666] p-6 text-center text-[#555555]"
                      >
                        {searchResponse.blockedReason ??
                          '未检索到匹配卷宗。请确认年代范围是否为“全部年代”，或尝试提取卷宗内的具体地名、机构与年份组合查询。'}
                      </td>
                    </tr>
                  ) : (
                    searchResponse.results.map((item, index) => {
                      const viewed = state.viewedArchiveIds.includes(item.id);
                      return (
                        <tr
                          key={item.id}
                          className={index % 2 === 1 ? 'bg-[#F9F9F9]' : 'bg-white'}
                        >
                          <td className="border border-[#666666] px-2 py-2 text-center align-top tabular-nums">
                            {index + 1}
                          </td>
                          <td className="border border-[#666666] px-2 py-2 align-top font-mono text-[12px]">
                            <div>{item.id}</div>
                            <button
                              type="button"
                              onClick={() => handleCopyDocCode(item.id)}
                              className="legacy-link font-simsun text-[11px] mt-0.5"
                            >
                              {copiedId === item.id ? '[已复制]' : '[复制档号]'}
                            </button>
                          </td>
                          <td className="border border-[#666666] px-2.5 py-2 align-top">
                            <button
                              type="button"
                              onClick={() => handleOpenDoc(item.id)}
                              className="text-left text-[14px] font-bold underline cursor-pointer"
                              style={{ color: viewed ? '#551A8B' : '#0000EE' }}
                            >
                              {highlightSimsunTerms(item.title, item.matchedTerms)}
                            </button>
                            <p className="mt-1 text-[12px] leading-[1.6] text-[#333333]">
                              {highlightSimsunTerms(item.snippet, item.matchedTerms)}
                            </p>
                            <div className="mt-1 text-[11px] text-[#666666]">
                              立卷单位：{item.department}
                            </div>
                          </td>
                          <td className="border border-[#666666] px-2 py-2 text-center align-top font-mono">
                            {item.date.slice(0, 10)}
                          </td>
                          <td className="border border-[#666666] px-2 py-2 text-center align-top">
                            {item.category}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between bg-[#F0F3F7] border border-[#808080] px-2.5 py-1.5 text-[12px]">
                  <div>
                    当前位置：
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDocId(null);
                        setShowDiff(false);
                      }}
                      className="legacy-link mx-1"
                    >
                      检索结果列表
                    </button>
                    &gt; 卷宗全文调阅（{selectedDoc.id}）
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyDocCode(selectedDoc.id)}
                    className="win2k-btn"
                  >
                    {copiedId === selectedDoc.id
                      ? `已复制 ${selectedDoc.id}`
                      : `复制档号 ${selectedDoc.id}`}
                  </button>
                </div>

                <table className="w-full border-collapse border border-[#666666]">
                  <tbody>
                    <tr>
                      <td
                        colSpan={4}
                        className="border border-[#666666] bg-[#F5F5F5] px-3 py-2.5 text-center text-[16px] font-bold"
                      >
                        {effectiveDocTitle}
                      </td>
                    </tr>
                    <tr className="text-[12px]">
                      <th className="border border-[#666666] bg-[#EAEAEA] px-2.5 py-1.5 w-[90px] text-left">
                        馆藏档号
                      </th>
                      <td className="border border-[#666666] px-2.5 py-1.5 font-mono w-[250px]">
                        {selectedDoc.id}
                      </td>
                      <th className="border border-[#666666] bg-[#EAEAEA] px-2.5 py-1.5 w-[90px] text-left">
                        成文时间
                      </th>
                      <td className="border border-[#666666] px-2.5 py-1.5 font-mono">
                        {selectedDoc.date}
                      </td>
                    </tr>
                    <tr className="text-[12px]">
                      <th className="border border-[#666666] bg-[#EAEAEA] px-2.5 py-1.5 text-left">
                        立卷部门
                      </th>
                      <td className="border border-[#666666] px-2.5 py-1.5">
                        {selectedDoc.department}
                      </td>
                      <th className="border border-[#666666] bg-[#EAEAEA] px-2.5 py-1.5 text-left">
                        归档卷别
                      </th>
                      <td className="border border-[#666666] px-2.5 py-1.5">
                        {selectedDoc.category}
                      </td>
                    </tr>
                    <tr className="text-[12px]">
                      <th className="border border-[#666666] bg-[#EAEAEA] px-2.5 py-1.5 text-left">
                        检索主题词
                      </th>
                      <td colSpan={3} className="border border-[#666666] px-2.5 py-1.5">
                        {selectedDoc.tags.join(' ； ')}
                      </td>
                    </tr>

                    <tr>
                      <td
                        colSpan={4}
                        className="border border-[#666666] p-4 text-[14px] leading-[1.9] bg-white whitespace-pre-line"
                      >
                        {showDiff && selectedDoc.legacyContent1999 && diffReport ? (
                          <div className="space-y-3">
                            <div className="bg-[#EFEFEF] border border-[#999999] px-2.5 py-1.5 text-[12px] flex items-center justify-between font-sans">
                              <span>
                                <strong>Wayback Capture Diff:</strong>{' '}
                                <span className="bg-[#FFD6D6] line-through px-1">
                                  Nov 04, 1999 ({diffReport.deletedChars} chars removed)
                                </span>{' '}
                                ↔{' '}
                                <span className="bg-[#C9F2D4] underline px-1">
                                  Jun 18, 2021 ({diffReport.insertedChars} chars added)
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => setShowDiff(false)}
                                className="legacy-link"
                              >
                                [Close Diff]
                              </button>
                            </div>
                            <div>
                              {diffReport.segments.map((seg, idx) => {
                                if (seg.type === 'delete') {
                                  return (
                                    <del
                                      key={idx}
                                      className="bg-[#FFD6D6] text-[#990000] line-through px-0.5"
                                    >
                                      {seg.text}
                                    </del>
                                  );
                                }
                                if (seg.type === 'insert') {
                                  return (
                                    <ins
                                      key={idx}
                                      className="bg-[#C9F2D4] text-[#004D1A] underline px-0.5"
                                    >
                                      {seg.text}
                                    </ins>
                                  );
                                }
                                return <span key={idx}>{seg.text}</span>;
                              })}
                            </div>
                          </div>
                        ) : snapshotYear === 1999 && selectedDoc.legacyContent1999 ? (
                          selectedDoc.legacyContent1999
                        ) : (
                          <>
                            <div>{selectedDoc.content}</div>
                            {/* 1958 报纸原件中缝微缩胶片扫描切片 */}
                            {selectedDoc.hasNewspaper1958Scan && <Newspaper1958Clipping />}
                          </>
                        )}

                        {selectedDoc.externalMirrorRoute && (
                          <div className="mt-4 pt-3 border-t border-dashed border-[#888888] text-[12px]">
                            <span>附历史网页静态备份：</span>
                            <a
                              href={`#${selectedDoc.externalMirrorRoute}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="legacy-link font-mono"
                            >
                              {selectedDoc.externalMirrorLabel}
                            </a>
                          </div>
                        )}
                      </td>
                    </tr>

                    {!(snapshotYear === 1999 && selectedDoc.legacyContent1999) && (
                      <tr className="text-[12px]">
                        <th className="border border-[#666666] bg-[#EAEAEA] px-2.5 py-1.5 text-left">
                          馆藏备考
                        </th>
                        <td
                          colSpan={3}
                          className="border border-[#666666] bg-[#FBFBFB] px-2.5 py-1.5 text-[#333333]"
                        >
                          {selectedDoc.notes}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="border-t-2 border-[#003366] bg-[#EFEFEF] py-3 px-4 text-center text-[12px] text-[#444444] space-y-1">
            <div>
              主办单位：沧海市档案馆、沧海市地方志办公室 | 技术维护：市信息中心网络科
            </div>
            <div>
              {snapshotYear <= 1999
                ? '地址：沧海市城中路114号 | 电话：(051X)8224170 | 建议使用 Netscape 4.0 / IE 4.0 800×600 分辨率浏览'
                : '地址：沧海市城中路114号 | 电话：(051X)8224170 | 备案序号：沧ICP备0200417号 | 建议使用 IE6.0 800×600 分辨率浏览'}
            </div>
          </div>
        </div>
      </div>
    </WaybackShell>
  );
};
