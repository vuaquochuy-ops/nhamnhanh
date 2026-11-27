import { Platform } from 'react-native';

/**
 * Trên web: đánh dấu một phần tử để trình duyệt tách nó thành "lớp" riêng (xem public/index.html).
 * Nhờ vậy khi nó đổi độ mờ hay dịch chuyển, trình duyệt không phải vẽ lại cả màn hình.
 * Trên app: không làm gì.
 */
export function webLayer(kind: 'layer' | 'fade' = 'layer'): object {
  return Platform.OS === 'web' ? { dataSet: { perf: kind } } : {};
}
