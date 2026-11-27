/** Hộp thư khôi phục riêng tư tải độc lập, không cần chờ báo cáo engagement lớn. */
export const MANUAL_RECOVERY_ADMIN_SCRIPT=`
function renderManualRecovery(target){
 const box=el('div');box.className='box';box.id='manual-recovery';target.append(box);
 box.append(el('h2','Yêu cầu lấy lại tài khoản · xử lý thủ công'),el('p','Người chơi gửi tên đăng nhập còn nhớ và số điện thoại tại Quên mật khẩu. Thông tin này do họ tự khai, chưa được xác minh. Tra soát và xác nhận đúng chủ tài khoản trước khi cấp mật khẩu mới. Bạn tự liên hệ/gửi mật khẩu qua số điện thoại; hệ thống không gửi SMS hay email.'));
 const filter=el('select');filter.setAttribute('aria-label','Trạng thái yêu cầu lấy lại tài khoản');
 [['open','Cần xử lý'],['done','Đã xử lý'],['all','Tất cả']].forEach(([v,n])=>{const o=el('option',n);o.value=v;filter.append(o);});
 const loadButton=el('button','Xem yêu cầu lấy lại tài khoản');loadButton.type='button';
 const status=el('p');status.setAttribute('role','status');const list=el('div'),more=el('button','Tải yêu cầu cũ hơn');more.type='button';more.hidden=true;let next=null,busy=false;
 box.append(filter,loadButton,status,list,more);
 const card=r=>{
  const c=el('div');c.className='box';const state={pending:'Chờ tra soát',issued:'Đã cấp mật khẩu · chưa đánh dấu xong',done:'Đã xử lý'};
  const heading=el('strong','#'+r.id.slice(0,8).toUpperCase()+' · '+state[r.status]);
  c.append(heading,el('p','Tên còn nhớ: '+r.username+' · SĐT nhận mật khẩu: '+r.phone+' · Gửi lúc: '+d(r.created)));
  if(r.note)c.append(el('p','Gợi ý thêm: '+r.note));
  if(r.resolvedUsername)c.append(el('p','Tài khoản đã cấp: @'+r.resolvedUsername+' · '+r.resolvedName));
  if(r.status==='done')return c;
  const form=el('form'),query=control(form,'Tra tài khoản theo tên đăng nhập, tên hiển thị hoặc email','text',r.resolvedUsername||r.username);query.minLength=2;query.maxLength=254;query.required=true;
  const find=el('button','Tra tài khoản');form.append(find);const candidates=el('div'),detail=el('p'),credential=el('div');detail.setAttribute('role','status');
  let chosen=null,issuing=false,closed=false;const checked=el('input');checked.type='checkbox';const confirm=el('label','Tôi đã tra soát và xác nhận đúng chủ tài khoản ');confirm.append(checked);
  const issue=el('button',r.status==='issued'?'Tạo lại mật khẩu mới để gửi thủ công':'Tạo mật khẩu mới để gửi thủ công');issue.type='button';issue.disabled=true;
  const update=()=>{issue.disabled=issuing||closed||!chosen||!checked.checked;};checked.onchange=update;
  form.onsubmit=async e=>{e.preventDefault();if(find.disabled)return;find.disabled=true;candidates.textContent='Đang tra…';chosen=null;checked.checked=false;update();
   try{const out=await call('account-recovery-lookup?query='+encodeURIComponent(query.value));candidates.textContent='';
    if(!out.accounts.length)candidates.append(el('p','Chưa tìm thấy. Thử tên khác hoặc liên hệ người chơi để hỏi thêm thông tin; không tự tạo tài khoản thay thế.'));
    out.accounts.forEach(a=>{const row=el('div');row.append(el('p','@'+a.username+' · '+a.name+' · Email cũ: '+(a.email||'Chưa có')+' · SĐT liên hệ cũ: '+(a.oldPhone||'Chưa có')+(a.recoveryPhone?' · SĐT khôi phục: '+a.recoveryPhone:'')));
      const choose=el('button','Chọn @'+a.username);choose.type='button';choose.onclick=()=>{chosen=a;checked.checked=false;detail.textContent='Đã chọn @'+a.username+' · '+a.name+'. Hãy xác nhận đã tra soát trước khi cấp.';update();};row.append(choose);candidates.append(row);});
   }catch(x){candidates.textContent=x.message;}finally{find.disabled=false;}
  };
  issue.onclick=async()=>{if(issue.disabled)return;issuing=true;issue.disabled=true;done.disabled=true;detail.textContent='Đang cấp mật khẩu mới…';
   try{const out=await call('account-recovery-password',{id:r.id,userId:chosen.id,confirmed:checked.checked,...(r.status==='issued'?{replace:true,issuedAt:r.issued}:{})});
    r.status='issued';r.issued=out.issued;heading.textContent='#'+r.id.slice(0,8).toUpperCase()+' · '+state.issued;
    credential.textContent='';credential.append(el('strong','Mật khẩu mới cho @'+out.username+' · '+out.name),el('p','Chỉ hiển thị trong phản hồi này, không lưu mật khẩu rõ. Tự gửi cho chủ tài khoản qua số điện thoại ở trên. Mật khẩu cũ và các phiên đăng nhập cũ đã hết hiệu lực; kỷ lục và NQ giữ nguyên.'));
    const text='Tên đăng nhập: '+out.username+'\\nMật khẩu mới: '+out.password+'\\nĐăng nhập tại https://nham-nhanh.vercel.app';const value=el('textarea');value.readOnly=true;value.rows=4;value.value=text;value.setAttribute('aria-label','Thông tin đăng nhập mới để gửi thủ công');value.style.width='100%';value.onclick=()=>value.select();
    const copy=el('button','Sao chép để tự gửi qua số điện thoại');copy.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText(text);detail.textContent='Đã sao chép. Bạn tự gửi cho đúng người chơi qua số điện thoại.';}catch{value.focus();value.select();detail.textContent='Nhấn ⌘C hoặc Ctrl+C để sao chép phần đã chọn.';}};
    credential.append(value,copy);detail.textContent='Đã cấp mật khẩu mới. Hãy sao chép trước khi tải lại trang. Nếu mất phản hồi, tải lại danh sách và chọn Tạo lại mật khẩu mới.';find.disabled=true;checked.disabled=true;
   }catch(x){detail.textContent=x.message;issuing=false;update();}finally{issuing=false;done.disabled=closed;}
  };
  const done=el('button','Đánh dấu đã xử lý');done.type='button';done.onclick=async()=>{done.disabled=true;try{await call('account-recovery-done',{id:r.id});closed=true;heading.textContent='#'+r.id.slice(0,8).toUpperCase()+' · '+state.done;detail.textContent='Đã đánh dấu xử lý xong.';done.hidden=true;issue.disabled=true;find.disabled=true;checked.disabled=true;}catch(x){detail.textContent=x.message;done.disabled=false;}};
  c.append(form,candidates,confirm,el('p','Cấp mật khẩu sẽ thay mật khẩu hiện tại và đăng xuất các phiên của đúng tài khoản đã chọn. Chỉ thực hiện sau khi xác nhận chủ tài khoản.'),issue,detail,credential,done);return c;
 };
 const load=async append=>{if(busy)return;busy=true;loadButton.disabled=true;more.disabled=true;status.textContent='Đang tải yêu cầu…';
  try{const out=await call('account-recovery-requests?status='+filter.value+(append&&next?'&before='+next:''));if(!append)list.textContent='';out.requests.forEach(r=>list.append(card(r)));next=out.next;more.hidden=!next;status.textContent=out.requests.length?'Đã tải '+out.requests.length+' yêu cầu'+(next?' · còn yêu cầu cũ hơn.':'.'):'Chưa có yêu cầu trong nhóm này.';}
  catch(x){status.textContent=x.message;}finally{busy=false;loadButton.disabled=false;more.disabled=false;}
 };
 loadButton.onclick=()=>void load(false);more.onclick=()=>void load(true);
}
`;
