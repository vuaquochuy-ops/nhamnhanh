// Giọng phản hồi kiểu Nhẩm Nhanh (NGU, KÉM, GÁY…): chỉ là chữ trên pop, không thay ý nghĩa chấm.
// Nhãn chính xác (Đúng, kịp / Đúng nhưng chậm / Hết thời gian…) vẫn hiện ở thẻ kết quả.
export const PRAISE=['Cũng được đấy','Giỏi!','Ok quá nhờ','Ghê chưa','Được của ló','Tạm chấp nhận','Khá đấy','Ngon!','Chuẩn bài','Cũng biết tính phết'];
export const SOLVED=['Xong! Gáy được rồi đấy','Ra gì đấy','Cũng không tệ lắm','Ok, cho qua'];
// Sai lần 1, 2, 3, từ 4 trở đi trong cùng một bước.
export const WRONG=['DỐT!','THẾ MÀ VẪN SAI','KÉM!','NGU!'];
export const EXAM={qualified:['Nhanh đấy, gáy đi!','Thần đồng đây rồi','Ghê chưa','Giỏi!'],slow:['Đúng mà chậm như rùa','Cấp 2 à? Chậm thế'],timeout:['NGU! HẾT GIỜ'],assisted:['Phải nhờ gợi ý à?'],interrupted:['Bỏ dở giữa chừng à?']};
// Chọn ổn định theo khóa sự kiện để render lại không đổi câu giữa chừng.
export const pick=(list,key)=>list[Math.abs(Math.floor(key))%list.length];
export const wrongText=count=>WRONG[Math.min(Math.max(count,1),WRONG.length)-1];
export function examText(kind,wrongStreak,key){return kind==='wrong'?wrongText(wrongStreak):pick(EXAM[kind]??['Sai rồi!'],key);}
