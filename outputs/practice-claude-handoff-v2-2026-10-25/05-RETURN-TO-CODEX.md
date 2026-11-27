# Gửi lại Codex để tích hợp staging

Gửi **source đã sửa**, không chỉ ảnh/video hoặc dist. Làm trên đúngoutputs/practice-four-prototype-2026-10-24 của gói v2. Giữ BASELINE-SOURCE-MANIFEST.json nguyên để Codex biết nền trước sửa.

## Deliverable của Claude

1. Source đầy đủ đã sửa và dependencylock nếu có đổi; danh sáchfileadded/modified/deleted so baseline, kèmhashnền. Không kèmnode_modules/dist/.git/.env/database/browserstorage.
2. `RETURN-REPORT.md` theo `RETURN-REPORT.template.md`: mụcđích, thayđổi, màn/họ bài đã thử, lỗiđã sửa, testthựctế với command/version/kếtquả, visualbefore/after, reduced motion, thời lượng/easing, migration/storage, giới hạn và điểmCodex cần xử lý.
3. Ảnh/video bằngchứng trong `return-evidence/`, cùngviewport và têncourse/phase/state; ghi rõ giả lập haymáy thật. Ghi ý kiếnHuy mới nhất nếu có; phân biệt đềxuất với đãchốt.
4. Mở được localhost và ghiURL/port. Không tựreset notes, đổikho/chấm hoặcdeploy để làm bảnpolish trông hoàn tất.

Sau khi viết report, từgốc gói:

```sh
python3 scripts/create-return.py --report RETURN-REPORT.md
```

Script tạo `nham-nhanh-claude-return-v2.zip`, gồmsource hiện tại, manifestnền, diffJSON và report/evidence. Nó không làmreportgiả, không tựtest/deploy hoặc sửa source. Hãy kiểmtraZIP/test/evidence trước khi gửiHuy; nếu cần gửi thư mục thayZIP, giữ cùngcấu trúc.

VềCodex: gói trảvề là đầu vào để review/integrate, không chứng minh chínhnó đãdeploy. SourceReactDOM phải được chuyển hợp lý sangExpo/RNWeb cùngcontract/backend; dùngchecklist04-STATUS-AND-STAGING.md khi bắtđầu.
