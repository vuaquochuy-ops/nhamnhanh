const {execFileSync}=require('node:child_process'),path=require('node:path');
execFileSync(process.execPath,[path.join(__dirname,'../scripts/localization-copy.cjs'),'--check'],{stdio:'inherit'});
