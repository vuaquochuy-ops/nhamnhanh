from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import json
ROOT=Path(__file__).resolve().parents[3];OUT=Path(__file__).parent
result=json.loads((OUT/'final-verification.json').read_text());assert result['pass']
qa=json.loads((OUT/'pdf-qa.json').read_text());assert qa['pass']
ts=datetime.fromisoformat(result['checkedAt'].replace('Z','+00:00')).astimezone(ZoneInfo('Asia/Ho_Chi_Minh')).strftime('%d/%m %H:%M')
summary=f"{ts} VN — **iOS 1.0.1 (36) đã gửi App Review, {result['submissionState']}**, source `e242378`, nhánh `codex/app-font-fit-20261106`, checkout `work/app-1.0.1-20261104` sạch. EAS `ec566ae3` FINISHED; IPA/signing/runtime/source/assets/Apple validate và upload VALID qua. Notes3.566 ký tự + PDF5trang mô tả toàn bộ thay đổi so bản đang phân phối **1.0 (21)**, không kể thay build35. Đã đọc lại đúng build36/attachment checksum/Notes, giữ ảnh/description/Promotional Text/demo và AFTER_APPROVAL (tự phát hành sau duyệt). Chưa Apple duyệt. [Bằng chứng](outputs/font-size-probe-2026-11-06/app-review/README.md)."
p=ROOT/'CURRENT.md';s=p.read_text();paragraphs=s.split('\n\n');old=next(x for x in paragraphs if x.startswith('06/11 15:06 VN — **Build App Store1.0.1(36)'));s=s.replace(old,summary,1)
s=s.replace('Source sửa local trên `codex/app-font-fit-20261106`, chưa vào bản 36 đang cài trên iPhone, chưa OTA/build lại.','Source `e242378` đã vào binary App Store36 gửi duyệt; iPhone local36/source8337140 còn nhãn cũ. Chưa OTA production.')
s=s.replace('Chờ Huy thử font lớn/câu dài/luật/Luyện tập trên máy thật.','Huy đã thử và báo QA qua; phần bỏ tên tầng phụ sau đó được kiểm suite và đóng vào binary App Store36.')
p.write_text(s)
for name in ['docs/engineering/source-map.md','docs/engineering/releases.md']:
 p=ROOT/name;s=p.read_text();first,rest=s.split('\n\n',1);p.write_text(first+'\n\n'+summary.replace('(outputs/','(../../outputs/')+'\n\n'+rest)
p=ROOT/'docs/decisions/2026-11-06-tower-result-number-only.md';s=p.read_text();s=s.replace('Đã sửa local trên nhánh `codex/app-font-fit-20261106`, nền `8337140`. Suite `solo-result-client` qua. Chưa build/cài lại hoặc gửi OTA cho sửa này. iPhone đang dùng bản 36/source `8337140` vẫn có nhãn cũ.',f'Đã commit `e242378` trên nhánh `codex/app-font-fit-20261106`, nền `8337140`. Suite `solo-result-client` qua. Sửa này có trong binary App Store1.0.1(36), gửi duyệt {ts} VN, trạng thái {result["submissionState"]}; chưa Apple duyệt. iPhone local36/source8337140 vẫn có nhãn cũ; chưa cài binary App Store36 lên máy hoặc phát OTA production. [Release evidence](../../outputs/font-size-probe-2026-11-06/app-review/README.md).');p.write_text(s)
p=ROOT/'docs/decisions/2026-11-06-app-fixed-font-question-fit.md';s=p.read_text();s=s.replace('Binary 36 và nghiệm thu thiết bị còn chờ.',f'Huy đã nghiệm thu local36/source8337140 trên iPhone; source mới nhất e242378 đã build/upload và gửi App Review36 ({result["submissionState"]}), chưa Apple duyệt.');p.write_text(s)
p=ROOT/'outputs/font-size-probe-2026-11-06/STATUS.md';s=p.read_text();first,rest=s.split('\n\n',1);rest=rest.replace('Nghiệm thu thao tác máy thật đang chờ Huy.','Huy đã test và báo QA qua trước khi yêu cầu gửi Apple.');rest=rest.replace('Bản 36 chưa build và chưa thử máy thật.','Đây là mốc source trước sửa tên tầng e242378; đã có local36 và binary App Store36 theo cập nhật ở đầu báo cáo.');rest=rest.replace('Tiếp tục từ `8337140` khi Huy yêu cầu build.','Mốc lịch sử trước bước build/upload:');p.write_text(first+'\n\n'+summary.replace('(outputs/font-size-probe-2026-11-06/app-review/README.md)','(app-review/README.md)')+'\n\n'+rest)
readme=f'''# App Review 1.0.1 (36)

Đã hoàn tất theo yêu cầu Huy. Kiểm lại {ts} VN ngày 06/11/2026: **{result['submissionState']}**, chưa Apple duyệt. Bản App Store đang phân phối vẫn **1.0 (21)**, xác minh trực tiếp qua Apple tại [baseline](distributed-baseline.json).

Source `e242378a9f8db6ded647ee79d58162e9b24e5027`, nhánh `codex/app-font-fit-20261106`, checkout `work/app-1.0.1-20261104`, tree sạch. Chưa push Git/merge main hoặc deploy backend/web/OTA production trong lượt phát hành này.

## Binary và gửi duyệt

- EAS `ec566ae3-6c90-4fb2-8fe5-4064c946d58e` FINISHED 14:33:12 VN, profile production/store, channel production, runtime `9752af772aff178859440b543148ea1991d140f7`.
- IPA37.953.128byte, SHA256 `64a9cf34466c6deb4dc9b118eca606d09483c1f12f5ff1ff7c4e7daac1461cf7`. Native signing, embedded bundle/sourceHash và27 WebView assets khớp reference sạch; Apple validate/upload qua, processing VALID.
- Apple build `4d9c25ff-b329-483d-ac98-cc28b5ed90b1`; version `cee6c131-c48e-4864-9ef8-34146cef76c6`; submission cuối `{result['submissionId']}`.
- Giữ AFTER_APPROVAL: Apple duyệt thì tự phát hành. Giữ screenshots, description, Promotional Text, demo account/contact; không ghi credential vào evidence.

## Notes và PDF đã tải lên

[Notes](Review-Notes-1.0.1-36.txt)3.566ký tự; [PDF5trang](../../../output/pdf/Nham-Nhanh-1.0.1-36-Update-Review.pdf)754.565byte; [QA/hash](pdf-qa.json). Hai tài liệu mô tả đầy đủ thay đổi từ **App Store1.0(21) đến1.0.1(36)**, không dùng bản35 làm mốc hoặc gọi replacement.

Bao phủ: kết quả/kỷ lục/BXHtheobậc; 1v1 links/history và nhóm/lobby; luyện tậpVI/EN/progress/iPad/Pencil; typography/fit/Home rules;67; account/recovery/privacy/analytics; keyboard/forms/audio/lifecycle; prompt limits/feedback và ExpoUpdates. [Đối chiếu phạm vi](review-coverage.json). PDF có đường thử và kết quả cần thấy, ghi rõ ảnh QA cũ/fixture/schematic, không giả tiến trình tài khoản reviewer.

Attachment `{result['attachment']['id']}` COMPLETE, MD5 `{result['attachment']['checksum']}` khớp PDF cuối. Đã render/kiểm5trang, kiểm Notes<=4.000ký tự và đọc lại nội dung Apple chính xác.

## QA, giới hạn và truy vết

Huy đã test local36/source8337140 trên iPhone13ProMax và báo kiểm thử qua. Sau phản hồi ảnh, e242378 bỏ tên tầng phụ khỏi kết quả native; suite solo-result-client và TypeScript qua, source mới đóng vào IPA36. Chưa cài thử riêng IPAAppStore36 trên máy thật. Các giới hạn Android/Pencil/OTA device tải thật vẫn theo [STATUS](../STATUS.md); không nâng thành PASS.

Bản35 đã được rút khỏi hàng chờ. Lượt gửi36 đầu tiên lúc14:52:58VN được rút sau khi Huy yêu cầu so toàn bộ thay đổi với bản đang distribute; cùng binary36, chỉ sửa Notes/PDF rồi gửi lại. Apple chỉ cho một PDF, nên phải gỡ attachment cũ trước khi tải bản mới. Chỉ submission cuối nêu trên đang chờ duyệt.

[Kiểm cuối](final-verification.json) · [Gửi cuối](submitted.json) · [Chọnbuild/tàiliệu](prepared-verification.json) · [IPA](ipa-verification.json) · [Upload](apple-upload-exit.json). Key tạm được xóa sau validate/upload. Reference Metro ban đầu dùng cache cũ; đã xuất lại từ archivee242378/cacheđộclập và đối chiếu khớp trước khi upload, xem [reference-check](reference-check.json).

Điểm tiếp tục: theo dõi kết quả Apple cho submission cuối; chưa có yêu cầu sửa source hoặc phát OTAproduction. Khi sửa tiếp, dùng e242378 hoặc descendant của nhánh này và giữ phạm vi main/staging/native riêng.
'''
(OUT/'README.md').write_text(readme)
print({'updatedAtVN':ts,'submission':result['submissionId'],'state':result['submissionState']})
