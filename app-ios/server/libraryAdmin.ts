export const LIBRARY_ADMIN_SCRIPT=`
function renderLibrary(p,box){
 if(!p)return;
 box.append(el('h2','Thư viện luyện mới · thời gian và engagement'));
 box.append(el('p',p.available?'Đo từ '+d(p.firstMeasured)+' · '+p.version+'. Thời gian là ước lượng tương tác theo tab, không phải đo sự chú ý.':'Chưa có dữ liệu thư viện mới trong bộ lọc. Không điền ngược dữ liệu lịch sử.'));
 section(box,'Tiếp cận và sử dụng',table(['Thiết bị thấy lối vào','Thiết bị có dữ liệu','Tài khoản','Thiết bị khách','Lượt vào','Có chọn bài','Có bắt đầu mới','Có thực hành'],[[p.entryDevices,p.devices,p.accounts,p.guestDevices,p.visits,p.selectedVisits,p.startedVisits,p.engagedVisits]]));
 section(box,'Các lượt học / tập / tự làm · server xác nhận',table(['Bắt đầu mới','Hoàn thành trong kỳ','Đạt phần','Master mới','Kết thúc sớm','Tiếp tục bài','Bắt đầu chưa có kết quả','Thao tác trả lời'],[[p.starts,p.completed,p.passed,p.firstMaster,p.endedEarly,p.resumed,p.unfinished,p.submissions]]));
 box.append(el('p','Một lượt vào có thể làm nhiều phần. Hoàn thành trong kỳ gồm cả lượt bắt đầu trước kỳ; không chia trực tiếp cho bắt đầu mới. Master mới chỉ tính lần đầu server xác nhận tự làm đạt. Chưa có kết quả không đồng nghĩa bỏ cuộc.'));
 const t=p.totalTimes;
 section(box,'Thời gian · tổng theo lượt vào',table(['Cả lượt','Trang hiển thị','Có tương tác gần đây','Học','Tập','Tự làm','Xem/chọn bài','Trợ giúp','Chờ/lỗi chặn','Tạm dừng'],[[elapsed(t.elapsedMs),elapsed(t.visibleMs),elapsed(t.activeMs),elapsed(t.learnMs),elapsed(t.practiceMs),elapsed(t.examMs),elapsed(t.browseMs),elapsed(t.helpMs),elapsed(t.waitMs),elapsed(t.pauseMs)]]));
 section(box,'Độ dài lần sử dụng',table(['Trung vị thời gian hoạt động','P75 thời gian hoạt động'],[[elapsed(p.medianActiveMs),elapsed(p.p75ActiveMs)]]));
 box.append(el('p','Hoạt động: trang hiển thị và trong 60 giây sau thao tác, loại chờ thao tác chặn và tạm dừng. Học/tập/tự làm không cộng thời gian trợ giúp. Nhịp 15 giây; đóng đột ngột có thể thiếu đoạn cuối. Thời gian đọc lâu không thao tác vẫn nằm trong thời gian hiển thị. Các tab đồng thời có thể chồng thời gian.'));
 section(box,'Độ sâu trong lần vào có thực hành',table(['Lượt vào làm ít nhất 2 phần/lượt','Trung vị lượt làm','Trung vị câu đã chấm'],[[p.continuedVisits,p.medianAttemptsPerEngagedVisit,p.medianQuestionsPerEngagedVisit]]));
 section(box,'Ngày thực hành trong khoảng chọn',table(['Số ngày luyện','Thiết bị'],p.daysDistribution.map(x=>[x.days,x.devices])));
 section(box,'Thực hành theo ngày Việt Nam',table(['Ngày','Thiết bị','Tài khoản'],p.daily.map(x=>[x.day,x.devices,x.accounts])));
 section(box,'Quay lại luyện · theo thiết bị, ngày Việt Nam',table(['Ngày','Đã đủ cửa sổ','Quay lại đúng ngày','Tỷ lệ','Chưa đủ ngày'],p.retention.map(x=>['D'+x.day,x.eligible,x.returned,ratio(x.returned,x.eligible),x.pending])));
 section(box,'Quay lại luyện · tài khoản xác thực riêng',table(['Ngày','Đã đủ cửa sổ','Quay lại đúng ngày','Tỷ lệ','Chưa đủ ngày'],p.accountRetention.map(x=>['D'+x.day,x.eligible,x.returned,ratio(x.returned,x.eligible),x.pending])));
 box.append(el('p','Ngày đầu có nhập được nhận hoặc thao tác trả lời server; mở trang đơn thuần không tính quay lại luyện. D1/D7 đợi hết ngày đích. Thiết bị không đồng nghĩa người; lịch sử khách không tự đổi thành tài khoản.'));
 section(box,'Nguồn vào luyện',table(['Nguồn','Lượt vào','Chọn bài','Bắt đầu mới','Có thực hành'],p.sources.map(x=>[en(x.source),x.visits,x.selected,x.started,x.engaged])));
 section(box,'Từng dạng / phần / nguồn / phiên bản',table(['Dạng','Phần','Nguồn','Nội dung / chấm','Bắt đầu mới','Hoàn thành','Đạt phần','Master mới','Kết thúc sớm','Câu đã chấm','Lần gửi','Lần sai','Câu sai tự làm','Đạt tốc độ','Chậm','Trợ giúp','Gián đoạn','Hết giờ'],p.courses.map(x=>[x.title,{learn:'Học',practice:'Tập',exam:'Tự làm'}[x.phase]||x.phase,x.origin,x.contentVersion+' / '+x.assessmentPolicy,x.starts,x.completed,x.passed,x.firstMaster,x.endedEarly,x.questions,x.submissions,x.wrongSubmissions,x.wrong,x.qualified,x.slow,x.assisted,x.interrupted,x.timeout])));
 section(box,'Điểm rời / thay màn · không suy lý do',table(['Dạng','Phần','Màn','Vị trí câu','Lượt'],p.drops.map(x=>[x.title,x.phase||'—',x.page||'—',x.index==null?'—':x.index+1,x.n])));
 section(box,'Tìm / lọc · không lưu chữ tìm kiếm',table(['Loại','Lựa chọn','Lần','Tìm không có kết quả'],p.filters.map(x=>[x.filter,x.option,x.n,x.empty])));
 section(box,'Bước hay vướng trong học/tập',table(['Dạng','Phần','Bước','Loại bước','Lần thử','Sai'],p.steps.map(x=>[x.title,x.phase,x.step,x.role,x.submissions,x.wrong])));
 section(box,'Thời gian từng dạng · tổng hoạt động',table(['Dạng','Lượt vào','Hoạt động','Trung vị/lượt','Học','Tập','Tự làm','Trợ giúp'],p.courseTimes.map(x=>[x.title,x.visits,elapsed(x.times.activeMs),elapsed(x.medianActiveMs),elapsed(x.times.learnMs),elapsed(x.times.practiceMs),elapsed(x.times.examMs),elapsed(x.times.helpMs)])));
 section(box,'Thẻ thực sự thấy → chọn',table(['Dạng','Nguồn','Lượt vào thấy thẻ','Có thấy rồi chọn'],p.cards.map(x=>[x.title,x.origin,x.visibleVisits,x.selectedVisits])));
 box.append(el('p','Thẻ thấy: ít nhất 50% trong vùng nhìn trong 1 giây liên tục. Không coi render là thấy; thiếu hỗ trợ quan sát thì không bịa impression.'));
 section(box,'Tải / lưu / lỗi',table(['Loại','Trạng thái cuối','Lần','Trung vị'],p.loads.map(x=>[x.operation,x.state,x.n,elapsed(x.medianMs)])));
 section(box,'Hành vi thư viện',table(['Hành vi','Lượt sự kiện'],p.actions.map(x=>[x.action,x.n])));
 box.append(el('p','Kết quả server không có liên kết hành vi: '+p.unlinkedServerEvents+' sự kiện. Bảng mới giữ riêng luyện cũ; không cộng luyện vào ván xếp hạng, NQ hoặc activation game.'));
 box.append(el('p','Khi lọc chế độ: kết quả server theo đúng mục tiêu của lượt làm; hành vi và thời gian theo toàn lượt vào có hướng luyện chế độ đó, có thể gồm hoạt động khác trong cùng lượt vào.'));
}
`;
