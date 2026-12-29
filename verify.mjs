import {readFileSync as read,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const hashes=JSON.parse(read('public-hashes.json'))
for(const [path,sha] of Object.entries(hashes))assert.equal(createHash('sha256').update(read('dist/'+path)).digest('hex'),sha)
for(const entry of readdirSync('dist',{recursive:true,withFileTypes:true})){
 if(!entry.isFile())continue
 const p=(entry.parentPath+'/'+entry.name).replaceAll('\\','/').replace(/^dist\//,'')
 if(Object.hasOwn(hashes,p))continue
 assert.match(p,/^(index\.html|assets\/[\w-]+\.(js|css|woff2?|ttf))$/)
 assert.doesNotMatch(read('dist/'+p,'utf8'),/api\/solve|api\/status|local-engine|ct\.bin|mask\.bin|Pat00\d|\.pyodide|Pillow/i)
}
console.log('Verified static edition')
