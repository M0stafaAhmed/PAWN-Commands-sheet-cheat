import {readFileSync,writeFileSync,mkdirSync,rmSync,copyFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {assemble} from './site/model.mjs';
const read=p=>readFileSync(p,'utf8');
const built=assemble(read);
rmSync('dist',{recursive:true,force:true});
for(const [p,content] of built.pages){const dest=join('dist',p);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,content)}
for(const p of ['navigation','favorites','search','ui'])copyFileSync('site/'+p+'.js','dist/assets/'+p+'.js');
for(const p of ['styles.css','404.html'])copyFileSync(p,'dist/'+p);
console.log('Phase 2 complete modular build: '+built.manifest.sections.length+' sections, '+built.entries.length+' index entries, '+built.favorites.length+' favorite keys; '+built.pages.size+' generated files.');
