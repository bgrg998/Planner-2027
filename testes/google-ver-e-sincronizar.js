// Google Calendar: ver, navegar, sincronizar e reconectar (com um Google de mentira)
import {add, dt} from '/js/base/datas.js';
import {gLer, gSalvar} from '/js/google/conectar.js';
import {gLocal} from '/js/google/ler.js';

rodar(async () => {
let modo='ok',cfg,cont=100,reqs=[],atraso=0;
Object.defineProperty(window,'google',{value:{accounts:{oauth2:{initTokenClient:c=>(cfg=c,{requestAccessToken:()=>setTimeout(()=>c.callback({access_token:'T',expires_in:3600}),10)}),hasGrantedAllScopes:()=>true,revoke:()=>{}}}},configurable:true});
const h0=gLocal(Date.now()).dia,S=add(h0,-dt(h0).getDay()),of=window.fetch,J=(x,s=200)=>new Response(s===204?null:JSON.stringify(x),{status:s});
const D=(k,h)=>({dateTime:k+'T'+h+':00-03:00'});
let cals=[{id:'eu@x.com',summary:'eu',primary:true,accessRole:'owner',backgroundColor:'#123456'},{id:'casa',summary:'Casa',accessRole:'writer',backgroundColor:'#ffe599'},{id:'fer#h',summary:'Feriados',accessRole:'reader',backgroundColor:'#0b8043'}];
let db={'eu@x.com':[{id:'a',summary:'Alfa',description:'<b>desc</b><img src=x onerror=window.XSS=("XSS")>',htmlLink:'https://www.google.com/calendar/event?eid=1',start:D(add(S,1),'09:00'),end:D(add(S,1),'10:00')},{id:'b',summary:'Beta',start:D(add(S,1),'09:30'),end:D(add(S,1),'11:00')},{id:'r_1',recurringEventId:'r',summary:'Serie',start:D(add(S,2),'14:00'),end:D(add(S,2),'14:30')},{id:'r_2',recurringEventId:'r',summary:'Serie',start:D(add(S,3),'14:00'),end:D(add(S,3),'14:30')}],casa:[],'fer#h':[{id:'f',summary:'Feriado',start:{date:add(S,4)},end:{date:add(S,5)}}]};
window.fetch=async(u,i={})=>{u=String(u);if(!u.includes('googleapis.com/calendar'))return of(u,i);const U=new URL(u),m=i.method||'GET',body=i.body?JSON.parse(i.body):null,p=U.pathname.replace('/calendar/v3','');reqs.push({m,p,body,q:U.searchParams});
 if(atraso)await W(atraso);
 if(modo==='rede')throw new TypeError('x');if(modo==='401')return J({},401);if(modo==='grava403'&&m!=='GET')return J({error:{message:'Forbidden'}},403);
 if(p.includes('calendarList'))return J({items:cals});
 const [,,c,,id,mv]=p.split('/').map(decodeURIComponent);
 if(m==='GET')return J({items:db[c]||[]});
 if(mv==='move'){const e=db[c].find(x=>x.id===id);db[c]=db[c].filter(x=>x!==e);db[U.searchParams.get('destination')].push(e);return J(e)}
 const fix=x=>x&&(x.dateTime?{dateTime:x.dateTime+'-03:00'}:{date:x.date});
 if(m==='POST'){const e={id:'n'+cont++,...body,start:fix(body.start),end:fix(body.end)};db[c].push(e);return J(e)}
 const e=db[c].find(x=>x.id===id);
 if(m==='DELETE'){if(modo==='410')return J({},410);db[c]=db[c].filter(x=>x.id!==id&&x.recurringEventId!==id);return J(null,204)}
 Object.assign(e,body,body.start?{start:fix(body.start),end:fix(body.end)}:{});return J(e)};
document.querySelectorAll('.topnav button')[1].click();await W(200);
ok('Google e a visao principal',!!B('Conectar Google Calendar'));
B('Conectar Google Calendar').click();await W(500);
const q=(s,r=document)=>r.querySelector(s),faixa=k=>q('[data-cabdia="'+k+'"] i')?.title||'',col=k=>q('[data-dia="'+k+'"]'),ev=(k,t)=>[...(col(k)?.querySelectorAll('[role=button]')||[])].find(x=>x.innerText.includes(t));
const R=x=>x.getBoundingClientRect(),dlg=()=>q('main [role=dialog]'),campo=t=>[...dlg().querySelectorAll('label')].find(l=>l.innerText.startsWith(t))?.querySelector('input,select');
const por=(el,v)=>{const pr=el.tagName==='SELECT'?HTMLSelectElement:HTMLInputElement;Object.getOwnPropertyDescriptor(pr.prototype,'value').set.call(el,v);el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));return W(40)};
const sinc=async()=>{document.dispatchEvent(new Event('visibilitychange'));await W(200)},ult=m=>[...reqs].reverse().find(r=>r.m===m);
const pd=(el,t,x,y,b=0)=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,button:b,pointerType:'mouse'}));
const arrasta=async(el,dx,dy)=>{const r=R(el),x=r.left+4,y=r.top+4;pd(el,'pointerdown',x,y);pd(window,'pointermove',x+dx/2,y+dy/2);await W(30);pd(window,'pointermove',x+dx,y+dy);await W(30);pd(window,'pointerup',x+dx,y+dy);el.click();await W(200)};
ok('abre nas 7h',Math.abs(q('[data-g=rolagem]').scrollTop-321)<3,q('[data-g=rolagem]').scrollTop);
 ok('linha da hora',!!q('[data-agora]'));
 const a=ev(add(S,1),'Alfa'),b=ev(add(S,1),'Beta');ok('duracao ao lado',a.innerText.includes('(1h)')&&b.innerText.includes('(1h30m)'));
 ok('dividem a largura',Math.abs(R(a).width-R(col(add(S,1))).width/2)<3&&R(b).left>=R(a).right-2);
 ok('faixa dia todo so no dia',faixa(add(S,4)).includes('Feriado')&&!faixa(add(S,5)).includes('Feriado'));
 q('[data-cabdia="'+add(S,4)+'"]').click();await W(50);[...document.querySelectorAll('[data-painel] [role=button]')].find(x=>x.innerText.includes('Feriado')).click();await W(50);ok('so leitura',dlg().innerText.includes('só leitura')&&!B('Editar'));B('Fechar').click();await W(50);
 a.click();await W(50);ok('balao',!!B('Editar')&&!!B('Excluir')&&dlg().innerText.includes('Abrir no Google')&&dlg().innerText.includes('desc')&&!q('main img'));
 const n0=reqs.length;await sinc();ok('nao sincroniza com balao',reqs.length===n0);B('Fechar').click();await W(50);
 db['eu@x.com'].push({id:'z',summary:'DoGoogle',start:D(add(S,5),'08:00'),end:D(add(S,5),'09:00')});cals.push({id:'nova',summary:'Nova',accessRole:'owner',backgroundColor:'#ff0000'});db.nova=[];await sinc();
 ok('sincroniza evento e agenda novos',!!ev(add(S,5),'DoGoogle')&&!!B('Nova'));
 cals=cals.filter(c=>c.id!=='nova');await sinc();ok('agenda apagada some',!B('Nova'));
 B('Feriados').click();await W(50);ok('desliga agenda e salva',!faixa(add(S,4)).includes('Feriado')&&localStorage.getItem('planner2027_google_ocultas').includes('fer#h'));B('Feriados').click();await W(50);
 const n1=reqs.length;q('[aria-label="Próximo"]').click();await W(100);q('[aria-label="Anterior"]').click();await W(150);ok('navegar perto nao busca de novo',reqs.length===n1);
 B('Mês').click();await W(100);ok('mes mostra eventos',q('[data-mes="'+add(S,1)+'"]').innerText.includes('Alfa'));q('[data-mes="'+add(S,3)+'"]').click();await W(100);ok('dia do mes abre o painel',q('[data-painel]').innerText.includes('Serie'));B('Semana').click();await W(100);
 modo='rede';await sinc();ok('falha mantem tela e avisa',!!ev(add(S,1),'Alfa')&&!!B('Casa')&&q('main').innerText.includes('Sem conexão com o Google'));
 modo='ok';await sinc();ok('aviso some ao voltar',!q('main [role=alert]'));
 for(let i=0;i<14;i++){q('[aria-label="Próximo"]').click();await W(40)}await W(200);ok('busca fora da janela',reqs.length>n1+8);B('Hoje').click();await W(300);
 const g=gLer();gSalvar({...g,vence:Date.now()+3e5});await W(21000);ok('botao renovar',!!B('Renovar conexão'));B('Renovar conexão').click();await W(300);ok('renovou',!B('Renovar conexão')&&gLer().vence>Date.now()+3e6);
 modo='401';await sinc();ok('401 pede reconectar e mantem',!!B('Reconectar Google')&&!!ev(add(S,1),'Alfa'));modo='ok';
 B('Desconectar').click();await W(100);ok('desconectar limpa',!localStorage.getItem('planner2027_google')&&!ev(add(S,1),'Alfa')&&!B('Casa'));
ok('texto de fora nao vira codigo',!window.XSS);
});
