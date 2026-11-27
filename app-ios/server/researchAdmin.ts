import {CHANNEL_ADMIN_SCRIPT} from './channelAdmin';
import {SAFETY_ADMIN_SCRIPT} from './safetyAdmin';
import {TOWER_ADMIN_SCRIPT} from './towerAdmin';
import {VERSUS_PAIR_ADMIN_SCRIPT} from './versusPairAdmin';
import {MANUAL_RECOVERY_ADMIN_SCRIPT} from './manualRecoveryAdmin';
import {SPRINT_MASTERY_ADMIN_SCRIPT} from './sprintMasteryAdmin';
import {ACTIVATION_ADMIN_SCRIPT} from './activationAdmin';
import { ENGAGEMENT_ADMIN_SCRIPT } from './engagementAdmin';
import { LEGACY_ADMIN_HTML } from './stats';
import {ANALYTICS_ADMIN_SCRIPT} from './analyticsAdmin';
export const ADMIN_HTML = LEGACY_ADMIN_HTML.replace('<div id=o></div>', `<div id=research-status role=status aria-live=polite>Báo cáo mới · Bấm Xem để tải tracking và engagement.</div><div id=research></div><details id=research-tools hidden><summary>Quản lý link và đánh dấu kiểm thử</summary><div id=research-tools-body></div></details><details id=legacy-report><summary>Số liệu cũ và hiệu chỉnh độ khó (gồm dữ liệu trước đợt thử, chưa loại kiểm thử)</summary><button type=button id=legacy-refresh>Tải lại số liệu cũ</button><div id=o></div></details>`).replace('</script></html>', `</script>
<style>button{cursor:pointer;padding:8px}input,select,textarea{font:inherit;margin:4px;max-width:95%}.box{padding:12px;border:1px solid #c9d2ee;margin:12px 0;border-radius:8px}.scroll{overflow:auto}.muted{color:#596788}.link-result{margin:12px 0;padding:14px;background:#fff3a3;border:2px solid #1b2a5c;border-radius:8px}.link-result input{display:block;width:min(650px,95%);background:white}.error{color:#b42318;font-weight:600}label{display:inline-block}pre{white-space:pre-wrap;word-break:break-word}a{color:#1b2a5c}</style>
<script>
const research=document.getElementById('research'),researchStatus=document.getElementById('research-status');
const rate=(n,total)=>total?Math.round(100*n/total)+'%':'—';
const destinationName=x=>x==='sprint'?'Nước Rút':'Màn hình chính';
const labels={mastery:'Chinh phục',social:'Cạnh tranh xã hội',short_fun:'Giải trí ngắn',less_scrolling:'Thay thế lướt',practice:'Luyện tính nhẩm',curious:'Tò mò / khác',under18:'Dưới 18','18_19':'18–19','20_24':'20–24','25_29':'25–29', '30plus':'Từ 30',private:'Không muốn trả lời',unanswered:'Chưa trả lời',visit:'Mở game',interaction:'Chạm / gõ',first_input:'Nhập số đầu tiên',combo_reach:'Chạm mốc combo',start:'Bắt đầu ván',finish:'Hoàn thành ván',quit:'Rời ván',heartbeat:'Nhịp thời gian',session_end:'Đóng trang',survey_open:'Mở khảo sát A',survey_seen:'Thấy khảo sát A',survey_skip:'Bỏ qua A',survey_submit:'Trả lời A',room_create:'Yêu cầu tạo phòng',room_join:'Yêu cầu vào phòng',share:'Chia sẻ kết quả'};
const auth=()=>({Authorization:'Bearer '+document.getElementById('k').value,'Content-Type':'application/json','X-Nham-Client':'1'});
async function call(path,body){const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),60000);try{const r=await fetch('/api/admin/'+path,{headers:auth(),method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,signal:abort.signal});let j;try{j=await r.json();}catch{throw new Error('Server chưa trả về dữ liệu. Hãy thử lại.');}if(!r.ok)throw new Error(r.status===503&&j.error?j.error:r.status===502||r.status===503||r.status===504?'Máy chủ báo cáo đang gián đoạn (HTTP '+r.status+'). Hãy thử lại sau.':r.status===429?'Đã đạt giới hạn tải báo cáo. Hãy chờ rồi thử lại.':j.error||j.message||'Chưa tải được (HTTP '+r.status+')');return j;}catch(e){if(e.name==='AbortError')throw new Error('Kết nối quá lâu. Hãy thử lại.');throw e;}finally{clearTimeout(timer);}}
const el=(tag,txt)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;return e;};
const table=(h,rows,decorate)=>{
 const wrap=el('div'),body=el('div'),nav=el('div'),pageSize=150;wrap.className='scroll';
 const state=typeof reportTableState==='undefined'?null:reportTableState,key=state?(reportTableIndex++)+':'+h.join('|'):'';
 let page=Math.min(state?.get(key)??0,Math.max(0,Math.ceil(rows.length/pageSize)-1));
 const previous=el('button','Trang trước'),next=el('button','Trang sau'),label=el('span');previous.type=next.type='button';label.setAttribute('aria-live','polite');
 const draw=()=>{state?.set(key,page);body.textContent='';const start=page*pageSize,grid=t(h,rows.slice(start,start+pageSize));if(decorate)grid.querySelectorAll('tr').forEach((row,i)=>{if(i)decorate(row,start+i-1);});body.append(grid);label.textContent=' '+(rows.length?start+1:0)+'–'+Math.min(start+pageSize,rows.length)+' / '+rows.length+' dòng ';previous.disabled=page===0;next.disabled=start+pageSize>=rows.length;};
 previous.onclick=()=>{page--;draw();};next.onclick=()=>{page++;draw();};nav.append(previous,label,next);if(rows.length>pageSize)wrap.append(nav);wrap.append(body);draw();return wrap;
};
const section=(target,title,body)=>{target.append(el('h2',title),body);};
const control=(parent,label,type='text',value='')=>{const l=el('label',label+' '),x=el('input');x.type=type;x.value=value;l.append(x);parent.append(l);return x;};
const dateVN=ms=>ms==null?'':new Date(ms+7*3600000).toISOString().slice(0,16);
const readDateVN=input=>input.value?Date.parse(input.value+':00+07:00'):null;
${VERSUS_PAIR_ADMIN_SCRIPT}
${ACTIVATION_ADMIN_SCRIPT}
${SPRINT_MASTERY_ADMIN_SCRIPT}
${ENGAGEMENT_ADMIN_SCRIPT}
${TOWER_ADMIN_SCRIPT}
${ANALYTICS_ADMIN_SCRIPT}
${SAFETY_ADMIN_SCRIPT}
${MANUAL_RECOVERY_ADMIN_SCRIPT}
${CHANNEL_ADMIN_SCRIPT}
const recoveryInbox=el('div');research.after(recoveryInbox);renderSafety(recoveryInbox);renderManualRecovery(recoveryInbox);
const mailBox=el('details'),mailSummary=el('summary','Thư khôi phục tài khoản'),mailRefresh=el('button','Tải trạng thái gửi mail'),mailResult=el('p');mailRefresh.type='button';mailResult.setAttribute('aria-live','polite');mailBox.append(mailSummary,mailRefresh,mailResult);document.getElementById('f').after(mailBox);
mailRefresh.onclick=async()=>{mailRefresh.disabled=true;mailResult.textContent='Đang kiểm tra…';try{const x=await call('mail-status'),at=n=>n?new Date(n).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'Chưa có';mailResult.textContent=(x.configured?'Có cấu hình mail. ':'Thiếu cấu hình mail. ')+(x.unavailable?'Đang tạm ngừng nhận yêu cầu gửi. ':'Đang nhận yêu cầu gửi. ')+'Nhà cung cấp nhận gần nhất: '+at(x.lastSuccess)+'. Lỗi gần nhất: '+at(x.lastFailure)+' · '+(x.lastError||'—')+' · HTTP '+x.providerStatus+'. Thử lại từ: '+at(x.blockedUntil)+'. Đã nhận: '+x.accepted+'; lỗi gửi: '+x.failed+'; lần thử lại: '+x.retries+'; đang chờ: '+x.pending+'. Quota dùng ngày/tháng: '+(x.dailyUsed??'chưa có')+'/'+(x.monthlyUsed??'chưa có')+'. Nhà cung cấp nhận thư chưa xác nhận thư đã vào hộp thư. Không có email, số điện thoại hoặc link đặt lại trong trạng thái này.';}catch(e){mailResult.textContent=e.message;}finally{mailRefresh.disabled=false;}};
const backupBox=el('details'),backupSummary=el('summary','Sao lưu database'),backupResult=el('p'),backupCreate=el('button','Tạo bản sao lưu mới'),backupDownload=el('button','Tải bản sao gần nhất');
backupCreate.type=backupDownload.type='button';backupBox.append(backupSummary,el('p','Bản sao chứa toàn bộ dữ liệu riêng tư, phiên đăng nhập và mật khẩu đã băm. Giữ file ở nơi an toàn. Bản tải về giúp có bản sao ngoài Railway; bản sao trên cùng volume không bảo vệ khi mất volume.'),backupCreate,backupDownload,backupResult);research.after(backupBox);
backupCreate.onclick=async()=>{backupCreate.disabled=true;backupResult.textContent='Đang tạo bản sao nhất quán…';try{const copy=await call('backup',{});backupResult.textContent='Đã tạo '+copy.file+' · '+Math.round(copy.bytes/1024)+' KB. Bấm tải để lưu ngoài Railway.';}catch(e){backupResult.textContent=e.message+' Có thể kiểm tra và tải lại sau.';}finally{backupCreate.disabled=false;}};
backupDownload.onclick=async()=>{backupDownload.disabled=true;backupResult.textContent='Đang tải bản sao…';try{const r=await fetch('/api/admin/backup/download',{headers:auth()});if(!r.ok)throw Error('Chưa tải được bản sao (HTTP '+r.status+'). Tạo bản mới rồi thử lại.');const blob=await r.blob(),url=URL.createObjectURL(blob),link=el('a');link.href=url;link.download=r.headers.get('Content-Disposition')?.match(/filename="([^"]+)"/)?.[1]||'nham-backup.sqlite.gz';link.hidden=true;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);backupResult.textContent='Đã chuyển bản sao tới trình duyệt. Kiểm tra file trong Downloads và thử restore riêng trước khi cần dùng.';}catch(e){backupResult.textContent=e.message;}finally{backupDownload.disabled=false;}};
const legacySubmit=document.getElementById('f').onsubmit,legacyPanel=document.getElementById('legacy-report');let legacyLoaded=false;
document.getElementById('f').onsubmit=e=>{e.preventDefault();m.textContent='';};
const loadLegacy=async()=>{await legacySubmit({preventDefault(){}});legacyLoaded=true;};
legacyPanel.addEventListener('toggle',()=>{if(legacyPanel.open&&!legacyLoaded)void loadLegacy().catch(e=>m.textContent=e.message);});
document.getElementById('legacy-refresh').onclick=()=>void loadLegacy().catch(e=>m.textContent=e.message);
let periodSince='',periodUntil='',afterDistribution=false,researchBusy=false,lastResearchLoaded=null,refreshTimer=null,renderedSnapshot='',renderedRevision='',sourceEditing=false,researchQueued=false;
const researchQuery=()=>{const since=periodSince?Date.parse(periodSince+'T00:00:00+07:00'):0,until=periodUntil&&periodUntil<new Date(Date.now()+7*3600000).toISOString().slice(0,10)?Date.parse(periodUntil+'T23:59:59.999+07:00'):'live';const extra=Object.entries(engagementFilters).filter(([k,v])=>v).map(([k,v])=>'&eng_'+k+'='+encodeURIComponent(v)).join('');return 'research?async=1&progressive=1&since='+since+'&until='+until+'&afterDistribution='+(afterDistribution?'1':'0')+extra;};
async function loadResearch(force=false,automatic=false){
 if(researchBusy){if(!automatic)researchQueued=true;return;}
 clearTimeout(refreshTimer);researchBusy=true;researchStatus.className='';researchStatus.textContent='Đang kiểm tra bản số liệu mới…';
 const key=researchQuery(),started=Date.now();
 if(typeof loadResearchTools==='function')void loadResearchTools();
 try{
  let first=true;
  while(true){
   const known=renderedSnapshot.startsWith(key+':')?renderedSnapshot.slice(key.length+1):'';
   const out=await call(key+(force&&first?'&refresh=1':'')+(known?'&known='+encodeURIComponent(known):''));first=false;
   if(researchQuery()!==key)return;
   if(renderedRevision&&out.revision!==renderedRevision){research.textContent='';if(typeof reportRegions!=='undefined')reportRegions.clear();renderedSnapshot='';lastResearchLoaded=null;}
   renderedRevision=out.revision;
   if(sourceEditing&&lastResearchLoaded)return;
   if(out.status==='failed')throw Error(out.error);
   if(out.status==='ready'||out.status==='partial'){
    const snapshot=key+':'+(out.token??(out.snapshotAt+':'+out.completedAt));
    if(renderedSnapshot!==snapshot&&out.value){
     renderResearchData({...out.value,snapshotStamp:out.snapshotAt,errors:out.errors},key+':'+out.revision);
     renderedSnapshot=snapshot;
    }
    lastResearchLoaded=new Date(out.through);
    researchStatus.textContent='Số liệu đến '+lastResearchLoaded.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})+' (giờ Việt Nam).'+(out.status==='partial'?' Đang tải các nhóm còn lại…':out.refreshing||out.waiting?' Đang cập nhật bản mới…':out.error?' Chưa cập nhật được: '+out.error:'');
    if(out.error){researchStatus.className='error';break;}
    if(!out.refreshing&&!out.waiting)break;
   }else researchStatus.textContent=lastResearchLoaded
    ?'Đang tính theo bộ lọc mới. Các bảng bên dưới vẫn là kết quả trước.'
    :'Đang tính báo cáo. Phần tổng quan sẽ hiện trước.';
   if(Date.now()-started>720000)throw Error('Báo cáo vẫn đang tính nền. Bấm Xem để kiểm tra tiếp, không tạo thêm job trùng.');
   await new Promise(resolve=>setTimeout(resolve,8000));
  }
  const update=el('button','Cập nhật ngay');update.type='button';update.onclick=()=>void loadResearch(true).catch(()=>{});researchStatus.append(el('span',' '),update);
 }catch(x){researchStatus.className='error';researchStatus.textContent='Chưa tải được báo cáo mới: '+x.message+(lastResearchLoaded?' Đang giữ số liệu đến '+lastResearchLoaded.toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})+'.':'')+' ';const retry=el('button','Thử tải lại báo cáo mới');retry.type='button';retry.onclick=()=>void loadResearch().catch(()=>{});researchStatus.append(retry);throw x;}
 finally{researchBusy=false;if(researchQueued){researchQueued=false;queueMicrotask(()=>void loadResearch().catch(()=>{}));}else refreshTimer=setTimeout(()=>{if(document.visibilityState==='visible'&&document.getElementById('k').value)void loadResearch(false,true).catch(()=>{});},300000);}
}
const reportRegions=new Map();
let reportView='';
let reportTableState=null,reportTableIndex=0;
function renderResearchData(j,view='standalone'){
 if(reportView!==view){
  const filter=reportRegions.get('filters');
  reportRegions.clear();research.textContent='';reportView=view;
  if(filter){research.append(filter.node);reportRegions.set('filters',filter);}
 }
 const scroll=window.scrollY;
 const draw=(name,ready,render)=>{
  let region=reportRegions.get(name);
  if(!region){
   const node=el('div');research.append(node);
   region={node,state:new Map(),loaded:false,stamp:null};reportRegions.set(name,region);
  }
  if(!ready){
   if(j.errors?.[name]&&!region.loaded)region.node.textContent=j.errors[name];
   else if(!region.loaded&&j.snapshotStamp&&['retention','versus','tower','mastery','engagement','practice','feel','channels','details'].includes(name))region.node.textContent='Đang tải '+({retention:'khảo sát quay lại',versus:'đấu 1v1 và đua nhóm',tower:'Leo Tháp',mastery:'Nước Rút',engagement:'hành vi',practice:'luyện tập',feel:'combo',channels:'lời mời và chuyển kênh',details:'bảng chi tiết'})[name]+'…';
   return;
  }
  if(region.loaded&&(name==='filters'||region.stamp===j.snapshotStamp))return;
  reportTableState=region.state;reportTableIndex=0;
  const content=el('div');
  try{
   render(content);region.node.replaceChildren(content);
   region.stamp=j.snapshotStamp;region.loaded=true;
  }catch{
   if(!region.loaded)region.node.textContent='Chưa hiển thị được nhóm này. Bấm Cập nhật ngay để thử lại.';
  }finally{reportTableState=null;}
 };
 draw('filters',true,research=>{
 const filter=el('form');const from=control(filter,'Đến lần đầu từ','date',periodSince),to=control(filter,'Đọc hành vi tới','date',periodUntil);const after=control(filter,'Từng nguồn: chỉ tính từ mốc distribute','checkbox');after.checked=afterDistribution;filter.append(el('button','Lọc ngày'));filter.onsubmit=async e=>{e.preventDefault();sourceEditing=false;periodSince=from.value;periodUntil=to.value;afterDistribution=after.checked;try{await loadResearch();}catch(x){m.textContent=x.message;}};research.append(filter);
 });
 draw('overview',!!j.totals,research=>{
 research.append(el('h2','Đợt distribute · '+j.version));
 research.append(el('p','Đếm theo thiết bị/trình duyệt, khách và tài khoản. Nguồn bài là nguồn lần đầu; link chuyển tiếp vẫn giữ nguồn bài gốc. Chỉ tính tracking mới; đã loại '+j.excluded+' thiết bị kiểm thử.'));
 const p=j.totals;
 section(research,'Phễu người mới',table(['Tải game','Đã chạm / gõ','Đã nhập số','Bắt đầu ván','Hoàn thành ≥1 ván','Chơi lại sau ván đầu','Quay lại chơi ngày khác','Đủ 7 ngày quan sát','Chơi ≥3 ngày / 7 ngày'],[[p.loaded,p.interacted,p.entered,p.started,p.finished,p.replayed,p.returned,p.mature,p.threeDays]]));
 research.append(el('p','Cột ≥3 ngày chỉ đọc trên '+p.mature+' thiết bị đã đủ 7 ngày từ ngày chơi đầu, theo giờ Việt Nam. Chưa đủ thời gian không được tính là thất bại. Thời gian là lúc màn hình game đang hiện; thoát đột ngột giữ đến nhịp cuối (~20 giây).'));
 section(research,'Từng bài đăng / nguồn lần đầu',table(['Mã','Group','Loại','Thông điệp','Điểm đến','Đọc từ mốc (giờ VN)','Yêu cầu tới link','Lượt game tải được','Thiết bị mở link này','Thiết bị mới','Đã chạm / gõ','Đã nhập số','Bắt đầu ván','Hoàn thành','Trả lời A','Quay lại','Đủ 7 ngày','≥3 ngày / 7 ngày'],j.links.map(x=>[x.code,x.community,x.kind,x.message,destinationName(x.destination),afterDistribution?(x.distributed_at==null?'Chưa đặt mốc · toàn bộ':dateVN(x.readFrom).replace('T',' ')):'Toàn bộ khoảng lọc',x.requests,x.loads,x.visitDevices,x.loaded,x.interacted,x.entered,x.started,x.finished,x.answered,x.returned,x.mature,x.threeDays])));
 research.append(el('p','Tải game chưa chứng minh là người thật. Đã chạm / gõ: có sự kiện tương tác từ trình duyệt; đã nhập số: đã nhập ít nhất một số trong ván đang chơi. Link Nước Rút có thể bắt đầu tự động trước khi nhập. Hai tín hiệu mới chỉ đo từ bản cập nhật này, số 0 ở lịch sử không có nghĩa là chưa tương tác. Không tự kết luận bot từ việc chưa chơi.'));
 research.append(el('p','Bộ lọc mốc distribute chỉ áp dụng bảng từng nguồn; phễu chung vẫn dùng khoảng ngày ở trên. Thiết bị mới và các bước sau thuộc nhóm đến lần đầu trong khoảng đọc. Link chưa đặt mốc vẫn tính toàn bộ.'));
 research.append(el('p','Yêu cầu tới link có thể gồm bot xem trước; lượt game tải được xác nhận app đã chạy. Không có lượt xem bài đăng nên chưa có tỷ lệ bấm trên lượt xem.'));
 section(research,'Khảo sát A',table(['Thiết bị thấy thẻ','Đã bỏ qua ít nhất một lần','Đã trả lời'],[[j.survey.seen,j.survey.skipped,j.survey.submitted]]));
 research.append(el('p','A: sau ván hoàn thành đầu tiên; lời mời cá heo ngay trên nút chơi lại, sau hiệu ứng kết quả. Tổng cộng tối đa hai lần mời kể cả A cũ, lần sau ở ngày và phiên khác. Góp ý cho phép mở chủ động. B/C chưa được bật tự động.'));
 const surveyFeedback=j.survey.feedback;
 if(surveyFeedback){
   if(surveyFeedback.promptBudgetEras)section(research,'Khảo sát A trước và sau G1–G4',table(['Giai đoạn','Đã thấy','Đã mở','Bỏ qua','Đã gửi'],surveyFeedback.promptBudgetEras.map(r=>[r.era==='footer_row'?'Dòng chân màn hình':'Thẻ cũ',r.seen,r.opened,r.skipped,r.submitted])));
   section(research,'Khảo sát A mở rộng · '+surveyFeedback.version,table(['Thiết bị thấy lời mời','Thiết bị mở khảo sát (gồm chủ động)','Đã đóng / bỏ qua','Đã gửi ít nhất một câu'],[[surveyFeedback.seen,surveyFeedback.opened,surveyFeedback.skipped,surveyFeedback.submitted]]));
   research.append(el('p','Mỗi chiều có số câu trả lời riêng. Bỏ trống không tính là điểm thấp; độ khó đọc theo quá dễ / vừa sức / quá khó, không cộng vào điểm hài lòng. Câu trả lời A cũ và tuổi/lý do đã có được giữ nguyên.'));
   section(research,'Cảm nhận theo từng chế độ',table(['Chế độ','Chiều đánh giá','Số trả lời','Phân bố 5 mức'],surveyFeedback.byMode.filter(x=>x.responses).flatMap(x=>x.dimensions.map(dim=>[modeName(x.mode),dim.name,dim.answered,dim.counts.map(c=>c.label+': '+c.count+(dim.answered?' ('+Math.round(c.count/dim.answered*100)+'%)':'')).join(' · ')]))));
   section(research,'Ý muốn chơi tiếp và hành vi sau góp ý',table(['Chế độ','Số phản hồi','Muốn / rất muốn chơi tiếp','Đã bắt đầu ván sau khi gửi'],surveyFeedback.byMode.filter(x=>x.responses).map(x=>[modeName(x.mode),x.responses,x.dimensions.find(dim=>dim.key==='replay').counts.slice(3).reduce((n,c)=>n+c.count,0),x.playedAfter])));
   research.append(el('p','Ý muốn là câu trả lời tự nguyện; chơi sau góp ý là hành vi đã quan sát tới mốc lọc. Người vừa gửi chưa có đủ thời gian theo dõi, không kết luận họ bỏ game. Hai cột có thể có mẫu số khác nhau vì câu hỏi được phép bỏ qua.'));
   const scale={fun:['Rất chán','Hơi chán','Bình thường','Thú vị','Rất thú vị'],difficulty:['Quá dễ','Hơi dễ','Vừa sức','Hơi khó','Quá khó'],input:['Rất vướng','Hơi vướng','Bình thường','Mượt','Rất mượt'],replay:['Hoàn toàn không muốn','Không muốn lắm','Chưa biết','Muốn','Rất muốn']};
   const rating=(r,key)=>r[key]==null?'Chưa trả lời':scale[key][r[key]-1];
   const responseRow=r=>[r.visitor,r.mode?modeName(r.mode):'Màn chính / chưa chơi',r.device==null?'Chưa ghi nhận':r.device==='mobile'?'Điện thoại':'Máy tính',d(r.submitted),rating(r,'fun'),rating(r,'difficulty'),rating(r,'input'),rating(r,'replay'),r.note||'—'];
   const responseHeaders=['Thiết bị','Chế độ','Thiết bị chơi','Thời điểm','Thú vị','Độ khó','Nhập đáp án','Muốn chơi tiếp','Đổi gì để game cuốn hơn?'];
   section(research,'Phản hồi A gần nhất (tối đa 200)',table(responseHeaders,surveyFeedback.responses.map(responseRow)));
   section(research,'Góp ý chủ động thêm (tối đa 200)',table(responseHeaders,(surveyFeedback.additionalResponses||[]).map(responseRow)));
   research.append(el('p','Trước khi hoàn thành A, thẻ cá heo mở bốn câu đánh giá và câu hỏi mở. Sau khi hoàn thành A, thẻ chỉ xin một lời nhắn góp ý/cải tiến. Các lời nhắn thêm lưu riêng, không ghi đè và không tăng mẫu số thống kê A.'));
 }
 });
 draw('retention',!!j.returnSurvey,research=>{
 if(j.returnSurvey){
   const rs=j.returnSurvey;
   if(rs.promptBudgetEras)section(research,'Khảo sát quay lại trước và sau G1–G4',table(['Giai đoạn','Đã cấp','Đã hiện','Bỏ qua','Đã gửi'],rs.promptBudgetEras.map(r=>[r.era==='prompt_budget'?'Sau G1–G4':'Trước G1–G4',r.claimed,r.seen,r.skipped,r.submitted])));
   section(research,'Lý do quay lại · khảo sát sau ván',table(['Lượt mời đã cấp','Đã hiện','Bỏ qua','Đã trả lời'],[[rs.claimed,rs.seen,rs.skipped,rs.submitted]]));
   research.append(el('p','Chỉ hỏi sau ván hoàn thành ở ngày khác ngày đã chơi trước đó (UTC+7). Mỗi người trả lời một lần; tối đa hai lượt mời cách nhau 7 ngày. Lượt mời đã cấp nhưng chưa thấy không tính vào mẫu số đã hiện. Mẫu tự chọn, không suy nguyên nhân chỉ từ tỷ lệ trả lời.'));
   section(research,'Phân bố lý do quay lại',table(['Lý do chính','Số trả lời','Tỷ lệ trong người trả lời'],rs.reasons.map(r=>[r.label,r.n,rs.submitted?Math.round(r.n/rs.submitted*100)+'%':'—'])));
   section(research,'A → lần trước → lần quay lại → hành vi sau lời mời',table(['Thiết bị','Động lực A trước lời mời','Ngày quay lại','Mode đầu có nhập số','Mode vừa hoàn thành','Nguồn lần này','Ván trước','Kỷ lục trước / kết quả trước','Hiện / bỏ qua / gửi','Lý do','Lời nhắn','Ván bắt đầu sau lời mời'],rs.responses.map(r=>[r.visitor,labels[r.motive]||r.motive||'Chưa đo',r.return_day,modeName(r.firstReturnMode)||'Chưa đo',modeName(r.mode),JSON.parse(r.source).link||JSON.parse(r.source).source||'trực tiếp',r.prior_play,r.previousResult?JSON.stringify(r.previousResult):'Chưa đo', [r.seen,r.skipped,r.submitted].map(d).join(' / '),rs.reasons.find(v=>v.id===r.reason)?.label||'',r.note||'',r.startsAfter])));
 }
 if(j.retentionMotives){
   const rm=j.retentionMotives,rate=(n,total)=>total?Math.round(100*n/total)+'%':'—';
   section(research,'Khảo sát A ngày đầu → quay lại thực tế',table(['Chiều','Câu trả lời','Thiết bị','Đủ D1','Quay lại D1','Tỷ lệ D1','Đủ D7','Quay lại D7','Tỷ lệ D7','Đủ 7 ngày','Chơi ≥3 ngày / 7 ngày'],rm.groups.map(r=>[r.dimension==='motive'?'Động lực':r.dimension==='replay'?'Muốn chơi thêm':'Nhập đáp án',r.key==='unanswered'?'Chưa trả lời':r.dimension==='motive'?(labels[r.key]||r.key):(r.dimension==='replay'?['Hoàn toàn không muốn','Không muốn lắm','Chưa biết','Muốn','Rất muốn']:['Rất vướng','Hơi vướng','Bình thường','Mượt','Rất mượt'])[Number(r.key)-1],r.n,r.d1Eligible,r.d1Returned,rate(r.d1Returned,r.d1Eligible),r.d7Eligible,r.d7Returned,rate(r.d7Returned,r.d7Eligible),r.threeDayEligible,r.threeDayReturned])));
   research.append(el('p','Đơn vị thiết bị. Chỉ dùng câu trả lời A gửi trong ngày chơi đầu, trước kết quả quay lại; trả lời muộn/thiếu là Chưa trả lời. Chơi thật: có nhập số hoặc ván hoàn thành có câu đúng; lịch sử thiếu bằng chứng không tự điền 0. Đợi hết ngày D1/D7 mới đưa vào mẫu số. Chưa gộp thiết bị theo tài khoản trong bảng này; không kết luận quan hệ nhân quả. Thiết bị chưa có khảo sát ngày đầu: '+rm.coverage.noEarlySurvey+'. Chưa có bằng chứng chơi: '+rm.coverage.noPlayEvidence+'.'));
 }
 });
 draw('sources-before',!!j.links,research=>{
 const prior=j.links.filter(x=>x.beforeDistribution);
 if(prior.length)section(research,'Truy cập trước mốc distribute (trong khoảng ngày lọc)',table(['Mã','Mốc (giờ VN)','Yêu cầu tới link','Lượt tải game','Thiết bị tải game'],prior.map(x=>[x.code,dateVN(x.distributed_at).replace('T',' '),x.beforeDistribution.requests,x.beforeDistribution.loads,x.beforeDistribution.devices])));
 });
 draw('versus',!!j.pairStudy,research=>{
 renderPairStudy(j.pairStudy,research);
 if(j.versus){const v=j.versus;const label={control:'A · câu phạt',combat:'B · đấu máu',preview:'Chơi thử chỉ định · ngoài A/B',legacy:'App cũ',unassigned:'Thiếu danh tính',historical:'Trước thí nghiệm'};
 section(research,'1v1 · cơ chế mới có giữ người chơi hơn?',table(['Nhánh','Thiết bị','Lẫn nhánh','Ván nhập thật','Hoàn thành','Rời','Thiếu kết thúc','Ván/phiên TB','Phút chủ động/phiên TB','Phút chủ động/ngày chơi TB','Thiếu đo phút'],v.groups.map(g=>[label[g.arm],g.devices,g.mixedDevices,g.entered,g.finished,g.quit,g.missingTerminal,g.playsPerSession.mean?.toFixed(2)??'—',g.inputMinutesPerSession.mean?.toFixed(2)??'—',g.inputMinutesPerDeviceDay.mean?.toFixed(2)??'—',g.missingInputTime])));
 section(research,'1v1 · chơi tiếp và quay lại',table(['Nhánh','Đã xem kết quả','Bấm sẵn sàng','Đủ 30s','Vào ván tiếp ≤30s','Tỷ lệ chơi tiếp','Chưa đủ 30s','Đủ D1','D1 1v1','Tỷ lệ D1','D1 toàn game','Chờ D1','Đủ D7','D7 1v1','Tỷ lệ D7','D7 toàn game','Chờ D7'],v.groups.map(g=>[label[g.arm],g.viewed,g.ready,g.replayEligible,g.replayed,rate(g.replayed,g.replayEligible),g.replayPending,g.d1Eligible,g.d1Returned,rate(g.d1Returned,g.d1Eligible),g.d1Game,g.retentionPendingD1,g.d7Eligible,g.d7Returned,rate(g.d7Returned,g.d7Eligible),g.d7Game,g.retentionPendingD7])));
 section(research,'1v1 · độ dài và khoảnh khắc chiến đấu',table(['Nhánh','Giây trung vị','Giây P90','Trận >90s','Combo15+','Thoát nguy hiểm','Thắng sau bị dẫn ≥40 máu'],v.groups.map(g=>[label[g.arm],g.durationSeconds.p50?.toFixed(1)??'—',g.durationSeconds.p90?.toFixed(1)??'—',g.over90,g.combo15,g.escaped,g.comeback])));
 research.append(el('p',v.unit+' '+v.time+' Lọc ván theo thời điểm bắt đầu; loại test theo cờ hiện hành. Số lượt client là của từng người, không phải trận. Chưa tự tuyên bố nhánh thắng.'));
 section(research,'1v1 · sự thật server sau rollout',table(['Nhánh','Cặp','Trận','Hoàn thành','Rời/hủy','Sát thương đối thủ','Tự mất máu','Máu hồi'],v.server.map(g=>[label[g.arm],g.pairs,g.matches,g.finished,g.quit,g.damage,g.selfDamage,g.healed])));research.append(el('p','Bảng server gồm cả kiểm thử, không áp dụng bộ lọc cohort/thiết bị/nguồn. Mỗi trận một dòng, ghi idempotent. Không dùng làm mẫu số retention.'));
 }
 if(j.groupSession?.available){const g=j.groupSession;section(research,'Đua nhóm · ván được server chốt',table(['Buổi có ván','Buổi đã chốt','Ván tính điểm','Buổi chơi ≥2 ván','Ván huỷ','Lượt tham gia','Lượt rời giữa ván','Thời gian ván TB (giây)'],[[g.bouts,g.finalizedBouts??'—',g.rounds,g.replayedBouts,g.cancelled,g.participations,g.left,g.meanRoundMs==null?'—':Math.round(g.meanRoundMs/1000)]]));research.append(el('p','Buổi đã chốt tính theo thời điểm chốt, mỗi buổi một bản ghi. Các chỉ số ván theo thời điểm kết thúc trong khoảng ngày: mỗi ván một bản ghi, không nhân theo số người. Bảng server gồm mọi phòng, kể cả kiểm thử; chưa áp dụng bộ lọc thiết bị, nguồn, tài khoản hoặc mốc distribute. Buổi có nhiều ván ngoài khoảng ngày có thể chỉ được tính một ván trong khoảng này.'));}
 });
 draw('tower',!!j.tower,research=>renderTower(j.tower,research));
 draw('mastery',!!j.sprintMastery,research=>renderSprintMastery(j.sprintMastery,research));
 draw('engagement',!!j.engagement?.options,research=>{
 renderEngagement(j.engagement,research,j.activation);
 if(j.engagement?.group){const g=j.engagement.group;section(research,'Đua nhóm · hành vi trên client',table(['Hành động','Lượt','Thiết bị'],g.actions.map(x=>[({close_vote:'Đồng ý chốt buổi',close_cancel:'Rút đồng ý chốt',finalized:'Nhận kết quả chốt trực tiếp',throne_seen:'Mở vinh danh',throne_impact:'Cú đập vinh danh',throne_skip:'Bỏ qua cinematic',throne_share:'Bấm khoe ngai vàng',throne_share_success:'Share xác nhận hoàn tất',throne_share_opened:'Mở bảng chia sẻ native',throne_share_download:'Tải ảnh',throne_share_cancel:'Hủy chia sẻ',throne_share_failed:'Lỗi chia sẻ'})[x.action]||x.action,x.events,x.devices])));research.append(el('p','Áp dụng cùng cohort, loại thiết bị kiểm thử và bộ lọc engagement. Chỉ đo từ group-session-v1. Mở QR / sao chép / mở bảng share không chứng minh đã gửi hay người nhận đã quét. invite_shared là client xác nhận hoàn tất share; không quy thành lượt mời thành công. Vinh danh group-throne-v1: finalized là client nhận chuyển tiếp chốt buổi; không phải số buổi duy nhất. Share native chỉ ghi mở bảng chia sẻ, không suy thành gửi ảnh thành công.'));}
 });
 draw('channels',!!j.channelFlow,research=>{
   renderChannelFlow(j.channelFlow,research);
   if(j.promptSuppressions)section(research,'Lời mời bị chặn',table(['Lời mời','Lý do','Số sự kiện'],j.promptSuppressions.map(r=>[r.invite,r.reason,r.events])));
 });
 draw('practice',!!(j.practiceDetails||j.engagement?.practice),research=>renderPracticeDetails(j.practiceDetails??j.engagement,research));
 draw('profiles',!!j.profiles,research=>{
 section(research,'Profile và lý do đến thử',table(['Nhóm tuổi / động lực','Thiết bị','Trả lời A','Chơi lại','Quay lại chơi','Đủ 7 ngày','≥3 ngày / 7 ngày','Chế độ / thời gian'],j.profiles.map(x=>[x.key.split('|').map(k=>labels[k]||k).join(' / '),x.visitors,x.answered,x.replayed,x.returned,x.mature,x.threeDays,x.modes.filter(r=>r.plays).map(r=>modeName(r.mode)+': '+r.plays+' ván / '+r.seconds+'s').join('; ')])));
 section(research,'Chế độ chơi và thời gian thực',table(['Chế độ','Ván bắt đầu thật','Giây nhìn màn hình game'],j.totals.modes.map(x=>[modeName(x.mode),x.plays,x.seconds])));
 });
 draw('feel',!!j.feel,research=>{
 if(j.feel){
   const rows=j.feel.rows;
   section(research,'Chơi lại nhanh và trung vị theo người chơi',table(['Chế độ','Thiết bị chơi','Ván bắt đầu','Trung vị ván / thiết bị','Ván đã xong','Ván đã rời','Rời rồi chơi lại cùng chế độ ≤30s','Rời đã đủ 30s quan sát','Không chơi lại nhanh'],rows.map(x=>[modeName(x.mode),x.players,x.starts,x.medianPlays??'—',x.finished,x.quits,x.retried,x.quitObserved,x.noQuickRetry])));
   research.append(el('p','Chơi lại nhanh là hành vi đã thấy, chưa tự kết luận săn kỷ lục hay chán. Không chơi lại trong 30 giây cũng không chứng minh đã bỏ game. Ván thiếu sự kiện kết thúc không bị coi là bỏ. Trung vị đếm theo thiết bị/trình duyệt.'));
   section(research,'Combo và phản hồi · '+j.feel.version,table(['Chế độ','Ván có đo mới','Có kết thúc để đọc hậu quả','Đạt ×5','×10','×15','×20','×30','Trung vị combo cao nhất (ván kết thúc)','Đứt chuỗi ≥5','Lỗi / bỏ / hết giờ','Trả lời tiếp ≤10s sau lỗi'],rows.map(x=>[modeName(x.mode),x.measured,x.terminal,...x.milestones.map(m=>m.runs),x.maxComboMedian??'—',x.breaks,x.errors,x.answeredAfterError])));
   research.append(el('p','Mỗi mốc chỉ đếm một lần mỗi ván; không thu số người chơi gõ. Các chỉ số lỗi/đứt/tiếp tục chỉ lấy ván có kết thúc. Trả lời tiếp gồm đúng, sai hoặc bấm bỏ qua; không tính việc tự hết giờ. Dữ liệu trước feel-v2 chưa đo; số 0 với mẫu 0 không có nghĩa là hiệu ứng không hoạt động.'));
   section(research,'Phiên bản luật trong mẫu đang đọc',table(['Chế độ','Luật','Số ván'],rows.flatMap(x=>x.versions.map(v=>[modeName(x.mode),v.rules,v.runs]))));
 }
 });
 draw('sessions',!!j.lastModes,research=>{
 section(research,'Chế độ cuối phiên đã rời',table(['Chế độ','Số phiên'],j.lastModes.map(x=>[modeName(x.mode),x.sessions])));
 research.append(el('p','Phiên đã rời: đóng trang hoặc không có sự kiện ≥30 phút. Đây là dấu dừng chơi, không tự kết luận người chơi chán.'));
 });
 draw('details',!!j.visitors,research=>{
 const list=table(['Thiết bị (bấm để xem)','Tài khoản ID','Nguồn đầu','Nguồn lần vào gần nhất','Chạm / gõ','Nhập số','Bắt đầu','Hoàn thành','Ngày chơi','Chế độ chính','Lần đầu','Lần cuối'],j.visitors.map(x=>[x.visitor,x.users.join(', ')||'khách',x.source.link||x.source.source||'trực tiếp',x.currentSource?.link||x.currentSource?.source||'trực tiếp',x.interacted?'Có':'Chưa ghi nhận',x.entered?'Có':'Chưa ghi nhận',x.starts,x.finishes,x.days,modeName(x.main),d(x.first),d(x.last)]),(row,i)=>{const cell=row.cells[0],v=j.visitors[i].visitor;cell.style.cursor='pointer';cell.onclick=()=>void showTimeline(v);});section(research,'Từng thiết bị: nguồn → ván → khảo sát → quay lại',list);
 section(research,'Ván chơi khi đã đăng nhập trên từng tài khoản',table(['Tài khoản ID','Thiết bị','Ván bắt đầu','Ván hoàn thành'],j.accounts.map(x=>[x.user,x.devices,x.starts,x.finishes])));
 const contacts=el('div'),seeContacts=el('button','Xem liên hệ xin feedback');seeContacts.type='button';const contactResult=el('div');
 seeContacts.onclick=async()=>{seeContacts.disabled=true;try{const out=await call('contacts');contactResult.textContent='';contactResult.append(table(['Tài khoản','Tên','Email tự nguyện','Số điện thoại tự nguyện','Đã cung cấp lúc'],out.contacts.map(x=>[x.username,x.name,x.email||'—',x.phone||'—',d(x.created)])));if(!out.contacts.length)contactResult.append(el('p','Chưa có ai để lại thông tin liên hệ.'));}catch(x){contactResult.textContent=x.message;}finally{seeContacts.disabled=false;}};
 contacts.append(el('p','Chỉ dùng các liên hệ tự nguyện này để xin feedback về game.'),seeContacts,contactResult);section(research,'Liên hệ xin feedback (riêng tư)',contacts);
 const recoveryEmailPanel=el('div'),seeRecovery=el('button','Xem email khôi phục');seeRecovery.type='button';const recoveryResult=el('div');
 seeRecovery.onclick=async()=>{seeRecovery.disabled=true;try{const out=await call('recovery-emails');recoveryResult.textContent='';recoveryResult.append(el('p',out.mailReady?'Dịch vụ gửi email đã có cấu hình.':'Chưa cấu hình dịch vụ gửi email: cần RESEND_API_KEY và ACCOUNT_MAIL_FROM trên Railway.'));recoveryResult.append(table(['Tài khoản','Tên','Email khôi phục','Trạng thái','Đã lưu lúc'],out.accounts.map(x=>[x.username,x.name,x.email||'—',x.email?'Đã lưu':'Chưa bổ sung',x.created?d(x.created):'—'])));}catch(x){recoveryResult.textContent=x.message;}finally{seeRecovery.disabled=false;}};
 recoveryEmailPanel.append(el('p','Email dùng để lấy lại tài khoản, không tự dùng xin feedback. Không gộp tài khoản trùng email.'),seeRecovery,recoveryResult);section(research,'Email khôi phục (riêng tư)',recoveryEmailPanel);

 section(research,'Đánh dấu đã lưu',table(['ID','Kiểm thử','Ghi chú'],j.flags.map(x=>[x.identity,x.is_test?'Có':'Không',x.note])));
 });
 draw('feedback',!!j.feedback,research=>{
 section(research,'Góp ý gần nhất',table(['Thiết bị','Chế độ','Thời điểm','Góp ý'],j.feedback.map(x=>[x.visitor,modeName(x.mode)||'màn chính',d(x.created),x.message])));
 });
 if(!document.getElementById('timeline')){const detail=el('div');detail.id='timeline';research.append(detail);}
 if(window.scrollY!==scroll)window.scrollTo(0,scroll);
}
let toolsReady=false,toolsBusy=false;
async function loadResearchTools(){
 const panel=document.getElementById('research-tools'),body=document.getElementById('research-tools-body');
 if(toolsReady||toolsBusy)return;
 panel.hidden=false;toolsBusy=true;
 try{
  const data=await call('research-links');
  body.textContent='';
  renderResearchTools(data,body);toolsReady=true;
 }catch{
  body.textContent='Chưa tải được danh sách link.';
  const retry=el('button','Thử tải danh sách link');retry.type='button';retry.onclick=()=>void loadResearchTools();body.append(retry);
 }finally{toolsBusy=false;}
}
function renderResearchTools(j,research){
 const recovery=el('form');recovery.className='box';
 recovery.append(el('h2','Giúp người chơi quên mật khẩu'),el('p','Nhập tên đăng nhập sau khi xác nhận đúng người chơi. Link có hạn 30 phút và chỉ dùng một lần. Tạo link mới sẽ thay link cũ; mật khẩu và các phiên hiện tại chưa đổi.'));
 const resetUser=control(recovery,'Tên đăng nhập');resetUser.setAttribute('aria-label','Tên đăng nhập cần đặt lại');resetUser.autocomplete='off';resetUser.required=true;
 const resetButton=el('button','Tạo link đặt lại mật khẩu');recovery.append(resetButton);
 const resetResult=el('div');resetResult.setAttribute('role','status');resetResult.setAttribute('aria-live','polite');recovery.append(resetResult);
 recovery.onsubmit=async e=>{
   e.preventDefault();if(resetButton.disabled)return;resetButton.disabled=true;resetResult.textContent='Đang tạo…';
   try{
     const out=await call('password-reset',{username:resetUser.value.trim().toLowerCase()});
     resetResult.textContent='';resetResult.className='link-result';resetResult.append(el('strong','Link cho @'+out.username+' · '+out.name),el('p','Hết hạn: '+d(out.expires)+'. Gửi riêng cho người này. Họ tự đặt mật khẩu mới; kỷ lục giữ nguyên.'));
     const url=el('input');url.type='text';url.readOnly=true;url.value=out.url;url.setAttribute('aria-label','Link đặt lại mật khẩu');url.onclick=()=>url.select();
     const copy=el('button','Sao chép link đặt lại');copy.type='button';const copied=el('span');
     copy.onclick=async()=>{try{await navigator.clipboard.writeText(out.url);copied.textContent=' Đã sao chép!';}catch{url.focus();url.select();copied.textContent=' Nhấn ⌘C hoặc Ctrl+C để sao chép link đã chọn.';}};
     resetResult.append(url,copy,copied);
   }catch(x){resetResult.className='error';resetResult.textContent=x.message;}finally{resetButton.disabled=false;}
 };research.append(recovery);

 const create=el('form');create.className='box';create.append(el('h3','Tạo link riêng cho bài đăng'));
 const code=control(create,'Mã (vd g01_p01)'),community=control(create,'Tên group'),kind=el('select');[['game','Game'],['math','Toán'],['other','Khác']].forEach(([v,n])=>{const op=el('option',n);op.value=v;kind.append(op)});create.append(kind);
 const message=control(create,'Thông điệp','text','Giới thiệu chung'),campaign=control(create,'Chiến dịch','text','4-tuan'),post=control(create,'Link bài (có thể để trống)');
 const linkNoteInput=control(create,'Ghi chú (có thể bổ sung sau)');linkNoteInput.maxLength=2000;post.type='url';post.maxLength=500;
 const destinationLabel=el('label','Điểm đến '),destination=el('select');destination.setAttribute('aria-label','Điểm đến');
 [['menu','Màn hình chính'],['sprint','Nước Rút — vào chơi ngay']].forEach(([v,n])=>{const op=el('option',n);op.value=v;destination.append(op);});destinationLabel.append(destination);create.append(destinationLabel);
 const distributed=control(create,'Bắt đầu distribute (giờ Việt Nam, có thể để trống)','datetime-local');
 create.append(el('p','Link Nước Rút vào chơi ngay. Bạn có thể để trống link bài đăng và ghi chú rồi bổ sung trong bảng bên dưới.'));
 const submit=el('button','Tạo link');create.append(submit);
 const result=el('div');result.setAttribute('role','status');result.setAttribute('aria-live','polite');create.append(result);
 const sourceWrap=el('div');
 const linkOf=x=>'https://nham-nhanh.vercel.app/r/'+x.code;
 const renderSources=()=>{
   sourceWrap.textContent='';
   if(!j.links.length){sourceWrap.append(el('p','Chưa có link nào. Điền tên group và bấm Tạo link ở trên.'));return;}
   const rows=table(['Mã','Link để đăng','Điểm đến','Bài đăng','Ghi chú','Mốc distribute (giờ Việt Nam)'],j.links.map(x=>[x.code,linkOf(x),destinationName(x.destination),'','','']),(row,i)=>{const item=j.links[i],cell=row.cells[1];cell.textContent='';const a=el('a',linkOf(item));a.href=linkOf(item);a.target='_blank';a.rel='noopener';cell.append(a);
     const postCell=row.cells[3],noteCell=row.cells[4],postInput=el('input'),noteInput=el('textarea'),detailsSave=el('button','Lưu bài đăng & ghi chú'),detailsState=el('span');
     postInput.type='url';postInput.maxLength=500;postInput.value=item.post_url||'';postInput.placeholder='https://…';postInput.style.width='260px';postInput.setAttribute('aria-label','Link bài đăng '+item.code);
     noteInput.rows=2;noteInput.maxLength=2000;noteInput.value=item.note||'';noteInput.placeholder='Ghi chú cho link này';noteInput.style.width='220px';noteInput.setAttribute('aria-label','Ghi chú '+item.code);
     detailsSave.type='button';detailsSave.setAttribute('aria-label','Lưu bài đăng và ghi chú '+item.code);detailsState.setAttribute('role','status');detailsState.setAttribute('aria-live','polite');
     postInput.oninput=noteInput.oninput=()=>{detailsState.textContent='Chưa lưu';detailsState.className='';};
     detailsSave.onclick=async()=>{if(detailsSave.disabled)return;detailsSave.disabled=true;postInput.readOnly=noteInput.readOnly=true;detailsState.className='';detailsState.textContent='Đang lưu…';try{const out=await call('link-details',{code:item.code,post_url:postInput.value,note:noteInput.value});item.post_url=out.post_url;item.note=out.note;postInput.value=out.post_url;noteInput.value=out.note;detailsState.textContent='Đã lưu. Bạn có thể sửa tiếp link khác; bấm Xem khi muốn cập nhật báo cáo.';}catch(e){detailsState.className='error';detailsState.textContent=e.message||'Chưa lưu được. Hãy thử lại.';}finally{detailsSave.disabled=false;postInput.readOnly=noteInput.readOnly=false;}};
     postCell.append(postInput);noteCell.append(noteInput,detailsSave,detailsState);
     const periodCell=row.cells[5],input=el('input');input.type='datetime-local';input.value=dateVN(item.distributed_at);input.setAttribute('aria-label','Mốc distribute '+item.code);
     const save=el('button','Lưu mốc');save.type='button';save.setAttribute('aria-label','Lưu mốc '+item.code);const state=el('span');state.setAttribute('role','status');
     input.oninput=()=>{state.className='';state.textContent='Chưa lưu';};
     save.onclick=async()=>{if(save.disabled)return;save.disabled=true;input.readOnly=true;state.className='';state.textContent='Đang lưu…';try{const at=readDateVN(input);await call('link-distribution',{code:item.code,distributed_at:at});item.distributed_at=at;input.value=dateVN(at);state.textContent='Đã lưu mốc'+(at===null?' (để trống)':' '+dateVN(at).replace('T',' '))+' (giờ Việt Nam). Bạn có thể sửa tiếp link khác; bấm Xem khi muốn tính lại báo cáo theo mốc mới.';}catch(x){state.className='error';state.textContent=x.message||'Chưa lưu được. Hãy thử lại.';}finally{save.disabled=false;input.readOnly=false;}};
     periodCell.append(input,save,state);
   });
   sourceWrap.append(rows);
 };
 code.setAttribute('placeholder','vd g01_p01');community.setAttribute('placeholder','Tên group bạn sẽ đăng bài');
 code.onblur=()=>{code.value=code.value.trim().toLowerCase();};
 create.onsubmit=async e=>{
   e.preventDefault();if(submit.disabled)return;
   code.value=code.value.trim().toLowerCase();result.textContent='';result.className='';
   if(!/^[a-z0-9_-]{3,40}$/.test(code.value)){result.className='error';result.textContent='Chưa tạo được: mã cần 3–40 chữ không dấu, số, _ hoặc -, không có khoảng trắng.';code.focus();return;}
   if(!community.value.trim()){result.className='error';result.textContent='Chưa tạo được: bạn cần điền Tên group.';community.focus();return;}
   if(!message.value.trim()){result.className='error';result.textContent='Chưa tạo được: bạn cần điền Thông điệp.';message.focus();return;}
   const input={code:code.value,community:community.value.trim(),kind:kind.value,message:message.value,campaign:campaign.value,post_url:post.value,note:linkNoteInput.value,destination:destination.value,distributed_at:readDateVN(distributed)};
   submit.disabled=true;submit.textContent='Đang tạo…';result.textContent='Đang tạo link…';
   try{
     const out=await call('link',input);
     result.textContent='';result.className='link-result';result.append(el('strong',out.reused?'Link này đã có sẵn — bạn có thể sao chép bên dưới:':'Đã tạo link thành công — sao chép link này để đăng bài:'));
     result.append(el('p','Điểm đến: '+destinationName(input.destination)));
     const url=el('input');url.type='text';url.readOnly=true;url.value=out.url;url.setAttribute('aria-label','Link vừa tạo');url.onclick=()=>url.select();result.append(url);
     const copy=el('button','Sao chép link');copy.type='button';const copied=el('span');copied.setAttribute('role','status');
     copy.onclick=async()=>{try{await navigator.clipboard.writeText(out.url);copied.textContent=' Đã sao chép!';}catch{url.focus();url.select();copied.textContent=' Link đã được chọn. Nhấn ⌘C trên Mac hoặc Ctrl+C để sao chép.';}};
     const open=el('a','Mở link');open.href=out.url;open.target='_blank';open.rel='noopener';result.append(copy,' ',open,copied);
     if(!j.links.some(x=>x.code===input.code))j.links.unshift(input);renderSources();
     result.scrollIntoView({block:'nearest'});
   }catch(x){result.className='error';result.textContent='Chưa tạo được: '+(x.message||'Kiểm tra kết nối và thử lại.');}
   finally{submit.disabled=false;submit.textContent='Tạo link';}
 };research.append(create);renderSources();research.append(sourceWrap);
 const flag=el('form');flag.className='box';const identity=control(flag,'ID thiết bị hoặc tài khoản'),test=control(flag,'Kiểm thử','checkbox'),note=control(flag,'Ghi chú / lần chủ động nhắc quay lại');flag.append(el('button','Lưu đánh dấu'));const status=el('p');flag.append(status);
 flag.onsubmit=async e=>{e.preventDefault();try{await call('flag',{identity:identity.value.trim(),is_test:test.checked,note:note.value});sourceEditing=false;await loadResearch();}catch(x){status.textContent=x.message;}};const markSelf=el('button','Đánh dấu trình duyệt này là kiểm thử');markSelf.type='button';
 markSelf.onclick=async()=>{try{const v=localStorage.getItem('visitor:v1');if(!v||!/^[a-f0-9]{32}$/.test(v))throw new Error('Trình duyệt này chưa có mã chơi. Mở game trước hoặc dùng ID thiết bị ở bảng trên.');await call('flag',{identity:v,is_test:true,note:'Trình duyệt quản trị thử game'});sourceEditing=false;await loadResearch();}catch(x){status.textContent=x.message;}};flag.append(markSelf);research.append(flag);
}
async function showTimeline(visitor,before){const target=document.getElementById('timeline');if(!before)target.textContent='Đang tải…';try{const j=await call('timeline?visitor='+visitor+(before?'&before='+encodeURIComponent(before):''));if(!before)target.textContent='';target.querySelector('[data-more]')?.remove();section(target,'Dòng thời gian: '+visitor,table(['Thời điểm','Sự kiện','Chế độ','Phiên','Ván','Nguồn','Chi tiết'],j.events.map(x=>[d(x.occurred),en(x.type),modeName(x.mode),x.session.slice(0,8),x.play?.slice(0,8)||'',x.source.link||x.source.source||'',JSON.stringify(x.data)])));if(j.nextCursor){const more=el('button','Tải 500 sự kiện trước');more.dataset.more='1';more.onclick=async()=>{more.disabled=true;try{await showTimeline(visitor,j.nextCursor);}finally{more.disabled=false;}};target.append(more);}if(!before)target.scrollIntoView({behavior:'smooth'});}catch(x){target.append(el('p',x.message));}}

document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&lastResearchLoaded&&!researchBusy&&document.getElementById('k').value)void loadResearch(false,true).catch(()=>{});});
document.getElementById('f').addEventListener('submit',async e=>{e.preventDefault();sourceEditing=false;try{await loadResearch();}catch{/* Trạng thái và nút thử lại do loadResearch hiển thị. */}});
</script></html>`);
