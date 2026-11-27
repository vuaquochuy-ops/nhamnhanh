// Nguồn vector trong assets/icon.svg; render bằng sharp đã cài sẵn, không sửa bằng tay PNG.
const fs=require('node:fs/promises');
const path=require('node:path');
const sharp=require('sharp');
const root=path.resolve(__dirname,'..');
(async()=>{for(const [name,size] of [['icon.png',1024],['favicon.png',64]])await sharp(path.join(root,'assets/icon.svg')).resize(size,size).flatten({background:'#EEF2F7'}).removeAlpha().png().toFile(path.join(root,'assets',name));})();
