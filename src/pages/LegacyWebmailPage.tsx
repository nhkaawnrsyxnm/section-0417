import React, { useEffect, useMemo, useState } from 'react';
import {
  buildWebmailLetters,
  renderWebmailPrintoutCanvas,
} from '../engine/canvasReport';
import {
  RecoveryValidationResult,
  SecurityQuestionAnswers,
  verifyWebmailSecurityAnswers,
} from '../engine/mailRecoveryValidator';
import {
  markMailItemRead,
  markWebmailUnlocked,
  notifyTiebaFromWebmail,
  useGameState,
} from '../store/syncStore';

type MailMode = 'login' | 'recover' | 'mailbox';
type FolderKey = 'inbox' | 'drafts' | 'sent' | 'trash';

interface MailItem {
  id: string;
  folder: FolderKey;
  from: string;
  to: string;
  subject: string;
  date: string;
  size: string;
  rawHeaders: string;
  paragraphs: string[];
  overwriteDivider?: string;
  postOverwriteParagraphs?: string[];
  highlightPostOverwriteIndex?: number;
}

export const LegacyWebmailPage: React.FC = () => {
  const state = useGameState();

  const [mode, setMode] = useState<MailMode>(() =>
    state.mailUnlocked ? 'mailbox' : 'login'
  );
  // 严禁预填 ayu0417，必须由玩家自己从 1958 报纸上抄入！
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [navNotice, setNavNotice] = useState<string | null>(null);

  const [answers, setAnswers] = useState<SecurityQuestionAnswers>({
    firstMeetYearMonth: '',
    watchBrokenPlace: '',
    cuffBurnYear: '',
    cuffMendYear: '',
    buttonLostPlace: '',
  });
  const [recoveryResult, setRecoveryResult] = useState<RecoveryValidationResult | null>(
    null
  );

  const [activeFolder, setActiveFolder] = useState<FolderKey>('inbox');
  const [openedMailId, setOpenedMailId] = useState<string | null>(null);
  const [showRawHeaders, setShowRawHeaders] = useState(false);
  const [printPreviewUrl, setPrintPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    document.title = '沧海电信 96169 公众免费邮局 - WebMail v2.18 (oldmail.canghai.net.cn)';
  }, []);

  useEffect(() => {
    if (state.mailUnlocked && mode === 'login') {
      setMode('mailbox');
    }
  }, [state.mailUnlocked, mode]);

  const lettersBundle = useMemo(
    () => buildWebmailLetters(state.searchHistory, state.mailUnlockedAtIso),
    [state.searchHistory, state.mailUnlockedAtIso]
  );

  const allMails: MailItem[] = useMemo(
    () => [
      {
        id: 'mail_shutdown_2026',
        folder: 'inbox',
        from: 'admin@canghai.net.cn (系统通知)',
        to: 'all_users@canghai.net.cn',
        subject: '【最后催告】@canghai.net.cn 拨号信箱定于12月31日停服清库',
        date: '2026-12-01 09:00',
        size: '2 KB',
        rawHeaders: [
          'Return-Path: <admin@canghai.net.cn>',
          'Received: from mailgw01.canghai.net.cn (127.0.0.1) by oldmail.canghai.net.cn; Tue, 01 Dec 2026 09:00:02 +0800',
          'From: "Canghai Telecom Admin" <admin@canghai.net.cn>',
          'To: <all_users@canghai.net.cn>',
          'MIME-Version: 1.0 (Charset=GB2312)',
        ].join('\n'),
        paragraphs: [
          '致全体原 96169 沧海热线电子信箱用户：',
          '因旧版窄带邮件存储阵列老化退网，本系统（oldmail.canghai.net.cn）将于 2026年12月31日24:00 正式断电下线并物理擦除磁盘扇区。如需留存往年信件或草稿，请使用浏览器打印存根功能自行备份。',
          '中国电信集团沧海市电信分公司 运维部',
        ],
      },
      {
        id: 'mail_grandma_2014',
        folder: 'inbox',
        from: 'lin_zw1949@canghai.net.cn (林知微)',
        to: 'ayu0417@canghai.net.cn',
        subject: '趁今天还记事给你留封信',
        date: '2014-08-03 15:17',
        size: '4 KB',
        rawHeaders: [
          'Return-Path: <lin_zw1949@canghai.net.cn>',
          'Received: from adsl-cn-218-2-144-31.canghai.net.cn ([218.2.144.31])',
          '        by mail.canghai.net.cn (Canghai-SMTPD 2.18) with ESMTP id M20140803151704',
          '        for <ayu0417@canghai.net.cn>; Sun, 03 Aug 2014 15:17:04 +0800',
          'Message-ID: <001701cfaf04$8b2e1100$1f9002da@shuminpc>',
          'From: "林知微" <lin_zw1949@canghai.net.cn>',
          'To: <ayu0417@canghai.net.cn>',
          'X-Mailer: Microsoft Outlook Express 6.00.2900.5512',
          'X-Delivery-Note: Recipient mailbox idle since 2003-10-14 17:42:03',
        ].join('\n'),
        paragraphs: lettersBundle.grandma2014Body,
      },
      {
        id: 'mail_welcome_2003',
        folder: 'inbox',
        from: 'postmaster@canghai.net.cn (邮局管理员)',
        to: 'ayu0417@canghai.net.cn',
        subject: '欢迎注册沧海电信 96169 公众免费电子信箱',
        date: '2003-10-14 17:26',
        size: '2 KB',
        rawHeaders: [
          'Return-Path: <postmaster@canghai.net.cn>',
          'Received: by mail.canghai.net.cn (Local-Spool); Tue, 14 Oct 2003 17:26:12 +0800',
          'X-Reg-Client-IP: 61.155.14.89 (Canghai-Chengxi-Netbar-Line)',
        ].join('\n'),
        paragraphs: [
          '尊敬的沧海热线用户 ayu0417：',
          '欢迎您注册使用沧海市电信局 96169 公众免费电子信箱！您的标准信箱配额为 5MB，支持 Web 方式及 POP3 (pop.canghai.net.cn) 收发信件。',
          '请妥善记牢您开户时填写的四项密码保护问题，遗忘密码时可凭密保答案自助核验进入信箱。',
        ],
      },
      {
        id: 'mail_ayu_draft_2003',
        folder: 'drafts',
        from: 'ayu0417@canghai.net.cn',
        to: '（草稿自动保存 · 未填写收件地址）',
        subject: '留给 2026 年 12 月帮知微查完旧档的人',
        date: '2003-10-14 17:41',
        size: '5 KB',
        rawHeaders: [
          'X-Spool-Status: DRAFT_AUTOSAVE (Folder: /var/spool/canghai/a/ayu0417/drafts/01.msg)',
          'X-Draft-Created: Tue, 14 Oct 2003 17:41:52 +0800',
          'X-Client-IP: 61.155.14.89 [Canghai-Chengxi-Netbar-ADSL]',
          'X-Sector-Overwrite: 0000-00-00 04:17:00 [Transport: NON-GATEWAY / Source-IP: 0.0.0.0 / CRC32: VALID]',
        ].join('\n'),
        paragraphs: lettersBundle.ayu2003DraftPart1,
        overwriteDivider: lettersBundle.ayuOverwriteDivider,
        postOverwriteParagraphs: lettersBundle.ayu2003DraftPart2,
        highlightPostOverwriteIndex: 1,
      },
    ],
    [lettersBundle]
  );

  const normalizeAccount = (raw: string) =>
    raw.trim().toLowerCase().replace(/@canghai\.net\.cn$/, '');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setNavNotice(null);
    const acc = normalizeAccount(username);
    if (!acc) {
      setLoginError('系统提示：请输入信箱帐号名。');
      return;
    }
    if (acc === 'lin_zw1949') {
      setLoginError(
        '系统提示：帐号 lin_zw1949@canghai.net.cn 登录密码错误，且开户时未登记自定义密码提示问题（最后一次发信活动记录：2014-08-03 15:17）。'
      );
      return;
    }
    if (acc !== 'ayu0417') {
      setLoginError(
        `系统提示：历史库中不存在帐号 ${acc}@canghai.net.cn（长期空置无信件帐号已于2012年批量销户）。`
      );
      return;
    }
    setLoginError(
      '系统拒绝：登录密码错误！该信箱自 2003-10-14 17:42 起已连续 23 年未登录，如遗忘原密码请点击【忘记密码？凭密码保护问题找回】。'
    );
  };

  const handleGoRecover = () => {
    setNavNotice(null);
    const acc = normalizeAccount(username);
    if (!acc) {
      setLoginError('系统提示：请先在“信箱帐号”栏输入需要找回的用户名，再点击密保找回。');
      return;
    }
    if (acc === 'lin_zw1949') {
      setLoginError(
        '系统提示：帐号 lin_zw1949@canghai.net.cn 未登记密码保护问题，无法在线找回。'
      );
      return;
    }
    if (acc !== 'ayu0417') {
      setLoginError(`系统提示：未检索到帐号 ${acc}@canghai.net.cn 的预留密保记录。`);
      return;
    }
    setUsername('ayu0417');
    setLoginError(null);
    setMode('recover');
  };

  const handleVerifySecurity = (e: React.FormEvent) => {
    e.preventDefault();
    setNavNotice(null);
    const res = verifyWebmailSecurityAnswers(answers);
    setRecoveryResult(res);
    if (res.ok) {
      markWebmailUnlocked();
      setMode('mailbox');
      setActiveFolder('inbox');
      setOpenedMailId(null);
    }
  };

  const handleOpenMail = (mail: MailItem) => {
    setNavNotice(null);
    setShowRawHeaders(false);
    setOpenedMailId(mail.id);
    markMailItemRead(mail.id);
  };

  const handlePrintExport = () => {
    notifyTiebaFromWebmail();
    const url = renderWebmailPrintoutCanvas({
      searchHistory: state.searchHistory,
      unlockedAtIso: state.mailUnlockedAtIso,
    });
    setPrintPreviewUrl(url);
    const link = document.createElement('a');
    link.href = url;
    link.download = '沧海电信96169老邮局_信件打印存根_ayu0417.png';
    link.click();
  };

  const folderMails = allMails.filter((m) => m.folder === activeFolder);
  const openedMail = openedMailId
    ? allMails.find((m) => m.id === openedMailId) ?? null
    : null;
  const unreadInboxCount = allMails.filter(
    (m) => m.folder === 'inbox' && !state.readMailIds.includes(m.id)
  ).length;
  const bothCoreRead =
    state.readMailIds.includes('mail_grandma_2014') &&
    state.readMailIds.includes('mail_ayu_draft_2003');

  return (
    <div className="min-h-screen bg-[#DCE2E2] text-black font-simsun text-[12px] py-4 px-2 overflow-x-auto">
      <div className="w-[780px] mx-auto bg-white border border-[#666666]">
        {/* 顶部 2026 停服清库红字通告条 */}
        <div className="bg-[#FFF0F0] border-b border-[#CC0000] px-3 py-1.5 text-[12px] text-[#990000] leading-[1.6]">
          <strong>【停服清库公告】</strong>
          因城域窄带邮件服务器退网，原沧海邮电 96169 免费个人信箱（
          <span className="font-mono">@canghai.net.cn</span>）定于{' '}
          <strong>2026年12月31日24:00</strong>{' '}
          永久关停并销毁磁盘数据。请老用户尽快登录或凭开户密保问题找回备份信件。
        </div>

        {/* 2002 电信深青绿顶栏（纯正年代导航，严禁换行与乱入贴吧链接） */}
        <div className="bg-[#005757] text-white px-3.5 py-2.5 border-b-2 border-[#003333] flex items-end justify-between gap-4">
          <div className="shrink-0">
            <div className="text-[19px] font-bold tracking-[0.08em]">
              沧海电信 · 96169 公众免费邮局
            </div>
            <div className="text-[11px] text-[#B8D8D8] font-mono mt-0.5">
              Canghai Telecom WebMail System v2.18 (http://oldmail.canghai.net.cn)
            </div>
          </div>
          <div className="text-[12px] text-[#D9EFEF] flex items-center gap-2 whitespace-nowrap shrink-0">
            {['电信首页', '169资费', '反垃圾公约', '邮局帮助'].map((item, idx, arr) => (
              <React.Fragment key={item}>
                <button
                  type="button"
                  onClick={() =>
                    setNavNotice(`系统提示：静态栏目“${item}”在停服迁转期内已下线。`)
                  }
                  className="underline hover:text-white"
                >
                  {item}
                </button>
                {idx < arr.length - 1 && <span>|</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        {navNotice && (
          <div className="m-2.5 px-3 py-1 bg-[#FFFFE1] border border-[#808080] flex items-center justify-between">
            <span>{navNotice}</span>
            <button
              type="button"
              onClick={() => setNavNotice(null)}
              className="legacy-link"
            >
              [关闭]
            </button>
          </div>
        )}

        {/* ==================== 视图 1：老邮局登录首屏 ==================== */}
        {mode === 'login' && (
          <div className="p-3 grid grid-cols-12 gap-3">
            <div className="col-span-5 border border-[#99AAAA] bg-[#F2F7F7] p-3 space-y-2.5 leading-[1.7]">
              <div className="font-bold text-[#004D4D] border-b border-[#B5C6C6] pb-1">
                ★ 沧海96169免费信箱功能特点
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[#333333]">
                <li>5MB 标准存储空间，单封附件最大支持 1.5MB</li>
                <li>支持 Outlook Express (POP3 / SMTP) 收发</li>
                <li>内置瑞星邮件网关杀毒，自动过滤蠕虫附件</li>
                <li>无手机号码捆绑，凭开户预留密保问题自助找回</li>
              </ul>
              <div className="border-t border-dotted border-[#99AAAA] pt-2 text-[#555555]">
                <div>POP3主机：pop.canghai.net.cn</div>
                <div>SMTP主机：smtp.canghai.net.cn</div>
                <div>24小时障碍申告：10000 / 96169</div>
              </div>
            </div>

            <div className="col-span-7 border border-[#808080] bg-[#FBFBFB] p-4">
              <div className="font-bold text-[14px] text-[#003333] pb-2 border-b border-[#CCCCCC]">
                老用户信箱迁转登录
              </div>

              <form onSubmit={handleLoginSubmit} className="mt-4 space-y-3">
                <div className="flex items-center">
                  <label htmlFor="mail-user" className="w-[74px] font-bold">
                    信箱帐号：
                  </label>
                  <input
                    id="mail-user"
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setLoginError(null);
                    }}
                    placeholder="输入信箱用户名"
                    className="win2k-input w-[160px] font-mono"
                  />
                  <span className="ml-1.5 font-mono text-[#333333]">@canghai.net.cn</span>
                </div>

                <div className="flex items-center">
                  <label htmlFor="mail-pass" className="w-[74px] font-bold">
                    登录密码：
                  </label>
                  <input
                    id="mail-pass"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setLoginError(null);
                    }}
                    placeholder="输入原拨号信箱密码"
                    className="win2k-input w-[160px]"
                  />
                </div>

                <div className="pl-[74px] flex flex-wrap items-center gap-2 pt-1">
                  <button type="submit" className="win2k-btn font-bold">
                    登 录 信 箱
                  </button>
                  <button
                    type="button"
                    onClick={handleGoRecover}
                    className="win2k-btn text-[#003366]"
                  >
                    忘记密码？凭密码保护问题找回
                  </button>
                </div>

                {loginError && (
                  <div className="mt-3 p-2.5 bg-[#FFF2F0] border border-[#CC6666] text-[#990000] leading-[1.65]">
                    {loginError}
                  </div>
                )}
              </form>
            </div>
          </div>
        )}

        {/* ==================== 视图 2：2003 无手机时代密保问题找回页 ==================== */}
        {mode === 'recover' && (
          <div className="p-4 space-y-3">
            <div className="bg-[#E8F1F1] border border-[#809999] px-3 py-2 flex items-center justify-between">
              <div className="font-bold text-[13px] text-[#003333]">
                自助找回信箱 &gt;&gt; 核验开户预留密码保护问题
              </div>
              <button
                type="button"
                onClick={() => {
                  setNavNotice(null);
                  setMode('login');
                }}
                className="legacy-link"
              >
                [返回登录首屏]
              </button>
            </div>

            <table className="w-full border-collapse border border-[#808080] text-[12px]">
              <tbody>
                <tr className="bg-[#F5F5F5]">
                  <th className="border border-[#808080] px-2.5 py-1.5 w-[110px] text-left">
                    申请找回帐号
                  </th>
                  <td className="border border-[#808080] px-2.5 py-1.5 font-mono font-bold text-[#003366]">
                    ayu0417@canghai.net.cn
                  </td>
                  <th className="border border-[#808080] px-2.5 py-1.5 w-[100px] text-left">
                    开户登记时间
                  </th>
                  <td className="border border-[#808080] px-2.5 py-1.5 font-mono">
                    2003-10-14 17:26:11
                  </td>
                </tr>
                <tr>
                  <th className="border border-[#808080] bg-[#F5F5F5] px-2.5 py-1.5 text-left">
                    注册人自留备注
                  </th>
                  <td colSpan={3} className="border border-[#808080] px-2.5 py-1.5 text-[#333333]">
                    “按我自己这三十天走过的先后算，别按日历上印的年份算。”
                  </td>
                </tr>
              </tbody>
            </table>

            <form onSubmit={handleVerifySecurity} className="space-y-3">
              <table className="w-full border-collapse border border-[#808080] text-[12px]">
                <thead>
                  <tr className="bg-[#DCE8E8]">
                    <th
                      colSpan={2}
                      className="border border-[#808080] px-3 py-1.5 text-left text-[#003333]"
                    >
                      请填写开户预留的 4 项自定义密码保护问题答案：
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#808080] bg-[#F9F9F9] px-3 py-2.5 w-[400px] leading-[1.65] align-top">
                      <strong>问题一：</strong>
                      <br />
                      我这三十天里的第一天，是在哪一年哪一月见到你的？
                    </td>
                    <td className="border border-[#808080] px-3 py-2.5 align-top space-y-1">
                      <input
                        type="text"
                        value={answers.firstMeetYearMonth}
                        onChange={(e) =>
                          setAnswers((p) => ({ ...p, firstMeetYearMonth: e.target.value }))
                        }
                        placeholder="按 YYYY-MM 格式填写"
                        className="win2k-input w-[230px]"
                      />
                      {recoveryResult?.fieldErrors.firstMeetYearMonth && (
                        <div className="text-[#CC0000] font-mono text-[11px]">
                          {recoveryResult.fieldErrors.firstMeetYearMonth}
                        </div>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="border border-[#808080] bg-[#F9F9F9] px-3 py-2.5 leading-[1.65] align-top">
                      <strong>问题二：</strong>
                      <br />
                      左腕上那块上海牌 1120 机械表，是在哪处地点撞停在 04:17 的？
                    </td>
                    <td className="border border-[#808080] px-3 py-2.5 align-top space-y-1">
                      <input
                        type="text"
                        value={answers.watchBrokenPlace}
                        onChange={(e) =>
                          setAnswers((p) => ({ ...p, watchBrokenPlace: e.target.value }))
                        }
                        placeholder="填写具体地点名称"
                        className="win2k-input w-[230px]"
                      />
                      {recoveryResult?.fieldErrors.watchBrokenPlace && (
                        <div className="text-[#CC0000] font-mono text-[11px]">
                          {recoveryResult.fieldErrors.watchBrokenPlace}
                        </div>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="border border-[#808080] bg-[#F9F9F9] px-3 py-2.5 leading-[1.65] align-top">
                      <strong>问题三：</strong>
                      <br />
                      灰夹克右袖口那处破口，先是在哪一年被火烧焦、隔了些日子又是在哪一年借藏青棉线打上十字补丁的？
                    </td>
                    <td className="border border-[#808080] px-3 py-2.5 align-top space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>先：</span>
                        <input
                          type="text"
                          maxLength={4}
                          value={answers.cuffBurnYear}
                          onChange={(e) =>
                            setAnswers((p) => ({ ...p, cuffBurnYear: e.target.value }))
                          }
                          placeholder="YYYY"
                          className="win2k-input w-[68px] font-mono text-center"
                        />
                        <span>年 → 后：</span>
                        <input
                          type="text"
                          maxLength={4}
                          value={answers.cuffMendYear}
                          onChange={(e) =>
                            setAnswers((p) => ({ ...p, cuffMendYear: e.target.value }))
                          }
                          placeholder="YYYY"
                          className="win2k-input w-[68px] font-mono text-center"
                        />
                        <span>年</span>
                      </div>
                      {recoveryResult?.fieldErrors.cuffOrder && (
                        <div className="text-[#CC0000] font-mono text-[11px]">
                          {recoveryResult.fieldErrors.cuffOrder}
                        </div>
                      )}
                    </td>
                  </tr>

                  <tr>
                    <td className="border border-[#808080] bg-[#F9F9F9] px-3 py-2.5 leading-[1.65] align-top">
                      <strong>问题四：</strong>
                      <br />
                      2003年10月14日 16:17 同一分钟，第二十六天的我在哪家单位弄丢了右袖口那颗黄铜扣？
                    </td>
                    <td className="border border-[#808080] px-3 py-2.5 align-top space-y-1">
                      <input
                        type="text"
                        value={answers.buttonLostPlace}
                        onChange={(e) =>
                          setAnswers((p) => ({ ...p, buttonLostPlace: e.target.value }))
                        }
                        placeholder="填写单位或场地名称"
                        className="win2k-input w-[230px]"
                      />
                      {recoveryResult?.fieldErrors.buttonLostPlace && (
                        <div className="text-[#CC0000] font-mono text-[11px]">
                          {recoveryResult.fieldErrors.buttonLostPlace}
                        </div>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[#666666] font-mono text-[11px]">
                  Canghai-Auth-CGI/2.18 (Client Session Active)
                </span>
                <button type="submit" className="win2k-btn font-bold px-4 py-1">
                  提交密保核验并进入信箱
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==================== 视图 3：尘封 23 年的电信老邮箱内部 ==================== */}
        {mode === 'mailbox' && (
          <div>
            <div className="bg-[#E6EFEF] border-b border-[#808080] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <div>
                当前帐号：<strong className="font-mono">ayu0417@canghai.net.cn</strong>
                <span className="mx-2 text-[#888888]">|</span>
                上次登录：<span className="font-mono">2003-10-14 17:42</span>
                <span className="mx-2 text-[#888888]">|</span>
                本次会话：<span className="font-mono">{lettersBundle.loginTimeFormatted}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNavNotice(null);
                  setMode('recover');
                }}
                className="legacy-link"
              >
                [密保记录]
              </button>
            </div>

            <div className="grid grid-cols-12 min-h-[480px]">
              {/* 左侧目录树（无人工黄色引导条，仅靠未读数与(1)数字吸引自然探索） */}
              <div className="col-span-3 border-r border-[#808080] bg-[#F2F6F6] p-2.5 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="font-bold text-[#004D4D] pb-1 border-b border-[#B8CCCC]">
                    本地信箱夹
                  </div>

                  {(
                    [
                      {
                        key: 'inbox' as FolderKey,
                        label: '收件箱 (3)',
                        badge: unreadInboxCount > 0 ? `${unreadInboxCount}未读` : '',
                      },
                      {
                        key: 'drafts' as FolderKey,
                        label: '草稿箱 (1)',
                        badge: !state.readMailIds.includes('mail_ayu_draft_2003')
                          ? '1存稿'
                          : '',
                      },
                      { key: 'sent' as FolderKey, label: '已发送 (0)', badge: '' },
                      { key: 'trash' as FolderKey, label: '废件箱 (0)', badge: '' },
                    ] as const
                  ).map((fd) => (
                    <button
                      key={fd.key}
                      type="button"
                      onClick={() => {
                        setNavNotice(null);
                        setActiveFolder(fd.key);
                        setOpenedMailId(null);
                      }}
                      className={`w-full text-left px-2 py-1 border flex items-center justify-between whitespace-nowrap ${
                        activeFolder === fd.key
                          ? 'bg-white border-[#005757] font-bold text-[#003333]'
                          : 'border-transparent hover:underline text-[#0000EE]'
                      }`}
                    >
                      <span>{fd.label}</span>
                      {fd.badge && (
                        <span className="text-[11px] text-[#CC0000] font-normal">
                          [{fd.badge}]
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="border-t border-[#B8CCCC] pt-2.5 space-y-1 text-[11px] text-[#444444]">
                  <div>空间：130 KB / 5120 KB</div>
                  <div className="w-full h-[10px] border border-[#666666] bg-white p-[1px]">
                    <div className="h-full bg-[#006666]" style={{ width: '4%' }} />
                  </div>
                  <div className="text-[#990000]">12-31 24:00 停服销库</div>
                </div>
              </div>

              {/* 右侧邮件列表或读信窗口 */}
              <div className="col-span-9 p-3 bg-white">
                {!openedMail ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between pb-1 border-b border-[#CCCCCC]">
                      <span className="font-bold text-[13px] text-[#003333]">
                        {activeFolder === 'inbox' && '收件箱（共 3 封）'}
                        {activeFolder === 'drafts' && '草稿箱（共 1 封）'}
                        {activeFolder === 'sent' && '已发送邮件（0 封）'}
                        {activeFolder === 'trash' && '废件箱（0 封）'}
                      </span>
                      {bothCoreRead && (
                        <button
                          type="button"
                          onClick={handlePrintExport}
                          className="win2k-btn"
                        >
                          打印备份信件存根 (.png)
                        </button>
                      )}
                    </div>

                    <table className="w-full border-collapse border border-[#808080] text-[12px]">
                      <thead>
                        <tr className="bg-[#E4ECEC]">
                          <th className="border border-[#808080] px-1.5 py-1.5 w-[54px] text-center whitespace-nowrap">
                            状态
                          </th>
                          <th className="border border-[#808080] px-2 py-1.5 w-[188px] text-left">
                            {activeFolder === 'drafts' ? '存稿帐号' : '发件人'}
                          </th>
                          <th className="border border-[#808080] px-2 py-1.5 text-left">
                            主题
                          </th>
                          <th className="border border-[#808080] px-1.5 py-1.5 w-[108px] text-center whitespace-nowrap">
                            时间
                          </th>
                          <th className="border border-[#808080] px-1.5 py-1.5 w-[44px] text-right whitespace-nowrap">
                            大小
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {folderMails.length === 0 ? (
                          <tr>
                            <td
                              colSpan={5}
                              className="border border-[#808080] p-8 text-center text-[#666666]"
                            >
                              该文件夹为空。
                            </td>
                          </tr>
                        ) : (
                          folderMails.map((m) => {
                            const isRead = state.readMailIds.includes(m.id);
                            return (
                              <tr
                                key={m.id}
                                className={
                                  !isRead ? 'bg-[#FFFFF0] font-bold' : 'bg-white'
                                }
                              >
                                <td className="border border-[#808080] px-1.5 py-2 text-center whitespace-nowrap">
                                  {m.folder === 'drafts' ? (
                                    <span className="text-[#993300]">[草稿]</span>
                                  ) : !isRead ? (
                                    <span className="text-[#CC0000]">[未读]</span>
                                  ) : (
                                    <span className="text-[#666666]">[已读]</span>
                                  )}
                                </td>
                                <td className="border border-[#808080] px-2 py-2 text-[11.5px] break-all">
                                  {m.from}
                                </td>
                                <td className="border border-[#808080] px-2 py-2">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenMail(m)}
                                    className="legacy-link text-left"
                                  >
                                    {m.subject}
                                  </button>
                                </td>
                                <td className="border border-[#808080] px-1.5 py-2 text-center font-mono text-[11px] whitespace-nowrap">
                                  {m.date}
                                </td>
                                <td className="border border-[#808080] px-1.5 py-2 text-right font-mono text-[11px] whitespace-nowrap">
                                  {m.size}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  /* 读信视图（含 RFC 822 完整原始信头开关！） */
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#EFEFEF] border border-[#808080] px-2.5 py-1.5">
                      <button
                        type="button"
                        onClick={() => setOpenedMailId(null)}
                        className="win2k-btn"
                      >
                        &lt;&lt; 返回列表
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setShowRawHeaders((v) => !v)}
                          className="win2k-btn"
                        >
                          {showRawHeaders ? '隐藏原始信头' : '显示完整信头 (Headers)'}
                        </button>
                        {bothCoreRead && (
                          <button
                            type="button"
                            onClick={handlePrintExport}
                            className="win2k-btn font-bold"
                          >
                            打印/导出信件存根 (.png)
                          </button>
                        )}
                      </div>
                    </div>

                    {showRawHeaders && (
                      <pre className="bg-[#F4F4F0] border border-[#808080] p-2.5 text-[11px] font-mono text-[#222222] leading-[1.55] whitespace-pre-wrap overflow-x-auto">
                        {openedMail.rawHeaders}
                      </pre>
                    )}

                    <table className="w-full border-collapse border border-[#808080] text-[12px]">
                      <tbody>
                        <tr className="bg-[#F5F5F5]">
                          <th className="border border-[#808080] px-2.5 py-1.5 w-[76px] text-left">
                            信件主题
                          </th>
                          <td className="border border-[#808080] px-2.5 py-1.5 font-bold text-[14px]">
                            {openedMail.subject}
                          </td>
                        </tr>
                        <tr>
                          <th className="border border-[#808080] bg-[#F5F5F5] px-2.5 py-1.5 text-left">
                            发 件 人
                          </th>
                          <td className="border border-[#808080] px-2.5 py-1.5 font-mono">
                            {openedMail.from}
                          </td>
                        </tr>
                        <tr>
                          <th className="border border-[#808080] bg-[#F5F5F5] px-2.5 py-1.5 text-left">
                            收 件 人
                          </th>
                          <td className="border border-[#808080] px-2.5 py-1.5 font-mono">
                            {openedMail.to}
                          </td>
                        </tr>
                        <tr>
                          <th className="border border-[#808080] bg-[#F5F5F5] px-2.5 py-1.5 text-left">
                            时    间
                          </th>
                          <td className="border border-[#808080] px-2.5 py-1.5 font-mono">
                            {openedMail.date}
                          </td>
                        </tr>
                        <tr>
                          <td
                            colSpan={2}
                            className="border border-[#808080] p-4 text-[14px] leading-[1.95] bg-white space-y-3"
                          >
                            {openedMail.paragraphs.map((para, idx) => (
                              <p key={idx}>{para}</p>
                            ))}

                            {/* 04:17 非网关扇区覆写分隔线与高维回望附言 */}
                            {openedMail.overwriteDivider && (
                              <div className="my-3 py-1.5 px-2.5 bg-[#F2F2EE] border-y border-dashed border-[#666666] font-mono text-[11.5px] text-[#444444]">
                                {openedMail.overwriteDivider}
                              </div>
                            )}

                            {openedMail.postOverwriteParagraphs?.map((para, idx) => (
                              <p
                                key={`post_${idx}`}
                                className={
                                  openedMail.highlightPostOverwriteIndex === idx
                                    ? 'bg-[#F5F4EB] border border-[#B8B49E] px-3 py-2'
                                    : ''
                                }
                              >
                                {para}
                              </p>
                            ))}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* 仅当两封核心信均已阅读后，才显示私信转交沧海吧楼主的闭环状态 */}
                    {bothCoreRead && (
                      <div className="bg-[#F2F8F2] border border-[#7FA87F] px-3 py-2 text-[12px] flex flex-wrap items-center justify-between gap-2">
                        <span>
                          两封历史信件已备份并私信转交沧海吧楼主【小满要早睡】，主帖已有新回复。
                        </span>
                        <a
                          href="#/post/90421"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="legacy-link font-bold"
                        >
                          切回沧海吧查看楼主最后回复 &gt;&gt;
                        </a>
                      </div>
                    )}

                    {printPreviewUrl && (
                      <div className="border border-[#808080] bg-[#F7F7F7] p-3 space-y-2">
                        <div className="text-[12px] font-bold">
                          网页邮件打印存根预览（已导出 PNG 至本地）：
                        </div>
                        <img
                          src={printPreviewUrl}
                          alt="沧海电信96169老邮局信件打印存根"
                          className="w-full border border-[#999999] block"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="border-t-2 border-[#005757] bg-[#EFEFEF] py-2.5 px-4 text-center text-[12px] text-[#444444] space-y-0.5">
          <div>
            中国电信集团沧海市电信分公司 版权所有 (2001-2004) | 经营许可证编号：沧ICP证010016号
          </div>
          <div>
            客服及故障受理热线：10000 | 建议使用 Internet Explorer 5.5 或以上版本浏览
          </div>
        </div>
      </div>
    </div>
  );
};
