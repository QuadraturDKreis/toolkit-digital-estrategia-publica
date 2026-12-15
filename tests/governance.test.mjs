import test from 'node:test';
import assert from 'node:assert/strict';
import {assess, links, voices, transfer} from '../public/governance-case.js';
import {minute} from '../public/governance.js';
import {statSync} from 'node:fs';
function complete(decision=0, ground=0){
  return {scenarios:[0,1].map(()=>Object.fromEntries(links.map(link=>[link.key,0]))),steps:[0,0],decision,ground,authority:1};
}
test('aceita piloto isolado ou adiamento fundamentado com providências distintas',()=>{
  for(const p of [complete(),complete(2,2)])assert.equal(assess(p).valid,true);
  for(const p of [complete(1,1),complete(0,1),complete(2,0)])assert.equal(assess(p).valid,false);
});
test('cada vínculo, providência e instância decisória pode exigir revisão independente',()=>{
  for(const i of [0,1]){
    for(const link of links)for(const value of [1,null]){
      const p=complete();p.scenarios[i][link.key]=value;
      const r=assess(p);assert.equal(r.valid,false);assert.equal(r.gaps[i],1);assert.equal(r.gaps[1-i],0);
      assert.match(minute(p),/Rever:/);
    }
    const p=complete(2,2);p.steps[i]=1;assert.equal(assess(p).valid,false);
  }
  const p=complete();p.authority=0;assert.equal(assess(p).valid,false);
});
test('minuta incompleta indica lacunas e identifica o exercício',()=>{
 const p={scenarios:[{},{}],steps:[],decision:null,ground:null,authority:null};
 assert.deepEqual(assess(p).gaps,[7,7]);
 const text=minute(p);for(const fragment of ['exercício fictício','Pendente','Canvas 5','Canvas 6','Canvas 7'])assert.ok(text.includes(fragment));
});
test('três falas com arquivo reproduzível e devolutiva de transferência para cada escolha',()=>{
 for(const [key,,script] of voices){assert.ok(script.length>100);assert.ok(statSync(new URL('../public/material/reuniao/'+key+'.mp3',import.meta.url)).size>1000)}
 assert.equal(transfer.options.length,transfer.feedback.length);
});
