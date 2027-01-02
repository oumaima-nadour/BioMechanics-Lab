import fs from 'node:fs'
import {build} from 'esbuild'
fs.mkdirSync('dist',{recursive:true})
for(const k of ['index.html','style.css'])fs.copyFileSync('web16/'+k,'dist/'+k)
fs.cpSync('public','dist',{recursive:true})
fs.cpSync('node_modules/katex/dist/fonts','dist/fonts',{recursive:true})
for(const k of ['katex.min.css','katex.min.js'])fs.copyFileSync('node_modules/katex/dist/'+k,'dist/'+k)
await build({entryPoints:['web16/app.js'],bundle:true,minify:true,outfile:'dist/app.js',alias:{three:'./node_modules/three/build/three.module.min.js'}})
