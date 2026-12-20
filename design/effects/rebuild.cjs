// Run from a scratch folder with the two React Bits sources under effects/
// and the supplied gift-box-tailwind-ts archive extracted under gift/.
const es=require('esbuild'),fs=require('node:fs'),path=require('node:path')
const outdir=path.resolve(__dirname,'../site/fx')
es.buildSync({entryPoints:['effects/night.jsx','effects/season.js'],jsx:'automatic',
 minify:true,bundle:true,format:'esm',outdir,legalComments:'eof',
 define:{'process.env.NODE_ENV':'"production"'}})
const notices=['effects/LICENSE.txt',...['three','react','react-dom','scheduler'].map(n=>'node_modules/'+n+'/LICENSE')]
fs.writeFileSync(outdir+'/licenses.txt',notices.map(p=>p+'\n'+fs.readFileSync(p,'utf8').trimEnd()).join('\n\n')+'\n')
