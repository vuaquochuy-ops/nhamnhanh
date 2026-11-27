import { trackEngagement } from '../account/track';
import {PlayerSafety} from '../safety/PlayerSafety';
import {Pressable, View, ScrollView, StyleSheet, useWindowDimensions} from 'react-native';
import {formatRecord} from '../i18n/format';
import {localeTag, t} from '../i18n/core';
import {Pressable as CopyPressable, Text, View as CopyView} from '../i18n/ui';
import {useEffect, useRef, useState} from 'react';

import {SafeAreaView} from 'react-native-safe-area-context';
import {api, type Leader, type ModeBoard, type NqBoardInfo, type SprintModeBoard, type SprintBoardTier} from '../account/api';
import {readSprintBoardNow, loadSprintBoard} from '../account/sprintLeaderboard';
import {rankedSprintTier, sprintBoardGoal} from '../engine/sprintLeaderboard';
import {type SprintMasteryState} from '../engine/sprintMastery';
import {useAccount} from '../account/AccountProvider';
import {MODES, RULESET, type ModeId} from '../engine/modes';
import {formatTop} from '../engine/rating';
import {getBest, getArchivedTowerBest} from '../engine/records';
import {GridPaper} from '../components/GridPaper';
import {TempleArrival} from '../components/TempleArrival';
import {useMusicScene} from '../audio/useMusicScene';
import {type TempleRecord} from '../engine/temple';
import {colors, num} from '../theme';

type Tab = ModeId | 'nq';
const TABS: Tab[] = ['blitz','sprint','zen','nq'];
const label = (mode: Tab) => mode === 'nq' ? 'NQ' : MODES[mode].name;
const score = (mode: Tab, value: number) => mode === 'nq' ? String(value) : formatRecord(mode,value);
const unit = (mode: Tab) => mode === 'nq' ? 'NQ' : mode === 'sprint' ? 'thời gian' : 'điểm';

export function LeaderboardScreen({ onRanked,onBack, onAccount, onPlay, initialMode = 'blitz', celebration = null, onCelebrated, mastery }: {
  onRanked?:()=>void;onBack: () => void; onAccount: () => void; onPlay: (mode: ModeId) => void; initialMode?: Tab;
  celebration?: TempleRecord | null; onCelebrated: (id: string) => void; mastery?:SprintMasteryState;
}) {
  useMusicScene('temple');
  const account = useAccount(), small = useWindowDimensions().width < 380;
  const [arrival] = useState(celebration);
  const [mode, setMode] = useState<Tab>(initialMode), [rules, setRules] = useState<string | null>(null);
  const initialTier=(arrival?.mode==='sprint'&&initialMode==='sprint'?arrival.tier:undefined)??rankedSprintTier(mastery);
  const [sprintTier,setSprintTier]=useState<SprintBoardTier>(initialTier as SprintBoardTier);
  const tierChosen=useRef(!!(arrival?.mode==='sprint'&&initialMode==='sprint'));
  const owner=account.user?.id??null;
  const [board, setBoard] = useState<ModeBoard | null>(()=>initialMode==='sprint'?readSprintBoardNow(owner,sprintTier):null);
  const [rows, setRows] = useState<Leader[]>(()=>board?.rows??[]);
  const [sprintMeta,setSprintMeta]=useState<SprintModeBoard|null>(()=>readSprintBoardNow(owner,sprintTier));
  const [nq, setNq] = useState<NqBoardInfo | null>(null), [error, setError] = useState('');
  const [localBest, setLocalBest] = useState<Partial<Record<ModeId, number | null>>>({});
  const [legacyTower,setLegacyTower]=useState<number|null>(null);
  useEffect(()=>{let active=true;getArchivedTowerBest().then(n=>{if(active)setLegacyTower(n);});return()=>{active=false;};},[]);
  const recordSignature = account.records.map(r=>`${r.mode}:${r.value}:${r.plays}`).join('|');
  useEffect(() => { let active=true; Promise.all(TABS.filter((m):m is ModeId=>m!=='nq').map(async m=>[m,await getBest(m)] as const)).then(values=>{if(active)setLocalBest(Object.fromEntries(values));}); return()=>{active=false;}; }, []);
  const [loading, setLoading] = useState(true), [version, setVersion] = useState(0), [explain, setExplain] = useState(false), [showVersions,setShowVersions]=useState(false);
  const masterySignature=JSON.stringify([mastery?.tier,mastery?.best]);
  useEffect(()=>{if(!tierChosen.current)setSprintTier(rankedSprintTier(mastery));},[masterySignature]);
  useEffect(() => {
    let active = true;
    const cached=mode==='sprint'?readSprintBoardNow(owner,sprintTier):null;
    setLoading(true); setError(''); setRows(cached?.rows??[]); setBoard(cached); setNq(null);
    if(mode==='sprint'&&account.sessionState==='checking')return;
    (mode==='sprint'?loadSprintBoard(owner,sprintTier):api<ModeBoard | (NqBoardInfo & { rows: Leader[] })>(`leaderboard?mode=${mode}${mode==='zen'?`&rules=${encodeURIComponent(rules??RULESET.zen)}`:rules&&mode!=='nq'?`&rules=${encodeURIComponent(rules)}`:''}`))
      .then(r => { if (!active) return; setRows(r.rows);
        if (mode === 'nq') setNq(r as NqBoardInfo);
        else {
          if (!Array.isArray((r as ModeBoard).versions)) throw new Error('Bảng đang cập nhật. Bấm Làm mới sau một chút nhé.');
          setBoard(r as ModeBoard);
          if(mode==='sprint')setSprintMeta(r as SprintModeBoard);
          if(mode==='sprint'&&!tierChosen.current&&(r as SprintModeBoard).viewer?.rankedTier&&sprintTier!==(r as SprintModeBoard).viewer!.rankedTier)setSprintTier((r as SprintModeBoard).viewer!.rankedTier as SprintBoardTier);
        }
      }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [mode,rules,version,owner,account.sessionState,recordSignature,sprintTier,masterySignature]);

  const sprintBoard=mode==='sprint'&&board&&'tier' in board?board as SprintModeBoard:null;
  const rankedTier=sprintBoard?.viewer?.rankedTier??sprintMeta?.viewer?.rankedTier??rankedSprintTier(mastery);
  const currentTier=sprintBoard?.viewer?.currentTier??sprintMeta?.viewer?.currentTier??mastery?.tier??1;
  const ownSprint=sprintBoard?.me??sprintBoard?.viewer?.record??sprintMeta?.viewer?.record;
  const displayTier=ownSprint?.tier??rankedTier;
  const near=sprintBoard?.me?.near??[];
  const archived = mode !== 'nq' && mode!=='sprint' && !!board && board.rules !== 'all' && board.rules !== RULESET[mode];
  const total = mode === 'nq' ? nq?.total ?? 0 : board?.total ?? 0;
  const queuedValues = mode==='nq' ? [] : account.queuedRuns.filter(r=>r.userId===(account.user?.id??null) && r.ranked && r.status!=='rejected' && r.result.mode===mode && (mode!=='zen'||r.result.rules===RULESET.zen)).map(r=>mode==='sprint'?r.result.durationMs:r.result.score);
  const personalValue = mode==='nq' ? undefined : account.user ? account.records.find(r=>r.mode===mode)?.value : localBest[mode]??undefined;
  const allValues = [...(personalValue===undefined?[]:[personalValue]),...queuedValues];
  const fallback = mode==='nq'||!allValues.length ? undefined : mode==='sprint'?Math.min(...allValues):Math.max(...allValues);
  const serverValue = mode==='nq' ? undefined : board?.me?.value;
  const value = mode==='sprint'?ownSprint?.value??(account.user?mastery?.best?.[displayTier]:undefined):mode === 'nq' ? nq?.me?.nq??account.rating?.nq : rules ? serverValue : serverValue===undefined ? fallback : fallback===undefined ? serverValue : Math.max(serverValue,fallback);
  const rank = mode === 'nq' ? nq?.me?.rank : value===serverValue ? board?.me?.rank : undefined;
  const fresh = arrival?.mode === mode && !rules && (mode!=='sprint'||sprintTier==='all'||sprintTier===(arrival.tier??1)) ? arrival : null;
  const receipt = fresh ? account.receiptFor(fresh.id) : undefined;
  const freshStatus = receipt?.status ?? fresh?.status;
  const welcomeStatus = !(receipt?.mastery||receipt?.ranked||fresh?.ranked) || freshStatus === 'local' ? 'Kỷ lục trên thiết bị · hồ sơ riêng'
    : freshStatus === 'account' ? 'Đã lưu vào tài khoản và ngôi đền'
    : freshStatus === 'guest' ? 'Đã giữ ván khách · đăng ký để lên ngôi đền'
    : freshStatus === 'rejected' ? 'Kỷ lục trên thiết bị · ván chưa được xếp hạng'
    : 'Kỷ lục mới · đang chờ đồng bộ';
  const pending = account.queuedRuns.filter(r => r.status === 'pending' && (mode==='nq'||r.result.mode===mode && (mode!=='zen'||r.result.rules===RULESET.zen))).length;
  let goal = 'Chơi một ván để đặt kỷ lục đầu tiên.';
  if(mode==='sprint')goal=sprintBoardGoal(sprintBoard,sprintTier,currentTier);
  else if (mode === 'nq' && nq?.me) goal = nq.me.provisional
    ? `${Math.min(nq.me.n,nq.minQuestions)} / ${nq.minQuestions} câu được tính · còn ${Math.max(0,nq.minQuestions-nq.me.n)} câu để vào bảng.`
    : rank === 1 ? 'Giữ phong độ để bảo vệ ngôi đầu!' : 'Nhẩm nhanh và chính xác để nâng NQ của bạn.';
  else if (mode !== 'nq' && value!==undefined && !board?.me) goal='Thử phá kỷ lục của chính mình!';
  else if (mode !== 'nq' && board?.me) {
    const next = board.me.next;
    goal = next ? `Còn ${Math.max(1,Math.floor(next.value-board.me.value)+1).toLocaleString(localeTag())} điểm để vượt ${next.name}.`
      : 'Bạn đang ở ngôi đầu. Thử phá chính kỷ lục của mình!';
  }
  const renderRow=(r:Leader,i:number)=><View key={r.id} style={[s.row,r.id===account.user?.id&&s.myRow]}><Text style={s.rowRank}>#{r.rank??i+4}</Text><View style={s.person}><Text style={s.personName}><Text verbatim>{r.name}</Text>{r.id===account.user?.id?' · bạn':''}</Text><Text style={s.caption}>@<Text verbatim>{r.username}</Text> · {r.plays} ván</Text></View><View style={s.rowValue}>{mode==='sprint'&&r.tier&&<Text verbatim style={s.tierBadge}>{`B${r.tier}`}</Text>}<Text style={s.rowScore}>{score(mode,r.value)}</Text></View></View>;
  return (
    <TempleArrival record={arrival} onShown={onCelebrated}>
    <SafeAreaView style={s.root}>
      <GridPaper />
      <ScrollView contentContainerStyle={s.content}>
        <View style={s.top}>
          <Pressable onPress={onBack} accessibilityRole="button" style={s.linkButton}><Text style={s.link}>← Chơi game</Text></Pressable>
          <CopyPressable onPress={() => setVersion(v=>v+1)} accessibilityRole="button" accessibilityLabel="Làm mới Ngôi đền não to" style={s.linkButton}><Text style={s.link}>↻ Làm mới</Text></CopyPressable>
        </View>
        <View style={s.templeHead}>
          <Text style={s.eyebrow}>✦ NHẨM NHANH · NƠI NÃO TO ĐƯỢC GỌI TÊN ✦</Text>
          <View style={s.templeTitleRow}><Text accessibilityRole="header" style={[s.title, small && { fontSize: 32, lineHeight: 36 }]}>Ngôi đền não to</Text><View style={s.brainSeal}><Text style={s.brain}>🧠</Text></View></View>
          <Text style={s.templeCaption}>Nhẩm có số má. Kỷ lục có chỗ đứng.</Text>
          <View style={s.templeSteps}><View style={s.stepLong} /><View style={s.stepShort} /></View>
        </View>
        <View style={s.tabs}>
          {onRanked&&<Pressable accessibilityRole="tab" onPress={()=>{trackEngagement('leaderboard_tab',undefined,{leaderboardTab:'ranked'});onRanked();}} style={s.tab}><Text style={s.tabText}>Đấu hạng</Text></Pressable>}
          {TABS.map(m=><Pressable key={m} accessibilityRole="tab" accessibilityState={{ selected: mode===m }} aria-selected={mode===m} onPress={()=>{trackEngagement('leaderboard_tab',undefined,{leaderboardTab:m});if(mode===m&&rules===null)return;const cached=m==='sprint'?readSprintBoardNow(owner,sprintTier):null;setBoard(cached);setRows(cached?.rows??[]);setLoading(true);setError('');setRules(null);setMode(m);setExplain(false);setShowVersions(false);}} style={[s.tab,mode===m&&s.tabActive]}><Text style={[s.tabText,mode===m&&s.tabTextActive]}>{label(m)}</Text></Pressable>)}
        </View>
        {mode==='sprint'&&<View accessibilityRole="tablist" style={s.tierTabs}>
          {(['all',1,2,3,4,5] as const).map(tier=><Pressable key={tier} accessibilityRole="tab" accessibilityLabel={tier==='all'?t('Tổng'):t(`Bậc ${tier}`)} accessibilityState={{selected:sprintTier===tier}} aria-selected={sprintTier===tier} onPress={()=>{tierChosen.current=true;if(sprintTier===tier)return;const cached=readSprintBoardNow(owner,tier);setBoard(cached);setRows(cached?.rows??[]);setLoading(true);setError('');setSprintTier(tier);}} style={[s.tierTab,tier==='all'&&s.overallTab,sprintTier===tier&&s.tierTabActive]}>
            <Text style={s.tierLabel}>{tier==='all'?'Tổng':`Bậc ${tier}`}</Text><Text style={s.tierCount}>{(sprintBoard??sprintMeta)?.counts[tier]?.toLocaleString(localeTag())??'—'}</Text>
            {account.user&&tier===rankedTier&&<Text style={s.tierYou}>bạn</Text>}
          </Pressable>)}
        </View>}
        <Text style={s.caption}>{mode==='nq'?'NQ tổng hợp · Gọi tên sau 60 câu được tính':mode==='sprint'?'20 câu · Thời gian càng thấp càng tốt, gồm phạt':'Điểm cao hơn xếp trước'}{!loading&&!error?` · ${total} bộ não`:''}</Text>
        {mode==='sprint'&&<Text style={s.caption}>Chỉ tài khoản · Bộ đề hiện hành · Mỗi người một kỷ lục mỗi bậc</Text>}
          <View style={[s.self, !!fresh && s.selfFresh]}>
            {!!fresh && <View accessibilityLiveRegion="polite" style={s.welcome}>
              <Text style={s.welcomeTitle}>VÃI! KỶ LỤC MỚI</Text>
              <Text style={s.welcomeMode}>{label(fresh.mode)} · {fresh.source === 'device' ? 'Kỷ lục trên thiết bị' : fresh.previous === null ? 'Cột mốc đầu tiên của bạn' : 'Bạn vừa vượt chính mình'}</Text>
              {value !== fresh.value && <Text style={s.welcomeHint}>Ván vừa chơi: {score(fresh.mode,fresh.value)} · {unit(fresh.mode)}</Text>}
            </View>}
            <View style={s.selfHead}><Text style={s.selfLabel}>{account.user?'BỘ NÃO CỦA BẠN':'KỶ LỤC NÃO TO CỦA BẠN'}</Text><Text style={s.stamp}>{pending?'Chờ đồng bộ':value!==undefined?account.user?'✓ Đã lưu':'✓ Trên máy':''}</Text></View>
            {mode==='sprint'&&account.user&&<Text style={s.selfLabel}>{`ĐANG XẾP HẠNG Ở BẬC ${rankedTier}`}</Text>}
            {value!==undefined ? <><View style={s.valueLine}>{mode==='sprint'&&<Text verbatim style={[s.tierBadge,s.largeBadge]}>{`B${displayTier}`}</Text>}<Text style={[s.selfScore,mode==='sprint'&&s.sprintSelfScore]}>{score(mode,value)} <Text style={s.selfUnit}>{unit(mode)}</Text></Text></View><Text style={s.rank}>{rank?mode==='sprint'?`Hạng #${rank} / ${total} · ${sprintTier==='all'?'Tổng':`Bậc ${sprintTier}`}`:`Hạng #${rank} / ${total}`:mode==='sprint'&&sprintBoard&&!sprintBoard.me?sprintTier==='all'?'Chưa có kỷ lục bộ đề hiện hành':`Chưa có kỷ lục ở Bậc ${sprintTier}`:mode==='nq'?'NQ đang ước lượng':account.user?loading?'Đang tải thứ hạng…':pending?'Đang chờ lên bảng':error?'Chưa tải được thứ hạng':'Thành tích đã giữ trong tài khoản':'Đăng ký để giữ thành tích theo tài khoản'}</Text></> : <Text style={s.emptySelf}>{account.user?'Kỷ lục đầu tiên đang chờ bạn!':`${account.guestRuns??0} ván khách đã giữ`}</Text>}
            {!!fresh && <>{fresh.previous !== null && <Text style={s.welcomeHint}>{fresh.mode === 'sprint' ? `Nhanh hơn ${((fresh.previous-fresh.value)/1000).toFixed(2)} giây` : `Tăng ${(fresh.value-fresh.previous).toLocaleString(localeTag())} điểm`} · cũ là {score(fresh.mode,fresh.previous)}</Text>}<Text style={s.welcomeHint}>{welcomeStatus}</Text></>}
            {mode==='nq' && !nq?.me?.provisional && account.rating?.top != null && <Text style={s.caption}>{formatTop(account.rating.top)}{account.rating.topKind==='estimate'?' · ước tính theo thang':' · từ người chơi đã đủ câu'}</Text>}
            {mode==='nq'&&nq?.me?.provisional&&<View accessibilityRole="progressbar" accessibilityValue={{min:0,max:nq.minQuestions,now:Math.min(nq.me.n,nq.minQuestions)}} style={s.progress}><View style={[s.progressFill,{width:`${Math.min(100,nq.me.n/nq.minQuestions*100)}%`}]} /></View>}
            <Text style={s.goal}>{account.user?goal:'Đăng ký hoặc đăng nhập để chuyển các ván khách đã chơi vào tài khoản.'}</Text>
            <Pressable onPress={account.user?()=>onPlay(mode==='nq'?'blitz':mode):onAccount} accessibilityRole="button" style={[s.cta, !!fresh && s.ctaFresh]}><Text style={[s.ctaText, !!fresh && s.ctaTextFresh]}>{account.user?archived?'Chơi luật hiện tại →':mode==='nq'&&nq?.me?.provisional?'Chơi thêm để vào bảng →':'Thử phá kỷ lục →':'Đăng ký / đăng nhập →'}</Text></Pressable>
          </View>
          {mode==='zen'&&<Text style={s.caption}>Leo Tháp đã sửa nhịp khó. Thành tích bản mới được xếp riêng; bản cũ vẫn xem trong Phiên bản.{!account.user&&legacyTower!==null?` Kỷ lục cũ trên máy: ${formatRecord('zen',legacyTower)} điểm.`:''}</Text>}
          {!!account.error&&<Pressable accessibilityRole="button" onPress={onAccount} style={s.linkButton}><Text style={s.archive}>{account.error} Xem đồng bộ →</Text></Pressable>}
        {mode!=='sprint' && !!board && board.versions.length > 1 && <><Pressable accessibilityRole="button" onPress={()=>setShowVersions(v=>!v)} style={s.linkButton}><Text style={s.link}>Phiên bản: {board.rules==='all'?'Tất cả':board.rules} {showVersions?'−':'+'}</Text></Pressable>{showVersions&&<View style={s.versions}><Pressable accessibilityRole="button" onPress={()=>setRules('all')} style={s.versionButton}><Text style={[s.caption,board.rules==='all'&&s.versionActive]}>Tất cả</Text></Pressable>{board.versions.map((v,i)=><Pressable key={v.rules} accessibilityRole="button" accessibilityState={{selected:board.rules===v.rules}} aria-pressed={board.rules===v.rules} onPress={()=>setRules(v.rules)} style={s.versionButton}><Text style={[s.caption,board.rules===v.rules&&s.versionActive]}>{v.current?'Hiện tại':i<=1?'Bản trước':`Bản cũ ${i}`}</Text></Pressable>)}</View>}</>}
        {mode==='zen'&&board?.rules==='all'&&<Text style={s.archive}>Lịch sử gộp các luật khác độ khó; dùng bảng Hiện tại để so thành tích bản mới.</Text>}
        {archived && <Text style={s.archive}>Đang xem riêng phiên bản cũ. Chọn Tất cả để xem kỷ lục qua mọi phiên bản.</Text>}
        {loading && !board ? <Text accessibilityLiveRegion="polite" style={s.caption}>Đang tải bục vinh danh…</Text> : error && !board ? <Text accessibilityRole="alert" style={s.archive}>{error}</Text> : <>
          {mode==='sprint'&&loading&&<Text style={s.caption}>Đang làm mới thứ hạng…</Text>}
          {mode==='sprint'&&!!error&&<Text accessibilityRole="alert" style={s.archive}>{error} · Đang giữ bảng đã tải.</Text>}
          <PlayerSafety players={[...new Map([...rows,...near].filter(p=>p.id!==account.user?.id).map(p=>[p.id,p])).values()]} onBlocked={()=>setVersion(v=>v+1)}/><View style={s.podiumHead}><Text accessibilityRole="header" style={s.listTitle}>Những bộ não trên đỉnh</Text><Text style={s.caption}>✦ {label(mode)} ✦</Text></View>
          <CopyView style={s.podium} accessibilityLabel="Ba vị trí đầu Ngôi đền não to">
            {[1,0,2].map(index=>{
              const player=rows[index], first=index===0, actualRank=player?.rank??index+1;
              return <View key={index} style={s.podiumSlot}>
                {first&&!!player&&<Text style={s.crown}>👑</Text>}
                <View style={[s.avatar,first&&s.winnerAvatar,!!player&&!!account.user&&player.id===account.user.id&&s.myAvatar]}><Text verbatim style={s.avatarText}>{player?player.name.trim().slice(0,2).toUpperCase():'🧠'}</Text></View>
                <Text verbatim style={s.podiumName} numberOfLines={2} accessibilityLabel={player?.name}>{player?.name??t('Chờ cao thủ')}</Text>
                {!!player&&!!account.user&&player.id===account.user.id&&<Text style={s.you}>BẠN ĐÓ!</Text>}
                <View style={s.podiumValue}>{mode==='sprint'&&player?.tier&&<Text verbatim style={s.tierBadge}>{`B${player.tier}`}</Text>}<Text style={[s.podiumScore,small&&{fontSize:14}]}>{player?score(mode,player.value):'—'}</Text></View>
                <Text style={s.podiumUnit}>{player?unit(mode):'Chưa có kỷ lục'}</Text>
                <View style={[s.pedestal,{height:first?108:index===1?80:58},first&&s.winnerPedestal]}><Text style={s.place}>#{actualRank}</Text><View pointerEvents="none" style={s.pillarLines}>{[0,1,2].map(i=><View key={i} style={s.pillarLine} />)}</View></View>
              </View>;
            })}
          </CopyView>
          <View style={s.podiumBase}><Text style={s.podiumBaseText}>NGÔI ĐỀN NÃO TO · KỶ LỤC ĐƯỢC GIỮ LẠI</Text></View>
          {rows.length>3&&<Text style={s.listTitle}>Những bộ não đáng gờm</Text>}
          {rows.slice(3,mode==='sprint'?12:undefined).map(renderRow)}
          {mode==='sprint'&&near.length>0&&<><Text style={s.ellipsis}>⋯</Text><Text accessibilityRole="header" style={s.nearLabel}>GẦN BẠN</Text>{near.map(renderRow)}</>}
          {rows.length===0&&<Text style={s.caption}>{mode==='nq'?'Chưa ai đủ câu để xếp NQ. Kỷ lục từng chế độ vẫn lên bảng ngay sau khi lưu.':'Bảng đang chờ kỷ lục đầu tiên. Lên bục nào!'}</Text>}
        </>}
        {mode==='nq'&&<><Pressable accessibilityRole="button" onPress={()=>setExplain(v=>!v)} style={s.linkButton}><Text style={s.link}>NQ được tính thế nào? {explain?'−':'+'}</Text></Pressable>{explain&&<Text style={s.caption}>NQ tính từ tốc độ và độ chính xác ở các ván chơi đơn đã được xác thực. Cần đủ 60 câu được tính để xếp hạng; đây là chỉ số trong game, không phải IQ.</Text>}</>}
      </ScrollView>
    </SafeAreaView>
    </TempleArrival>
  );
}

const s=StyleSheet.create({
  root:{flex:1,backgroundColor:colors.paper}, content:{padding:20,paddingBottom:40,width:'100%',maxWidth:760,alignSelf:'center',gap:14},
  top:{flexDirection:'row',justifyContent:'space-between',gap:8},linkButton:{minHeight:44,justifyContent:'center'},link:{color:colors.ink,fontWeight:'700',fontSize:14},
  title:{flex:1,fontSize:44,lineHeight:46,fontWeight:'900',color:colors.key,letterSpacing:-1.5},caption:{color:colors.inkSoft,fontSize:13,lineHeight:20},
  templeHead:{padding:18,gap:12,borderRadius:18,backgroundColor:colors.ink,borderWidth:2,borderColor:colors.ink},eyebrow:{fontSize:10,lineHeight:15,fontWeight:'800',color:colors.highlighter,letterSpacing:0.8},templeTitleRow:{flexDirection:'row',alignItems:'center',gap:12},brainSeal:{width:62,height:62,borderRadius:31,backgroundColor:colors.highlighter,borderWidth:3,borderColor:colors.key,alignItems:'center',justifyContent:'center',transform:[{rotate:'6deg'}]},brain:{fontSize:34},templeCaption:{fontSize:14,lineHeight:20,color:colors.paper},templeSteps:{gap:5,alignItems:'center'},stepLong:{height:3,width:'100%',backgroundColor:colors.highlighter},stepShort:{height:3,width:'90%',backgroundColor:colors.highlighter},
  welcome:{gap:7},welcomeTitle:{fontSize:24,lineHeight:30,fontWeight:'900',color:colors.redPen},welcomeMode:{fontSize:13,fontWeight:'800',color:colors.ink},welcomeHint:{fontSize:13,lineHeight:19,color:colors.ink},selfFresh:{borderColor:colors.redPen,backgroundColor:colors.highlighter},
  tabs:{flexDirection:'row',flexWrap:'wrap',gap:8},tab:{flexGrow:1,minWidth:'40%',minHeight:44,justifyContent:'center',alignItems:'center',paddingHorizontal:12,paddingVertical:10,borderRadius:10,backgroundColor:colors.key,borderWidth:1,borderColor:colors.gridMajor},tabActive:{backgroundColor:colors.ink,borderColor:colors.ink},tabText:{fontSize:14,fontWeight:'800',color:colors.ink},tabTextActive:{color:colors.key},
  tierTabs:{flexDirection:'row',gap:4},tierTab:{flex:1,minWidth:0,minHeight:60,paddingHorizontal:2,paddingVertical:6,borderWidth:2,borderColor:colors.ink,borderRadius:16,backgroundColor:colors.key,alignItems:'center',justifyContent:'center'},overallTab:{borderStyle:'dashed'},tierTabActive:{backgroundColor:colors.highlighter},tierLabel:{fontSize:12,fontWeight:'900',color:colors.ink},tierCount:{fontSize:10,color:colors.inkSoft,...num},tierYou:{fontSize:9,fontWeight:'900',color:colors.redPen},
  valueLine:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:8},tierBadge:{fontSize:11,fontWeight:'900',color:colors.ink,backgroundColor:colors.highlighter,borderWidth:1,borderColor:colors.ink,borderRadius:5,paddingHorizontal:5,paddingVertical:2,overflow:'hidden'},largeBadge:{fontSize:20,paddingHorizontal:8,paddingVertical:4},sprintSelfScore:{fontSize:34,flexShrink:1},podiumValue:{flexDirection:'row',alignItems:'center',justifyContent:'center',flexWrap:'wrap',gap:4},rowValue:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',justifyContent:'flex-end',maxWidth:'43%',gap:5},nearLabel:{fontSize:13,fontWeight:'800',color:colors.inkSoft},ellipsis:{fontSize:24,textAlign:'center',color:colors.inkSoft},
  versions:{flexDirection:'row',flexWrap:'wrap',gap:16},versionButton:{minHeight:44,justifyContent:'center'},versionActive:{color:colors.redPen,fontWeight:'800'},archive:{color:colors.redPen,fontSize:14,lineHeight:21},
  podiumHead:{gap:4,alignItems:'center',marginTop:12},podium:{flexDirection:'row',gap:8,alignItems:'flex-end',marginTop:8,paddingHorizontal:8},podiumSlot:{flex:1,alignItems:'center',minWidth:0,gap:5},crown:{fontSize:32,color:colors.redPen},myAvatar:{borderWidth:2,borderColor:colors.redPen},you:{fontSize:10,fontWeight:'900',color:colors.redPen},
  pillarLines:{position:'absolute',bottom:8,left:10,right:10,flexDirection:'row',justifyContent:'space-around',height:16},pillarLine:{width:2,height:16,backgroundColor:colors.ink,opacity:0.18},podiumBase:{backgroundColor:colors.ink,borderBottomLeftRadius:12,borderBottomRightRadius:12,padding:10,marginTop:-14},podiumBaseText:{color:colors.highlighter,fontSize:9,lineHeight:14,fontWeight:'800',textAlign:'center',letterSpacing:0.6},
  avatar:{height:42,width:42,borderRadius:21,backgroundColor:colors.gridMajor,alignItems:'center',justifyContent:'center'},winnerAvatar:{height:54,width:54,borderRadius:27,backgroundColor:colors.highlighter,borderWidth:2,borderColor:colors.ink},avatarText:{color:colors.ink,fontWeight:'900',fontSize:16},
  podiumName:{fontSize:13,fontWeight:'800',color:colors.ink,textAlign:'center',minHeight:36},podiumScore:{fontSize:18,fontWeight:'900',color:colors.ink,...num},podiumUnit:{fontSize:11,color:colors.inkSoft,textAlign:'center'},pedestal:{width:'100%',borderTopLeftRadius:10,borderTopRightRadius:10,backgroundColor:colors.gridMajor,justifyContent:'center',alignItems:'center'},winnerPedestal:{backgroundColor:colors.highlighter,borderWidth:2,borderColor:colors.ink},place:{fontSize:28,fontWeight:'900',color:colors.ink,...num},
  self:{padding:18,gap:10,borderWidth:2,borderColor:colors.ink,borderRadius:14,backgroundColor:colors.key,marginTop:6,shadowColor:colors.highlighter,shadowOffset:{width:4,height:4},shadowOpacity:1,shadowRadius:0},selfHead:{flexDirection:'row',justifyContent:'space-between',flexWrap:'wrap',gap:8},selfLabel:{fontSize:12,fontWeight:'800',color:colors.ink},stamp:{fontSize:12,fontWeight:'700',color:colors.redPen,transform:[{rotate:'-3deg'}]},selfScore:{fontSize:44,fontWeight:'900',color:colors.ink,...num},selfUnit:{fontSize:16,fontWeight:'600'},rank:{fontSize:15,fontWeight:'800',color:colors.ink},emptySelf:{fontSize:22,fontWeight:'800',color:colors.ink},goal:{fontSize:14,lineHeight:21,color:colors.inkSoft},cta:{minHeight:48,backgroundColor:colors.highlighter,borderRadius:10,alignItems:'center',justifyContent:'center',padding:10},ctaText:{fontSize:15,fontWeight:'800',color:colors.ink,textAlign:'center'},
  ctaFresh:{backgroundColor:colors.ink},ctaTextFresh:{color:colors.key},
  progress:{height:8,backgroundColor:colors.gridLine,borderRadius:4,overflow:'hidden'},progressFill:{height:8,backgroundColor:colors.ink},listTitle:{fontSize:18,fontWeight:'800',color:colors.ink,marginTop:8},row:{flexDirection:'row',alignItems:'center',gap:10,padding:12,backgroundColor:colors.key,borderBottomWidth:1,borderColor:colors.gridMajor},myRow:{backgroundColor:colors.highlighter},rowRank:{fontSize:14,fontWeight:'800',color:colors.ink,minWidth:36},person:{flex:1,minWidth:0},personName:{fontSize:16,fontWeight:'800',color:colors.ink},rowScore:{fontSize:16,fontWeight:'900',color:colors.ink,...num},
});
