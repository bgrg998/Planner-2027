// Google Calendar: criar, editar, arrastar e excluir (com um Google de mentira)
import {add, dt} from '/js/base/datas.js';
import {gLer, gSalvar} from '/js/google/conectar.js';
import {gLocal} from '/js/google/ler.js';
import {gRegra} from '/js/google/gravar.js';
import {gLerDur} from '/js/google/contas.js';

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
const c=col(add(S,6)),r=R(c);c.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+5,clientY:r.top+10*48+5}));await W(80);
 ok('clique no vazio abre as 10h',campo('Início')?.value==='10:00'&&campo('Fim').value==='11:00'&&campo('Agenda').selectedOptions[0].text==='Minha agenda');
 await por(campo('Início'),'13:00');ok('inicio mantem duracao',campo('Fim').value==='14:00');
 await por(campo('Fim'),'14:30');ok('fim recalcula duracao',campo('Duração').value==='1h30m',campo('Duração').value);
 await por(campo('Duração'),'45m');ok('duracao recalcula fim',campo('Fim').value==='13:45');
 const n0=reqs.length;await sinc();ok('nao sincroniza com formulario',reqs.length===n0);
 B('Salvar').click();await W(60);ok('exige titulo',dlg().innerText.includes('Escreva um título'));
 await por(campo('Título'),'Novo');modo='grava403';B('Salvar').click();await W(150);ok('erro mantem formulario',dlg()?.innerText.includes('não permitiu')&&campo('Título').value==='Novo');modo='ok';
 B('Salvar').click();await W(200);let x=ult('POST');ok('cria com fuso',x.body.start.dateTime===add(S,6)+'T13:00:00'&&x.body.end.dateTime===add(S,6)+'T13:45:00'&&x.body.start.timeZone==='America/Sao_Paulo');ok('aparece na hora',!!ev(add(S,6),'Novo')&&!dlg());
 ev(add(S,6),'Novo').click();await W(50);B('Editar').click();await W(60);await por(campo('Título'),'Trocado');await por(campo('Agenda'),'casa');B('Salvar').click();await W(250);
 ok('troca de agenda e titulo',db.casa.some(e=>e.summary==='Trocado')&&!!ev(add(S,6),'Trocado')&&!ult('PATCH').body.start);
 ev(add(S,6),'Trocado').click();await W(50);B('Editar').click();await W(60);[...dlg().querySelectorAll('input[type=checkbox]')][0].click();await W(40);B('Salvar').click();await W(200);x=ult('PATCH');
 ok('vira dia todo (fim no dia seguinte)',x.body.start.date===add(S,6)&&x.body.end.date===add(S,7)&&x.body.start.dateTime===null&&faixa(add(S,6)).includes('Trocado'));
 B('Evento').click();await W(60);await por(campo('Título'),'Util');await por(dlg().querySelector('input[type=date]'),add(S,6));await por(campo('Repetição'),'uteis');const g0=reqs.filter(r=>r.p.includes('calendarList')).length;B('Salvar').click();await W(300);x=ult('POST');
 ok('dias uteis comeca na segunda e rele',x.body.recurrence[0]==='RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR'&&x.body.start.dateTime.startsWith(add(S,8))&&reqs.filter(r=>r.p.includes('calendarList')).length>g0);
 ok('regras',gRegra('semana','2027-01-06')[0]==='RRULE:FREQ=WEEKLY;BYDAY=WE'&&gRegra('mes','2027-01-16')[0]==='RRULE:FREQ=MONTHLY;BYMONTHDAY=16'&&gRegra('dia','2027-01-16')[0]==='RRULE:FREQ=DAILY');
 ok('ler duracao',[['45m',45],['1h',60],['1h30m',90],['1h30',90],['90',90],['x',null],['',null]].every(([t,v])=>gLerDur(t)===v));
 B('Hoje').click();await W(150);const L=R(col(S)).width;
 await arrasta(ev(add(S,1),'Beta'),L,48);x=ult('PATCH');ok('arrasta dia e hora',x.p.endsWith('/b')&&x.body.start.dateTime===add(S,2)+'T10:30:00'&&x.body.end.dateTime===add(S,2)+'T12:00:00'&&!dlg(),JSON.stringify(x.body));
 let e=ev(add(S,2),'Beta');const pu=q('[data-puxa]',e),n2=reqs.length;await arrasta(pu,0,-24);x=ult('PATCH');ok('puxa a borda',reqs.length>n2&&x.body.start.dateTime.endsWith('10:30:00')&&x.body.end.dateTime.endsWith('11:30:00')&&!dlg(),JSON.stringify(x.body));
 const n3=reqs.length;e=ev(add(S,1),'Alfa');const rr=R(e);pd(e,'pointerdown',rr.left+4,rr.top+4);pd(window,'pointermove',rr.left+6,rr.top+5);pd(window,'pointerup',rr.left+6,rr.top+5);e.click();await W(80);ok('clique tremido abre balao',!!dlg()&&reqs.length===n3);B('Fechar').click();await W(40);
 modo='grava403';await arrasta(ev(add(S,1),'Alfa'),0,96);ok('erro no arrasto volta e avisa',ev(add(S,1),'Alfa').innerText.includes('09:00')&&q('main [role=alert]')?.innerText.includes('não permitiu'));modo='ok';
 db['fer#h'].push({id:'fh',summary:'FerHora',start:D(add(S,4),'20:00'),end:D(add(S,4),'21:00')});await sinc();const el=ev(add(S,4),'FerHora'),n4=reqs.length;await arrasta(el,L,0);ok('so leitura nao arrasta',reqs.length===n4);if(dlg()){B('Fechar').click();await W(40)}
 ev(add(S,2),'Serie').click();await W(50);ok('balao da serie',!!B('Editar este')&&!!B('Excluir este')&&!!B('Excluir todos'));B('Excluir este').click();await W(40);B('Confirmar exclusão?').click();await W(200);ok('exclui so este',ult('DELETE').p.endsWith('/r_1')&&!ev(add(S,2),'Serie')&&!!ev(add(S,3),'Serie'));
 ev(add(S,3),'Serie').click();await W(50);B('Excluir todos').click();await W(40);B('Excluir a série toda?').click();await W(200);ok('exclui serie',ult('DELETE').p.endsWith('/r')&&!ev(add(S,3),'Serie'));
 modo='410';ev(add(S,1),'Alfa').click();await W(50);B('Excluir').click();await W(40);B('Confirmar exclusão?').click();await W(200);ok('410 conta como apagado',!ev(add(S,1),'Alfa')&&!q('main [role=alert]'));modo='ok';db['eu@x.com']=db['eu@x.com'].filter(e=>e.id!=='a');
 // leitura antiga no meio de uma gravação não pode apagar o evento novo
 atraso=300;document.dispatchEvent(new Event('visibilitychange'));await W(50);B('Evento').click();await W(60);await por(campo('Título'),'Corrida');await por(dlg().querySelector('input[type=date]'),add(S,1));B('Salvar').click();await W(1500);atraso=0;ok('sincronizacao nao apaga evento recem-criado',!!ev(add(S,1),'Corrida'));
 await sinc();ok('continua apos sincronizar',!!ev(add(S,1),'Corrida'));
});
