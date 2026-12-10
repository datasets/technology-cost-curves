// Optional explicit refresh; the build retains a separately pinned frozen checksum.
import {access,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('./',import.meta.url),file=new URL('archive/HPITPdata.csv',root);
const url='https://www.dropbox.com/s/4v0jvrdgm4dz4lp/HPITPdata.csv?dl=1';
let exists=false;try{await access(file);exists=true;}catch{}
if(exists&&!process.argv.includes('--refresh'))console.log('Reusing archive. Use --refresh only when preparing a reviewed new snapshot.');
else{
 let bytes;
 for(let attempt=0;attempt<3;attempt++){
  try{
   const response=await fetch(url,{headers:{'User-Agent':'DataPressr/1.0 (+https://github.com/datasets/datapressr)'},signal:AbortSignal.timeout(60000)});
   if(!response.ok)throw new Error(`HTTP ${response.status}`);
   bytes=Buffer.from(await response.arrayBuffer());if(!bytes.toString().startsWith('YEAR,'))throw new Error('Expected source CSV, not an error page');break;
  }catch(error){if(attempt===2)throw error;await new Promise(r=>setTimeout(r,1000*(attempt+1)));}
 }
 await writeFile(file,bytes);
 await writeFile(new URL('archive/manifest.json',root),JSON.stringify({file:'HPITPdata.csv',url,retrieved:new Date().toISOString(),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')},null,2)+'\n');
 console.log('Downloaded. Independently review source, frozen checksum, coverage, provenance and metadata before publishing.');
}
