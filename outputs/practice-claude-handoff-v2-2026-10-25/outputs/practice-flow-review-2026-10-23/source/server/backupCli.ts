import {createBackup,backupStatus} from './backup';
import {databasePath} from './databasePath';
const path=databasePath();if(!path)throw Error('Cần cấu hình DB_PATH hoặc volume.');
await createBackup(path);console.log({ok:true,...backupStatus(path)});
