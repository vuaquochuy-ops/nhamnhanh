/** @jsxImportSource ../localized */
import React from 'react';

export function scale25TaskLabel(c){
 if(c.id==='M5-5'){
  if(c.compact)return 'Nhẩm chia đôi, rồi nhân 10';
  return c.task?.id===c.nodes[0].id?'Bước 1: chia đôi số ban đầu':'Bước 2: nhân kết quả vừa tìm với 10';
 }
 if(c.compact)return 'Nhẩm chia 4, rồi nhân 100';
 if(c.task?.id===c.nodes[0].id)return 'Bước 1: chia đôi số ban đầu';
 if(c.task?.id===c.nodes[1].id)return 'Bước 2: chia đôi thêm lần nữa';
 return 'Bước 3: nhân kết quả vừa tìm với 100';
}

export function Scale25Plan({c}){
 if(!c.preview)return null;
 const times5=c.id==='M5-5';
 return <div className="scale-method-note">
  <strong>{times5?'5 = 10 ÷ 2':'25 = 100 ÷ 4'}</strong>
  <p>{times5?'Chia đôi trước cho số nhỏ, rồi nhân 10.':'Chia 4 bằng hai lần chia đôi, rồi nhân 100.'}</p>
 </div>;
}
