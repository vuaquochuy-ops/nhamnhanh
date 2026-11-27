import {existsSync} from 'node:fs';
import {databasePath} from './databasePath';
import {createBackup} from './backup';
const path=databasePath();
if(process.env.APP_ENV==='staging'&&(!path||!path.includes('staging')))throw Error('Staging requires an explicitly isolated staging database path.');
// Production có snapshot trước khi chạy migration; backup thất bại thì bản mới chưa nhận traffic.
if(process.env.NODE_ENV==='production'&&path&&existsSync(path))await createBackup(path,600000);
await import('./index');
