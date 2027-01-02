import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
globalThis.window={}
const code=readFileSync(new URL('data.js',import.meta.url),'utf8')
const {principal,mises,enrich,nearest}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7, a+' vs '+b)
test('principal normal stresses in descending order',()=>principal([-1,3,2,0,0,0]).forEach((v,i)=>near(v,[3,2,-1][i])))
test('hydrostatic stress',()=>near(mises(principal([7,7,7,0,0,0])),0))
test('engineering shear halved only for strain',()=>{
 const v=[0,0,0,4,0,0]
 near(principal(v,true)[0],2);near(principal(v)[2],-4)
 near(mises(principal(v)),4*Math.sqrt(3))
})
test('nearest available load handles exact, missing and truncated paths',()=>{
 const rows=[0,1,1.25,2].map(U=>({U}))
 assert.deepEqual([0,1.15,1.25,3].map(u=>nearest(rows,u)),[0,2,2,3])
})
test('derived arrays preserve node and cell indexing',()=>{
 const a=enrich({s:[[1,0,0,0,0,0]],e:[[0,0,0,0,0,0]],u:[[0,0,0],[3,4,0]]})
 assert.deepEqual(a.norm,[0,5]);near(a.vm[0],1)
})
