# Prototype C3/D6 — hiểu, tập, tự làm

Ngày 25/10/2026. **Bản nháp tương tác local, đủ chức năng chính; visualQA cònblocked/partial. Chưa sửa game hoặc deploy.**

[Mở C3](http://127.0.0.1:65436/three-part.html?course=C3&session=try) · [Mở D6](http://127.0.0.1:65436/three-part.html?course=D6&session=try).

Cùng project Product Design hiện có ở`../practice-four-prototype-2026-10-24`; entry`three-part.html`, source`src/threepart/`. Route gốc bốn dạng và 83 mục review giữ nguyên. Querysession=trydùng kho local riêng với phiên QA; không đụng ghi chú review. Querycoursechỉ mởprepđúngdạng và giữ dấu hoànthành đã có của namespacebảnthử.

## Ba phần có thể thử

1. **Hiểu cách làm:** giải thích+ảnh hiện đầuprep, rồi người chơi tự điền một ví dụ. C3:16+7,tìm 4 đểđến 20,tách 7=4+3,kếtquả 23. D6:432 ÷ 18,tựtínhcácmốc 10/20/30 nhóm,rồichọnmốc,phầncònlạivàghépthương.
2. **Tập 20 câu không tính giờ:** câu 1–6 cóhỗtrợmốc;7–14 tựtìmmốc;15–20 ítgợiýhơn. C3 latekhônghiệnchụcchosẵn,nhậpphầntáchtừđềgốc. D6 earlycóbảngbội;mid/latebỏbảng,ngườichơitựchọnphầnthương. Sốmốcnhỏhơnnhưnghợplệđượcchấpnhậnvàthựchiệntiếptheochínhmốcđó.
3. **Kiểmtra 20 câu đích:**20 câumớikhácvídụvàbộtập,benchmarknguồnC3 d 1,8→target 2,808 s/budget 4,68 s;D6 d 7→10,92 s/18,2 s. Cần 18/20 tựlàmđúngvàstrictlydướimốc. Bấmbắtđầumỗicâumớilộđềvàchạygiờ.

Dùngkeypad 789 hoặcphímsố,Enterđểchấm. Đápsốkhôngtựchấmkhiđủchữsố,vìcáchchonD6 cóthể 10/20/30…vàkhôngmuốnlộđộdàiđápán. Ônhậpgạchdướinằmngayvịtrícầntìm;khôngtextfieldtrắng.

## Khi sai hoặc cần hỗ trợ

Học/tập:saiởđâu,sửangayđó,cácbướctrướcgiữlại. Nhậpsốmớisaulỗisẽthayđápánsaicũ. Gợiýmởdần,haigợiýhoặcsailặpcónútxembướcđó. Hoànthànhlượthọckhôngcấppasskiểmtra.

Kiểmtra:táchsai/hếtgiờ/đúngnhưngchậm/trợgiúp/giánđoạn. Xemcáchlàmvànhậpsửakhôngđổikếtquảlầnđầu. Trợgiúpvàtạmdừngkhôngtínhđạt. Kếtquảcó tổngnhóm→bấmmởcâu→xemcáchlàm. Replaytrượtkhôngxóadấuđạtđãkiếmđược. Refreshlưutoànbộtiếnđộlocal;examđangchạyđượctạmdừngvàvôhiệutimingcâuđó.

**Thử nhanh**:nhảyvàocâu 1/7/15/20,tựlàm,hoặckếtquả 18/20 và 17/20. Lượtdemokhôngcấppass. Tạolượtmớicóbackupstate,trangreview 83 mụcgiữnguyên.

## Kiểm tra và giới hạn

-13 enginejourneytests,562 SSRstates,4 packagingtests,build/HTTProute/haibyteassetmatchqua.
-60 exambatches/1200 câuđốichiếumiềnnguồn,khôngtrùng 20 câutậphoặcvídụ.
- Regressionprototypecũ:11 logicgroups/10000 câumẫu/48336 phươngtrình+253 SSRqua;bundleAppgốcvẫnmain-DIzMGYmG.
- BrowserC3 đãđivídụsai→gợiý→sửa→đủ 20 câutập→examwrong/repair/help;capturedesktop 1280 × 720 đãlưu. SauđóCUAbáodisablednênD6/mobile/console/fulltimingQA**chưaxong**. [DesignQA](design-qa.md)giữblocked;Huyđãđồngýnhậndrafttrongcáclượttrước.
- Hình 2 PNGdoimagegencungcấp,kíchtựnhiên 1942 × 809;chỉdùngprep,khônglộđápánởcâuđanglàm. Sốhọcđúng;hìnhsơđồkhôngcamkếttỷlệđolườngchuẩn.
- Đây làprotođểreviewtrảinghiệm,khôngchứngminhhiệuquảhọc,khôngapply 83 mục,generatorgame/selector/Npasscũkhôngđổi. KhôngAPI/DB/account,khôngpush/deploy.

## Tiếp tục

Huythửcảmgiáctựtìmmốc/táchsốvàgiảmhỗtrợởcâu 7/15 trước. Sauphảnhồimớichốtflow/config;khôngtựnângprototype thànhrulechomọi dạng.


## Bố cục mới theo phản hồi25/10

[Chỉnh học/tập: đề trên, các bước ngay dưới](../practice-three-part-layout-2026-10-25/README.md). Dùng một bảng giải chung thay cột đề riêng và một phép tính đổi qua mỗi bước. Giữ kết quả từng dòng; dòng tiếp theo chưa lộ đáp án; keypad không biến mất khi đúng. Bài kiểm tra giữ nguyên.19logic/562SSR/buildqua; browserlượt nàydisabled nên chưa capture bố cục mới.
