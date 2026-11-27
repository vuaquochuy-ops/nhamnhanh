import {LIBRARY_ADMIN_SCRIPT} from './libraryAdmin';
/** Khối dashboard bổ sung; bảng cũ vẫn giữ nguyên. */
export const ENGAGEMENT_ADMIN_SCRIPT = `
let engagementFilters={};
const engagementNames={screen_view:'Thấy màn hình',mode_select:'Chọn chế độ',play_ready:'Ván sẵn sàng',first_submit:'Nộp đáp án đầu',result_view:'Thấy kết quả',result_action:'Sau kết quả',page_exit:'Đóng/rời trang',auth_flow:'Tài khoản',layout_open:'Mở chọn bàn phím',layout_change:'Đổi bàn phím',client_error:'Lỗi client',
 finished:'Hoàn thành',restarted:'Chơi lại ngay trong trận',restart:'Chơi lại ngay trong trận',left:'Thoát chủ động',interrupted:'Ngắt kết nối / đối thủ rời',lost:'Mất dấu sau nhịp cuối',recent:'Chưa đủ thời gian kết luận',
 manual:'Chủ động',automatic:'Tự mở từ link',calculator:'789 ở trên',phone:'123 ở trên',account:'Đã đăng nhập',guest:'Khách',new:'Ngày đầu đến',returning:'Ngày sau lần đến đầu',mobile:'Điện thoại / khung nhỏ',desktop:'Máy tính / khung lớn',
 menu:'Màn chính',entry:'Mở ván từ link',game:'Màn chơi',result:'Kết quả',leaderboard:'Ngôi đền não to',challenge:'Thách đấu','password-reset':'Đặt lại mật khẩu',
 correct:'Đúng',wrong:'Sai',skip:'Bỏ qua',timeout:'Hết giờ',login:'Đăng nhập',register:'Đăng ký',restore:'Khôi phục phiên',session:'Phiên đăng nhập',forgot:'Quên mật khẩu',support:'Khôi phục thủ công',received:'Đã nhận yêu cầu thủ công',reset:'Đặt mật khẩu mới',mail:'Gửi thư khôi phục',
 open:'Mở',attempt:'Thử',success:'Thành công',accepted:'Nhận yêu cầu (chưa xác nhận gửi thư)',expired:'Hết hiệu lực',credentials:'Thông tin đăng nhập chưa đúng',rate_limited:'Giới hạn yêu cầu',server:'Lỗi server / dịch vụ chưa sẵn sàng',invalid:'Dữ liệu/link chưa hợp lệ',network:'Lỗi mạng',provider_accepted:'Nhà cung cấp nhận thư (chưa xác nhận giao)',failed:'Gửi thất bại',unavailable:'Chưa cấu hình gửi thư',retry:'Chơi lại',ready:'Sẵn sàng đấu lại',leave:'Rời phòng',direct:'Trực tiếp / chưa có nguồn'};
const en=x=>engagementNames[x]||labels[x]||x;
const ratio=(n,total)=>total?Math.round(n/total*1000)/10+'%':'—';
const elapsed=x=>x==null?'Chưa có dữ liệu':(x/1000).toFixed(2)+'s';
${LIBRARY_ADMIN_SCRIPT}
function renderPracticeDetails(j,box){
 renderLibrary(j.library,box);
 if(j.practice){const p=j.practice;
  section(box,'Luyện tập · hành trình riêng',table(['Lượt vào','Lượt vào có chọn dạng','Lượt vào có bắt đầu','Lượt luyện','Có nhập','Hoàn thành','Thoát có ghi nhận','Mất dấu >60s','Còn gần đây','Có dùng cách giải'],[[p.visits,p.selectedVisits,p.startedVisits,p.starts,p.inputs,p.completed,p.left,p.lost,p.recent,p.helped]]));
  box.append(el('p',p.available?'Chỉ đo từ practice-measure-v1. Một lượt vào có thể luyện nhiều lượt. Mất dấu không chứng minh chủ động bỏ. Thẻ ghi nhận là đã dựng trong danh sách, không chứng minh đã cuộn vào tầm nhìn.':'Chưa có tracking luyện tập mới; không điền ngược lịch sử.'));
  section(box,'Trạng thái góc luyện → chọn chơi',table(['Trạng thái đã thấy','Lượt vào','Lượt vào có chọn chế độ chơi'],p.hubStates.map(x=>[x.status,x.visits,x.selectedGame])));
  section(box,'Nguồn vào luyện',table(['Nguồn','Lượt vào','Lượt vào có luyện','Lượt luyện'],p.sources.map(x=>[en(x.source),x.opens,x.startedVisits,x.runs])));
  section(box,'Thẻ dạng đã dựng → chọn',table(['Mode','Skill','Dạng','Có khuyến nghị','Có lịch sử','Lượt vào có thẻ','Lượt vào chọn sau khi dựng'],p.cards.map(x=>[modeName(x.mode),x.skill,x.group,x.recommended,x.historical,x.renderedVisits,x.selectedVisits])));
  section(box,'Hành động luyện · lượt sự kiện',table(['Hành động','Lượt'],p.actions.map(x=>[x.action,x.n])));
  section(box,'Thời gian luyện · loại thời gian dừng/nền',table(['Trung vị thời gian luyện','Trung vị xem cách giải','Lượt luyện quay lại chế độ','Ván sau luyện có kết quả','Ván chưa có đủ mẫu cùng dạng'],[[elapsed(p.medianActiveMs),elapsed(p.medianHelpMs),p.returnedPractices,p.transferGames,p.noComparableGame]]));
  section(box,'Kết quả luyện theo đúng dạng và mốc',table(['Mode','Skill','Dạng','Mốc','Lượt câu','Độc lập','Đúng độc lập','Sai lần đầu','Bỏ qua','Có trợ giúp','Kịp mốc'],p.groups.map(x=>[modeName(x.mode),x.skill,x.group,elapsed(x.targetMs),x.n,x.independent,x.correct,x.wrong,x.skipped,x.assisted,x.fast])));
  section(box,'Điểm ngắt lượt luyện',table(['Trạng thái','Loại lượt','Mode','Skill','Vị trí câu','Lý do được ghi','Lượt'],p.drops.map(x=>[x.state,x.kind,x.mode?modeName(x.mode):'—',x.skill??'—',x.index??'—',x.reason??'—',x.n])));
  section(box,'Tải dữ liệu luyện',table(['Nơi gọi','Nguồn','Trạng thái cuối','Lượt','Trung vị'],p.loads.map(x=>[x.origin,x.source,x.state,x.n,elapsed(x.medianMs)])));
  section(box,'Sau luyện → chơi thật · so sánh quan sát',table(['Mode','Skill','Dạng','Cặp đủ mẫu','Từ lượt luyện hoàn thành','Đúng trước/n','Đúng sau/n','Thời gian đúng trước','Thời gian đúng sau'],p.transfer.map(x=>[modeName(x.mode),x.skill,x.group,x.pairs,x.completedPairs,x.beforeCorrect+'/'+x.beforeN,x.afterCorrect+'/'+x.afterN,elapsed(x.beforeMeanMs),elapsed(x.afterMeanMs)])));
  box.append(el('p','Liên kết luyện gần nhất trong 24 giờ, cùng chủ trên thiết bị. Mỗi cặp cần ít nhất 3 câu độc lập trước và sau trong cùng dạng, mode, luật và mốc thời gian. Không có baseline thì chưa kết luận tiến bộ; không so tốc độ khi chỉ có mẫu đúng ở một phía. Đây là quan sát, chưa chứng minh luyện gây cải thiện. Không cộng lượt luyện vào ván xếp hạng hay thay đổi định nghĩa activation/retention cũ.'));
 }

}
function renderEngagement(j,target,activation){
 if(!j)return;
 const box=el('div');box.className='box';box.id='engagement';target.append(box);
 box.append(el('h2','Engagement chi tiết · bổ sung'),el('p',j.firstMeasured==null?'Chưa nhận dữ liệu mới. Dữ liệu và bảng cũ vẫn giữ nguyên.':'Bắt đầu ghi nhận: '+d(j.firstMeasured)+' · '+j.version+'. Không điền số 0 thay dữ liệu lịch sử thiếu.'));
 const form=el('form');
 const names={mode:'Chế độ',device:'Thiết bị',browser:'Trình duyệt',app:'Phiên bản app',auth:'Tài khoản',layout:'Bàn phím',source:'Nguồn mỗi lần vào',audience:'Ngày đầu / quay lại'};
 const controls={};
 Object.entries(names).forEach(([key,name])=>{const l=el('label',name+' '),s=el('select');s.setAttribute('aria-label','Engagement: '+name);const all=el('option','Tất cả');all.value='';s.append(all);(j.options[key]||[]).forEach(value=>{const op=el('option',key==='mode'?modeName(value):en(value));op.value=value;s.append(op);});s.value=engagementFilters[key]||'';controls[key]=s;l.append(s);form.append(l);});
 form.oninput=()=>{sourceEditing=true;};form.append(el('button','Lọc engagement'));const status=el('span');form.append(status);form.onsubmit=async e=>{e.preventDefault();sourceEditing=false;engagementFilters=Object.fromEntries(Object.entries(controls).map(([k,s])=>[k,s.value]));try{await loadResearch();document.getElementById('engagement')?.scrollIntoView({block:'start'});}catch(x){status.textContent=x.message;}};box.append(form);
 box.append(el('p','Bộ lọc này chỉ áp dụng khối engagement mới. Khoảng ngày và loại thiết bị thử dùng chung báo cáo; mốc distribute vẫn chỉ áp dụng bảng nguồn cũ. Số lượng theo thiết bị trình duyệt, phiên và ván được ghi rõ; không đồng nghĩa số người.'));
 renderActivation(activation,box);

 if(!j.events){box.append(el('p','Chưa có dữ liệu mới khớp bộ lọc.'));return;}
 section(box,'Các mốc hành trình · thiết bị và lượt sự kiện',table(['Mốc','Thiết bị','Sự kiện','Trung vị từ lúc ván sẵn sàng'],j.steps.map(x=>[en(x.type),x.devices,x.events,elapsed(x.medianMs)])));
 box.append(el('p','Các mốc không phải phễu tuyệt đối: một thiết bị có thể chơi nhiều ván, đi thẳng từ link và quay lại màn trước. Bảng dưới so sánh trên cùng nhóm ván bắt đầu.'));
 section(box,'Vào ván chủ động / tự mở từ link',table(['Đường vào','Bắt đầu (ván)','Nhập số đầu','Tỷ lệ / bắt đầu','Nộp đầu','Tỷ lệ / bắt đầu','Hoàn thành','Tỷ lệ / bắt đầu'],j.paths.map(x=>[en(x.entry),x.started,x.entered,ratio(x.entered,x.started),x.submitted,ratio(x.submitted,x.started),x.finished,ratio(x.finished,x.started)])));
 section(box,'Trước ván đầu · theo phiên',table(['Phiên có đo','Phiên bắt đầu ván','Tỷ lệ / phiên','Trung vị chọn mode → sẵn sàng'],[[j.sessions.total,j.sessions.started,ratio(j.sessions.started,j.sessions.total),elapsed(j.sessions.prepareMedianMs)]]));
 section(box,'Phiên chưa bắt đầu ván · màn hình cuối ghi nhận',table(['Màn cuối','Phiên','Đã chọn mode','Ghi nhận đóng trang','Còn trong 60 giây quan sát'],j.sessions.prePlay.map(x=>[en(x.screen),x.sessions,x.selected,x.closed,x.recent])));
 box.append(el('p','Phiên chưa bắt đầu ván có thể chỉ vào xem hoặc đang thao tác. Màn cuối ghi nhận giúp tìm nơi bị ngắt, không tự kết luận nguyên nhân. Thời gian chuẩn bị gồm hướng dẫn/đếm ngược nếu có.'));
 section(box,'Màn hình được thấy',table(['Màn hình','Thiết bị','Lượt thấy'],j.screens.map(x=>[en(x.screen),x.devices,x.views])));
 section(box,'Cách ván dừng',table(['Trạng thái','Ván','Tỷ lệ / ván bắt đầu'],j.ends.map(x=>[en(x.state),x.count,ratio(x.count,j.input.runs)])));
 box.append(el('p','Không có finish/quit không tự coi là bỏ game. Đóng/rời trang là tín hiệu pagehide được nhận, có thể gồm điều hướng hoặc đưa trang vào bộ nhớ quay lại. Mất dấu: không có kết thúc và đã hơn 60 giây từ sự kiện cuối; không chứng minh mất mạng hay chủ động thoát.'));
 if(j.restarts)section(box,'Chơi lại ngay trong trận',table(['Ván dở bấm chơi lại','Ván mới bắt đầu bằng nút chơi lại','Ván dở có ván tiếp theo liên kết'],[[j.restarts.requested,j.restarts.started,j.restarts.linked]]));
 section(box,'Điểm ngắt trong ván',table(['Trạng thái','Số lượt câu đã xử lý','Dạng câu đang hiện','Bậc hiện tại','Kết quả câu trước','Lỗi liên tiếp','Ván','Trung vị thời lượng'],j.drops.map(x=>[en(x.state),x.progress,x.skill,x.level,en(x.outcome),x.streak,x.n,elapsed(x.medianMs)])));
 section(box,'Kết quả theo dạng câu · lượt xử lý câu',table(['Dạng','Bậc','Lượt','Đúng','Sai','Bỏ','Hết giờ','Trung vị trả lời'],j.questions.map(x=>[x.skill??'Chưa phân loại',x.level??'Chưa ghi',x.n,x.correct,x.wrong,x.skip,x.timeout,elapsed(x.medianMs)])));
 box.append(el('p','Câu được gom và gửi theo heartbeat/cuối ván; mất dấu có thể thiếu đoạn cuối. Multiplayer gồm phản hồi dự đoán và hiệu chỉnh, không dùng bảng này thay kết quả chính thức. Leo Tới Nóc chưa có mã kỹ năng đầy đủ nên có nhóm Chưa phân loại.'));
 section(box,'Sau màn kết quả · cùng chế độ',table(['Ván đã thấy kết quả','Có ván tiếp theo liên kết','Tỷ lệ chơi tiếp'],[[j.results.viewed,j.results.replayed,ratio(j.results.replayed,j.results.viewed)]]));
 section(box,'Hành động sau kết quả',table(['Hành động','Lượt'],j.results.actions.map(x=>[en(x.action),x.n])));
 section(box,'Đăng nhập và lấy lại tài khoản · lượt sự kiện',table(['Bước','Kết quả','Lượt'],j.auth.map(x=>[en(x.action),en(x.status),x.n])));
 if(j.keyboard){section(box,'Khám phá nút đổi bàn phím · cùng phiên',table(['Thiết bị mở bảng chọn','Lượt mở','Thiết bị đổi sau khi mở','Thiết bị bắt đầu ván sau đổi'],[[j.keyboard.openedDevices,j.keyboard.opens,j.keyboard.changedAfterOpenDevices,j.keyboard.playedAfterChangeDevices]]));section(box,'Đổi bố cục bàn phím',table(['Thiết bị có đo','Thiết bị bắt đầu ván','Thiết bị đã đổi ≥1 lần','Lượt đổi'],[[j.keyboard.devices,j.keyboard.players,j.keyboard.changedDevices,j.keyboard.changes]]));section(box,'Bố cục đã chọn và sử dụng',table(['Bố cục','Thiết bị đổi sang','Lượt đổi sang','Thiết bị bắt đầu ván với bố cục','Ván bắt đầu'],j.keyboard.layouts.map(x=>[en(x.layout),x.changedDevices,x.changes,x.players,x.runs])));box.append(el('p','Đếm theo thiết bị/trình duyệt trong khoảng và bộ lọc hiện tại. Một thiết bị có thể dùng cả hai bố cục. Lượt mở chỉ đo từ bản keyboard-discovery; không điền lại lịch sử cũ. Phễu yêu cầu mở → đổi → bắt đầu ván với bố cục đã đổi, cùng phiên. Không suy không đổi là không biết nút.'));}
 section(box,'Chẩn đoán nhập số',table(['Ván có đo','Thao tác đã nhận','Bỏ vì dấu câu cũ','Bỏ pointer lặp','Lỗi client ghi nhận'],[[j.input.runs,j.input.accepted,j.input.stale,j.input.duplicates,j.input.clientErrors]]));
 box.append(el('p','Không lưu nội dung phím, mật khẩu, email hoặc stack lỗi. Bộ đếm không nhận biết lần chạm mà trình duyệt chưa nhận. Chưa đo độ trễ vẽ ô nhập nếu chưa có cách đo đáng tin cậy.'));
 section(box,'Quay lại đúng D1 / D7 · nhóm ngày chơi đầu',table(['Ngày chơi đầu (VN)','Thiết bị mới chơi','Đủ quan sát D1','Chơi đúng D1','Tỷ lệ','Đủ quan sát D7','Chơi đúng D7','Tỷ lệ'],j.retention.map(x=>[x.day,x.devices,x.d1Eligible,x.d1Returned,ratio(x.d1Returned,x.d1Eligible),x.d7Eligible,x.d7Returned,ratio(x.d7Returned,x.d7Eligible)])));
 box.append(el('p','Chỉ tính người có ván đầu được đo bằng schema mới. Đợi hết ngày D1/D7 theo UTC+7 mới đưa vào mẫu số; quay lại phải bắt đầu ván đúng ngày đó. Không đủ thời gian hiện —, không coi là thất bại.'));
}
`;
