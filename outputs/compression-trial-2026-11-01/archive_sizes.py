"""Measure like-for-like gzip backup sizes without writing more raw files."""
import gzip,json,sys,time,zlib

result={}
for label,path in zip(['original','compressed'],sys.argv[1:3]):
    t=time.monotonic();compressor=zlib.compressobj(6,zlib.DEFLATED,31)
    output_size=input_size=0
    with gzip.open(path,'rb') as source:
        while block:=source.read(1024*1024):
            input_size+=len(block);output_size+=len(compressor.compress(block))
    output_size+=len(compressor.flush())
    result[label]={'databaseBytes':input_size,'gzipLevel6Bytes':output_size,'seconds':round(time.monotonic()-t,2)}
    print(json.dumps({'stage':'backup_size','variant':label,**result[label]}),flush=True)
result['sameGzipLevel']=6
result['twoBackupsAndDatabaseOriginalBytes']=result['original']['databaseBytes']+2*result['original']['gzipLevel6Bytes']
result['twoBackupsAndDatabaseCompressedBytes']=result['compressed']['databaseBytes']+2*result['compressed']['gzipLevel6Bytes']
result['savedBytesIncludingTwoBackups']=result['twoBackupsAndDatabaseOriginalBytes']-result['twoBackupsAndDatabaseCompressedBytes']
open(sys.argv[3],'w').write(json.dumps(result,indent=2)+'\n')
