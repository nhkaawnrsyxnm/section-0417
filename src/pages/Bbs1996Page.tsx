import React, { useEffect } from 'react';
import { WaybackShell } from '../components/WaybackShell';
import { recordArchiveViewed, recordBbsVisited } from '../store/syncStore';

/**
 * 1996 沧海热土 BBS（纯正 1996 Firebird bbs2www 静态转储风：
 * 无 2002 年后的“1楼/2楼”盖楼标签，采用经典 Re: 信头与“【 在 xxx 的大作中提到: 】”引文格式；
 * 阿屿仅平静问路并记半句模糊备忘，绝不提前剧透四维日历隐喻或完整 30 天时间表！）
 */
export const Bbs1996Page: React.FC = () => {
  useEffect(() => {
    document.title = 'Wayback Machine - http://bbs.canghai.net.cn/city/M.832607652.A.htm';
    recordBbsVisited();
    recordArchiveViewed('CH-1996-NET0520');
  }, []);

  return (
    <WaybackShell
      archivedUrl="http://bbs.canghai.net.cn/city/M.832607652.A.htm"
      captureSummary="Saved 1 time on Nov 04, 1999"
      activeYear={1999}
      availableYears={[1999]}
      hasChangesDiff={false}
    >
      <div className="min-h-[calc(100vh-68px)] bg-white text-black font-simsun text-[14px] py-4 px-3 overflow-x-auto">
        <div className="w-[760px] mx-auto">
          <div className="text-center font-bold text-[16px] py-2 border-b-2 border-black font-mono">
            == 沧海热土 BBS (Firebird bbs2www v1.12) - [CityTalk 城市杂谈] ==
          </div>

          <div className="py-1.5 px-2 bg-[#EFEFEF] border-x border-b border-[#808080] text-[12px] flex items-center justify-between">
            <div>
              <span className="legacy-link mr-2">[精华区]</span>
              <span className="mr-2">|</span>
              <span className="legacy-link mr-2">[版面列表]</span>
              <span className="mr-2">|</span>
              <span className="legacy-link mr-2">[同主题阅读]</span>
              <span className="mr-2">|</span>
              <span>档案文件：/boards/CityTalk/M.832607652.A</span>
            </div>
            <span className="font-mono text-[#555555]">1996-05-21 DUMP</span>
          </div>

          {/* 1996 Firebird 原生同主题静态串（纯正信头 + 引文冒号，绝不泄底四维设定） */}
          <div className="mt-2 border border-[#808080] divide-y divide-[#808080] bg-white">
            {/* 主贴 */}
            <div className="p-3.5 leading-[1.8] space-y-3">
              <pre className="bg-[#EFEFEF] border border-[#AAAAAA] p-2 text-[12px] font-mono leading-[1.55] whitespace-pre-wrap">
{`发信人: guest0417 (外地旅客), 信区: CityTalk
标  题: 请教市图书馆五十年代旧报清退去向及城西乘车路线
发信站: 沧海热土BBS (Mon May 20 23:54:12 1996), 站内信件`}
              </pre>

              <div className="space-y-2.5 text-[14px]">
                <p>
                  借市一院门诊一楼的邮电IC卡电脑问个路，卡里只剩四块多钱，断线就不重拨了。
                </p>
                <p>
                  打听一下，市图书馆早年清退的五十年代末旧《沧海日报》合订本，一般是拉去西郊哪家物资回收总站化浆？从市一院坐几路大巴能到？我想去截一份五八年十一月上旬的旧报。
                </p>
                <p>
                  刚从住院部三楼呼吸科下来，3床的病人吃了药睡得沉，我把左腕上戴了十来天的旧上海1120男表解下来放她枕头边了。摘表时才看见腕子上晒出一圈白印，左眉骨前些天结的痂刚掉，摸着还有道粉红新印子。
                </p>
                <p>
                  我在沧海前后总共只有三十天假，今天算第二十一天。怕过两天记岔，借这里顺手记半句备忘：第一天夜里走错走廊，在安宁病区14床门口听一位七十七岁的老太太念叨了一宿旧事，那会儿我连她名字都没听过；后来遇上火场她抓着我袖口问灯塔，我当时答不上来，隔了几天遇到台风停航借了藏青棉线，前头的账才算对上。
                </p>
                <p>
                  还剩最后九天，等去城西把那捆五八年的旧报截下来，那天下午得绕开城东那边走。
                </p>
                <p>
                  知道城西物资回收总站具体地址的朋友烦请跟个信，下回路过公用电话亭我再查看。多谢。
                </p>
                <pre className="text-[12px] text-[#555555] font-mono pt-1">
{`--
※ 来源:·沧海热土BBS bbs.canghai.net.cn·[FROM: 202.102.144.17]`}
                </pre>
              </div>
            </div>

            {/* Re 1 */}
            <div className="p-3.5 leading-[1.75] text-[13.5px] bg-[#FCFCFC]">
              <pre className="text-[12px] font-mono text-[#333333] whitespace-pre-wrap">
{`发信人: networm (网虫阿强), 信区: CityTalk
标  题: Re: 请教市图书馆五十年代旧报清退去向及城西乘车路线
发信站: 沧海热土BBS (Mon May 20 23:57:04 1996), 站内信件`}
              </pre>
              <div className="mt-2 text-[#006666] text-[12.5px]">
                : 【 在 guest0417 (外地旅客) 的大作中提到: 】
                <br />: : 打听一下，市图书馆早年清退的五十年代末旧《沧海日报》合订本，一般是拉去西郊哪家物资回收总站化浆？
              </div>
              <p className="mt-2">
                晕倒 ~_~ 哪来的老兄半夜跑杂谈版灌迷糊水，市一院哪来的什么“安宁病区”啊，还撞上第三天的自己，刚看完《科幻世界》吧？不过指路归指路：城西物资回收总站在西郊煤场斜对面，火车站坐4路大巴到底下车往西走二百米就是。
              </p>
            </div>

            {/* Re 2 */}
            <div className="p-3.5 leading-[1.75] text-[13.5px]">
              <pre className="text-[12px] font-mono text-[#333333] whitespace-pre-wrap">
{`发信人: bluebird (飞鸟), 信区: CityTalk
标  题: Re: 请教市图书馆五十年代旧报清退去向及城西乘车路线
发信站: 沧海热土BBS (Tue May 21 00:08:31 1996), 站内信件`}
              </pre>
              <p className="mt-2">
                各位大虾看他发信IP：202.102.144.17，真是市一院门诊大厅刚装的那台邮电局公用IC卡终端啊，一分钟四毛钱电话费呢，大半夜花这钱上网记备忘？？
              </p>
            </div>

            {/* Re 3 */}
            <div className="p-3.5 leading-[1.75] text-[13.5px] bg-[#FCFCFC]">
              <pre className="text-[12px] font-mono text-[#333333] whitespace-pre-wrap">
{`发信人: xuyi95 (实习大夫小徐), 信区: CityTalk
标  题: Re: 请教市图书馆五十年代旧报清退去向及城西乘车路线
发信站: 沧海热土BBS (Tue May 21 00:24:19 1996), 站内信件`}
              </pre>
              <div className="mt-2 text-[#006666] text-[12.5px]">
                : 【 在 guest0417 (外地旅客) 的大作中提到: 】
                <br />: : 刚从住院部三楼呼吸科下来，3床的病人吃了药睡得沉，我把左腕上戴了十来天的旧上海1120男表解下来放她枕头边了。
              </div>
              <p className="mt-2">
                不是灌水……我今晚就在住院部呼吸科值小夜班，刚才零点查房二病区3床住肺炎的林知微老师醒了，枕头边真多了一块表蒙碎在4点17分的老上海1120表！问邻床陪护大姐说十一点出头确实有个左眉骨带道粉红新疤、右袖口缝着藏青十字线的灰夹克年轻男的去过3床。这位朋友你跟林老师到底啥亲戚啊？
              </p>
            </div>

            {/* Re 4 */}
            <div className="p-3.5 leading-[1.75] text-[13.5px]">
              <pre className="text-[12px] font-mono text-[#333333] whitespace-pre-wrap">
{`发信人: SysOp (站务斑竹), 信区: CityTalk
标  题: Re: 请教市图书馆五十年代旧报清退去向及城西乘车路线 [只读]
发信站: 沧海热土BBS (Tue May 21 01:05:11 1996), 站内信件`}
              </pre>
              <p className="mt-2">
                re楼上各位大虾：查了电信终端网关，23:58分那张匿名IC卡余额清零自动断线了。本版勿议医院病患私事，主题合集保留只读。
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#808080] text-center text-[12px] space-y-2">
            <div className="flex items-center justify-center gap-2">
              <span>您是本站自 1995年10月 开站以来第</span>
              <span
                className="inline-block bg-black text-[#00FF00] border-2 border-[#808080] px-2 py-0.5 font-mono text-[14px] font-bold tracking-[0.22em]"
                aria-label="访问计数 004819"
              >
                004819
              </span>
              <span>位进站大虾</span>
            </div>
            <div className="text-[#555555] font-mono">
              Canghai Post &amp; Telecom Data Bureau | Telnet: 202.102.144.2:23
            </div>
          </div>
        </div>
      </div>
    </WaybackShell>
  );
};
