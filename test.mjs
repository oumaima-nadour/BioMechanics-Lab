import {law,voxel,hist} from './science.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const d=JSON.parse(fs.readFileSync('public/atlas.json'))
test('CT',()=>{assert.equal(voxel(2,0,0,99),0);assert.equal(voxel(0,127,99,0),128*100*206-1);assert.equal(voxel(1,0,0,205),0);assert.equal(law(1300)[1],law(1500)[1]);assert.ok(Math.abs(law(1500)[1]/1000-d.ct_models[2].Emax_GPa)<1e-6)})
test('quantiles',()=>{let v=d.physical.map(r=>+r.disp_mm).sort((a,b)=>a-b);assert.equal(hist(v).reduce((a,b)=>a+b),64);assert.ok(Math.abs((v[31]+v[32])/2-d.physical_summary[0].median)<1e-10)})
test('forces',()=>{for(let k of ['T4','T10','average_T10'])assert.ok(Math.abs(d.forces[k].reduce((a,b)=>a+b[5],0)+300)<.001)})
