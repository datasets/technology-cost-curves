// Author data for Farmer and Lafond, How predictable is technological progress? (2016).
// https://francoislafond.info/research/ links HPITPdata.csv; retrieved 2026-12-10.
// CSV has no separate licence statement. See README for compilation licence scope.
// Offline frozen build; numeric source strings are preserved verbatim.
import {parse} from 'csv-parse/sync';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('./',import.meta.url);
const bytes=await readFile(new URL('archive/HPITPdata.csv',root));
const manifest=JSON.parse(await readFile(new URL('archive/manifest.json',root),'utf8'));
assert.equal(bytes.length,manifest.bytes,'Source byte count');
const sha=createHash('sha256').update(bytes).digest('hex');
assert.equal(sha,manifest.sha256,'Source checksum');
assert.equal(sha,'7a302460153db0bc8905de0f0622feffc762d9e0ec64e5a7579701508edfeb29','Frozen source changed; a new snapshot requires independent review');
const input=parse(bytes,{relax_column_count:true,skip_empty_lines:false});
assert.equal(input.length,88,'Expected three header rows and 85 year rows');
const [names,units,groups,...annual]=input;
assert.equal(names.length,67);assert.equal(units.length,67);assert.equal(groups.length,67);
assert.equal(names[0],'YEAR');assert.equal(units[0],'');assert.equal(groups[0],'');
assert.equal(new Set(names.slice(1)).size,66,'Technology names must be unique');
for(let c=1;c<67;c++){assert.ok(names[c]&&names[c]===names[c].trim());assert.ok(units[c]);assert.match(groups[c],/^[1-6]$/);}
assert.equal(names.indexOf('Photovoltaics'),44);assert.equal(units[44],'2013 USD/Wp');assert.equal(groups[44],'4');
const byTechnology=new Map(names.slice(1).map(name=>[name,[]]));
for(let i=0;i<annual.length;i++){
 const row=annual[i];assert.ok(row.length<=67,`Excess fields in source row ${i+4}`);
 while(row.length<67)row.push('');
 assert.equal(row[0],String(1929+i),'Years must be complete, ordered 1929–2013');
 for(let c=1;c<67;c++){
  const value=row[c];if(value==='')continue;
  assert.match(value,/^(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/,`Invalid numeric value at row ${i+4}, column ${c+1}`);
  assert.ok(Number.isFinite(Number(value))&&Number(value)>0,'All observed values must be finite and positive');
  byTechnology.get(names[c]).push({year:row[0],technology:names[c],source_unit:units[c],source_group_code:groups[c],source_value:value});
 }
}
const observations=[],technologies=[];
for(const [technology,values] of byTechnology){
 assert.ok(values.length>0,`Empty technology ${technology}`);
 const first=values[0],last=values.at(-1),ratio=Number(last.source_value)/Number(first.source_value);
 for(const row of values)observations.push({...row,index_first_year_100:Number(row.source_value)/Number(first.source_value)*100});
 technologies.push({technology,source_unit:first.source_unit,source_group_code:first.source_group_code,first_year:first.year,last_year:last.year,observation_count:values.length,first_value:first.source_value,last_value:last.source_value,last_to_first_ratio:ratio,change_percent:(ratio-1)*100});
}
observations.sort((a,b)=>a.technology.localeCompare(b.technology,'en')||Number(a.year)-Number(b.year));
technologies.sort((a,b)=>a.technology.localeCompare(b.technology,'en'));
assert.equal(observations.length,1256);assert.equal(technologies.length,66);
assert.equal(new Set(observations.map(r=>`${r.technology}|${r.year}`)).size,1256);
for(const [technology,y,value] of [['Photovoltaics','1980','22.55750824'],['Photovoltaics','2013','0.821315'],['Transistor','2005','4.60E-08'],['Milk (US)','1930','221.8354999'],['Automotive (US)','1985','4.055818099']]){
 assert.equal(observations.find(r=>r.technology===technology&&r.year===y)?.source_value,value,`Source anchor ${technology} ${y}`);
}
function csv(rows){const cols=Object.keys(rows[0]);const esc=v=>/[",\r\n]/.test(String(v))?'"'+String(v).replace(/"/g,'""')+'"':String(v);return cols.join(',')+'\n'+rows.map(r=>cols.map(c=>esc(r[c])).join(',')).join('\n')+'\n';}
await mkdir(new URL('data/',root),{recursive:true});
await writeFile(new URL('data/observations.csv',root),csv(observations));
await writeFile(new URL('data/technologies.csv',root),csv(technologies));
console.log(JSON.stringify({technologies:technologies.length,observations:observations.length,solar:technologies.find(r=>r.technology==='Photovoltaics')},null,2));
