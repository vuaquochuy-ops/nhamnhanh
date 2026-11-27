import {DatabaseSync,backup} from 'node:sqlite';
import {mkdirSync,renameSync,unlinkSync,readdirSync,statSync,writeFileSync,statfsSync,createReadStream,createWriteStream,mkdtempSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {pipeline} from 'node:stream/promises';
import {createGzip} from 'node:zlib';
import {join} from 'node:path';
const source=process.env.BACKUP_SOURCE!,dir=process.env.BACKUP_DESTINATION!;
let partial='',compressed='',temp='',destination='';
try{
 mkdirSync(dir,{recursive:true,mode:0o700});
 // Staging nằm trên ổ tạm của container, tránh nhân đôi DB lên volume dữ liệu.
 temp=mkdtempSync(join(tmpdir(),'nham-backup-'));const space=statfsSync(temp),size=statSync(source).size;
 if(space.bavail*space.bsize<Math.max(64*1024*1024,size*2))throw Error('Thiếu dung lượng staging');
 const name='nham-backup-'+new Date().toISOString().replace(/[-:.]/g,'')+'.sqlite';
 partial=join(temp,name);compressed=partial+'.gz';
 const db=new DatabaseSync(source,{readOnly:true});try{await backup(db,partial);}finally{db.close();}
 const check=new DatabaseSync(partial,{readOnly:true});
 try{const row=check.prepare('PRAGMA quick_check').get();if(row?.quick_check!=='ok'||check.prepare('PRAGMA foreign_key_check').all().length)throw Error('Bản sao chưa toàn vẹn');}finally{check.close();}
 await pipeline(createReadStream(partial),createGzip(),createWriteStream(compressed,{mode:0o600}));
 const file=name+'.gz',required=statSync(compressed).size;
 const older=readdirSync(dir).filter(x=>/^nham-backup-\d{8}T\d{9}Z\.sqlite\.gz$/.test(x)).sort();
 let volume=statfsSync(dir);
 while(volume.bavail*volume.bsize<required+32*1024*1024&&older.length>1){unlinkSync(join(dir,older.shift()!));volume=statfsSync(dir);}
 if(volume.bavail*volume.bsize<required+32*1024*1024)throw Error('Cần thêm dung lượng volume để giữ bản sao an toàn');
 destination=join(dir,file+'.partial');copyFileSync(compressed,destination);renameSync(destination,join(dir,file));destination='';
 const status={lastSuccessAt:Date.now(),bytes:statSync(join(dir,file)).size,file};
 writeFileSync(join(dir,'status.json.partial'),JSON.stringify(status),{mode:0o600});renameSync(join(dir,'status.json.partial'),join(dir,'status.json'));
 // Chỉ dọn các bản tự tạo theo mẫu riêng; không đụng DB, báo cáo hay bản sao thủ công.
 const copies=readdirSync(dir).filter(x=>/^nham-backup-\d{8}T\d{9}Z\.sqlite\.gz$/.test(x)).sort().reverse();
 for(const name of copies.slice(3))unlinkSync(join(dir,name));
 rmSync(temp,{recursive:true,force:true});temp='';
 process.send?.({ok:true},()=>process.exit(0));
}catch{
 for(const file of [partial,compressed,destination])if(file)try{unlinkSync(file);}catch{/* Dọn file chưa hoàn tất nếu có. */}
 if(temp)rmSync(temp,{recursive:true,force:true});
 process.send?.({ok:false},()=>process.exit(1));
}
