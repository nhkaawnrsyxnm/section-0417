import React, { useEffect, useState } from 'react';
import { WaybackShell } from '../components/WaybackShell';

export const Portal1998Page: React.FC = () => {
  const [deadMsg, setDeadMsg] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Wayback Machine - http://www.canghai.net.cn/ (96169沧海热线)';
  }, []);

  return (
    <WaybackShell
      archivedUrl="http://www.canghai.net.cn/"
      captureSummary="Saved 3 times between Oct 12, 1998 and May 09, 2002"
      activeYear={1999}
      availableYears={[1999, 2003]}
      hasChangesDiff={false}
    >
      <div className="min-h-[calc(100vh-68px)] bg-[#C0C0C0] py-3 px-2 font-simsun text-[12px] text-black overflow-x-auto">
        <div className="w-[760px] mx-auto bg-white border-2 border-[#404040]">
          {/* 1998 邮电门户头栏 */}
          <div className="bg-[#000080] text-white px-3 py-2 flex items-center justify-between border-b-2 border-[#FFCC00]">
            <div>
              <span className="text-[18px] font-bold tracking-[0.15em] text-[#FFFF00]">
                沧海热线 CANGHAI ONLINE
              </span>
              <span className="ml-2 text-[12px] text-[#CCE0FF] font-mono">
                http://www.canghai.net.cn (特服拨号：96169)
              </span>
            </div>
            <span className="text-[12px] font-mono">沧海市邮电局 主办</span>
          </div>

          {/* 90年代末经典缺失 Flash 横幅占位噪音 */}
          <div className="m-2 border border-dashed border-[#808080] bg-[#EFEFEF] h-[44px] px-3 flex items-center justify-between text-[#555555]">
            <div className="flex items-center gap-2">
              <span className="inline-block w-4 h-4 border border-[#808080] bg-white text-[#CC0000] text-center leading-[14px] font-mono font-bold">
                ×
              </span>
              <span className="font-mono text-[11px]">
                /images/ad_96169_modem56k.swf [Shockwave Flash object not archived]
              </span>
            </div>
            <span>96169 夜间 23:00 后上网费减半！</span>
          </div>

          {deadMsg && (
            <div className="mx-2 mb-2 px-3 py-1.5 bg-[#FFFFE0] border border-[#808080] flex items-center justify-between">
              <span>{deadMsg}</span>
              <button
                type="button"
                onClick={() => setDeadMsg(null)}
                className="legacy-link"
              >
                [关闭]
              </button>
            </div>
          )}

          {/* 三栏门户黄页表格 */}
          <div className="p-2 grid grid-cols-12 gap-2">
            {/* 左栏：免费电子信箱快捷入口 */}
            <div className="col-span-4 border border-[#808080] bg-[#F4F7FA] p-2.5 space-y-2.5">
              <div className="bg-[#004080] text-white font-bold px-2 py-1">
                ◆ 96169 公众免费邮局
              </div>
              <p className="leading-[1.6] text-[#222222]">
                凡本市拨号用户均可免费使用 <span className="font-mono">@canghai.net.cn</span>{' '}
                个人电子信箱（容量 5MB，支持密码提示问题找回）。
              </p>
              <div className="p-2 bg-white border border-[#999999] space-y-1.5">
                <div className="font-bold text-[#003366]">信箱 Web 登录通道：</div>
                <a
                  href="#/mail"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="legacy-link font-bold block"
                >
                  &gt;&gt; 进入 @canghai.net.cn 邮局登录端
                </a>
                <div className="text-[11px] text-[#666666]">
                  (现网转发节点：oldmail.canghai.net.cn)
                </div>
              </div>

              <div className="bg-[#004080] text-white font-bold px-2 py-1 mt-3">
                ◆ 拨号上网资费标准
              </div>
              <div className="text-[11px] leading-[1.6] text-[#333333]">
                <div>拨号号码：96169（用户名/密码均为 169）</div>
                <div>网络使用费：3.00 元/小时</div>
                <div>通信主叫费：0.02 元/分钟</div>
              </div>
            </div>

            {/* 中栏：沧海本地站点黄页导航 */}
            <div className="col-span-5 border border-[#808080] p-2.5 space-y-2.5">
              <div className="bg-[#800000] text-white font-bold px-2 py-1">
                ◆ 沧海市本地站点导航黄页
              </div>

              <table className="w-full border-collapse border border-[#999999] text-[12px]">
                <tbody>
                  <tr>
                    <td className="border border-[#999999] bg-[#EFEFEF] px-2 py-1.5 font-bold w-[84px]">
                      文献报刊
                    </td>
                    <td className="border border-[#999999] px-2 py-1.5">
                      <a href="#/archive" className="legacy-link">
                        沧海市文献与报刊查询网
                      </a>
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-[#999999] bg-[#EFEFEF] px-2 py-1.5 font-bold">
                      电子公告
                    </td>
                    <td className="border border-[#999999] px-2 py-1.5">
                      <a href="#/bbs1996" className="legacy-link">
                        沧海热土 BBS (1996存档)
                      </a>
                    </td>
                  </tr>
                  <tr>
                    <td className="border border-[#999999] bg-[#EFEFEF] px-2 py-1.5 font-bold">
                      公众信箱
                    </td>
                    <td className="border border-[#999999] px-2 py-1.5">
                      <a
                        href="#/mail"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="legacy-link"
                      >
                        沧海96169免费邮局
                      </a>
                    </td>
                  </tr>
                  {['沧海证券行情网', '火车站时刻查询', '城南百货商城', 'Windows98驱动下载'].map(
                    (dead) => (
                      <tr key={dead}>
                        <td className="border border-[#999999] bg-[#EFEFEF] px-2 py-1.5 text-[#555555]">
                          便民服务
                        </td>
                        <td className="border border-[#999999] px-2 py-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setDeadMsg(`Wayback Machine: 外部站点“${dead}”未收录快照。`)
                            }
                            className="legacy-link"
                          >
                            {dead}
                          </button>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            {/* 右栏：1998 互联网风貌噪音 */}
            <div className="col-span-3 border border-[#808080] bg-[#F9F9F4] p-2.5 space-y-2">
              <div className="bg-[#336633] text-white font-bold px-2 py-1">
                ◆ 沧海简讯
              </div>
              <ul className="list-disc pl-3.5 space-y-1.5 leading-[1.55] text-[#333333]">
                <li>我市96169拨号端口扩容至1200线</li>
                <li>市图书馆电子阅览室今夏对市民开放</li>
                <li>电信营业厅发售50元面值公用IC上网卡</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#808080] bg-[#E8E8E8] py-2 text-center text-[11px] text-[#444444]">
            沧海市邮电局数据通信分局 版权所有 (1998-2002) | 建议使用 Netscape 4.0 / IE 5.0 浏览
          </div>
        </div>
      </div>
    </WaybackShell>
  );
};
