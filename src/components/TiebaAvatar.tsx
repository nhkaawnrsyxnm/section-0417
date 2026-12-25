import React from 'react';
import { TiebaAvatarKey } from '../types/schema';

interface TiebaAvatarProps {
  seed: TiebaAvatarKey;
}

/**
 * 10 款差异化贴吧用户复古矢量/像素风头像（彻底告别清一色单字色块模板感）
 */
export const TiebaAvatar: React.FC<TiebaAvatarProps> = ({ seed }) => {
  switch (seed) {
    case 'xiaoman':
      // 小满：深夜医院走廊窗框与纸鹤/月亮默认清冷头像
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#28384C" />
          <rect x="14" y="12" width="52" height="56" fill="#3B5370" stroke="#DCE6F2" strokeWidth="2" />
          <line x1="40" y1="12" x2="40" y2="68" stroke="#DCE6F2" strokeWidth="2" />
          <line x1="14" y1="42" x2="66" y2="42" stroke="#DCE6F2" strokeWidth="2" />
          <circle cx="53" cy="25" r="6" fill="#F4E7B8" />
          <rect x="20" y="54" width="14" height="12" fill="#223042" />
        </svg>
      );

    case 'angler':
      // 夜钓空军总司令：夜水波纹与亮橙夜光浮漂
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#102536" />
          <path d="M0 54 Q20 50 40 54 T80 54 V80 H0 Z" fill="#193B54" />
          <line x1="40" y1="12" x2="40" y2="64" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="38" y="14" width="4" height="14" fill="#FF5722" />
          <ellipse cx="40" cy="44" rx="5" ry="9" fill="#E2E8F0" />
          <path d="M24 58 H56" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>
      );

    case 'watchmaker':
      // 钟表摊老吴：黄铜擒纵齿轮与指针表盘
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#4A3B2C" />
          <circle cx="40" cy="40" r="25" fill="#F3EAD8" stroke="#C59B57" strokeWidth="4" />
          <circle cx="40" cy="40" r="3" fill="#2B2118" />
          <line x1="40" y1="40" x2="40" y2="22" stroke="#2B2118" strokeWidth="2.5" />
          <line x1="40" y1="40" x2="54" y2="45" stroke="#8C2D19" strokeWidth="2" />
        </svg>
      );

    case 'noodles':
      // 南门炒面加蛋：红白夜市碗与煎蛋筷子
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#6E2C1E" />
          <path d="M16 42 H64 L56 64 H24 Z" fill="#F5F2EB" />
          <rect x="20" y="46" width="40" height="3" fill="#C0392B" />
          <ellipse cx="40" cy="39" rx="16" ry="6" fill="#E6B86A" />
          <circle cx="42" cy="38" r="5" fill="#FFFFFF" />
          <circle cx="42" cy="38" r="2.5" fill="#F39C12" />
          <line x1="22" y1="22" x2="62" y2="30" stroke="#D5B895" strokeWidth="2.5" />
        </svg>
      );

    case 'darkroom':
      // 胶片暗房狗：135 黑黄胶卷暗盒与齿孔
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#23272A" />
          <rect x="22" y="18" width="28" height="46" fill="#D99B26" stroke="#111111" strokeWidth="2" />
          <rect x="30" y="13" width="12" height="5" fill="#888888" />
          <rect x="22" y="28" width="28" height="16" fill="#181A1C" />
          <rect x="50" y="26" width="16" height="28" fill="#3A3F45" />
          <rect x="53" y="29" width="3" height="3" fill="#E5E7EB" />
          <rect x="59" y="29" width="3" height="3" fill="#E5E7EB" />
          <rect x="53" y="48" width="3" height="3" fill="#E5E7EB" />
          <rect x="59" y="48" width="3" height="3" fill="#E5E7EB" />
        </svg>
      );

    case 'wind':
      // 拆迁办等风来：老筒子楼红砖墙与屋顶电视天线
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#CED9E5" />
          <line x1="42" y1="12" x2="42" y2="36" stroke="#475569" strokeWidth="2" />
          <line x1="30" y1="18" x2="54" y2="18" stroke="#475569" strokeWidth="1.8" />
          <line x1="34" y1="25" x2="50" y2="25" stroke="#475569" strokeWidth="1.8" />
          <rect x="18" y="36" width="46" height="44" fill="#9E4B3B" />
          <rect x="25" y="44" width="10" height="12" fill="#E2E8F0" />
          <rect x="46" y="44" width="10" height="12" fill="#E2E8F0" />
        </svg>
      );

    case 'librarian':
      // 市图编目临时工：图书馆藏书索书号标签卡（K29 地方志）
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#EFEAD8" />
          <rect x="10" y="16" width="60" height="48" fill="#FFFFFF" stroke="#1E4D7B" strokeWidth="2.5" />
          <rect x="10" y="16" width="60" height="12" fill="#1E4D7B" />
          <text x="40" y="44" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1E3A5F" fontFamily="monospace">
            K295.3
          </text>
          <line x1="18" y1="53" x2="62" y2="53" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      );

    case 'bookstall':
      // 城南旧书摊：三册线装旧书堆叠（独立头像，绝不与市图临时工撞脸）
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#DDD5C7" />
          <rect x="14" y="50" width="52" height="12" fill="#36536E" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="18" y="38" width="46" height="12" fill="#7A4B3A" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="16" y="26" width="48" height="12" fill="#4E6B58" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="22" y="29" width="12" height="6" fill="#F5EFE6" />
        </svg>
      );

    case 'security':
      // 人民路保安：深蓝执勤帽徽简图
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#1F3247" />
          <path d="M40 18 L58 26 V42 C58 53 40 62 40 62 C40 62 22 53 22 42 V26 Z" fill="#2E5077" stroke="#EAB308" strokeWidth="2.5" />
          <polygon points="40,28 43,36 51,36 45,41 47,49 40,44 33,49 35,41 29,36 37,36" fill="#FACC15" />
        </svg>
      );

    case 'player':
    default:
      // 匿名玩家：经典贴吧 CRT 显示器像素笑脸默认头像
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full block">
          <rect width="80" height="80" fill="#DCE6EE" />
          <rect x="16" y="16" width="48" height="36" fill="#334155" stroke="#64748B" strokeWidth="3" />
          <rect x="21" y="21" width="38" height="26" fill="#E0F2FE" />
          <rect x="30" y="29" width="4" height="5" fill="#1E293B" />
          <rect x="46" y="29" width="4" height="5" fill="#1E293B" />
          <path d="M31 39 Q40 44 49 39" stroke="#1E293B" strokeWidth="2.2" fill="none" />
          <rect x="33" y="52" width="14" height="6" fill="#64748B" />
          <rect x="24" y="58" width="32" height="4" fill="#475569" />
        </svg>
      );
  }
};
