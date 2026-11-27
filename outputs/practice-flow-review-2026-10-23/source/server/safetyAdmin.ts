/** Private operational inbox; only the existing admin bearer credential can read or act. */
export const SAFETY_ADMIN_SCRIPT=`
function renderSafety(target){
 const box=el('div');box.className='box';target.append(box);box.append(el('h2','An toàn người chơi và hỗ trợ trực tiếp'),el('p','Kiểm tra hộp thư thường xuyên. Chính sách tên: tự do biệt danh, chỉ chặn từ ngữ phân biệt chủng tộc; không ẩn tên hay hạn chế chỉ vì có tiếng lóng hoặc chửi tục. Đọc báo cáo trước khi xử lý; không tự phạt chỉ vì có nhiều báo cáo. Phản hồi hỗ trợ hiển thị cho người có mã yêu cầu riêng tư.'));
 const load=el('button','Xem báo cáo và yêu cầu hỗ trợ');load.type='button';const result=el('div'),status=el('p');status.setAttribute('role','status');box.append(load,status,result);
 const refresh=async()=>{load.disabled=true;status.textContent='Đang tải…';try{const data=await call('safety');result.textContent='';status.textContent='Đã tải.';
  result.append(el('h3','Báo cáo người chơi'));
  for(const row of data.reports){const card=el('div');card.className='box';card.append(el('p',row.name+' · '+row.reason+' · '+row.status+' · '+d(row.created)),el('p',row.detail||'Không có chi tiết.'));
   const actions=el('select');for(const[v,label]of [['dismiss','Đóng, không xử lý người chơi'],['hide_name','Ẩn tên công khai'],['suspend','Hạn chế tính năng công khai'],['restore','Gỡ hạn chế']]){const o=el('option',label);o.value=v;actions.append(o);}const apply=el('button','Áp dụng xử lý');apply.type='button';apply.onclick=async()=>{apply.disabled=true;try{await call('safety/resolve',{id:row.id,action:actions.value});await refresh();}catch(e){status.textContent=e.message;}finally{apply.disabled=false;}};card.append(actions,apply);result.append(card);}
  if(!data.reports.length)result.append(el('p','Chưa có báo cáo.'));
  result.append(el('h3','Hỗ trợ trực tiếp'));
  for(const row of data.support){const card=el('div');card.className='box';card.append(el('p',row.id+' · '+row.kind+' · '+row.status+' · '+d(row.created)),el('p',row.message),el('p','Email: '+(row.email||'Không có')+' · Tên đăng nhập: '+(row.username||'Không có')));
   const reply=el('textarea');reply.rows=4;reply.maxLength=3000;reply.value=row.reply||'';reply.setAttribute('aria-label','Phản hồi yêu cầu hỗ trợ');const send=el('button','Lưu phản hồi cho người gửi');send.type='button';send.onclick=async()=>{send.disabled=true;try{await call('support/resolve',{id:row.id,reply:reply.value});await refresh();}catch(e){status.textContent=e.message;}finally{send.disabled=false;}};card.append(reply,send);result.append(card);}
  if(!data.support.length)result.append(el('p','Chưa có yêu cầu.'));
 }catch(e){status.textContent=e.message;}finally{load.disabled=false;}};load.onclick=refresh;
}
`;
