import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const hashes=JSON.parse(fs.readFileSync('public-hashes.json'))
const list=fs.readdirSync('dist',{recursive:true}).filter(k=>fs.statSync('dist/'+k).isFile()).map(k=>k.replaceAll('\\','/'))
assert.deepEqual(list.sort(),Object.keys(hashes).sort())
for(const k of list)assert.equal(createHash('sha256').update(fs.readFileSync('dist/'+k)).digest('hex'),hashes[k],k)
function read(key){
 const s=fs.readFileSync('dist/assets/'+key+'.js','utf8')
 assert.ok(s.startsWith('window.receive16("'+key+'","'))
 return JSON.parse(gunzipSync(Buffer.from(s.split('"')[3],'base64')))
}
const db=read('db')
let count=0
for(const row of db.summaries){
 const m=read(row.run)
 assert.equal(m.steps.length,row.accepted)
 for(let i=0;i<m.steps.length;i++){
 const a=read(row.run+'_'+i)
 for(const field of ['d','u'])assert.equal(a[field].length,m.x.length)
 for(const field of ['e','s','Ve','Vf'])assert.equal(a[field].length,m.t.length)
 count++
 }
}
assert.equal(count,309)
for(const k of db.cases)assert.equal(read(k).meta.run,'n1200_T4_regional_'+k)
console.log('Static manifest and 309 states verified')
