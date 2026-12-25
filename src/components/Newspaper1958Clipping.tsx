import React, { useState } from 'react';

const LEAD_CHARS = Array.from('ayu0417@canghai.net.cn');
const JITTER: { dy: number; rot: number }[] = [
  { dy: 0, rot: -0.6 },
  { dy: 0.6, rot: 0.8 },
  { dy: -0.4, rot: -0.4 },
  { dy: 0.5, rot: 0.5 },
  { dy: -0.5, rot: -1.1 },
  { dy: 0.3, rot: 0.4 },
  { dy: 0.7, rot: -0.7 },
  { dy: -0.3, rot: 1.2 },
  { dy: 0.2, rot: -0.5 },
  { dy: -0.5, rot: 0.6 },
  { dy: 0.4, rot: -0.8 },
  { dy: 0, rot: 0.5 },
  { dy: -0.6, rot: -0.4 },
  { dy: 0.5, rot: 0.9 },
  { dy: -0.2, rot: -0.6 },
  { dy: 0.6, rot: 0.3 },
  { dy: 0, rot: -0.9 },
  { dy: 0.4, rot: 0.7 },
  { dy: -0.5, rot: -0.5 },
  { dy: 0.3, rot: 0.4 },
  { dy: -0.3, rot: -0.8 },
  { dy: 0.5, rot: 0.6 },
];

/**
 * 1958年11月9日《沧海日报》第三版中缝微缩胶片重扫原件切片（纯矢量+排版还原铅字凹压与邻栏残字）
 */
export const Newspaper1958Clipping: React.FC = () => {
  const [zoomed, setZoomed] = useState(false);

  const renderPaperBody = (large: boolean) => (
    <div
      className={`bg-[#EAE0C8] text-[#1E1B17] border border-[#6E6452] select-text font-simsun relative overflow-hidden ${
        large ? 'p-6 text-[15px]' : 'p-3.5 text-[12px]'
      }`}
    >
      {/* 左侧装订针眼痕迹 */}
      <div className="absolute left-1.5 top-6 bottom-6 flex flex-col justify-between pointer-events-none opacity-60">
        <span className="w-1.5 h-1.5 rounded-full bg-[#4A4336] border border-[#BFB399]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#4A4336] border border-[#BFB399]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#4A4336] border border-[#BFB399]" />
      </div>

      {/* 报纸版眉 */}
      <div className="pl-3 pb-1.5 mb-2 border-b-2 border-[#2C2721] flex items-baseline justify-between text-[11px] tracking-wider">
        <span>一九五八年十一月九日 星期日（戊戌年九月廿八）</span>
        <span className="font-bold">沧 海 日 报 · 第 三 版（中缝裁切微缩片）</span>
      </div>

      {/* 三栏结构：左邻栏残稿 | 中缝分类启事 | 右邻栏残稿 */}
      <div className="pl-3 grid grid-cols-12 gap-2.5 items-stretch">
        {/* 左邻栏：1958 秋运简讯残边 */}
        <div className="col-span-3 pr-2 border-r border-[#4A4336] text-[#3B352C] opacity-80 leading-[1.55] text-[11px] space-y-1.5">
          <div className="font-bold text-[12px] border-b border-dotted border-[#6E6452] pb-0.5">
            城南驳运社雨夜抢运冬粮入仓
          </div>
          <p>
            【本报讯】昨夜寒潮南下，城南渡口航运社全体船工冒大雨加固跳板，截至晨四时已抢卸晚稻三万六千斤……
          </p>
          <p>▲市第一商业局通告：自十日起各门市部凭购货本供应冬储晒酱及煤油。</p>
        </div>

        {/* 中缝核心栏：寻人及零星启事 */}
        <div className="col-span-6 border-2 border-[#26211C] bg-[#EFE6CF] p-2.5 space-y-2">
          <div className="bg-[#26211C] text-[#EFE6CF] text-center font-bold py-0.5 tracking-[0.22em] text-[12px]">
            寻人及零星启事
          </div>

          {/* 陪衬铅字启事 1 */}
          <div className="border-b border-dashed border-[#5C5343] pb-1.5 text-[11px] leading-[1.5] text-[#332E26]">
            <strong>【遗失作废】</strong>城南木器社采购员周福根于七日在渡口遗失空白介绍信一纸（字第104号），声明作废。
          </div>

          {/* 核心铅字启事：阿屿留给知微的 1958 邮箱 */}
          <div className="border border-[#26211C] bg-[#F5EDD8] p-2 leading-[1.7]">
            <div className="font-bold text-[#110F0C]">【寻知微】</div>
            <div className="text-[#181511]">
              伞留报社门廊，勿念。信存沧海邮电电子信箱：
            </div>
            <div
              className={`my-1 py-1 px-1.5 bg-[#E6DBC0] border border-dotted border-[#5A503F] font-mono font-bold tracking-[0.03em] text-[#0F0D0A] break-all ${
                large ? 'text-[16px]' : 'text-[13px]'
              }`}
              aria-label="ayu0417@canghai.net.cn"
            >
              {LEAD_CHARS.map((ch, idx) => {
                const j = JITTER[idx % JITTER.length];
                return (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      transform: `translateY(${j.dy}px) rotate(${j.rot}deg)`,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
            <div className="text-right text-[11px] text-[#2B261E]">
              —— 阿屿 一九五八年十一月九日
            </div>
          </div>

          {/* 陪衬铅字启事 2 */}
          <div className="pt-0.5 text-[11px] leading-[1.5] text-[#332E26]">
            <strong>【招领】</strong>西郊煤场拾获棕黄老耕牛一头，左耳缺角，希失主持公社证明来领。
          </div>
        </div>

        {/* 右邻栏：气象与排印尾注残边 */}
        <div className="col-span-3 pl-2 border-l border-[#4A4336] text-[#3B352C] opacity-80 leading-[1.55] text-[11px] space-y-1.5">
          <div className="font-bold text-[12px] border-b border-dotted border-[#6E6452] pb-0.5">
            今明沧海天气
          </div>
          <p>今日阴有中到大雨，偏北风五至六级；明日雨止转多云，最低气温四度。</p>
          <p className="pt-2 border-t border-dotted border-[#6E6452] text-[10px]">
            本报社址：城南骑楼街十九号 | 电话：二一四 | 零售每份四分
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="my-3 space-y-1">
      <div className="flex items-center justify-between text-[12px] bg-[#E8E8E8] border border-[#808080] px-2.5 py-1">
        <span className="font-mono text-[#333333]">
          [缩微原片图像] MICROFILM_SCAN_19581109_P3_GUTTER.TIF (300DPI 灰度重扫)
        </span>
        <button
          type="button"
          onClick={() => setZoomed((v) => !v)}
          className="legacy-link"
        >
          {zoomed ? '[收起放大视图]' : '[放大查验铅字版面]'}
        </button>
      </div>
      {renderPaperBody(zoomed)}
    </div>
  );
};
