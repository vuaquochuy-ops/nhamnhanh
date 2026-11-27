# Kéo snapshot khi API vượt 120 giây, không deploy

Đã thực hiện thành công ngày 13/11/2026 qua phiên Railway Console đang đăng nhập. Không dùng ADMIN_TOKEN, không sửa source ứng dụng hoặc restart service. Chỉ ghi file dẫn xuất vào /tmp; nguồn SQLite mở read-only trong transaction bởi hàm exportAnalytics hiện hành.

1. Railway → đúng project/environment production → service → Console. Chờ **Connected**. Console có trình duyệt file bên dưới; có thể cần chờ nó tải.
2. Từ `/app/server`, gọi hàm xuất allowlist hiện có trong một tiến trình Node riêng. Tiến trình này không nằm dưới timer 120 giây của HTTP analyticsSnapshot. Dùng thư mục tạm mới mỗi lượt. Không chạy nhiều lượt đồng thời.

```sh
NHAM_EXPORT_DIR=$(mktemp -d /tmp/nham-analytics-manual-XXXXXX)
chmod 700 "$NHAM_EXPORT_DIR"
export NHAM_EXPORT_DIR
node --max-old-space-size=256 --import tsx --input-type=module -e '
import {exportAnalytics} from "./analyticsExport.ts";
import {databasePath} from "./databasePath.ts";
import {createReadStream,createWriteStream,unlinkSync} from "node:fs";
import {createGzip} from "node:zlib";
import {pipeline} from "node:stream/promises";
const p=process.env.NHAM_EXPORT_DIR+"/analytics.sqlite";
const m=exportAnalytics(databasePath(),p);
await pipeline(createReadStream(p),createGzip({level:1}),createWriteStream(p+".gz",{mode:384}));
unlinkSync(p);
console.log(JSON.stringify({ok:true,file:p+".gz",snapshotAt:m.snapshotAt,lastReceivedAt:m.lastReceivedAt,counts:m.counts,missing:m.missing}));
'
```

3. Sau `ok:true`, lấy `sha256sum` và số byte của chính file mới. Trong trình duyệt file Console: Root → tmp → thư mục vừa tạo → nhấp phải analytics.sqlite.gz → Download. Đợi Safari hiển thị tải hoàn tất. Không đưa token/credential vào URL hoặc lệnh.
4. Đối chiếu SHA-256 phía server/máy; giải nén trong vùng private với mode0600. Mở SQLite bằng URI `?mode=ro`, kiểm `PRAGMA quick_check`, manifest và COUNT từng bảng. Chỉ thay latest.sqlite sau khi tất cả qua. File tải vẫn chứa ID và có thể có chữ tự do; chưa phải gói chia sẻ.
5. `export_private.py` tạo NDJSON gzip theo 50.000 dòng, redaction và checkpoint. `read_package.py --verify` kiểm checksum, gzip và số dòng từng phần; có thể materialize SQLite bằng `--sqlite` để Claude phân tích cục bộ. Các script không có credential/network.

Đây là xuất tệp trực tiếp, không phải giao thức tải resumable qua mạng. Có thể chia file đã hoàn tất thành phần nhỏ trên server nếu đường truyền không giữ được file lớn; phải checksum và ghép đúng cùng một snapshot. Checkpoint ở bộ lọc local hỗ trợ tiếp tục sau ngắt mà không kéo production lại.

## Lượt 13/11

- Bản backup đầy đủ qua admin đã được Huy cho phép, nhưng không công bố backup mới; giao diện timeout60s, sau đó kiểm Console không còn backup worker/thư mục staging. Chưa xác định nguyên nhân worker thất bại. Không tải backup cũ thay thế.
- Đường thành công: `exportAnalytics` trên release `771986b` trong Console; file tạm `/tmp/nham-claude-20261113/analytics.sqlite.gz`.
- File nén **825.510.310 byte**, SHA-256 `360f7dffc8b55bde819fd056ab05df0e7b76629fbd26f5e25b7352b8bac016fc` khớp server/local; SQLite giải nén5.874.712.576 byte.
- Snapshot13/11 14:40:51.319 VN, nhận cuối14:40:49.417 VN,36 bảng,6.848.793 dòng,missing rỗng. Tất cả count và quick_check qua trước khi thay latest.sqlite.
- Định danh ổn định được giữ trong gói dẫn xuất để nối; không tuyên bố ẩn danh. Dữ liệu raw/gói dẫn xuất nằm ngoài Git, không upload tự động lên Claude/dịch vụ khác.
