# C2 — chỉ hiện lời giải khi đến bước

25/10/2026 · Code local để Huy so lại · Chưa browser/mobile visual QA.

[Mở C2 trên link cũ](http://127.0.0.1:65436/library.html?batch=1#C2).

Sau review ảnh32+2, Huy trả lời “Ok” với đề xuất chỉnh một mẫuC2 trước. Phạm vi này chỉ C2, chưa tự đổi33môhình hoặc làm batch mới.

## Nhịp mới

- Khi đang cộng đơn vị: sơ đồ chỉ giữ phần chục30gọn; vùng chính hỏi2+2. Không hiện phép tách32=30+2, ô? trên hình hoặc dòng ghép chờ.
- Nhập đúng4: số4xuất hiện ở phần đơnvị cạnh30; vùng chính chuyển sang30+4. Không thêm ô đápán khác trên sơđồ.
- Nhập đúng34: lúc này mới hiện kết quả hoànthành. Số30và4giữ nguyên vịtrí. Sai/đangnhập không đi vào phần ghi nhớ.
- Mức nhẩm giữ chục, không dựng phần đơn vị chưa tự nhập; tính thẳng không hiện sơđồ. Hiện lại từngbước vẫn dùng acceptedvalues.
- Màn chuẩn bị vẫn có ví dụ hoànchỉnh trước lộtrình.

Giữ keybàidở, đápán,completion,notes. Chỉ C2 đổi reviewVersionthànhvisual-c2-progressive-v1; approvalbảntrước cần reviewlại nhưng giữ ghi chú. Cácmục khác giữversioncũ. Không đổi engine/kho/d/pass/lịch10câu/keypad hoặc game/selector/DB/deploy.

## Bằng chứng

-222tests qua gồm6tests C2mới;42factC2,163render/statechecks, mẫuscreenshot32+2,giữkếtquảqua reload/sai/input,đủ10mức câu,compact/direct/expand,previewvàversionreview.
-423SSR môhìnhbatch1hồi quyqua. Build/packagequa;4HTTP/module200 khớp nội dungC2mới trên65436.
-CUAgetTabvẫntransportclosedbefore response;open_in_codexqueued. Chưa ảnh runtime hoặc kiểm tra keypad/scroll/mobile bằng browser; khônggọi visualpassed.

Hubmain962ba19, nhiều thayđổi từchatkhác; khôngcommitgom/reset/clean. Tiếp: Huy thử lạiC2, đặcbiệt đoạn cộngđơnvị→ghép; chỉ nhân rộng sau review.

## Phản hồi13:45 — nguồn số đơn vị và vị trí câu đích

Huy thấy C2đãkháổn,nhưngpreview32+5hiện7khôngnêu2+5. Đãbổsungphép2+5=cạnh7trongpreview, chỉápdụngmẫuhoànchỉnh; runtimevẫnkhônglặpphépđanglàm.6focusedtestsqua, cókiểm42previewnguồn,buildqua; chưaảnhbrowsermới.

Huyđềnghịđềxuấtvịtrícâuđíchvìảnh14+5cóđềđíchquácao/xabướctính4+5. Đềxuất Draft: đưađềđíchvàocùngcụmlàmbài,ngaytrênphầngiữchục/phépcon; câuđíchcỡvừaluônthấy,câuphépconlớn,thanhtrênchỉcounter; rútgọnlờidẫn. Chưađổibốcụctrongcodeởlượtnày.

## Câu đích gần bước tính và giữ thẻ — cập nhật theo Huy

Huy yêu cầu thử đềxuất đưa câuđích xuốnggầnphépcon. Sau khi thấy bản thu gọn phầnchục thành một dòng, Huy phản hồi cần phân tầng và thích giữ phầnchục trong thẻ vì dàn cùng dòng khó nhìn.

Đã chỉnh riêng C2 học/tập thành3tầng: “Đang giải14+5=?” ngay trên thẻ ghi nhớ chục10; thẻ vẫn kiểu trước, đủ chỗ cho đơnvị sau khi tìm đúng; bên dưới là “Chỉ cộng phần đơnvị” và4+5=ônhập. Câuđíchgiữkhichuyểnsangghép10+9. Thanhtrênchỉcounter, bỏlờidẫndàitrongruntime. Câu tínhthẳngchỉhỏiđích, khôngthêmcâuđíchlặp. Prep/vídụ/examvàmọibàikhácgiữbốcục.

ReviewversionC2visual-c2-progressive-v2; keyphiên,bàidở,noteskhôngđổi.223testsqua,bao gồm7testsC2/42factvà209render-statechecks(trước163vàthêm42preview+4targetchecks),build/packagequa;sourceHTTP200khớpcardvàtargetmới(target-card-http.json). Chưaảnhbrowsermới; QA vẫnblocked, khônggọivisualpassed. Khônggame/staging/deploy.
