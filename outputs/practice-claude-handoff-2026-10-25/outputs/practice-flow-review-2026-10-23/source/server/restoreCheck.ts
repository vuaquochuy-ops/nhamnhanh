import {DatabaseSync} from 'node:sqlite';
import {createReadStream,createWriteStream,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pipeline} from 'node:stream/promises';
import {createGunzip} from 'node:zlib';
const input=process.argv[2];if(!input)throw Error('Chỉ định đường dẫn bản backup; lệnh này không ghi đè DB đang chạy.');
const temp=mkdtempSync(join(tmpdir(),'nham-restore-check-'));
try{
 const copy=join(temp,'restore.sqlite');
 await pipeline(createReadStream(input),...(input.endsWith('.gz')?[createGunzip()]:[]),createWriteStream(copy));
 const db=new DatabaseSync(copy,{readOnly:true});try{
  if(db.prepare('PRAGMA integrity_check').get()?.integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').all().length)throw Error('Backup chưa qua kiểm tra toàn vẹn.');
  const names=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all();
  console.log({ok:true,tables:names.map(x=>({table:x.name,rows:db.prepare('SELECT COUNT(*) n FROM "'+String(x.name).replace(/"/g,'""')+'"').get()?.n}))});
 }finally{db.close();}
}finally{rmSync(temp,{recursive:true,force:true});}
