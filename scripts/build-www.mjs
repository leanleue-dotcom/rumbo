// Copia la web (la misma de GitHub Pages) a www/ para empaquetarla en la app Android.
import {cpSync,rmSync,mkdirSync} from 'node:fs';
rmSync('www',{recursive:true,force:true});mkdirSync('www');
for(const f of ['index.html','manifest.json','icon-192.png','icon-512.png','vendor'])cpSync(f,'www/'+f,{recursive:true});
console.log('www listo');
