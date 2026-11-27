import {join} from 'node:path';
export function databasePath(){return process.env.DB_PATH || (process.env.RAILWAY_VOLUME_MOUNT_PATH?join(process.env.RAILWAY_VOLUME_MOUNT_PATH,'nham-nhanh.sqlite'):process.env.NODE_ENV==='production'?'':'./data/nham-nhanh.sqlite');}
