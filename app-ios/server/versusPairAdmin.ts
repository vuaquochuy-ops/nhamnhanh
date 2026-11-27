export const VERSUS_PAIR_ADMIN_SCRIPT=String.raw`
function renderPairStudy(v,parent){
 if(!v?.available)return;
 const box=el('div');box.className='box';parent.append(box);
 section(box,'A/B 1v1 · số trận hoàn thành mỗi cặp trong 7 ngày',el('p',v.note));
 const plan=v.plan,phase=v.stoppedAt!=null?'Đã dừng · mọi trận mới dùng vs6':plan.phase==='pilot'?'Pilot · kiểm tra gán nhánh và log':'Đo chính · kế hoạch đã khóa';
 box.append(el('strong',phase),el('p','Bắt đầu '+d(plan.started)+(plan.enroll_until?' · Hết tuyển '+d(plan.enroll_until)+' · Đọc đủ 7 ngày cho toàn mẫu từ '+d(plan.enroll_until+7*86400000):' · Chưa chốt kế hoạch đo chính.')));
 if(plan.phase==='main')box.append(el('p','Mức tăng tối thiểu '+plan.mde+'% · '+plan.sample+' cặp đủ 7 ngày mỗi nhánh · '+plan.recruit_days+' ngày tuyển. Cơ sở cỡ mẫu: '+plan.rationale));
 if(v.stoppedAt!=null)box.append(el('p','Dừng lúc '+d(v.stoppedAt)+' · Số liệu được đóng tại mốc dừng; cặp chưa đủ 168 giờ không trở thành mẫu hoàn chỉnh. Đây là quyết định sản phẩm, không phải kết luận thắng/thua thống kê.'));
 const labels={control:'A · vs6',combat:'B · vs7',preview:'Preview',legacy:'App cũ',unassigned:'Thiếu danh tính'};
 box.append(table(['Loại gán','Cặp/bản gán'],Object.entries(v.diagnostics).map(([k,n])=>[labels[k]||k,n])));
 const why={missing_identity:'Thiếu danh tính xác minh',prior_vs7_late:'Log tới trễ xác nhận đã thấy vs7 trước gán',identity_collision:'Hai danh tính được nối về cùng người',identity_merge_duplicate:'Cặp đã có bản gán sớm hơn sau khi nối alias',test:'Tài khoản/thiết bị kiểm thử',prior_vs7:'Đã có bằng chứng thấy vs7',preview:'Chơi thử chỉ định',legacy:'Client cũ',unassigned:'Thiếu danh tính, ngoài A/B',after_enrollment:'Sau hạn tuyển mẫu',account_deleted:'Tài khoản tự xóa'};
 box.append(table(['Lý do ngoài mẫu chính (có thể trùng)','Số bản gán'],Object.entries(v.exclusions).map(([k,n])=>[why[k]||k,n])));
 const q=v.quality;
 box.append(table(['Kiểm tra tỷ lệ cặp A/B','A','B','p nhị thức hai phía','SRM p<0,0005'],[{name:'Toàn cặp A/B hợp lệ',...q.allRandom},{name:'Mẫu chính',...q.primary},...q.byHistory.map(x=>({name:x.history==='new'?'Cặp mới':'Cặp từng đấu',...x}))].map(x=>[x.name,x.a,x.b,x.p==null?'—':x.p.toPrecision(4),x.failed?'LỆCH — cần điều tra':'Chưa phát hiện lệch'])));
 box.append(el('p','unassigned: '+q.unassigned+' — không có đủ hai credential hợp lệ; đã phân loại, ngoài A/B. Không đánh giá 50/50 bằng số trận hoặc số người. “Cặp mới” nghĩa là chưa có trận trong lịch sử đã ghi. Lẫn nhánh không bị loại sau gán.'));
 box.append(table(['Nhánh · đặc điểm trước gán','Hai người mới chơi 1v1','Một người có kinh nghiệm','Cả hai có kinh nghiệm','Cặp thiếu mã thiết bị'],v.groups.map(g=>[labels[g.arm],g.bothNew,g.oneExperienced,g.bothExperienced,g.missingDevice])));
 const status={stopped:'Đã dừng thử nghiệm, giữ dữ liệu lịch sử',pilot:'Đang pilot, chưa dùng để chọn bản thắng',waiting_for_full_window:'Chờ hết tuyển và đủ cửa sổ 168 giờ của toàn mẫu',insufficient_sample:'Chưa đủ cỡ mẫu đã chốt',srm_failed:'SRM lệch, cần điều tra trước khi đọc tác động'};
 box.append(el('p',v.status.length?v.status.map(s=>status[s]||s).join(' · '):'Đã đủ điều kiện đọc mô tả; chưa tự kết luận nhân quả hoặc bản thắng.'));
 box.append(table(['Nhánh','Cặp mẫu chính','Đủ 7 ngày',v.stoppedAt!=null?'Chưa đủ 168 giờ khi dừng':'Đang chờ','Lẫn nhánh','0 trận hoàn thành','Trận hoàn thành/cặp','Hoàn thành ≥2 / cặp đủ 7 ngày','Bắt đầu ≥2 / cặp đủ 7 ngày','Ngày có nhập/cặp','Ngày quay lại/cặp'],v.groups.map(g=>[labels[g.arm],g.assigned,g.mature,g.pending,g.mixed,v.reveal?g.zeroCompleted:'Đang khóa',v.reveal?(g.completedPerPair.mean?.toFixed(2)??'—'):'Đang khóa',v.reveal?g.second+' ('+rate(g.second,g.mature)+')':'Đang khóa',v.reveal?g.secondStarted+' ('+rate(g.secondStarted,g.mature)+')':'Đang khóa',v.reveal?(g.daysPerPair.mean?.toFixed(2)??'—'):'Đang khóa',v.reveal?(g.returnDaysPerPair.mean?.toFixed(2)??'—'):'Đang khóa'])));
 if(v.reveal)box.append(el('p','Chênh lệch B/A: '+(v.lift==null?'chưa tính được (thiếu mẫu hoặc A=0)':v.lift.toFixed(1)+'%')+'. Mỗi cặp chỉ tính một lần; gồm cặp có 0 trận.'));
 if(v.reveal)box.append(table(['Nhóm trước khi gán','Nhánh','Cặp đủ 7 ngày','Trận hoàn thành/cặp'],v.groups.flatMap(g=>g.history.map(h=>[h.history==='new'?'Mới':'Từng đấu',labels[g.arm],h.n,h.completedPerPair.mean?.toFixed(2)??'—']))));
 box.append(table(['Nhánh · cặp đủ 7 ngày','Trận bắt đầu','Bỏ chủ động','Tỷ lệ bỏ','Lỗi/ngắt kỹ thuật','Tỷ lệ lỗi/lượt đếm ngược','Thiếu kết thúc','Lần đủ 2 người','Đã vào trận','Tỷ lệ vào trận','Chờ bắt đầu TB (giây)'],v.groups.map(g=>[labels[g.arm],g.starts,g.quit,rate(g.quit,g.starts),g.technical,rate(g.technical,g.attempts),g.missing,g.encounters,g.converted,rate(g.converted,g.encounters),g.waitSeconds.mean?.toFixed(1)??'—'])));
 box.append(table(['Nhánh','Cặp đủ đo toàn game','Cặp thiếu đo','Ván có nhập/cặp · toàn game','Hoàn thành/cặp · toàn game','Phút chủ động/cặp · toàn game','Ván có nhập/cặp · chế độ khác','Phút chủ động/cặp · chế độ khác'],v.groups.map(g=>[labels[g.arm],g.gameStartsPerPair.n,g.missingGamePairs,g.gameStartsPerPair.mean?.toFixed(2)??'—',g.gameFinishedPerPair.mean?.toFixed(2)??'—',g.gameMinutesPerPair.mean?.toFixed(2)??'—',g.otherStartsPerPair.mean?.toFixed(2)??'—',g.otherMinutesPerPair.mean?.toFixed(2)??'—'])));
 box.append(el('p','Lỗi kỹ thuật vẫn giữ cặp trong mẫu số chính, trận không hoàn thành không tăng tử số. Phút chủ động lấy mẫu đo trong cửa sổ, không kéo số sau 7 ngày vào. Bảng toàn game chỉ có cặp đủ dữ liệu của cả hai người; xem số thiếu đo trước khi so sánh. Những người xuất hiện ở nhiều cặp làm các cặp phụ thuộc nhau.'));
 if(plan.phase==='pilot'&&v.stoppedAt==null){
  const pooled=v.planning.pooled;
  box.append(el('p','Lập cỡ mẫu từ pilot gộp hai nhánh: '+pooled.n+' cặp đủ 7 ngày · trung bình '+(pooled.mean?.toFixed(2)??'—')+' · phương sai '+(pooled.variance?.toFixed(2)??'—')+'. '+v.planning.assumptions));
  const form=el('form');form.className='box';form.append(el('strong','Chốt trước khi bắt đầu đo chính'));
  const mde=control(form,'Mức tăng tối thiểu đáng triển khai (%)','number'),sample=control(form,'Cỡ mẫu cần đủ 7 ngày mỗi nhánh','number'),days=control(form,'Số ngày tuyển mẫu','number'),rationale=control(form,'Cơ sở tính cỡ mẫu / xử lý người trùng cặp'),confirmation=control(form,'Nhập BAT DAU DO CHINH để xác nhận');
  mde.min='0.1';mde.max='200';mde.step='0.1';sample.min='20';days.min='7';days.max='180';[mde,sample,days,rationale,confirmation].forEach(x=>x.required=true);
  const estimate=el('p');form.append(estimate);mde.oninput=()=>{const delta=pooled.mean*Number(mde.value)/100;estimate.textContent=pooled.n>1&&delta>0?'Ước tính độc lập khoảng '+Math.ceil(2*(1.96+0.84)**2*pooled.variance/delta**2)+' cặp/nhánh; cần tăng mẫu nếu người trùng cặp. Công thức: '+v.planning.sampleFormula:'Chưa có đủ pilot 7 ngày để ước tính từ dữ liệu này.';};
  const checked=control(form,'Đã kiểm tra pilot: gán nhánh, log, SRM và lý do ngoài mẫu','checkbox');checked.required=true;
  const submit=el('button','Khóa kế hoạch và bắt đầu đo chính'),out=el('p');form.append(submit,out);box.append(form);
  form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;out.textContent='Đang lưu kế hoạch…';try{await call('versus-study/start',{qualityReviewed:checked.checked,mde:Number(mde.value),sample:Number(sample.value),recruitDays:Number(days.value),rationale:rationale.value,confirmation:confirmation.value});out.textContent='Đã khóa kế hoạch.';await loadResearch();}catch(x){out.textContent=x.message;}finally{submit.disabled=false;}};
 }
}
`;
