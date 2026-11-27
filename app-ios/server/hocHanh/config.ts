import {readFileSync} from 'node:fs';
import {validateConfig} from '../../src/hocHanh/config';
import type {Config} from '../../src/hocHanh/types';
export const config=validateConfig(JSON.parse(readFileSync(new URL('./config.json',import.meta.url),'utf8')) as Config);
export const hocHanhEnabled=()=>process.env.APP_ENV==='staging'||process.env.HOC_HANH_ENABLED==='1';

export const poolSizes=JSON.parse(readFileSync(new URL('./pool-sizes.json',import.meta.url),'utf8'));
