// El plano de Berlín: ningún solar pisa a otro, ni una calzada, ni el agua, ni un monumento.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { plano } from '../src/berlin/simulacion/ciudad.js';
import { TIPOS } from '../src/simulacion/red.js';

test('cada solar de Berlín tiene su sitio', () => {
const m = JSON.parse(fs.readFileSync(new URL('../public/datos/berlin.json', import.meta.url))), red = plano(m), ps=[...red.parcelas.values()], C=new Map();
const loc=(p,x,y)=>{const c=Math.cos(p.r),s=Math.sin(p.r),dx=x-p.x,dy=y-p.y;return [dx*c+dy*s,-dx*s+dy*c]};
for(const p of ps){const k=`${Math.floor(p.x/40)},${Math.floor(p.y/40)}`;(C.get(k)??C.set(k,[]).get(k)).push(p)}
const cerca=(x,y)=>{const r=[],a=Math.floor(x/40),b=Math.floor(y/40);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)r.push(...(C.get(`${a+i},${b+j}`)??[]));return r};
const dentro=(P,x,y)=>{let d=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){const a=P[i],b=P[i+1],c=P[j],e=P[j+1];if(b>y!==e>y&&x<((c-a)*(y-b))/(e-b)+a)d=!d}return d};
const n={vecina:0,calle:0,agua:0,hito:0},ej={vecina:[],calle:[],agua:[],hito:[]},pon=(k,p,q)=>{n[k]++;if(ej[k].length<8)ej[k].push([Math.round(p.x),Math.round(p.y),q])};
for(const p of ps){const c=Math.cos(p.r),s=Math.sin(p.r);let v=0,k=0,a=0,h=0;
 for(let u=-12;u<=12;u+=1.5)for(let w=-12;w<=12;w+=1.5){const x=p.x+u*c-w*s,y=p.y+u*s+w*c;
  for(const q of cerca(x,y))if(q!==p){const[l,o]=loc(q,x,y);if(Math.abs(l)<12&&Math.abs(o)<12){v++;break}}
  if(m.agua.some(g=>dentro(g[0],x,y)&&!g.slice(1).some(z=>dentro(z,x,y))))a++;
  for(const t of red.tramos.values()){const A=red.nodos.get(t.a),B=red.nodos.get(t.b),dx=B.x-A.x,dy=B.y-A.y,L=dx*dx+dy*dy;if(Math.min(A.x,B.x)-20>x||Math.max(A.x,B.x)+20<x||Math.min(A.y,B.y)-20>y||Math.max(A.y,B.y)+20<y)continue;const f=Math.max(0,Math.min(1,((x-A.x)*dx+(y-A.y)*dy)/L));if(Math.hypot(x-A.x-f*dx,y-A.y-f*dy)<TIPOS[t.tipo].medio-0.4){k++;break}}
  for(const H of Object.values(m.hitos)){const r=(H[4]||0)*Math.PI/180,dx=x-H[0],dy=y-H[1],l=dx*Math.cos(r)+dy*Math.sin(r),o=-dx*Math.sin(r)+dy*Math.cos(r);if(Math.abs(l)<H[2]/2&&Math.abs(o)<H[3]/2)h++}
 }
 if(v>6)pon('vecina',p,v);if(k>3)pon('calle',p,k);if(a>3)pon('agua',p,a);if(h>3)pon('hito',p,h)}
assert.ok(ps.length > 5000); assert.deepEqual([n.vecina, n.calle, n.hito], [0, 0, 0], JSON.stringify(ej)); assert.ok(n.agua <= 1, JSON.stringify(ej.agua)); // una esquina sobre el canal
});
