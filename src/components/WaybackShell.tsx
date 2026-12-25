import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export type SnapshotYear = 1999 | 2003 | 2012 | 2021;

interface WaybackShellProps {
  archivedUrl: string;
  captureSummary: string;
  activeYear: SnapshotYear;
  availableYears?: SnapshotYear[];
  onSelectYear?: (year: SnapshotYear) => void;
  hasChangesDiff?: boolean;
  isDiffActive?: boolean;
  onToggleDiff?: () => void;
  /** 当用户在 Wayback URL 栏直接输入 doc/CH-XXX.htm 时回调给档案页打开对应卷宗 */
  onNavigateDocId?: (docId: string) => void;
  children: React.ReactNode;
}

const DEFAULT_BARS: Record<SnapshotYear, number[]> = {
  1999: [0, 35, 0, 80, 20, 0, 0, 45, 0, 95, 30, 0],
  2003: [25, 0, 60, 40, 0, 75, 20, 0, 90, 50, 0, 30],
  2012: [0, 20, 0, 0, 50, 30, 0, 40, 0, 0, 65, 20],
  2021: [30, 65, 20, 0, 85, 100, 45, 0, 60, 30, 75, 40],
};

const ALL_YEARS: SnapshotYear[] = [1999, 2003, 2012, 2021];

/**
 * 1:1 仿 web.archive.org 的 68px 固定高度全英文时光机顶栏壳。
 * 支持玩家直接在 URL 栏输入历史域名（如 www.canghai.net.cn / bbs.canghai.net.cn / oldmail.canghai.net.cn）野生冲浪跳转！
 */
export const WaybackShell: React.FC<WaybackShellProps> = ({
  archivedUrl,
  captureSummary,
  activeYear,
  availableYears = ALL_YEARS,
  onSelectYear,
  hasChangesDiff = false,
  isDiffActive = false,
  onToggleDiff,
  onNavigateDocId,
  children,
}) => {
  const navigate = useNavigate();
  const [urlInput, setUrlInput] = useState(archivedUrl);
  const [tip, setTip] = useState<string | null>(null);

  useEffect(() => {
    setUrlInput(archivedUrl);
  }, [archivedUrl]);

  const flashTip = (msg: string) => {
    setTip(msg);
    setTimeout(() => setTip((p) => (p === msg ? null : p)), 2800);
  };

  const handleUrlGo = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = urlInput.trim().toLowerCase();
    if (!raw) return;

    // 1. 识别老邮局域名 -> 提示现网仍存活并跳转 /mail
    if (raw.includes('oldmail.canghai.net.cn') || raw.includes('mail.canghai.net.cn') || raw.includes('@canghai.net.cn')) {
      navigate('/mail');
      return;
    }

    // 2. 识别 1996 沧海热土 BBS 域名
    if (raw.includes('bbs.canghai.net.cn')) {
      navigate('/bbs1996');
      return;
    }

    // 3. 识别 1998 沧海热线 96169 门户主域名 www.canghai.net.cn / canghai.net.cn
    if (
      raw === 'canghai.net.cn' ||
      raw.includes('www.canghai.net.cn') ||
      raw.endsWith('://canghai.net.cn') ||
      raw.endsWith('://canghai.net.cn/')
    ) {
      navigate('/portal1998');
      return;
    }

    // 4. 识别具体档案 URL（如 memory.canghai.org/doc/CH-1968-FX0417.htm 或直接输 CH- 档号）
    const docMatch = raw.match(/ch-\d{4}-[a-z0-9]+/i);
    if (docMatch) {
      const code = docMatch[0].toUpperCase();
      if (onNavigateDocId) {
        onNavigateDocId(code);
      } else {
        navigate(`/archive?doc=${code}`);
      }
      return;
    }

    if (raw.includes('memory.canghai.org')) {
      navigate('/archive');
      return;
    }

    flashTip(`Wayback Machine has not archived "${urlInput.trim()}".`);
  };

  const handleYearClick = (yr: SnapshotYear) => {
    if (!availableYears.includes(yr)) {
      flashTip(`No capture recorded in ${yr} for this URL.`);
      return;
    }
    onSelectYear?.(yr);
  };

  const sortedAvail = [...availableYears].sort((a, b) => a - b);
  const currIdx = sortedAvail.indexOf(activeYear);
  const prevYear = currIdx > 0 ? sortedAvail[currIdx - 1] : sortedAvail[0];
  const nextYear =
    currIdx >= 0 && currIdx < sortedAvail.length - 1
      ? sortedAvail[currIdx + 1]
      : sortedAvail[sortedAvail.length - 1];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div
        className="sticky top-0 z-40 h-[68px] bg-[#FFFFFF] border-b border-[#999999] px-3 select-none"
        style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      >
        <div className="max-w-[1160px] mx-auto h-full flex items-center justify-between gap-2.5">
          {/* 1. Internet Archive 标志 */}
          <div className="flex items-center gap-2 shrink-0">
            <svg
              width="26"
              height="34"
              viewBox="0 0 28 36"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M2 8L14 2L26 8H2Z" fill="#222222" />
              <rect x="3" y="9" width="22" height="2.2" fill="#444444" />
              <rect x="5" y="12.5" width="3" height="16.5" fill="#222222" />
              <rect x="10.5" y="12.5" width="3" height="16.5" fill="#222222" />
              <rect x="16" y="12.5" width="3" height="16.5" fill="#222222" />
              <rect x="21" y="12.5" width="3" height="16.5" fill="#222222" />
              <rect x="3" y="30" width="22" height="2.2" fill="#444444" />
              <rect x="1.5" y="33" width="25" height="2.2" fill="#222222" />
            </svg>
            <div className="leading-none hidden sm:block">
              <div className="text-[9px] tracking-[0.14em] text-[#666666] font-bold">
                INTERNET ARCHIVE
              </div>
              <div className="text-[13px] tracking-[0.03em] text-[#111111] font-bold mt-0.5">
                Wayback Machine
              </div>
            </div>
          </div>

          {/* 2. 可编辑冲浪 URL 栏 + GO */}
          <form
            onSubmit={handleUrlGo}
            className="flex-1 min-w-[200px] max-w-[440px]"
          >
            <div className="flex items-center">
              <input
                type="text"
                aria-label="Wayback archived URL"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 h-[24px] px-2 border border-[#888888] bg-[#FFFFFF] text-[12px] font-mono text-[#111111] outline-none focus:border-[#005A9C]"
              />
              <button
                type="submit"
                className="h-[24px] px-2.5 bg-[#E2E2E2] hover:bg-[#D5D5D5] border border-l-0 border-[#888888] text-[11px] font-bold text-[#222222]"
              >
                GO
              </button>
            </div>
            <div className="text-[11px] text-[#444444] mt-1 truncate">
              {captureSummary}
            </div>
          </form>

          {/* 3A. 宽屏（>=1024px）柱状快照时间轴（仅在真实存在快照的年份绘制黑柱） */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={sortedAvail.length <= 1 || activeYear === prevYear}
              onClick={() => handleYearClick(prevYear)}
              className="px-1 py-1 text-[11px] font-bold text-[#0066CC] hover:underline disabled:text-[#AAAAAA] disabled:no-underline flex items-center gap-0.5"
            >
              <span>◄</span>
              <span className="tabular-nums">{prevYear}</span>
            </button>

            <div className="flex border border-[#999999] bg-[#F4F4F4] h-[46px]">
              {ALL_YEARS.map((yr) => {
                const isSelected = activeYear === yr;
                const isSupported = availableYears.includes(yr);
                const bars = isSupported ? DEFAULT_BARS[yr] : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => handleYearClick(yr)}
                    className={`w-[56px] px-1 pt-0.5 pb-1 border-r last:border-r-0 border-[#BBBBBB] flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#CBE6FF]'
                        : isSupported
                        ? 'bg-[#F8F8F8] hover:bg-[#EAEAEA]'
                        : 'bg-[#F0F0F0] text-[#999999]'
                    }`}
                  >
                    <div
                      className={`text-[10px] leading-none text-center tabular-nums ${
                        isSelected
                          ? 'font-bold text-[#003366]'
                          : isSupported
                          ? 'text-[#222222]'
                          : 'text-[#999999]'
                      }`}
                    >
                      {yr}
                    </div>
                    <div className="h-[24px] flex items-end justify-between px-0.5 gap-[1px] border-b border-[#888888]">
                      {bars.map((pct, i) => (
                        <span
                          key={i}
                          style={{ height: pct > 0 ? `${pct}%` : '0%' }}
                          className={`w-[2px] block ${
                            pct === 0 ? 'bg-transparent' : 'bg-[#111111]'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={sortedAvail.length <= 1 || activeYear === nextYear}
              onClick={() => handleYearClick(nextYear)}
              className="px-1 py-1 text-[11px] font-bold text-[#0066CC] hover:underline disabled:text-[#AAAAAA] disabled:no-underline flex items-center gap-0.5"
            >
              <span className="tabular-nums">{nextYear}</span>
              <span>►</span>
            </button>
          </div>

          {/* 3B. 分屏窄窗（<1024px）紧凑年份切换器，杜绝双窗口并排挤爆溢出 */}
          <div className="flex lg:hidden items-center gap-1 shrink-0 text-[11px]">
            <span className="text-[#555555] hidden sm:inline">Capture:</span>
            <select
              aria-label="Select capture year"
              value={activeYear}
              onChange={(e) => handleYearClick(Number(e.target.value) as SnapshotYear)}
              className="h-[26px] px-1.5 border border-[#888888] bg-[#F4F8FC] font-mono text-[11px]"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* 4. 纯正英文 Wayback 工具按钮（Changes / Captures），零中文非叙事按钮乱入 */}
          <div className="flex items-center gap-1.5 shrink-0 text-[11px]">
            <button
              type="button"
              onClick={() => {
                if (availableYears.length <= 1) {
                  flashTip('Only 1 capture saved for this URL — no other timestamp to compare.');
                  return;
                }
                if (!hasChangesDiff) {
                  flashTip('No text differences detected between 1999 and 2021 captures.');
                  return;
                }
                onToggleDiff?.();
              }}
              className={`h-[26px] px-2.5 border ${
                isDiffActive
                  ? 'bg-[#005A9C] border-[#003F6E] text-white font-bold'
                  : hasChangesDiff
                  ? 'bg-[#FFF7DC] border-[#B8860B] text-[#111111] font-bold hover:bg-[#FCEFC2]'
                  : 'bg-[#F2F2F2] border-[#AAAAAA] text-[#555555] hover:bg-[#E6E6E6]'
              }`}
            >
              Changes
            </button>

            <button
              type="button"
              onClick={() => flashTip(captureSummary)}
              className="hidden sm:inline-block h-[26px] px-2 border border-[#AAAAAA] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#333333]"
            >
              Summary
            </button>
          </div>
        </div>

        {tip && (
          <div className="absolute right-3 top-[70px] bg-[#FFFFE1] border border-[#808080] px-2.5 py-1 text-[11px] text-[#222222] z-50">
            {tip}
          </div>
        )}
      </div>

      <div className="flex-1">{children}</div>
    </div>
  );
};
