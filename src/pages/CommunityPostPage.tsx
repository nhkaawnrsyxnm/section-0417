import React, { useEffect, useState } from 'react';
import { ImageLightbox } from '../components/ImageLightbox';
import { TiebaAvatar } from '../components/TiebaAvatar';
import {
  clearCommunityUnread,
  resetAllProgress,
  submitTiebaReplyText,
  useGameState,
} from '../store/syncStore';
import { TiebaAvatarKey } from '../types/schema';

interface SubComment {
  id: string;
  user: string;
  isHost?: boolean;
  replyTo?: string;
  text: string;
  time: string;
}

interface StaticTiebaFloor {
  floor: number;
  user: string;
  isHost?: boolean;
  level: number;
  levelTitle: string;
  avatarSeed: TiebaAvatarKey;
  signature?: string;
  client: string;
  ip: string;
  time: string;
  paragraphs: string[];
  images?: { src: string; alt: string }[];
  externalLinks?: { label: string; href: string; prefix?: string }[];
  subComments?: SubComment[];
}

const STATIC_FLOORS: StaticTiebaFloor[] = [
  {
    floor: 1,
    user: '小满要早睡',
    isHost: true,
    level: 3,
    levelTitle: '初来乍到',
    avatarSeed: 'xiaoman',
    client: '来自Android客户端',
    ip: 'IP属地:江苏',
    time: '2026-12-17 00:48',
    paragraphs: [
      '本地吧人多 借地方问个事 不是骗子也不是起号 实在没办法了',
      '我外婆林知微（49年生的 年轻时候在城南小学教书 后来调去红星厂子弟校）这两天在市一院安宁病区14床 医生说就这两天的事了 她老年痴呆挺重的 平时连我妈都不认识 但这半个月一到后半夜就抓着一块摔坏的老手表哭 一直念叨一个叫阿屿的人 说他怎么不来看自己了',
      '我昨晚回老房子收拾东西 从铁皮饼干盒底下翻出来一张74年的黑白合照 背面盖着蓝色菱形章写着国营海鸥照相馆 1974.8 图放二楼吧 如果吧里有老人认识照片里这个男的 或者知道他家里后人的麻烦回个帖 哪怕人早不在了 给个准信也行 就想让老人走得安心点 谢谢大家了',
    ],
  },
  {
    floor: 2,
    user: '小满要早睡',
    isHost: true,
    level: 3,
    levelTitle: '初来乍到',
    avatarSeed: 'xiaoman',
    client: '来自Android客户端',
    ip: 'IP属地:江苏',
    time: '2026-12-17 00:52',
    paragraphs: [
      '二楼放图 医院走廊信号太差刚传上去 点图能滚轮放大看原图',
      '第一张是饼干盒里翻出来的74年合照 第二张是我刚在病床头拍的她一直抓着不撒手的那块旧手表',
    ],
    images: [
      {
        src: './evidence/lighthouse-1974.jpg',
        alt: '1974.8 国营海鸥照相馆外景黑白合照（点击滚轮放大查验）',
      },
      {
        src: './evidence/watch-0417.jpg',
        alt: '市一院安宁病区14床实拍 老式上海牌破损机械表',
      },
    ],
    subComments: [
      {
        id: 'sc_2_1',
        user: '小满要早睡',
        isHost: true,
        text: '补充一句 我问过我妈了 我妈是82年春天被外婆收养的 她打记事起也没见过照片里这个男的 只记得外婆枕头底下一直收着这块停掉的表',
        time: '2026-12-17 00:55',
      },
    ],
  },
  {
    floor: 3,
    user: '夜钓空军总司令',
    level: 11,
    levelTitle: '铁杆吧友',
    avatarSeed: 'angler',
    signature: '沧海江夜钓十年九空 · 长期收二手路亚竿',
    client: '来自iPhone客户端',
    ip: 'IP属地:江苏',
    time: '2026-12-17 00:59',
    paragraphs: [
      '三无三级小号大半夜发寻人贴 先插个眼防RPG 别过两天开始卖惨筹款或者直播卖老怀表啊',
    ],
    subComments: [
      {
        id: 'sc_3_1',
        user: '小满要早睡',
        isHost: true,
        replyTo: '夜钓空军总司令',
        text: '真不是筹款 一分钱不要 住院医保都能报 就是打听个人',
        time: '2026-12-17 01:01',
      },
      {
        id: 'sc_3_2',
        user: '人民路保安',
        text: '看图二床头那块表是真包浆 老棉布床单折痕也对 嘴下留点德吧',
        time: '2026-12-17 01:04',
      },
    ],
  },
  {
    floor: 4,
    user: '钟表摊老吴',
    level: 9,
    levelTitle: '老城街坊',
    avatarSeed: 'watchmaker',
    client: '',
    ip: 'IP属地:江苏',
    time: '2026-12-17 01:06',
    paragraphs: [
      '图二看着像上海牌1120型17钻全钢防震 七十年代凭票买的货 表蒙磕成这样里头摆轮轴榫肯定断了 指针停在几点几分就是哪一下撞停的',
    ],
  },
  {
    floor: 5,
    user: '南门炒面加蛋',
    level: 12,
    levelTitle: '沧海土著',
    avatarSeed: 'noodles',
    signature: '人民路老夜市东口第三摊，报吧友送卤豆干',
    client: '来自Android客户端',
    ip: 'IP属地:江苏',
    time: '2026-12-17 01:11',
    paragraphs: [
      '图一背后那座石头塔是老沧海灯塔吧 底下那圈麻石护栏九十年代扩建码头才拆 楼主外婆年轻时候挺清秀',
    ],
  },
  {
    floor: 6,
    user: '胶片暗房狗',
    level: 8,
    levelTitle: '正式吧友',
    avatarSeed: 'darkroom',
    client: '',
    ip: 'IP属地:上海',
    time: '2026-12-17 01:15',
    // 严格去喂饭：仅评相纸质感并引导玩家自行点原图滚轮放大看衣袖手腕面部，绝不替玩家报答案！
    paragraphs: [
      '74年海鸥照相馆的银盐锯齿白边相纸 暗房显影挺实的 扫描分辨率也够 建议自己点开原图滚轮放大仔细看看那男的脸上和搭在石栏上的衣袖手腕 这种老工装细节比光看五官好认',
    ],
  },
  {
    floor: 7,
    user: '拆迁办等风来',
    level: 6,
    levelTitle: '普通吧友',
    avatarSeed: 'wind',
    client: '来自iPhone客户端',
    ip: 'IP属地:江苏',
    time: '2026-12-17 01:21',
    paragraphs: [
      '照片看着二十七八岁 74年到现在都五十二年了 活着也八十出头了 连个大名和姓都没有上哪找去',
    ],
  },
  {
    floor: 8,
    user: '市图编目临时工',
    level: 10,
    levelTitle: '考据达人',
    avatarSeed: 'librarian',
    signature: '故纸堆里讨生活 · 查地方志别私信直接回帖',
    client: '',
    ip: 'IP属地:江苏',
    time: '2026-12-17 01:27',
    paragraphs: [
      '有单位有年份去翻市档案馆03年建的那个旧文献报刊查询网 memory.canghai.org 试试 前几年把五六十年代到零几年的旧报纸 工商台账 街道笔录全扫上去了 就是原站老服务器早停机了 得从网络时光机的备份快照进去查：',
    ],
    externalLinks: [
      {
        prefix: '时光机存档入口：',
        label: 'http://web.archive.org/web/2021/http://memory.canghai.org/',
        href: '#/archive',
      },
    ],
    subComments: [
      {
        id: 'sc_8_1',
        user: '市图编目临时工',
        // 去喂饭：只解释 Top-5 截断机制，不直接报具体答案搜索词
        text: '提醒一句 那套03年老ASP系统为了省拨号带宽 搜一次最多只吐相关度前5条 你单搜大路货人名肯定全被常规学校街道杂事占满 得拿照片或卷宗里提过的具体单位 地点 年份或者物件词组合着搜',
        time: '2026-12-17 01:29',
      },
      {
        id: 'sc_8_2',
        user: '小满要早睡',
        isHost: true,
        replyTo: '市图编目临时工',
        text: '太谢谢老哥了！！我手机屏太小翻旧网页费劲 大家要是在里头翻到跟照片或者阿屿有关的馆藏档号（CH-开头的）麻烦直接在最底下回帖发给我 我今晚守在14床门口不睡 随时看帖去问我妈和护士！',
        time: '2026-12-17 01:33',
      },
    ],
  },
];

const HOT_TOPICS = [
  { rank: 1, title: '老城南渡口片区征迁补偿方案二次公示', hot: '4.2w' },
  { rank: 2, title: '人民路夜市哪家铁板炒面不踩雷？本地人进', hot: '2.8w' },
  { rank: 3, title: '市一院新住院大楼地下车库收费标准吐槽', hot: '1.9w' },
  { rank: 4, title: '红星机械厂老宿舍区下周燃气管道改造停气通知', hot: '1.4w' },
  { rank: 5, title: '收一辆二手九号电动车上下班代步 车商勿扰', hot: '9620' },
  { rank: 6, title: '今年冬至沧海还会下雪吗 冷空气今晚到', hot: '7310' },
];

export const CommunityPostPage: React.FC = () => {
  const state = useGameState();
  const [onlyHost, setOnlyHost] = useState(false);
  const [collapsedSub, setCollapsedSub] = useState<Record<number, boolean>>({});
  const [lightboxImg, setLightboxImg] = useState<{ src: string; alt: string } | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [decorNotice, setDecorNotice] = useState<string | null>(null);

  const isSolved = state.flags.includes('timeline_solved');

  useEffect(() => {
    const baseTitle = '家里老人病重糊涂了 借贵吧打听个74年在沧海灯塔拍过照的人_沧海吧_百度贴吧';
    if (state.unreadCommunityCount > 0 && document.hidden) {
      document.title = `(${state.unreadCommunityCount}条新回复) ${baseTitle}`;
    } else {
      document.title = baseTitle;
      if (!document.hidden && state.unreadCommunityCount > 0) {
        clearCommunityUnread();
      }
    }

    const onFocusOrVis = () => {
      if (!document.hidden) {
        clearCommunityUnread();
        document.title = baseTitle;
      }
    };

    window.addEventListener('focus', onFocusOrVis);
    document.addEventListener('visibilitychange', onFocusOrVis);
    return () => {
      window.removeEventListener('focus', onFocusOrVis);
      document.removeEventListener('visibilitychange', onFocusOrVis);
    };
  }, [state.unreadCommunityCount]);

  const showToast = (msg: string) => {
    setDecorNotice(msg);
    setTimeout(() => setDecorNotice((prev) => (prev === msg ? null : prev)), 2200);
  };

  const doSubmitReply = () => {
    const res = submitTiebaReplyText(replyContent);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setReplyContent('');
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    doSubmitReply();
  };

  const totalPostsCount = STATIC_FLOORS.length + state.dynamicReplies.length;
  const visibleStaticFloors = onlyHost
    ? STATIC_FLOORS.filter((f) => f.isHost)
    : STATIC_FLOORS;
  const visibleDynamicFloors = onlyHost
    ? state.dynamicReplies.filter((r) => r.authorRole === 'host')
    : state.dynamicReplies;

  return (
    <div className="min-h-screen bg-[#F2F4F7] text-[#333333] font-tieba text-[14px]">
      {decorNotice && (
        <div className="fixed top-9 left-1/2 -translate-x-1/2 z-40 bg-[#333333] text-white text-[12px] px-3 py-1 border border-black">
          {decorNotice}
        </div>
      )}

      {/* 1. 百度顶部细导航（响应式防右侧裁切） */}
      <div className="bg-white border-b border-[#EBEBEB] h-[28px] text-[12px] text-[#333333]">
        <div className="max-w-[980px] mx-auto px-2 lg:px-0 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            {['网页', '新闻', '贴吧', '知道', '网盘', '图片', '视频', '地图'].map((nav) => (
              <button
                key={nav}
                type="button"
                onClick={() =>
                  nav !== '贴吧' && showToast(`当前为沧海吧帖子页，暂不跳转百度${nav}`)
                }
                className={
                  nav === '贴吧'
                    ? 'font-bold text-black cursor-default'
                    : 'text-[#333333] underline hover:text-[#3385FF]'
                }
              >
                {nav}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-[12px] shrink-0">
            <button
              type="button"
              onClick={() => showToast('当前以游客身份浏览沧海吧，可直接匿名回帖')}
              className="text-[#333333] underline hover:text-[#3385FF]"
            >
              登录
            </button>
            <button
              type="button"
              onClick={() => showToast('游客免注册回帖已开启')}
              className="text-[#333333] underline hover:text-[#3385FF]"
            >
              注册
            </button>
          </div>
        </div>
      </div>

      {/* 2. 白色搜索区 */}
      <div className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-[980px] mx-auto px-2 lg:px-0 py-3.5 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5 shrink-0 select-none">
            <span className="inline-flex items-center justify-center w-7 h-7 bg-[#3385FF] text-white font-bold text-[15px]">
              贴
            </span>
            <span className="text-[20px] font-bold tracking-tight text-[#262626]">
              百度贴吧
            </span>
          </div>

          <div className="flex items-center">
            <input
              type="text"
              defaultValue="沧海"
              readOnly
              onClick={() => showToast('当前已在【沧海吧】看贴页面；查历史文献请点 8 楼时光机链接')}
              className="w-[260px] sm:w-[390px] h-[34px] px-2.5 border border-[#B8B8B8] border-r-0 text-[14px] text-[#333333] bg-white outline-none"
            />
            <button
              type="button"
              onClick={() => showToast('当前已在沧海吧')}
              className="h-[34px] px-4 bg-[#3385FF] hover:bg-[#2B75E6] text-white text-[14px] border border-[#3385FF] whitespace-nowrap"
            >
              进入贴吧
            </button>
            <button
              type="button"
              onClick={() => showToast('吧内旧贴无“阿屿”记录，请前往 8 楼时光机查市馆旧网')}
              className="ml-2 h-[34px] px-4 bg-white hover:bg-[#F5F8FF] text-[#3385FF] text-[14px] border border-[#3385FF] whitespace-nowrap"
            >
              全吧搜索
            </button>
          </div>
        </div>
      </div>

      {/* 3. 贴吧主容器（大屏 980px 双栏；分屏 <980px 自动收起右侧 240px 装饰边栏做到零横向裁切！） */}
      <div className="max-w-[980px] mx-auto px-2 lg:px-0 pt-3 pb-10">
        {/* 吧头横幅 */}
        <div className="bg-[#E9EFF6] border border-[#DCE2EA]">
          <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3.5">
              <div className="w-[56px] h-[56px] bg-[#2B547E] border-2 border-white outline outline-1 outline-[#CBD3DF] text-white flex flex-col items-center justify-center leading-tight select-none shrink-0">
                <span className="text-[16px] font-bold">沧海</span>
                <span className="text-[10px] text-[#C9DCF0]">CANGHAI</span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[20px] font-bold text-[#1A1A1A]">沧海吧</span>
                  <button
                    type="button"
                    onClick={() => showToast('已关注沧海吧')}
                    className="px-2.5 py-0.5 bg-[#FF6838] hover:bg-[#F05A2B] text-white text-[12px] font-bold"
                  >
                    + 关注
                  </button>
                  <span className="text-[12px] text-[#999999]">
                    关注：<span className="text-[#FF6838]">142,890</span>
                  </span>
                  <span className="text-[12px] text-[#999999]">
                    贴子：<span className="text-[#FF6838]">2,894,102</span>
                  </span>
                </div>
                <p className="text-[12px] text-[#666666] mt-1">
                  沧海市民城事爆料、寻人帮办、老街旧闻聚集地
                </p>
              </div>
            </div>
            <div className="text-[12px] text-[#666666]">
              目录：<span className="text-[#2D64B3]">江苏地区 &gt; 沧海市</span>
            </div>
          </div>

          <div className="bg-[#E2E8F0] border-t border-[#D4DCE6] px-4 flex items-center text-[14px]">
            {['看贴', '图片', '精品', '视频', '群组'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => tab !== '看贴' && showToast(`【${tab}】分区无相关线索`)}
                className={
                  tab === '看贴'
                    ? 'px-5 py-2 bg-white font-bold text-[#2D64B3] border-t-2 border-t-[#3385FF] border-x border-x-[#D4DCE6] -mb-[1px]'
                    : 'px-5 py-2 text-[#444444] hover:text-[#2D64B3]'
                }
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* 分页信息条 */}
        <div className="bg-[#F7F8FA] border-x border-b border-[#E5E5E5] h-[36px] px-3.5 flex items-center justify-between text-[12px] text-[#666666]">
          <div className="flex items-center gap-3">
            <span>
              <strong className="text-[#FF4838]">{totalPostsCount - 1}</strong> 回复贴，共{' '}
              <strong>1</strong> 页
            </span>
            <span className="px-1.5 py-0.2 bg-[#3385FF] text-white font-bold">1</span>
          </div>
          <button
            type="button"
            onClick={() => showToast('当前已在帖子正文页')}
            className="text-[#2D64B3] hover:underline"
          >
            &lt;&lt;返回沧海吧
          </button>
        </div>

        {/* 主体双栏 */}
        <div className="flex items-start bg-white border-x border-b border-[#E5E5E5]">
          <div className="w-full lg:w-[740px] lg:border-r border-[#E5E5E5] shrink-0">
            {/* 帖子标题栏 */}
            <div className="min-h-[52px] py-2 px-4 bg-white border-b border-[#E5E5E5] flex items-center justify-between gap-2">
              <h1 className="text-[16px] font-bold text-[#000000] truncate">
                家里老人病重糊涂了 借贵吧打听个74年在沧海灯塔拍过照的人
              </h1>
              <div className="flex items-center gap-1.5 shrink-0 text-[12px]">
                <button
                  type="button"
                  onClick={() => setOnlyHost((v) => !v)}
                  className={`px-2 py-1 border ${
                    onlyHost
                      ? 'bg-[#3385FF] text-white border-[#3385FF]'
                      : 'bg-[#F8F8F8] text-[#666666] border-[#DCDCDC] hover:bg-[#EFEFEF]'
                  }`}
                >
                  只看楼主
                </button>
                <button
                  type="button"
                  onClick={() => showToast('已收藏本贴')}
                  className="px-2 py-1 border border-[#DCDCDC] bg-[#F8F8F8] text-[#666666] hover:bg-[#EFEFEF]"
                >
                  收藏
                </button>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('tieba-reply-box')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="px-2 py-1 border border-[#DCDCDC] bg-[#F8F8F8] text-[#666666] hover:bg-[#EFEFEF]"
                >
                  回复
                </button>
              </div>
            </div>

            {/* 静态 1~8 楼 */}
            {visibleStaticFloors.map((f) => {
              const isSubHidden = collapsedSub[f.floor] ?? false;
              return (
                <div
                  key={f.floor}
                  className="flex border-b border-[#E5E5E5] min-h-[165px]"
                >
                  <div className="w-[120px] sm:w-[130px] bg-[#FAFBFD] border-r border-[#F0F1F2] py-4 px-2 flex flex-col items-center relative shrink-0 select-none">
                    {f.isHost && (
                      <span className="absolute top-0 right-0 bg-[#3385FF] text-white text-[11px] px-1.5 py-0.2">
                        楼主
                      </span>
                    )}
                    <div className="w-[80px] h-[80px] p-[3px] bg-white border border-[#DCDCDC]">
                      <TiebaAvatar seed={f.avatarSeed} />
                    </div>

                    <div className="mt-2 text-[12px] text-[#2D64B3] hover:underline cursor-pointer text-center break-all">
                      {f.user}
                    </div>

                    <div className="mt-1.5 inline-flex items-center border border-[#E1C88E] bg-[#FFF8E5] text-[11px] leading-none">
                      <span className="px-1.5 py-0.5 text-[#7C5B12]">{f.levelTitle}</span>
                      <span
                        className={`px-1 py-0.5 text-white font-bold tabular-nums ${
                          f.level >= 10 ? 'bg-[#F39800]' : 'bg-[#5B9BD5]'
                        }`}
                      >
                        {f.level}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 bg-white p-4 flex flex-col justify-between">
                    <div className="space-y-2.5 text-[14px] leading-[1.75] text-[#333333]">
                      {f.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}

                      {f.images && (
                        <div className="space-y-3 pt-1">
                          {f.images.map((img) => (
                            <div key={img.src} className="inline-block max-w-full">
                              <img
                                src={img.src}
                                alt={img.alt}
                                onClick={() => setLightboxImg(img)}
                                title="点击打开原图（滚轮放大查验细节）"
                                className="max-w-[540px] w-full h-auto border border-[#DCDCDC] cursor-zoom-in block"
                              />
                              <span className="text-[12px] text-[#999999]">
                                {img.alt}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {f.externalLinks && (
                        <div className="space-y-1 pt-1 text-[13px]">
                          {f.externalLinks.map((lnk) => (
                            <div key={lnk.href}>
                              {lnk.prefix && (
                                <span className="text-[#666666]">{lnk.prefix}</span>
                              )}
                              <a
                                href={lnk.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#2D64B3] underline hover:text-[#1D4B8F] break-all"
                              >
                                {lnk.label}
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5">
                      {/* 老吧友经典虚线签名档 */}
                      {f.signature && (
                        <div className="mb-2 pt-1.5 border-t border-dashed border-[#DFDFDF] text-[12px] text-[#888888] max-w-[360px]">
                          {f.signature}
                        </div>
                      )}

                      <div className="text-right text-[12px] text-[#999999]">
                        <button
                          type="button"
                          onClick={() => showToast('举报已提交吧务后台')}
                          className="hover:underline"
                        >
                          举报
                        </button>
                        {f.client && <span> | {f.client}</span>}
                        <span> | {f.floor}楼</span>
                        <span> | {f.time}</span>
                        <span> | {f.ip}</span>
                        <span> | </span>
                        {f.subComments && f.subComments.length > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setCollapsedSub((prev) => ({
                                ...prev,
                                [f.floor]: !isSubHidden,
                              }))
                            }
                            className="text-[#2D64B3] hover:underline"
                          >
                            {isSubHidden
                              ? `回复(${f.subComments.length})`
                              : '收起回复'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              document
                                .getElementById('tieba-reply-box')
                                ?.scrollIntoView({ behavior: 'smooth' })
                            }
                            className="text-[#2D64B3] hover:underline"
                          >
                            回复
                          </button>
                        )}
                      </div>

                      {f.subComments && f.subComments.length > 0 && !isSubHidden && (
                        <div className="mt-2 bg-[#F7F8FA] border border-[#E6E8EB] px-3.5 py-2.5 space-y-2 text-[12px]">
                          {f.subComments.map((sc) => (
                            <div
                              key={sc.id}
                              className="border-b border-dotted border-[#DCDFE4] last:border-b-0 pb-1.5 last:pb-0 leading-[1.6]"
                            >
                              <span className="text-[#2D64B3] cursor-pointer hover:underline">
                                {sc.user}
                              </span>
                              {sc.isHost && (
                                <span className="ml-1 px-1 bg-[#3385FF] text-white text-[10px]">
                                  楼主
                                </span>
                              )}
                              {sc.replyTo && (
                                <>
                                  <span className="text-[#666666]"> 回复 </span>
                                  <span className="text-[#2D64B3]">{sc.replyTo}</span>
                                </>
                              )}
                              <span className="text-[#333333]">：{sc.text}</span>
                              <span className="ml-2 text-[#999999] tabular-nums">
                                {sc.time.slice(11)}
                              </span>
                            </div>
                          ))}
                          <div className="text-right pt-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                document
                                  .getElementById('tieba-reply-box')
                                  ?.scrollIntoView({ behavior: 'smooth' })
                              }
                              className="px-2 py-0.5 border border-[#DCDCDC] bg-white text-[#666666] hover:text-[#2D64B3]"
                            >
                              我也说一句
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* 动态追加楼层（9楼起，头像与头衔精确按角色映射，绝不撞脸！） */}
            {visibleDynamicFloors.map((reply) => {
              const isHost = reply.authorRole === 'host';
              return (
                <div
                  key={reply.id}
                  className="flex border-b border-[#E5E5E5] min-h-[155px]"
                >
                  <div className="w-[120px] sm:w-[130px] bg-[#FAFBFD] border-r border-[#F0F1F2] py-4 px-2 flex flex-col items-center relative shrink-0 select-none">
                    {isHost && (
                      <span className="absolute top-0 right-0 bg-[#3385FF] text-white text-[11px] px-1.5 py-0.2">
                        楼主
                      </span>
                    )}
                    <div className="w-[80px] h-[80px] p-[3px] bg-white border border-[#DCDCDC]">
                      <TiebaAvatar seed={reply.avatarSeed} />
                    </div>

                    <div className="mt-2 text-[12px] text-[#2D64B3] text-center break-all">
                      {reply.author}
                    </div>

                    <div className="mt-1.5 inline-flex items-center border border-[#E1C88E] bg-[#FFF8E5] text-[11px] leading-none">
                      <span className="px-1.5 py-0.5 text-[#7C5B12]">
                        {reply.levelTitle}
                      </span>
                      <span
                        className={`px-1 py-0.5 text-white font-bold tabular-nums ${
                          reply.level >= 10 ? 'bg-[#F39800]' : 'bg-[#5B9BD5]'
                        }`}
                      >
                        {reply.level}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 bg-white p-4 flex flex-col justify-between">
                    <div className="space-y-2.5 text-[14px] leading-[1.75] text-[#333333] whitespace-pre-line">
                      {reply.content}

                      {reply.attachmentType === 's1-nurse-note' && (
                        <div className="mt-2 border border-[#CCCCCC] bg-[#FBFBF9] p-3 text-[12px] font-simsun space-y-1.5 max-w-[540px]">
                          <div className="font-bold text-[#111111] border-b border-[#DDDDDD] pb-1">
                            【市一院安宁疗护病区 夜班护理交班本抄件 · 2026-12-15】
                          </div>
                          <p className="leading-[1.75] text-[#222222]">
                            12-15 22:05—23:30 14床林知微（女，77岁）出现短暂认知清醒，握自备破损上海牌旧表自诉“老朋友阿屿刚来床边坐了一阵，把1968年城南渡口、1974年灯塔补衣服及1982年厂里起火的事都从头跟他说了一遍，对方拿纸记下了，说往后去1974年见”。查当晚门禁无刷卡记录，东侧楼梯监控检修；夜班护工刘桂芳反映22时许有一穿浆洗挺括新灰布工装夹克之男青年（约28岁，眉眼清净平整，袖口黄铜新扣齐整）问14床位置，后在床旁挽袖倒温水时见两腕光洁未佩表饰，听患者说话时一再追问年份地名，反应似素不相识。12-16晨患者恢复重度糊涂，否认昨晚有人来过。
                          </p>
                        </div>
                      )}

                      {reply.attachmentType === 'oldmail-link' && (
                        <div className="pt-1 text-[13px]">
                          <span className="text-[#666666]">沧海电信96169老信箱迁转端：</span>
                          <a
                            href="#/mail"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#2D64B3] underline hover:text-[#1D4B8F]"
                          >
                            http://oldmail.canghai.net.cn/
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 text-right text-[12px] text-[#999999]">
                      <span>举报</span>
                      {reply.client && <span> | {reply.client}</span>}
                      <span> | {reply.floorNumber}楼</span>
                      <span> | {reply.timestamp}</span>
                      <span> | {reply.ip ?? 'IP属地:江苏'}</span>
                      <span> | </span>
                      <span className="text-[#2D64B3]">回复</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* 底部分页 */}
            <div className="bg-[#F7F8FA] border-b border-[#E5E5E5] h-[36px] px-4 flex items-center justify-between text-[12px] text-[#666666]">
              <span>
                <strong className="text-[#FF4838]">{totalPostsCount - 1}</strong> 回复贴，共 1 页
              </span>
              <span className="px-1.5 py-0.2 bg-[#3385FF] text-white font-bold">1</span>
            </div>

            {/* 纯正百度贴吧底部“发表回复”编辑器（零外挂下拉菜单、零工具栏假输入框！） */}
            <div id="tieba-reply-box" className="bg-[#F5F6F8] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-bold text-[#333333]">发表回复</span>
                {isSolved && (
                  <span className="text-[#888888]">
                    [楼主已进病房送老人最后一程，停止接收新线索核对]
                  </span>
                )}
              </div>

              <form onSubmit={handleSubmitForm} className="space-y-2.5">
                <div className="border border-[#DFDFDF] bg-white">
                  <div className="h-[30px] bg-[#FAFAFA] border-b border-[#EDEDED] px-2.5 flex items-center justify-between text-[12px] text-[#666666]">
                    <div className="flex items-center gap-3.5">
                      {['表情', '图片', '视频', '话题'].map((tool) => (
                        <button
                          key={tool}
                          type="button"
                          onClick={() => showToast(`游客免登录回帖暂不支持插入${tool}`)}
                          className="hover:text-[#3385FF]"
                        >
                          {tool}
                        </button>
                      ))}
                    </div>
                    <span className="text-[#999999] hidden sm:inline">
                      请遵守贴吧协议“七条底线”
                    </span>
                  </div>

                  <textarea
                    rows={4}
                    value={replyContent}
                    onChange={(e) => {
                      setReplyContent(e.target.value);
                      if (feedback) setFeedback(null);
                    }}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                        e.preventDefault();
                        doSubmitReply();
                      }
                    }}
                    placeholder="直接输入回帖内容（附上旧档网查到的 CH-XXXX-XXXXXX 馆藏档号方便楼主核对）……"
                    className="w-full p-2.5 text-[13px] text-[#333333] outline-none resize-none block"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="px-5 py-1.5 bg-[#3385FF] hover:bg-[#2B75E6] text-white text-[14px] font-bold"
                    >
                      发 表
                    </button>
                    <span className="text-[12px] text-[#999999]">Ctrl+Enter 快捷发表</span>
                  </div>

                  {feedback && (
                    <span
                      className={`text-[12px] ${
                        feedback.ok ? 'text-[#1E6B3B]' : 'text-[#CC2929]'
                      }`}
                    >
                      {feedback.text}
                    </span>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* 右侧 240px 贴吧边栏（在大屏 >=1024px 展示，窄分屏自动折叠杜绝挤压） */}
          <aside className="hidden lg:block w-[240px] bg-white p-3.5 space-y-5 text-[12px] shrink-0">
            <div className="border-b border-[#EDEDED] pb-4 space-y-2.5">
              <div className="font-bold text-[#333333]">我在贴吧</div>
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 border border-[#DCDCDC] p-0.5 bg-white shrink-0">
                  <TiebaAvatar seed="player" />
                </div>
                <div className="text-[#666666] leading-snug">
                  <div>未登录游客</div>
                  <div className="text-[#999999]">IP属地：江苏沧海</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => showToast('当前游客模式已允许直接回帖')}
                  className="flex-1 py-1 bg-[#3385FF] text-white text-center font-bold"
                >
                  登录
                </button>
                <button
                  type="button"
                  onClick={() => showToast('当前游客模式已允许直接回帖')}
                  className="flex-1 py-1 border border-[#DCDCDC] bg-[#F8F8F8] text-[#666666] text-center"
                >
                  注册
                </button>
              </div>
            </div>

            <div className="border-b border-[#EDEDED] pb-4 space-y-2">
              <div className="font-bold text-[#333333]">本吧信息</div>
              <div className="flex items-center gap-2">
                <span className="text-[#666666]">吧主：</span>
                <span className="text-[#2D64B3]">老城南看门爷</span>
                <span className="text-[#2D64B3]">沧海小灵通</span>
              </div>
              <div className="text-[#666666]">小吧主：共 8 人</div>
              <div className="text-[#666666]">会员名称：沧海街坊</div>
              <div className="bg-[#F7F8FA] border border-[#EBEBEB] p-2 text-[#666666] leading-relaxed">
                本吧严禁房产中介刷屏、黑车拼车广告及无根据筹款帖，违者永封。
              </div>
            </div>

            <div className="border-b border-[#EDEDED] pb-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#333333]">沧海吧热议榜</span>
                <span className="text-[#999999]">实时</span>
              </div>
              <ul className="space-y-2">
                {HOT_TOPICS.map((item) => (
                  <li key={item.rank} className="flex items-start justify-between gap-1.5">
                    <button
                      type="button"
                      onClick={() => showToast(`热议帖《${item.title}》与当前寻人无关`)}
                      className="text-left flex items-start gap-1.5 group min-w-0"
                    >
                      <span
                        className={`w-4 h-4 inline-flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5 ${
                          item.rank <= 3
                            ? 'bg-[#FF6838] text-white'
                            : 'bg-[#EDEDED] text-[#666666]'
                        }`}
                      >
                        {item.rank}
                      </span>
                      <span className="text-[#333333] group-hover:text-[#2D64B3] group-hover:underline line-clamp-1">
                        {item.title}
                      </span>
                    </button>
                    <span className="text-[#999999] tabular-nums shrink-0">{item.hot}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-[#EAEAEA] bg-[#FAFAFA] p-2.5 space-y-1 text-[#888888]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#555555]">城南老街便民开锁疏通</span>
                <span className="px-1 border border-[#DDDDDD] text-[10px]">广告</span>
              </div>
              <p className="leading-normal">
                二十年老店 换防盗门锁芯、通下水道、修煤气灶 随叫随到
              </p>
            </div>
          </aside>
        </div>

        <footer className="mt-6 text-center text-[12px] text-[#999999] space-y-1">
          <div>
            ©2026 Baidu 使用贴吧前必读 | 贴吧协议 | 隐私政策 | 吧主制度 | 意见反馈 | 网络谣言警示
          </div>
          <div>
            <span>信息网络传播视听节目许可证 0110516 | 京ICP证030173号-1</span>
            {(state.dynamicReplies.length > 0 || state.mailUnlocked) && (
              <>
                <span> | </span>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('清空本地浏览与回帖状态重新开始？')) {
                      resetAllProgress();
                    }
                  }}
                  className="text-[#AAAAAA] hover:text-[#666666]"
                >
                  清除本地会话缓存
                </button>
              </>
            )}
          </div>
        </footer>
      </div>

      {lightboxImg && (
        <ImageLightbox
          src={lightboxImg.src}
          alt={lightboxImg.alt}
          onClose={() => setLightboxImg(null)}
        />
      )}
    </div>
  );
};
