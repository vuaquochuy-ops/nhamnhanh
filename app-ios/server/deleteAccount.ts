import {hasRecoveryPhones} from './recoveryPhones';
import {deleteSafetyOwner} from './safety';
import {deleteStudyIdentity} from './versusPairStudy';
import type {DatabaseSync} from 'node:sqlite';
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {derivePassword} from './passwordReset';
import {identityDeleted} from './identityEvents';

/** Chỉ xóa chính tài khoản đã đăng nhập, sau xác nhận rõ và kiểm tra lại mật khẩu. */
export async function deleteAccount(db:DatabaseSync,user:string,sessionHash:string,input:any){
 if(input?.confirmation!=='XOA TAI KHOAN'||typeof input.password!=='string'||input.password.length<8||input.password.length>128)throw Error('Nhập mật khẩu và xác nhận xóa tài khoản.');
 const row=db.prepare('SELECT id,username,salt,hash FROM users WHERE id=?').get(user);
 if(!row)throw Object.assign(new Error('Phiên đã hết hạn.'),{status:401});
 const checked=await derivePassword(input.password,String(row.salt)),expected=Buffer.from(String(row.hash),'hex');
 if(checked.length!==expected.length||!timingSafeEqual(checked,expected))throw Error('Mật khẩu chưa đúng.');
 const owners=['u:'+user,...db.prepare('SELECT alias FROM versus_aliases WHERE owner=?').all('u:'+user).map(x=>String(x.alias))];
 if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='training_fixture_cases'").get())owners.push(...db.prepare('SELECT c.owner FROM training_fixture_cases c JOIN training_fixture_packs p ON p.id=c.pack WHERE p.user_id=?').all(user).map(x=>String(x.owner)));
 const removedOwner='deleted:'+randomBytes(16).toString('hex');
 db.exec('BEGIN IMMEDIATE');
 try{
  if(!db.prepare('SELECT 1 FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token=? AND s.user_id=? AND s.expires>? AND u.hash=?').get(sessionHash,user,Date.now(),row.hash))throw Object.assign(new Error('Phiên đã thay đổi. Đăng nhập lại trước khi xóa.'),{status:401});
  const email=db.prepare('SELECT email FROM recovery_emails WHERE user_id=?').get(user)?.email;
  const visitors=db.prepare(`SELECT DISTINCT visitor FROM research_events e WHERE user_id=?
    AND NOT EXISTS(SELECT 1 FROM research_events other WHERE other.visitor=e.visitor AND other.user_id IS NOT NULL AND other.user_id!=?)`).all(user,user);
  for(const {visitor} of visitors){
   // Thiết bị từng dùng tài khoản khác không thuộc nhánh này, tránh xóa nhầm người.
   for(const table of ['research_events','research_surveys','research_survey_manual','research_return_surveys','research_feedback','events','skill_stats'])db.prepare(`DELETE FROM ${table} WHERE visitor=? AND (user_id IS NULL OR user_id=?)`).run(visitor,user);
   db.prepare('DELETE FROM research_flags WHERE identity=?').run(visitor);
  }
  deleteStudyIdentity(db,owners,removedOwner,visitors.map(r=>String(r.visitor)));
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='channel_invite_rooms'").get()){for(const owner of owners)db.prepare('DELETE FROM channel_invite_rooms WHERE other_owner=?').run(owner);for(const {visitor} of visitors)db.prepare('DELETE FROM channel_invite_rooms WHERE other_visitor=?').run(visitor);}
  for(const table of ['channel_capabilities','channel_rejections','channel_invite_rooms'])if(db.prepare("SELECT 1 FROM sqlite_master WHERE name=?").get(table)){for(const owner of owners)db.prepare(`DELETE FROM ${table} WHERE owner=?`).run(owner);for(const {visitor} of visitors)db.prepare(`DELETE FROM ${table} WHERE visitor=?`).run(visitor);}
  if(email)db.prepare('DELETE FROM recovery_request_limits WHERE key=?').run(createHash('sha256').update(String(email)).digest('hex'));
  // Chỉ dữ liệu của người tự yêu cầu xóa; không thay dữ liệu của tài khoản khác.
  for(const table of ['sessions','password_resets','recovery_emails','recovery_prompts','feedback_contacts','rating_history','ratings','tickets','runs','events','skill_stats','research_events','research_surveys','research_survey_manual','research_return_surveys','research_feedback'])db.prepare(`DELETE FROM ${table} WHERE user_id=?`).run(user);
  db.prepare('DELETE FROM account_recovery_requests WHERE user_id=? OR lower(username)=lower(?)').run(user,row.username);
  db.prepare('DELETE FROM guest_tickets WHERE claimed_user=?').run(user);
  db.prepare('DELETE FROM research_flags WHERE identity=?').run(user);
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='versus_observations'").get()){
   for(const r of db.prepare('SELECT id,players FROM versus_observations').iterate()){
    const ps=JSON.parse(String(r.players));let changed=false;
    for(const p of ps)if(owners.includes(p.owner)){p.owner=removedOwner;p.name='Người chơi đã xóa';changed=true;}
    if(changed)db.prepare('UPDATE versus_observations SET players=? WHERE id=?').run(JSON.stringify(ps),r.id);
   }
  }
  for(const owner of owners){
   if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='training_owners'").get())for(const table of ['training_owners','training_requests','training_results','training_game_evidence'])db.prepare(`DELETE FROM ${table} WHERE owner=?`).run(owner);
   if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='training_library_events'").get())db.prepare('DELETE FROM training_library_events WHERE owner=?').run(owner);
   if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='training_history_sources'").get())db.prepare('DELETE FROM training_history_sources WHERE owner=?').run(owner);
   for(const table of ['training_fixture_generations','training_fixture_resets'])if(db.prepare("SELECT 1 FROM sqlite_master WHERE name=?").get(table))db.prepare(`DELETE FROM ${table} WHERE owner=?`).run(owner);
   db.prepare('DELETE FROM sprint_mastery_attempts WHERE owner=?').run(owner);
   db.prepare('DELETE FROM sprint_mastery_completions WHERE owner=?').run(owner);
   db.prepare('DELETE FROM sprint_mastery_state WHERE owner=?').run(owner);
   db.prepare('DELETE FROM versus_credentials WHERE owner=?').run(owner);
   // Lịch sử của đối thủ còn số trận/kết quả, bỏ danh tính và lời thoại có tên cũ.
   db.prepare("UPDATE versus_matches SET a=?,name_a='Người chơi đã xóa',headline=NULL WHERE a=?").run(removedOwner,owner);
   db.prepare("UPDATE versus_matches SET b=?,name_b='Người chơi đã xóa',headline=NULL WHERE b=?").run(removedOwner,owner);
   db.prepare('UPDATE versus_matches SET winner=? WHERE winner=?').run(removedOwner,owner);
   db.prepare('UPDATE versus_pairs SET a=? WHERE a=?').run(removedOwner,owner);
   db.prepare('UPDATE versus_pairs SET b=? WHERE b=?').run(removedOwner,owner);
  }
  db.prepare('DELETE FROM versus_aliases WHERE owner=?').run('u:'+user);
  deleteSafetyOwner('u:'+user);
  if(db.prepare("SELECT 1 FROM sqlite_master WHERE name='homescreen_snapshots'").get()){
   db.prepare('DELETE FROM homescreen_handoffs WHERE owner IN(SELECT owner FROM homescreen_snapshots WHERE account_name=?)').run(row.username);
   db.prepare('DELETE FROM homescreen_snapshots WHERE account_name=?').run(row.username);
  }
  if(hasRecoveryPhones(db))db.prepare('DELETE FROM recovery_phones WHERE user_id=?').run(user);
  db.prepare('DELETE FROM users WHERE id=?').run(user);
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 identityDeleted(owners);return {ok:true};
}
