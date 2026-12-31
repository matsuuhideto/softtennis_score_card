/* ソフトテニス スコアノート — ui.js（画面）
   記録・ふりかえり・選手・試合一覧の画面と、ボタンの動き。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */
let editIdx=null;
let ytFixJ=null;
function ytSync(m){const u=$('#ytU'),o=$('#ytO');if(document.activeElement!==u)u.value=m.yt||'';if(document.activeElement!==o)o.value=m.yto!=null?fmtT(m.yto):'';
 const msg=$('#ytMsg');msg.textContent=m.yt&&!ytId(m.yt)?T('ui.1'):m.yt&&!ytEnds(m)?T('ui.2'):T('ui.3')}
function renderRec(){
 const m=M[curId];$('#setupBox').hidden=!!m&&!showSetup;$('#input').hidden=!m||showSetup;$('#ytWrap').hidden=!m||showSetup;$('#doneBox').hidden=true;$('.board').hidden=!m||showSetup;
 if(showSetup||!m){infoOpen=false;$('#infoBox').hidden=true;$('#endBox').hidden=true;renderSetup();$('#setupBox').hidden=false;$('#ptBox').hidden=true;$('#lastPt').hidden=true;$('#toast').hidden=true;return}
 ytMount(m);
 ensureOp(m);if(editIdx!=null&&editIdx>=m.points.length)editIdx=null;const r=replay(editIdx!=null?{...m,points:m.points.slice(0,editIdx)}:m),i=r.c.me+r.c.opp;
 if(r.server&&editIdx==null){const key=srvKey(m,r);if(sel._sk!==key){sel._sk=key;const st=(m.sty||{})[key];if(st){if(sel.st1==null&&st.st1)sel.st1=st.st1;if(sel.st2==null&&st.st2)sel.st2=st.st2}}}
 $('#nmMe').innerHTML=(r.server==='me'?T('ui.4'):'')+esc(m.me);
 $('#nmOpp').innerHTML=(r.server==='opp'?T('ui.4'):'')+esc(m.opp);
 $('#gMe').textContent=r.g.me;$('#gOpp').textContent=r.g.opp;
 $('#call').textContent=r.fin?T('ui.5'):callTxt(r,m);
 $('#sub').textContent=r.fin?'':(r.final?T('ui.6',{0:r.t}):T('ui.7',{0:r.gi+1}))+who2(m,r);
 const b=badge(r,m);$('#bdg').innerHTML=b?'<span class="badge">'+esc(b)+'</span>':'';
 $('#fmtInfo').textContent=T('ui.14',{0:m.fmt,1:m.fmt===1?(m.nf?T('ui.8'):T('ui.9')):'',2:m.f4&&m.fmt>1?T('ui.10'):'',3:m.singles?T('ui.11'):T('ui.12'),4:m.evt?'・'+m.evt:'',5:m.adv&&!m.singles&&FM[m.fmMe]?T('ui.13',{0:FM[m.fmMe],1:FM[m.fmOpp]||''}):''});
 $('#goalInfo').textContent=m.goal?T('ui.15',{0:m.goal}):'';
 $('#wMe').textContent=T('ui.16',{0:m.me});$('#wOpp').textContent=T('ui.16',{0:m.opp});
 if(r.server){const[sN,rN]=srName(m,r);$('#svTitle').innerHTML=T('ui.17',{0:esc(sN)});$('#rcvTitle').innerHTML=T('ui.18',{0:esc(rN),1:i%2===0?T('rules.1'):T('rules.2')})}
 if(sel.shot==='serve'&&sel.how==='nice'&&!sel.f1&&lvOf(m)>0)sel.f1='ace';
 const par=parity(r,sel);if(par!=null&&sel.rally&&(sel.rally%2===1)!==par)sel.rally++;
 const SV=svOf(sel),df=SV==='0',ins=SV==='1'||SV==='2';
 $$('.grp.adv').forEach(e=>e.hidden=!m.adv);$$('.adv-i').forEach(e=>e.hidden=!m.adv);$('#gRes .chips[data-k=how]').hidden=!!m.singles;$('#howS').hidden=!m.singles;$('#gMiss .chips[data-k=lure]').hidden=!!m.singles;
 $('#gSvc').hidden=!m.adv||!ins;$('#gSf1').hidden=sel.f1!=='out';$('#gS2').hidden=sel.f1!=='out';$('#gSf2').hidden=!(sel.f1==='out'&&sel.f2==='out');$('#gRcv').hidden=!m.adv||df;
 ['#gAct','#gRes','#gShot'].forEach(x=>$(x).hidden=df);$('#gMiss').hidden=df||sel.how!=='miss';$('#gOmi').hidden=df||!!m.singles||!dWin(r,sel);
 $('#gVh').hidden=df||!(m.adv&&sel.shot==='volley');$('#gStk').hidden=df||sel.shot!=='stk';$('#gVt').hidden=!ytId(m.yt);$('#vtIn').placeholder=ytReady&&!$('#ytPl').hidden?T('ui.19'):T('ui.20');if(ytId(m.yt)&&!m.points.length)$('#vtHint').textContent='';if(document.activeElement!==$('#vtIn'))$('#vtIn').value=sel.vt||'';if(document.activeElement!==$('#vsIn'))$('#vsIn').value=sel.vs||'';$('#vsIn').placeholder=ytReady&&ytVis()?T('ui.21'):T('ui.22');$('#ytSt').classList.toggle('on',!!sel.vs);{const E=ytId(m.yt)?ytEnds(m):null,k=editIdx!=null?editIdx:m.points.length,g=E&&k>0&&E[k-1]!=null?E[k-1]:null;$('#vtHint').textContent=g!=null?T('ui.23',{0:fmtT(Math.round(g))}):''}$('#gRa').hidden=!ins||isAce(sel);$$('#gRa [data-v=miss]').forEach(e=>e.hidden=lvOf(m)===0);$('#gHand').hidden=df||!sel.shot||sel.shot==='serve';$('#gRally').hidden=!m.adv||df;$('#gFt').hidden=!m.adv||!!m.singles||df;
 if(isRm(sel)){['#gAct','#gRes','#gOmi','#gShot','#gVh','#gStk','#gRally','#gFt'].forEach(x=>$(x).hidden=true);$('#gMiss').hidden=false;$('#gHand').hidden=false}
 if(isAce(sel)||isRa(sel)){['#gAct','#gRes','#gMiss','#gOmi','#gShot','#gHand','#gVh','#gStk','#gRally','#gFt'].forEach(x=>$(x).hidden=true);if(isAce(sel))$('#gRcv').hidden=true}
 if(lvOf(m)===0){['#gRa','#gStk','#gSf1','#gSf2','#gAct','#gRes','#gMiss','#gOmi','#gShot','#gHand','#gVh','#gRally','#gFt','#gRcv','#gSvc'].forEach(x=>$(x).hidden=true);$$('.adv-i').forEach(e=>e.hidden=true)}
 $('#actChips').innerHTML=actors(m).map(a=>'<button class="chip '+(a.side==='me'?'cMe':'cOpp')+'" data-v="'+a.id+'">'+esc(a.n)+(a.pos&&!hasPosWord(a.n)?'<small>'+(a.side==='opp'?T('ui.24'):'')+(a.pos==='front'?T('rules.12'):T('rules.11'))+'</small>':'')+'</button>').join('');
 const ql=par==null?[1,2,3,4,5,6,8,10]:par?[1,3,5,7,9,11,13]:[2,4,6,8,10,12];
 $('#rQuick').innerHTML=ql.map(n=>'<button class="q" data-r="'+n+'">'+n+'</button>').join('');
 $('#rHint').textContent=par==null?T('ui.25'):par?T('ui.26'):T('ui.27');
 $('#rN').textContent=sel.rally||'—';$('#ftMe').textContent=sel.ftm||0;$('#ftOpp').textContent=sel.fto||0;
 $('#ftMeL').textContent=frontName(m.pl,T('ui.28'));$('#ftOppL').textContent=frontName(m.op,T('ui.29'));
 const w=dWin(r,sel);$('#winTwo').hidden=!!w;$('#winOne').hidden=!w;
 if(w){const g=$('#wGo');g.textContent=T('ui.32',{0:editIdx!=null?T('ui.30'):T('ui.31'),1:nm(m,w)});g.className=w==='me'?'gMe':'gOpp'}
 $('#hint').textContent=w?'':(lvOf(m)===0?T('ui.33'):T('ui.34'));
 $('#swapS').hidden=$('#swapR').hidden=!!m.singles||!!r.fin||editIdx!=null||lvOf(m)===0;$('#endBtn').hidden=!!r.fin||!m.points.length||editIdx!=null;$('#undo').hidden=editIdx!=null;
 $('#editBar').hidden=editIdx==null;if(editIdx!=null){const x=timeline(m)[editIdx];$('#editTxt').textContent=T('ui.36',{0:editIdx+1,1:x.f?T('ui.35'):T('ui.7',{0:x.gi+1}),2:x.cm,3:x.co})}
 const tl=timeline(m);$('#ptBox').hidden=!m.points.length;
 {const lp=$('#lastPt'),n=m.points.length;lp.hidden=!n||editIdx!=null||!!r.fin;if(n){const q=m.points[n-1];lp.textContent=T('ui.37',{0:nm(m,q.w),1:ptDesc(m,q)})}}
 const fin0=!!replay(m).fin,vid=ytId(m.yt);$('#ptSum').textContent=T('ui.40',{0:fin0?T('ui.38'):T('ui.39')});ytSync(m);
 const YE=vid?ytEnds(m):null;const lis=m.points.map((p,j)=>{const x=tl[j],vt=vid?ptStart(m,YE,j):null,fx=p.vt!=null||(j===0&&m.yto!=null);return'<li><button class="pt'+(j===editIdx?' on':'')+(x.after?' dim':'')+'" data-j="'+j+'"><span class="pg">'+(x.f?'F':T('ui.41',{0:x.gi+1}))+' '+x.cm+'-'+x.co+'</span><span class="pw '+(p.w==='me'?'me':'op')+'">'+esc(nm(m,p.w))+'</span><span class="pd">'+esc(ptDesc(m,p))+'</span></button>'+(vid?T('ui.43',{0:vt!=null?T('ui.42',{0:vid,1:vt,2:fmtT(vt)}):'<span class="ytl off">▶ —</span>',1:fx?' on':'',2:j,3:fx?'✓':'✎'}):'')+'</li>'+(vid&&ytFixJ===j?T('ui.45',{0:p.vs!=null?fmtT(Math.round(p.vs)):'',1:YE&&YE[j]!=null?fmtT(Math.round(YE[j])):'',2:j,3:fx?T('ui.44',{0:j}):''}):'')});
 $('#ptList').innerHTML=(fin0?lis:lis.reverse()).join('');
 const ab=$('#advBtn');ab.setAttribute('aria-pressed',!!m.adv);ab.textContent=T('ui.46',{0:LVN[lvOf(m)]});ab.title=T('ui.47');
 $$('.chips[data-k] .chip[data-v]').forEach(c=>c.setAttribute('aria-pressed',sel[c.parentNode.dataset.k]===c.dataset.v));$$('#howS .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.v==='nice'?sel.how==='nice':(sel.how==='miss'&&sel.fe===c.dataset.v)));
 $('#ptCount').textContent=T('ui.48',{0:m.points.length});
 if(r.fin&&editIdx==null){if(!m.done){m.done=true;persist(m)}$('#input').hidden=true;$('#ptDet').open=true;const d=$('#doneBox');d.hidden=false;
  d.innerHTML=T('ui.55',{0:esc(m.me),1:r.g.me,2:r.g.opp,3:esc(m.opp),4:r.early?(r.fin==='draw'?T('ui.49'):T('ui.50',{0:esc(nm(m,r.fin))})):r.fin==='me'?T('ui.51'):T('ui.52'),5:r.early?T('ui.53'):T('ui.54')});
  $('#dUndo').onclick=undo;$('#dNew').onclick=()=>{showSetup=true;sel={};render();scrollTo(0,0)};$('#dAna').onclick=()=>{viewId=m.id;go('ana')}}
}
let showSetup=false;
function renderSetup(){if(!$('#sDay').value)$('#sDay').value=isoDay();const last=Object.values(M).filter(x=>x.next).sort((a,b)=>byOrd(b,a))[0];
 $('#prevAct').innerHTML=last?T('ui.56',{0:esc(last.next)}):'';
 $('#cancelSetup').hidden=!M[curId];const lm=Object.values(M).sort((a,b)=>b.created-a.created)[0];
 if(lm&&!setupTouched){$('#sMode').value=String(lvOf(lm));if(FM[lm.fmMe])$('#sFmMe').value=lm.fmMe;if(FM[lm.fmOpp])$('#sFmOpp').value=lm.fmOpp;
  if(lm.pl&&lm.pl[0]){[0,1].forEach(i=>{const q=lm.pl[i];if(!q)return;$('#sP'+i).value=pkOf(q)||q.team!==undefined?(pkOf(q)?q.n:''):q.n;$('#sT'+i).value=q.team||'';$('#sPG'+i).checked=!!q.guest;if(q.guest){$('#sT'+i).value='';$('#sP'+i).value=isGuestName(q.n)?'':q.n}gstSync();if(q.pos)$('#sPos'+i).value=q.pos});$('#sFs').value=String(lm.fs||0);$('#sRr').value=String(lm.rr||0)}}
 rosterUI();
 plOpts();fmRow()}
let setupTouched=false;
$('#sMode').onchange=()=>{setupTouched=true;fmRow()};
$('#sKind').onchange=()=>fmRow();
let fmtTouched=false;
$('#sFmt').addEventListener('change',()=>{fmtTouched=true;fmRow()});
const fmRow=()=>{$('#sF4L').hidden=parseInt($('#sFmt').value)<=1;const d=$('#sKind').value==='d',lv=+$('#sMode').value;if(!fmtTouched)$('#sFmt').value=lv===0?'5':'7';$('#sFmRow').hidden=!(lv===2&&d);$$('#setup .dbl').forEach(e=>e.hidden=!d);$$('#setup .lv1').forEach(e=>e.hidden=lv<1);$$('.lvc').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lv===String(lv)))};
$$('.lvc').forEach(b=>b.onclick=()=>{$('#sMode').value=b.dataset.lv;setupTouched=true;fmRow()});
const plOpts=()=>{[['#sFs','#sRr','#sP',T('word.player')],['#sOfs','#sOrr','#sO',T('ui.57')]].forEach(([a,b,P,d])=>[a,b].forEach(id=>{const o=$(id).options;o[0].textContent=$(P+'0').value.trim()||d+'1';o[1].textContent=$(P+'1').value.trim()||d+'2'}))};
const gstSync=()=>[['#sPG0','#sT0'],['#sPG1','#sT1'],['#sOG0','#sOT0'],['#sOG1','#sOT1']].forEach(([g,t])=>{$(t).disabled=$(g).checked;if($(g).checked)$(t).placeholder=T('word.guest');else $(t).placeholder=''});
['#sPG0','#sPG1','#sOG0','#sOG1'].forEach(x=>$(x).onchange=()=>{setupTouched=true;gstSync()});
// 選手名簿（js/roster.js）：名前の候補・読みこみ・名簿の選手かどうかの表示
function rosterUI(){const K=knownPlayers(),R0=Roster.list,key=x=>x.n+'\u0000'+(x.team||'');const inR=new Set(R0.map(key));
 $('#dlN').innerHTML=R0.map(x=>'<option value="'+esc(x.n)+'">'+esc([x.team,x.pos==='back'?T('rules.11'):x.pos==='front'?T('rules.12'):'',T('ui.58')].filter(Boolean).join('・'))+'</option>').join('')+K.filter(x=>!inR.has(key(x))).map(x=>'<option value="'+esc(x.n)+'">'+esc(x.team||'')+'</option>').join('');
 $('#dlT').innerHTML=[...new Set(R0.map(x=>x.team).concat(K.map(x=>x.team)).filter(Boolean))].map(t=>'<option value="'+esc(t)+'"></option>').join('');
 $('#rsStat').textContent=Roster.active?T('ui.59',{0:R0.length}):T('ui.60');$('#rsClear').hidden=!Roster.active;rsLink()}
function rsLink(){const e=$('#rsLink');if(!Roster.active){e.hidden=true;return}const dbl=$('#sKind').value==='d',slots=[['#sP0','#sT0','#sPG0'],dbl&&['#sP1','#sT1','#sPG1'],['#sO0','#sOT0','#sOG0'],dbl&&['#sO1','#sOT1','#sOG1']].filter(Boolean);
 const yes=[],no=[];slots.forEach(([n,t,g])=>{const v=$(n).value.trim();if(!v||$(g).checked)return;(Roster.find(v,$(t).value)?yes:no).push(v)});
 e.hidden=!yes.length&&!no.length;e.textContent=(yes.length?T('ui.61',{0:yes.join('・')}):'')+(no.length?T('ui.62',{0:no.join('・')}):'')}
const rsDone=n=>{$('#rsMsg').textContent=T('ui.63',{0:n});$('#rsText').value='';rosterUI()};
const rsFail=()=>{$('#rsMsg').textContent=T('ui.64')};
$('#rsLoad').onclick=()=>{try{rsDone(Roster.importText($('#rsText').value))}catch(e){rsFail()}};
$('#rsFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{rsDone(Roster.importText(await f.text()))}catch(err){rsFail()}e.target.value=''};
$('#rsClear').onclick=()=>{Roster.clear();$('#rsMsg').textContent=T('ui.65');rosterUI()};
['#sP0','#sP1','#sO0','#sO1','#sT0','#sT1','#sOT0','#sOT1'].forEach(x=>$(x).addEventListener('input',rsLink));['#sPG0','#sPG1','#sOG0','#sOG1','#sKind'].forEach(x=>$(x).addEventListener('change',rsLink));
const autoP=(ni,ti,pi)=>{const n=$(ni).value.trim();if(!n)return;{const r=Roster.find(n,$(ti).value);if(r){if(!$(ti).value.trim())$(ti).value=r.team;if(r.pos==='back'||r.pos==='front')$(pi).value=r.pos;return}}if($(ti).value.trim())return;const k=knownPlayers().filter(x=>x.n===n);if(k.length===1){$(ti).value=k[0].team||'';if(k[0].pos)$(pi).value=k[0].pos}};
[['#sP0','#sT0','#sPos0'],['#sP1','#sT1','#sPos1'],['#sO0','#sOT0','#sOPos0'],['#sO1','#sOT1','#sOPos1']].forEach(([a,b,c])=>{$(a).addEventListener('input',plOpts);$(a).addEventListener('change',()=>{setupTouched=true;autoP(a,b,c);plOpts();rsLink()})});
[['#sT0','#sT1'],['#sOT0','#sOT1']].forEach(([a,b])=>$(a).addEventListener('change',()=>{if(!$(b).value.trim())$(b).value=$(a).value}));
$('#setup').addEventListener('submit',e=>{e.preventDefault();const id=newId(),dbl=$('#sKind').value==='d',lv=+$('#sMode').value,adv=lv===2;
 const mk=(i,P,TI,Q,dn)=>{const n=$(P+i).value.trim(),t=$(TI+i).value.trim(),g=$((P==='#sP'?'#sPG':'#sOG')+i).checked||isWord(t,'word.guest');return{...Roster.ids(n,t,g),n:n||(g?T('word.guestN',{0:i+1}):dn),team:g?T('word.guest'):t,pos:dbl?$(Q+i).value:null,...(g?{guest:true}:{})}};
 const q0=$('#sOPos0').value,q1=$('#sOPos1').value,od=(ps,k)=>(ps==='front'?T('rules.14'):T('rules.13'))+(q0===q1?k:'');
 const pl=dbl?[mk(0,'#sP','#sT','#sPos',T('ui.66')),mk(1,'#sP','#sT','#sPos',T('ui.67'))]:[mk(0,'#sP','#sT','#sPos',T('ui.68'))];
 const op=dbl?[mk(0,'#sO','#sOT','#sOPos',od(q0,'1')),mk(1,'#sO','#sOT','#sOPos',od(q1,'2'))]:[mk(0,'#sO','#sOT','#sOPos',T('word.them'))];
 M[id]={id,created:Date.now(),day:$('#sDay').value||isoDay(),date:dayFmt($('#sDay').value||isoDay()),me:lv===0&&!pl.some(q=>pkOf(q))?T('word.us'):pl.map(q=>q.n).join('・'),opp:lv===0&&!op.some(q=>pkOf(q))?T('word.them'):op.map(q=>q.n).join('・'),fmt:parseInt($('#sFmt').value),nf:$('#sFmt').value==='1n',f4:parseInt($('#sFmt').value)>1&&$('#sF4').checked,singles:!dbl,first:$('#sFirst').value,evt:lv?$('#sEvt').value.trim():'',goal:lv?$('#sGoal').value.trim():'',yt:$('#sYt').value.trim()||null,lv,adv,fmMe:adv&&dbl?$('#sFmMe').value:null,fmOpp:adv&&dbl?$('#sFmOpp').value:null,
  pl,op,fs:dbl?+$('#sFs').value:0,rr:dbl?+$('#sRr').value:0,ofs:dbl?+$('#sOfs').value:0,orr:dbl?+$('#sOrr').value:0,next:'',points:[],done:false};
 ['#sO0','#sO1','#sOT0','#sOT1'].forEach(x=>$(x).value='');['#sOG0','#sOG1'].forEach(x=>$(x).checked=false);gstSync();
 curId=id;showSetup=false;sel={};fmtTouched=false;$('#sGoal').value='';$('#sDay').value='';$('#sYt').value='';persist(M[id]);render()});
$('#cancelSetup').onclick=()=>{showSetup=false;render()};
$('#newBtn').onclick=()=>{showSetup=true;render()};
// シングルスの結果：決め球／凡ミス（アンフォーストエラー）／打たされたミス（フォーストエラー）の3択。中身は how と fe に分けて保存
$('#howS').addEventListener('click',e=>{const c=e.target.closest('.chip[data-v]');if(!c)return;const v=c.dataset.v,on=v==='nice'?sel.how==='nice':(sel.how==='miss'&&sel.fe===v);if(on){sel.how=null;sel.fe=null}else if(v==='nice'){sel.how='nice';sel.fe=null}else{sel.how='miss';sel.fe=v}renderRec()});
$$('.chips[data-k]').forEach(g=>g.addEventListener('click',e=>{const c=e.target.closest('.chip[data-v]');if(!c)return;const k=g.dataset.k;sel[k]=sel[k]===c.dataset.v?null:c.dataset.v;if(k==='shot'&&sel.shot==='stk'&&!sel.stk)sel.stk='stroke';if(k==='stk'&&!sel.stk)sel.stk='stroke';renderRec()}));
let lastAdd=0,lastKey='',toastT=null;
function toast(t,noUndo){const b=$('#toast');$('#toastTxt').textContent=t;$('#toastUndo').hidden=!!noUndo;b.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{b.hidden=true},5000)}
function add(wf){const m=M[curId];if(!m)return;const ky=wf||'go';if(ky===lastKey&&Date.now()-lastAdd<500)return;lastAdd=Date.now();lastKey=ky;ensureOp(m);
 if(editIdx!=null){const j=editIdx,r=replay({...m,points:m.points.slice(0,j)}),p=makePoint(m,r,sel,wf);if(!p)return;p.t=m.points[j].t||p.t;m.points[j]=p;reflow(m,j+1);editIdx=null;sel={};m.done=!!replay(m).fin;persist(m);renderRec();toTop();return}
 const r=replay(m);if(r.fin)return;const yo=ytReady&&ytVis();if(yo&&!(sel.vt&&String(sel.vt).trim())){const t=ytT();if(t!=null)sel.vt=fmtT(t)}{const a=parseT(sel.vs),b=parseT(sel.vt);if(a!=null&&b!=null&&!Number.isNaN(a)&&!Number.isNaN(b)&&a>b){toast(T('ui.69'),1);return}}const p=makePoint(m,r,sel,wf);if(!p)return;if(yo&&$('#ytAuto').checked&&!replay({...m,points:m.points.concat([p])}).fin)setTimeout(()=>{try{ytP.playVideo()}catch(e){}},300);if(sel.st1||sel.st2){m.sty=m.sty||{};m.sty[srvKey(m,r)]={st1:sel.st1||null,st2:sel.st2||null}}m.points.push(p);sel={};persist(m);renderRec();toTop();toast(T('ui.70',{0:nm(m,p.w)}))}
function keepSel(){sel={}}
function toTop(){try{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}catch(e){scrollTo(0,0)}}
$('#wMe').onclick=()=>add('me');
$('#wOpp').onclick=()=>add('opp');
$('#wGo').onclick=()=>add(null);
function undo(){const m=M[curId];if(m&&m.endW){delete m.endW;m.done=false;persist(m);renderRec();return}if(!m||!m.points.length)return;editIdx=null;const p=m.points.pop();m.done=false;sel=selFromPoint(p);persist(m);renderRec()}
$('#ptList').addEventListener('click',e=>{const b=e.target.closest('button[data-j]');if(!b)return;const m=M[curId];if(!m)return;editIdx=+b.dataset.j;sel=selFromPoint(m.points[editIdx]);renderRec();$('#input').scrollIntoView({behavior:'smooth',block:'start'})});
$('#toastUndo').onclick=()=>{$('#toast').hidden=true;undo()};
$('#lastPt').onclick=()=>{const m=M[curId];if(!m||!m.points.length)return;editIdx=m.points.length-1;sel=selFromPoint(m.points[editIdx]);renderRec();$('#input').scrollIntoView({behavior:'smooth',block:'start'})};
$('#ptList').addEventListener('click',e=>{const m=M[curId];if(!m)return;const t=e.target.closest('[data-fix],[data-fs],[data-fd],[data-fc]');if(!t)return;e.stopPropagation();
 if(t.dataset.fix!=null){const j=+t.dataset.fix;ytFixJ=ytFixJ===j?null:j;renderRec();setTimeout(()=>{const i=$('#ytF');if(i){i.focus();i.select()}},0);return}
 if(t.dataset.fc){ytFixJ=null;renderRec();return}
 if(t.dataset.fd!=null){const j=+t.dataset.fd;delete m.points[j].vt;if(j===0)m.yto=null;ytFixJ=null;persist(m);renderRec();return}
 if(t.dataset.fs!=null){const j=+t.dataset.fs,v=parseT($('#ytF').value);if(v==null||Number.isNaN(v)){$('#ytF').setCustomValidity(T('ui.71'));$('#ytF').reportValidity();return}const sv=$('#ytFs').value.trim(),s0=sv?parseT(sv):null;if(sv&&(s0==null||Number.isNaN(s0)||s0>v)){$('#ytFs').setCustomValidity(s0>v?T('ui.72'):T('ui.73'));$('#ytFs').reportValidity();return}m.points[j].vt=v;if(s0!=null)m.points[j].vs=s0;else delete m.points[j].vs;if(j===0)m.yto=v;ytFixJ=null;persist(m);renderRec();$('#ytMsg').textContent=T('ui.74',{0:j+1})}},true);
let ytP=null,ytVid=null,ytReady=false,ytHide=false;
function ytApi(cb){if(window.YT&&YT.Player)return cb();(window.__ytq=window.__ytq||[]).push(cb);if(document.getElementById('ytApiJs'))return;
 window.onYouTubeIframeAPIReady=()=>{(window.__ytq||[]).splice(0).forEach(f=>{try{f()}catch(e){}})};
 const sc=document.createElement('script');sc.id='ytApiJs';sc.src='https://www.youtube.com/iframe_api';sc.onerror=()=>{$('#ytNow').textContent=T('ui.75')};document.head.appendChild(sc)}
function ytMount(m){const id=ytId(m&&m.yt),box=$('#ytPl');if(!id||IS_ART||location.protocol==='file:'){box.hidden=true;return}box.hidden=false;
 $('#ytTg').textContent=ytHide?T('ui.76'):T('ui.77');$('#ytFr').classList.toggle('mini',ytHide);$('#ytCtl').hidden=ytHide;
 if(ytVid===id)return;ytVid=id;ytReady=false;$('#ytNow').textContent=T('ui.78');
 ytApi(()=>{if(ytP&&ytP.cueVideoById){ytP.cueVideoById(id);ytReady=true;return}
  ytP=new YT.Player('ytPlayer',{videoId:id,playerVars:{playsinline:1,rel:0},events:{onReady:()=>{ytReady=true},
   onStateChange:e=>{$('#ytPP').textContent=e.data===1?T('ui.79'):T('ui.80')},
   onError:()=>{ytReady=false;$('#ytNow').textContent=T('ui.81')}}})})}
const ytVis=()=>{const b=$('#ytPl');return !b.hidden&&b.offsetParent!==null};
const ytT=()=>{try{return Math.floor(ytP.getCurrentTime()||0)}catch(e){return null}};
setInterval(()=>{if(!ytReady||!ytVis())return;const t=ytT();$('#vtIn').placeholder=T('ui.19');if(t!=null)$('#ytNow').textContent=T('ui.83',{0:fmtT(t),1:$('#input').hidden?'':T('ui.82')})},500);
$('#ytTg').onclick=()=>{ytHide=!ytHide;if(ytHide&&ytReady)try{ytP.pauseVideo()}catch(e){};renderRec()};
$('#ytPP').onclick=()=>{if(!ytReady)return;try{ytP.getPlayerState()===1?ytP.pauseVideo():ytP.playVideo()}catch(e){}};
$('#ytB5').onclick=()=>{if(ytReady)try{ytP.seekTo(Math.max(0,ytT()-5),true)}catch(e){}};
$('#ytF5').onclick=()=>{if(ytReady)try{ytP.seekTo(ytT()+5,true)}catch(e){}};
$('#ptList').addEventListener('click',e=>{const a=e.target.closest('a.ytl');if(!a||!ytReady||!ytVis())return;const t=parseInt(new URL(a.href).searchParams.get('t'))||0;e.preventDefault();e.stopPropagation();
 if(ytHide){ytHide=false;renderRec()}try{ytP.seekTo(t,true);ytP.playVideo()}catch(e){}toTop()},true);
$('#vtIn').addEventListener('input',()=>{sel.vt=$('#vtIn').value});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='ytFs')e.target.setCustomValidity('')});
$('#vsIn').addEventListener('input',()=>{sel.vs=$('#vsIn').value;$('#ytSt').classList.toggle('on',!!sel.vs)});
// サーブの前に押すと、いまの再生位置を「ポイント開始」として残す（もう一度押すと上書き）
$('#ytSt').onclick=()=>{if(!ytReady)return;const t=ytT();if(t==null)return;sel.vs=fmtT(t);$('#vsIn').value=sel.vs;$('#ytSt').classList.add('on');toast(T('ui.84',{0:sel.vs}),1)};
$('#ytU').addEventListener('change',()=>{const m=M[curId];if(!m)return;m.yt=$('#ytU').value.trim()||null;persist(m);renderRec()});
$('#ytO').addEventListener('change',()=>{const m=M[curId];if(!m)return;const t=parseT($('#ytO').value);if(Number.isNaN(t)){$('#ytMsg').textContent=T('ui.85');return}m.yto=t;persist(m);renderRec()});
$('#editCancel').onclick=()=>{editIdx=null;sel={};renderRec()};
$('#undo').onclick=undo;
const stepR=d=>{const m=M[curId];if(!m)return;const par=parity(replay(m),sel);if(par==null){sel.rally=d>0?Math.min(99,(sel.rally||0)+1):(sel.rally>1?sel.rally-1:null)}else{sel.rally=d>0?(sel.rally?sel.rally+2:(par?1:2)):(sel.rally>2?sel.rally-2:null)}renderRec()};
$('#rPlus').onclick=()=>stepR(1);
$('#rMinus').onclick=()=>stepR(-1);
$('#rQuick').addEventListener('click',e=>{const b=e.target.closest('button[data-r]');if(!b)return;sel.rally=+b.dataset.r;renderRec()});
$('#gFt').addEventListener('click',e=>{const b=e.target.closest('button[data-ft]');if(!b)return;const k=b.dataset.ft==='me'?'ftm':'fto';sel[k]=Math.max(0,(sel[k]||0)+(+b.dataset.d));renderRec()});
$('#swapS').onclick=()=>{const m=M[curId];if(!m)return;const r=replay(m);if(r.server==='me')m.fs=1-(m.fs||0);else m.ofs=1-(m.ofs||0);persist(m);renderRec()};
$('#swapR').onclick=()=>{const m=M[curId];if(!m)return;const r=replay(m);if(r.server==='me')m.orr=1-(m.orr||0);else m.rr=1-(m.rr||0);persist(m);renderRec()};
$('#advBtn').onclick=()=>{const m=M[curId];if(!m)return;m.lv=(lvOf(m)+1)%3;m.adv=m.lv===2;persist(m);renderRec()};
let side='me',pk=null;
let AGG=null;
function renderAna(){const all=Object.values(M).sort((a,b)=>byOrd(b,a));const v=$('#v-ana');
 if(!all.length&&!SAMPLE){v.innerHTML=T('ui.86');$('#smp').onclick=()=>{SAMPLE=makeSample();viewId='sample';renderAna()};return}
 const opts=(SAMPLE?[SAMPLE]:[]).concat(all);
 if(!opts.some(m=>m.id===viewId))viewId=(all[0]||opts[0]).id;
 const A=AGG?AGG.ids.map(id=>M[id]).filter(m=>m&&m.points.length).sort(byOrd).map(m=>m.pl.some(q=>q&&pkOf(q)===AGG.pid)?m:mirror(m)):null;
 if(AGG){if(!A.length||!stats(A).ind[AGG.pid]){AGG=null;return renderAna()}side='me';pk=AGG.pair?(AGG.view||null):AGG.pid}
 const ms0=A||opts.filter(m=>m.id===viewId),ms=A?A:side==='opp'?ms0.map(mirror):ms0,S=stats(ms),one=A?null:ms[0],f=x=>x==null?'—':x+'%';
 const det=ms.some(m=>m.points.some(p=>p.sv!==0&&(p.actor||p.how)));if(!det||(pk&&!S.ind[pk]))pk=null;const solo=pk?S.ind[pk]:null;
 let h=A?T('ui.89',{0:esc(AGG.pair?T('ui.87',{0:AGG.n,1:AGG.pn}):T('ui.88',{0:AGG.n})),1:A.length,2:A.map(m=>esc(shortDate(m.date))+' vs '+esc(m.opp)).join('、')}):T('ui.91',{0:opts.map(m=>{const r=replay(m);return'<option value="'+esc(m.id)+'"'+(m.id===viewId?' selected':'')+'>'+(m.id==='sample'?T('ui.90'):'')+esc(m.date)+' '+esc(m.me)+' vs '+esc(m.opp)+T('core.paren',{0:r.g.me+'-'+r.g.opp})+'</option>'}).join('')});
 const Im=side==='me'?S.ind:stats(ms0).ind,Io=side==='opp'?S.ind:stats(ms0.map(mirror)).ind,tb=(sd,k,l,sb)=>'<button data-side="'+sd+'" data-pk="'+esc(k||'')+'" aria-pressed="'+(side===sd&&(pk||'')===(k||''))+'">'+esc(l)+(sb?'<small>'+esc(sb)+'</small>':'')+'</button>';
 h+=(A?(AGG.pair?'<div class="tabs"><div class="seg">'+tb('me','',T('ui.92'),AGG.n+'・'+AGG.pn)+[AGG.pid,AGG.pair].filter(k=>S.ind[k]).map(k=>tb('me',k,S.ind[k].n,S.ind[k].team||'')).join('')+'</div></div>':''):'<div class="tabs"><div class="seg">'+tb('me','',T('ui.92'),ms0[0].me)+(det?Object.entries(Im):[]).map(([k,x])=>tb('me',k,x.n,x.team||(x.pos?(x.pos==='front'?T('rules.12'):T('rules.11')):''))).join('')+'</div><div class="seg op">'+tb('opp','',T('ui.92'),ms0[0].opp)+(det?Object.entries(Io):[]).map(([k,x])=>tb('opp',k,x.n,x.team||(x.pos?(x.pos==='front'?T('rules.12'):T('rules.11')):''))).join('')+'</div></div>')+(solo?T('ui.93',{0:ph(solo)}):T('ui.94',{0:esc(one?one.me:AGG?AGG.n+'・'+AGG.pn:'')}))+'<!--T-->';
 if(one&&one.id==='sample')h+=T('ui.95');
 if(one&&one.goal&&!solo)h+=T('ui.96',{0:esc(one.goal)});
 const tipBox=(t,sc)=>{if(!t.length)return'';const pd=t.filter(x=>x.k==='pdca+'),gd=t.filter(x=>x.k!=='pdca+'&&x.p===1),bd=t.filter(x=>x.k!=='pdca+'&&x.p>1),rg=gd.slice(2),rx=bd.slice(2);
  const sec=(c,ttl,a)=>a.length?'<div class="tsec '+c+'"><h4>'+ttl+'</h4><ul>'+a.map(liB).join('')+'</ul></div>':'';
  return T('ui.104',{0:sec('pd',T('ui.97'),pd),1:sec('good',T('ui.98'),gd.slice(0,2)),2:sec('bad',T('ui.99'),bd.slice(0,2)),3:gd.length+bd.length?'':T('ui.100'),4:rg.length||rx.length?T('ui.103',{0:rg.length+rx.length,1:sec('good',T('ui.101'),rg),2:sec('bad',T('ui.102'),rx)}):'',5:sc?'<p class="muted scope">'+esc(sc)+'</p>':''})};
 const mkg=(a,c)=>'<div class="mk"'+(c?' style="grid-template-columns:repeat('+c+',minmax(0,1fr))"':'')+'>'+a.map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div>';
 const box=(t,b)=>'<div class="box" style="margin-bottom:14px"><h3>'+t+'</h3>'+b+'</div>';
 const more=(t,b)=>b?'<details class="more"><summary>'+t+'</summary>'+b+'</details>':'';
 const rb=(l,[w,n],col)=>T('ui.105',{0:l,1:n,2:n?Math.round(w/n*100):0,3:col,4:n?Math.round(w/n*100)+'%':'—'});
 const cw=(arr,map,key)=>{const r=Object.keys(map).map(k=>{const a=arr.filter(p=>p[key]===k);return a.length?rb(map[k],[a.filter(p=>p.w==='me').length,a.length],'var(--clay)'):''}).join('');return r||T('ui.106')};
 const sqRow=(lab,q,v)=>{const g=grade(q,v);return'<div class="sq"><div class="sqh"><b>'+lab+'</b><span class="gd">'+g[0]+' '+g[1]+'</span></div><div class="mk" style="grid-template-columns:repeat(2,minmax(0,1fr))">'+(v===1?[[f(q.inr),T('ui.107',{0:q.n,1:q.att})],[f(q.win),T('ui.108')],[q.rn?f(q.s3):'—',T('ui.109')],[f(q.rae),T('ui.110')]]:[[f(q.inr),T('ui.111',{0:q.n,1:q.att})],[f(q.win),T('ui.108')],[q.rn?f(q.h4):'—',T('ui.112')],[f(q.rae),T('ui.110')]]).map(a=>'<div><b>'+a[0]+'</b><span>'+a[1]+'</span></div>').join('')+'</div></div>'};
 let SP=S.P;const svx=v=>{const a=SP.filter(p=>p.srv==='me'&&p.sv===v&&SVC[p.svc]),fk=v===1?'sf1':'sf2',fl={};SP.forEach(p=>{if(p.srv==='me'&&SF[p[fk]])fl[p[fk]]=(fl[p[fk]]||0)+1});const fe=Object.entries(fl).sort((x,y)=>y[1]-x[1]),fp=faultPat(fl);
  const sk=v===1?'st1':'st2',sp=SP.filter(p=>p.srv==='me'&&p[sk]&&(v===1?p.sv!=null:(p.sv===2||p.sv===0))),sl=['over','under'].map(k=>{const b=sp.filter(p=>p[sk]===k);return b.length?T('ui.117',{0:k==='over'?T('ui.113'):T('ui.114'),1:b.length,2:pct(b.filter(p=>p.sv===v).length,b.length),3:(()=>{const r=b.filter(p=>p.sv===v&&p.rally>0);return r.length?(v===1?T('ui.115',{0:pct(r.filter(p=>p.w==='me'&&p.rally<=3).length,r.length)}):T('ui.116',{0:pct(r.filter(p=>p.w==='opp'&&p.how==='nice'&&p.rally<=4).length,r.length)}))+'%':''})()}):''}).filter(Boolean).join('・');
  if(!a.length&&!fe.length&&!sl)return'';return T('ui.126',{0:sl?T('ui.118',{0:sl}):'',1:a.length?Object.keys(SVC).map(k=>{const b=a.filter(p=>p.svc===k);return b.length?T('ui.119',{0:SVC[k],1:b.length,2:pct(b.filter(p=>p.w==='me').length,b.length)}):''}).filter(Boolean).join('・'):T('ui.120'),2:v===1?T('ui.121'):T('ui.122'),3:fe.length?fe.map(([k,n])=>T('ui.123',{0:SF[k],1:n})).join('・')+(fp?(fp.t==='bias'?T('ui.124',{0:SF[fp.k],1:fp.sh}):fp.t==='spread'?T('ui.125'):''):''):T('ui.120')})};
 if(solo){const x=solo;SP=x.sv;
  h+=tipBox(tipsInd(x),T('ui.127',{0:x.n,1:x.sv.length,2:x.rc.length,3:x.dec.length,4:x.mis.length}));
  const q1=sqOf(x.sv,1),q2=sqOf(x.sv,2),g1=grade(q1,1),g2=grade(q2,2);
  h+=mkg([[g1[0]+' '+g1[1],T('ui.128')],[g2[0]+' '+g2[1],T('ui.129')],[f(pct(x.rc.filter(p=>p.w==='me').length,x.rc.length)),T('ui.130',{0:x.rc.length})],[T('ui.131',{0:x.dec.length,1:x.mis.length}),T('ui.132')]],2)+'<div style="height:14px"></div>';
  if(x.sv.length){
   h+=box(T('rules.29'),sqRow(T('ui.128'),q1,1)+sqRow(T('ui.129'),q2,2)+more(T('ui.133'),T('ui.135',{0:svx(1),1:svx(2),2:(()=>{const c=courseSplit(SP);return c?T('ui.134',{0:c}):''})()}))+more(T('ui.136'),T('ui.137')))}
  if(x.rc.length){const rk=x.rc.filter(p=>p.rally>0).length;
   const rt=rcvTable(x.rc);h+=box(T('rules.30'),(rt||mkg([[f(pct(x.rc.filter(p=>p.w==='me').length,x.rc.length)),T('ui.108')],[rk?f(pe(x.rc,4)):'—',T('ui.138')],[T('ui.139',{0:x.mis.filter(p=>p.shot==='receive').length}),T('ui.140')]],3))+more(T('ui.141'),x.rc.some(p=>p.sv===1||p.sv===2)?T('ui.142',{0:cw(x.rc.filter(p=>p.sv===1),RCVA,'rcv'),1:cw(x.rc.filter(p=>p.sv===2),RCVA,'rcv')}):cw(x.rc,RCVA,'rcv')))}
  const hd=x.dec.concat(x.mis).some(p=>p.hand),mk=Math.max(1,...Object.keys(MISS).map(k=>x.mis.filter(p=>p.miss===k).length));
  const top=(arr)=>{const c={};arr.forEach(p=>{if(SHOT[p.shot])c[p.shot]=(c[p.shot]||0)+1});const e=Object.entries(c).sort((a,b)=>b[1]-a[1]);return e.length?e.map(([k,n])=>SHOT[k]+' '+n).join('・'):'—'};
  h+=box(T('ui.143'),(hd?handTable(x.dec,x.mis):T('ui.144',{0:top(x.dec),1:top(x.mis)}))+more(T('ui.146',{0:x.dec.concat(x.mis).some(p=>p.vh)?T('ui.145'):''}),missTable(x.mis)+(x.dec.concat(x.mis).some(p=>p.vh)?T('ui.149',{0:['low','mid','high'].map(k=>({low:T('ui.147'),mid:T('rules.34'),high:T('ui.148')})[k]+' '+x.dec.filter(p=>p.vh===k).length+' / '+x.mis.filter(p=>p.vh===k).length).join('・')}):'')));
  if(x.pos==='front'&&(x.ft||x.lure)){const d=x.dec.filter(p=>p.shot==='volley'||p.shot==='smash').length;h+=box(T('ui.150'),mkg([[T('ui.151',{0:x.ft}),T('ui.152',{0:esc(x.n)})],[T('ui.139',{0:d}),T('ui.153')],[x.ft?pct(d,x.ft)+'%':'—',T('ui.154')],[T('ui.139',{0:x.lure}),T('ui.155')]].concat(x.fh?[[T('ui.156',{0:x.fh}),T('ui.157')],[pct(x.ftr,x.fh)+'%',T('ui.158')]]:[]),2)+(x.fh?T('ui.159'):''))}
 }
 else{
  h+=tipBox(tips(S,side==='opp'?null:one,true,det?'pair':'easy'),T('ui.160',{0:ms.length,1:S.P.length,2:S.P.filter(p=>p.actor&&p.sv!==0).length,3:S.P.filter(p=>p.rally>0).length}));
  const gs=ms.flatMap(m=>replay(m).games.map((g,i)=>({g,s:i%2===0?m.first:oth(m.first)}))).filter(x=>!x.g.final),ho=gs.filter(x=>x.s==='me'),br=gs.filter(x=>x.s==='opp');
  h+=mkg([[f(pct(S.won.length,S.P.length)),T('ui.161',{0:S.won.length,1:S.P.length})],[ho.filter(x=>x.g.w==='me').length+' / '+ho.length,T('ui.162')],[br.filter(x=>x.g.w==='me').length+' / '+br.length,T('ui.163')],[S.deuce[0]+' / '+S.deuce[1],T('ui.164')]],2)+'<div style="height:14px"></div>';
 if(S.pm&&det){const pm=S.pm,G=(v,g,o,lo)=>v==null?['—',T('ui.165')]:(lo?(v<=g?['◎',T('ui.166')]:v<=o?['○',T('rules.9')]:['△',T('ui.167')]):(v>=g?['◎',T('ui.166')]:v>=o?['○',T('rules.9')]:['△',T('ui.167')]));
  const row=(no,l,v,gr,d)=>'<div class="pmr"><span class="pmn">'+no+'</span><span>'+l+(d?'<small>'+esc(d)+'</small>':'')+'</span><b>'+(v==null?'—':v+'%')+'</b><span class="gd">'+gr[0]+' '+gr[1]+'</span></div>';
  const r5=(a,b)=>b>=8?pct(a,b):null,s1=r5(pm.sv.hit,pm.sv.n),s2=r5(pm.rv.hit,pm.rv.n),m1=r5(pm.sv.mis+pm.rv.mis,pm.sv.n+pm.rv.n),iv=r5(...pm.inv),lv=r5(...pm.long),om=r5(...pm.omi),pv=r5(...pm.pr),rv=pm.rc[1]>=3?pct(...pm.rc):null;
  const I2=Object.values(S.ind);let bal=null,bd=T('ui.168');if(I2.length===2){const a=I2[0].mis.length,b=I2[1].mis.length;bd=T('ui.169',{0:I2[0].n,1:a,2:I2[1].n,3:b});if(a+b>=5)bal=pct(Math.min(a,b),Math.max(a,b))}
  h+=T('ui.181',{0:row('①',T('ui.170'),s1,G(s1,15,8),T('ui.131',{0:pm.sv.hit,1:pm.sv.n})),1:row('',T('ui.171'),s2,G(s2,12,6),T('ui.131',{0:pm.rv.hit,1:pm.rv.n})),2:row('②',T('ui.172'),m1,G(m1,5,10,1),T('ui.139',{0:pm.sv.mis+pm.rv.mis})),3:row('③',T('ui.173'),iv,G(iv,25,15),T('ui.174',{0:pm.inv[0],1:pm.inv[1]})),4:row('④',T('ui.175'),lv,G(lv,50,40),T('ui.131',{0:pm.long[0],1:pm.long[1]})),5:row('⑤',T('ui.176'),bal,G(bal,70,50),bd),6:row('⑥',T('ui.177'),om,G(om,3,7,1),T('ui.139',{0:pm.omi[0]})),7:row('⑦',T('ui.178'),pv,G(pv,50,40),T('ui.131',{0:pm.pr[0],1:pm.pr[1]})),8:row('⑧',T('ui.179'),rv,G(rv,50,33),T('ui.180',{0:pm.rc[0],1:pm.rc[1]}))})}
  if(det&&!S.P.every(p=>!p.rally)){const R=rallyShare(S.P);if(R){const c=(x,y)=>'<td>'+x+'</td><td>'+y+'</td>';h+=box(T('ui.182'),T('ui.183',{0:c(T('ui.156',{0:R.me.all}),T('ui.156',{0:R.opp.all})),1:c(T('ui.156',{0:R.me.hit}),T('ui.156',{0:R.opp.hit})),2:c(T('ui.151',{0:R.me.ft}),T('ui.151',{0:R.opp.ft})),3:c(R.me.rate==null?'—':R.me.rate+'%',R.opp.rate==null?'—':R.opp.rate+'%'),4:R.n,5:R.tot}))}}
  if(!det)h+=T('ui.188',{0:box(T('rules.29'),mkg([[f(S.first),T('ui.184')],[T('ui.139',{0:S.df}),T('ui.185')],[f(S.srvWin),T('ui.186')],[f(S.rcvWin),T('ui.187')]],2))});
  const wm=Math.max(1,S.won.length,S.lost.length),dbl=!ms.every(m=>m.singles);
  let ib=T('ui.192',{0:bar(T('rules.21'),S.niceMe,wm,'var(--clay)')+bar(T('ui.189'),S.oppMiss,wm,'var(--clay)'),1:bar(T('ui.190'),S.niceOpp,wm,'var(--opp)'),2:bar(T('ui.191'),S.myMiss.length,wm,'var(--opp)')});
  if(dbl){const pm=Math.max(1,...S.who.front,...S.who.back);ib+=more(T('ui.193'),bar(T('ui.194'),S.who.front[0],pm,'var(--clay)')+bar(T('ui.195'),S.who.front[1],pm,'var(--opp)')+bar(T('ui.196'),S.who.back[0],pm,'var(--clay)')+bar(T('ui.197'),S.who.back[1],pm,'var(--opp)'))}

  if(det)h+=box(T('ui.198',{0:S.won.length,1:S.lost.length}),ib);
  const I=Object.entries(S.ind);
  if(I.length&&det)h+=box(T('ui.199'),T('ui.200',{0:I.map(([k,x])=>'<tr><th><button class="go" data-side="'+side+'" data-pk="'+esc(k)+'">'+esc(x.n)+'</button></th><td>'+x.dec.length+'</td><td>'+x.mis.length+'</td><td>'+grade(sqOf(x.sv,1),1)[0]+'</td><td>'+grade(sqOf(x.sv,2),2)[0]+'</td><td>'+f(pct(x.rc.filter(p=>p.w==='me').length,x.rc.length))+'</td></tr>').join('')}));
  if(S.adv){let ex='';const rk=S.P.filter(p=>p.rally>0).length;
   if(rk)ex+=more(T('ui.201'),mkg([[f(pct(...S.rShort)),T('ui.202')],[S.rAvg==null?'—':T('ui.139',{0:S.rAvg}),T('ui.203')]],2)+RB.map((b,i)=>rb(T(b[2]),S.rally[i],'var(--clay)')).join(''));
   if(!one&&Object.values(S.fmMe).some(e=>e[1]))ex+=more(T('ui.204'),T('ui.205',{0:Object.keys(FM).map(k=>rb(FM[k],S.fmMe[k],'var(--clay)')).join(''),1:Object.keys(FM).map(k=>rb(FM[k],S.fmOpp[k],'var(--opp)')).join('')}));
   if(one&&FM[one.fmMe])ex=T('ui.206',{0:FM[one.fmMe],1:FM[one.fmOpp]||'—',2:ex});
   if(ex)h+=box(T('ui.207'),ex)}
  if(one){const r=replay(one);h+=T('ui.208',{0:esc(one.me),1:esc(one.opp),2:r.games.map((g,i)=>'<div class="g"><span>'+(g.final?T('ui.35'):T('ui.7',{0:i+1}))+'</span><span class="dots">'+g.pts.map(p=>'<i style="background:var(--'+(p.w==='me'?'clay':'opp')+')"></i>').join('')+'</span><b>'+g.me+'-'+g.opp+' '+esc(nm(one,g.w))+'</b></div>').join('')});
   if(one.id!=='sample'&&side==='me')h+=T('ui.209',{0:esc(one.next)})}
 }
 {const i=h.indexOf('<!--T-->');h=h.slice(0,i)+persp(h.slice(i))}
 v.innerHTML=h;
 $$('.tabs button,.go').forEach(b=>b.onclick=()=>{side=b.dataset.side;pk=b.dataset.pk||null;if(AGG)AGG.view=pk;renderAna();if(b.classList.contains('go'))$('#v-ana').scrollIntoView()});if($('#pk'))$('#pk').onchange=e=>{viewId=e.target.value;renderAna()};if($('#aggX'))$('#aggX').onclick=()=>{viewId=A[A.length-1].id;side=A[A.length-1].__opp||!A[A.length-1].pl.some(q=>q&&pkOf(q)===AGG.pid)?'opp':'me';AGG=null;renderAna();scrollTo(0,0)};if($('#aggP'))$('#aggP').onclick=()=>{AGG=null;go('pl')};$('#csv').onclick=()=>exportCsv(ms);
 const a=$('#act');if(a){let tm;a.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{one.next=a.value.trim();persist(one)},600)}}
}
async function exportCsv(ms){const L={nice:T('rules.21'),miss:T('ui.210'),front:T('rules.12'),back:T('rules.11'),net:T('rules.55'),out:T('rules.64'),left:T('rules.61'),long:T('rules.62'),right:T('rules.63'),other:T('rules.60'),fh:T('rules.19'),bh:T('rules.20'),low:T('ui.147'),mid:T('rules.34'),high:T('ui.148')};
 const rows=[[T('ui.211'),T('ui.212'),T('ui.213'),T('ui.214'),T('ui.215'),T('ui.216'),T('ui.217'),T('rules.29'),T('ui.218'),T('ui.219'),T('ui.220'),T('ui.221'),T('ui.222'),T('ui.223'),T('ui.224'),T('ui.225'),T('ui.226'),T('ui.227'),T('ui.228'),T('ui.229'),T('ui.230'),T('ui.219'),T('ui.231'),T('ui.232'),T('ui.233'),T('ui.234'),T('ui.235'),T('ui.236'),T('ui.237'),T('ui.238')]];
 ms.forEach(m=>{let gi=0,c={me:0,opp:0};const r=replay(m);r.games.forEach((g,i)=>g.pts.forEach(p=>rows.push(row(m,p,i+1))));const done=r.games.reduce((a,g)=>a+g.pts.length,0);m.points.slice(done).forEach(p=>rows.push(row(m,p,r.games.length+1)))});
 function row(m,p,g){return[m.date,m.evt||'',lab(m.pl,m.me),lab(m.op,m.opp),g,nm(m,p.w),nm(m,p.srv),p.sv===0?T('ui.185'):p.sv?T('ui.239',{0:p.sv}):'',L[p.how]||'',L[p.who]||'',SHOT[p.shot]||'',L[p.miss]||'',FM[p.fmMe]||'',FM[p.fmOpp]||'',p.rally||'',SVC[p.svc]||'',RCVA[p.rcv]||'',L[p.hand]||'',L[p.vh]||'',m.pl&&p.ps!=null&&m.pl[p.ps]?m.pl[p.ps].n:'',m.pl&&p.pr!=null&&m.pl[p.pr]?m.pl[p.pr].n:'',m.pl&&p.pa!=null&&m.pl[p.pa]?m.pl[p.pa].n:'',actorName(m,p.actor),p.lure?'○':'',SF[p.sf1]||'',SF[p.sf2]||'',p.ftm??'',p.fto??'',p.omi?'○':'',p.fe==='forced'?T('rules.24'):p.fe==='unforced'?T('rules.25'):'']}
 const csv='﻿'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 saveFile('softtennis-score.csv',csv,'text/csv').then(ok=>{if(!ok)$('#csv').textContent=T('ui.240')})}
// ファイルの保存：アプリ版は claude.ai の保存機能、PWA版はブラウザのダウンロード
async function saveFile(name,text,type){if(IS_ART){try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data:text});return true}}catch(e){}try{await navigator.clipboard.writeText(text);toast(T('ui.241'));return true}catch(e){return false}}try{dl(name,text,type);return true}catch(e){return false}}
function dl(name,text,type){const u=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function renderList(){const all=Object.values(M).sort((a,b)=>byOrd(b,a)),v=$('#v-list');
 const bk=T('ui.242');
 if(!all.length){v.innerHTML=T('ui.243',{0:bk});bindBk();return}
 v.innerHTML=T('ui.247',{0:bk,1:all.map(m=>{const r=replay(m),res=[r.fin==='me'?'w':r.fin==='opp'?'l':'p',resT(r)];
  return T('ui.246',{0:esc(m.me),1:esc(m.opp),2:res[0],3:res[1],4:esc(m.date),5:m.evt?'・'+esc(m.evt):'',6:(()=>{const t=L=>[...new Set((L||[]).map(q=>q.team).filter(Boolean))].join('・');const a=t(m.pl),b=t(m.op);return a||b?'・'+esc(a||'—')+' vs '+esc(b||'—'):''})(),7:LVN[lvOf(m)],8:m.points.length,9:r.g.me,10:r.g.opp,11:esc(m.id),12:r.fin?T('ui.244'):T('ui.245'),13:esc(m.id),14:esc(m.id),15:esc(m.id)})}).join('')});bindBk()}
function bindBk(){$('#bkSave').onclick=()=>{const d=new Date();saveFile('softtennis-backup-'+d.getFullYear()+(d.getMonth()+1+'').padStart(2,'0')+(d.getDate()+'').padStart(2,'0')+'.json',JSON.stringify({app:'softtennis-note',v:SCHEMA_V,matches:Object.values(Store.docs())}),'application/json')};
 $('#bkLoad').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());const n=Store.ingestAll(j.matches||[]);renderList();$('#bkMsg').textContent=T('ui.248',{0:n})}catch(err){$('#bkMsg').textContent=T('ui.249')}}}
$('#v-list').addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const id=b.dataset.id,m=M[id];if(!m)return;
 if(b.dataset.a==='rec'){curId=id;keepSel(m);showSetup=false;saveLocal();go('rec')}
 else if(b.dataset.a==='ana'){viewId=id;go('ana')}
 else if(b.dataset.a==='info'){curId=id;keepSel(m);showSetup=false;saveLocal();go('rec');openInfo()}
 else if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent=T('ui.250');setTimeout(()=>{if(b.isConnected){b.classList.remove('sure');b.textContent=T('ui.251')}},4000)}
 else{if(curId===id)curId=null;Store.del(id);renderList()}});
addEventListener('beforeprint',()=>{$$('details:not([open])').forEach(d=>{d.open=true;d.dataset.pr='1'})});
addEventListener('afterprint',()=>{$$('details[data-pr]').forEach(d=>{d.open=false;delete d.dataset.pr})});
let infoOpen=false;
function renderInfo(m){const dbl=!m.singles,row=(s,L,i)=>{const q=L[i]||{},k=s+i;return T('ui.255',{0:dbl?T('ui.252',{0:T('word.player'),1:i+1}):T('ui.253'),1:k,2:esc(q.guest&&isGuestName(q.n)?'':q.n||''),3:k,4:esc(q.guest?'':q.team||''),5:dbl?T('ui.254',{0:k,1:q.pos==='back'?' selected':'',2:q.pos==='front'?' selected':''}):'',6:k,7:q.guest?' checked':''})};
 const side=(s,L,t)=>'<fieldset class="side"><legend>'+t+'</legend>'+L.map((q,i)=>row(s,L,i)).join('')+'</fieldset>';
 $('#infoBox').innerHTML=T('ui.259',{0:esc(dayOf(m)),1:esc(m.evt||''),2:side('p',m.pl||[],T('ui.256',{0:esc(m.me)})),3:side('o',m.op||[],T('ui.257',{0:esc(m.opp)})),4:m.fmt>1?T('ui.258',{0:m.f4?' checked':''}):'',5:esc(m.goal||''),6:esc(m.yt||'')});
 $('#infoCancel').onclick=()=>{infoOpen=false;$('#infoBox').hidden=true};
 $('#infoForm').onsubmit=e=>{e.preventDefault();const fix=(s,L)=>L.map((q,i)=>{const k=s+i,n=$('#iN'+k).value.trim(),t=$('#iT'+k).value.trim(),g=$('#iG'+k).checked||isWord(t,'word.guest');
   const same=!g&&!q.guest&&n===q.n&&t===(q.team||''),ix=same?{id:q.id??null,...(q.nk?{nk:q.nk}:{})}:Roster.ids(n,t,g);q={...q};delete q.nk;return{...q,...ix,n:n||(g?T('word.guestN',{0:i+1}):q.guest?unGuest(q.n):q.n||T('word.playerN',{0:i+1})),team:g?T('word.guest'):t,pos:dbl?$('#iP'+k).value:q.pos||null,guest:g||undefined}});
  const was0=lvOf(m)===0&&isWord(m.me,'word.us')&&!m.pl.some(q=>pkOf(q)),wasO=lvOf(m)===0&&isWord(m.opp,'word.them')&&!m.op.some(q=>pkOf(q));
  m.pl=fix('p',m.pl||[]);m.op=fix('o',m.op||[]);m.pl.concat(m.op).forEach(q=>{if(!q.guest)delete q.guest});
  m.me=was0&&!m.pl.some(q=>pkOf(q))?T('word.us'):m.pl.map(q=>q.n).join('・');m.opp=wasO&&!m.op.some(q=>pkOf(q))?T('word.them'):m.op.map(q=>q.n).join('・');
  const d=$('#iDay').value;if(d){m.day=d;m.date=dayFmt(d)}m.evt=$('#iEvt').value.trim();m.goal=$('#iGoal').value.trim();m.yt=$('#iYt').value.trim()||null;
  m.points.forEach(p=>{if(p.actor){const L=p.actor[0]==='p'?m.pl:m.op,q=L[+p.actor[1]];p.who=q&&q.pos||null}});if($('#iF4')&&!!m.f4!==$('#iF4').checked){m.f4=$('#iF4').checked;reflow(m,0);m.done=!!replay(m).fin}
  infoOpen=false;$('#infoBox').hidden=true;persist(m);render();toTop()}}
function openInfo(){const m=M[curId];if(!m)return;infoOpen=true;renderInfo(m);$('#infoBox').hidden=false;$('#infoBox').scrollIntoView({block:'start'})}
$('#infoBtn').onclick=openInfo;
$('#endBtn').onclick=()=>{const m=M[curId];if(!m)return;const r=replay(m),lead=r.g.me!==r.g.opp?(r.g.me>r.g.opp?'me':'opp'):r.c.me!==r.c.opp?(r.c.me>r.c.opp?'me':'opp'):null,bx=$('#endBox');bx.innerHTML=T('ui.261',{0:r.g.me,1:r.g.opp,2:r.c.me,3:r.c.opp,4:['me','opp'].map(w=>T('ui.260',{0:w,1:lead===w?' class="btnP"':'',2:esc(nm(m,w))})).join(''),5:lead?'':' class="btnP"'});bx.hidden=false;bx.scrollIntoView({block:'center'});$$('#endBox [data-end]').forEach(b=>b.onclick=()=>{bx.hidden=true;if(!b.dataset.end)return;m.endW=b.dataset.end;m.done=true;editIdx=null;sel={};persist(m);renderRec();toTop()})};
function go(t){tab=t;$$('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===t));$('#v-rec').hidden=t!=='rec';$('#v-ana').hidden=t!=='ana';$('#v-list').hidden=t!=='list';$('#v-pl').hidden=t!=='pl';render();scrollTo(0,0)}
let plSel=null,plQ='',plPart='';
function renderPl(){const v=$('#v-pl'),P=playerIndex(),list=Object.values(P),f=x=>x==null?'—':x+'%';
 if(!list.length){v.innerHTML=T('ui.262');return}
 if(plSel&&!P[plSel])plSel=null;
 if(!plSel){const q=plQ.trim(),fl=list.filter(e=>!q||e.n.includes(q)||(e.team||'').includes(q)).sort((a,b)=>(a.team||'￮').localeCompare(b.team||'￮','ja')||a.n.localeCompare(b.n,'ja')),gr={};fl.forEach(e=>(gr[e.team||'']=gr[e.team||'']||[]).push(e));
  v.innerHTML=T('ui.266',{0:esc(plQ),1:Object.keys(gr).length?Object.entries(gr).map(([t,es])=>'<h3 class="plt">'+esc(t||T('ui.263'))+'</h3><div class="pll">'+es.map(e=>T('ui.264',{0:esc(e.k),1:esc(e.n),2:e.pos?(e.pos==='front'?T('rules.12'):T('rules.11'))+'・':'',3:e.list.length})).join('')+'</div>').join(''):T('ui.265')});
  const i=$('#plQ');i.oninput=e=>{plQ=e.target.value;const ps=e.target.selectionStart;renderPl();const j=$('#plQ');j.focus();try{j.setSelectionRange(ps,ps)}catch(err){}};
  $$('.plb').forEach(b=>b.onclick=()=>{plSel=b.dataset.k;plPart='';renderPl();scrollTo(0,0)});return}
 const e=P[plSel],L=e.list,S=stats(L),x=S.ind[plSel],w=L.filter(m=>replay(m).fin==='me').length,l=L.filter(m=>replay(m).fin==='opp').length;
 const g1=grade(sqOf(x.sv,1),1),g2=grade(sqOf(x.sv,2),2);
 let h=T('ui.267',{0:esc(e.n),1:[e.team,e.pos?(e.pos==='front'?T('rules.12'):T('rules.11')):''].filter(Boolean).map(esc).join('・'),2:L.length,3:w,4:l});
 h+=tipsHtml(tipsInd(x),T('ui.268',{0:L.length,1:x.sv.length,2:x.rc.length,3:x.dec.length,4:x.mis.length}));
 h+='<div class="mk" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:16px">'+[[g1[0]+' '+g1[1],T('ui.128')],[g2[0]+' '+g2[1],T('ui.129')],[f(pct(x.rc.filter(p=>p.w==='me').length,x.rc.length)),T('ui.269')],[T('ui.131',{0:x.dec.length,1:x.mis.length}),T('ui.132')]].map(a=>'<div><b>'+a[0]+'</b><span>'+a[1]+'</span></div>').join('')+'</div>';
 const rows=L.map(m=>{const xi=stats([m]).ind[plSel]||{sv:[],rc:[],dec:[],mis:[]},a=sqOf(xi.sv,1),b=sqOf(xi.sv,2),pm=pairStats([m]);return{m,lab:shortDate(dayFmt(dayOf(m))),in1:a.att?a.inr:null,dfa:b.att?b.inr:null,rw:xi.rc.length?pct(xi.rc.filter(p=>p.w==='me').length,xi.rc.length):null,dec:xi.dec.length,mis:xi.mis.length,inv:pm&&pm.inv[1]>=5?pct(...pm.inv):null,lg:pm&&pm.long[1]>=5?pct(...pm.long):null}});
 const parts={};L.forEach(m=>{if(m.singles)return;const q=(m.pl||[]).find(q=>q&&pkOf(q)&&pkOf(q)!==plSel&&!q.guest);if(q)(parts[pkOf(q)]=parts[pkOf(q)]||{n:q.n,ids:[]}).ids.push(m.id)});if(plPart&&!parts[plPart])plPart='';
 const PE=Object.entries(parts).sort((a,b)=>b[1].ids.length-a[1].ids.length),PP=plPart?parts[plPart]:null;if(PP)rows.splice(0,rows.length,...rows.filter(r=>PP.ids.includes(r.m.id)));
 if(PE.length)h+=T('ui.272',{0:L.length,1:PE.map(([k,v])=>T('ui.270',{0:esc(k),1:plPart===k?' selected':'',2:esc(v.n),3:v.ids.length})).join(''),2:PP?T('ui.271',{0:esc(e.n),1:esc(PP.n)}):''});
 const lb=rows.map(r=>r.lab),C1='var(--clay)',C2='light-dark(#2f5d8a,#7fb0e0)';
 h+=T('ui.279',{0:L.length<2?T('ui.273'):'',1:spark(T('rules.29'),[{n:T('ui.274'),c:C1,v:rows.map(r=>r.in1)},{n:T('ui.275'),c:C2,v:rows.map(r=>r.dfa)}],lb,{max:100,unit:'%'}),2:spark(T('ui.276'),[{n:T('ui.153'),c:C1,v:rows.map(r=>r.dec)},{n:T('ui.210'),c:C2,v:rows.map(r=>r.mis)}],lb,{}),3:spark(T('ui.269'),[{n:'',c:C1,v:rows.map(r=>r.rw)}],lb,{max:100,unit:'%'}),4:L.some(m=>!m.singles)?spark(T('ui.277'),[{n:T('ui.173'),c:C1,v:rows.map(r=>r.inv)},{n:T('ui.278'),c:C2,v:rows.map(r=>r.lg)}],lb,{max:100,unit:'%'}):''});
 const acts=L.map((m,i)=>!m.__opp&&m.next?{m,r:actCheck(m,L[i+1])}:null).filter(Boolean);
 if(acts.length)h+=T('ui.281',{0:acts.map(a=>'<li class="'+(a.r?(a.r.ok===true?'ok':a.r.ok===false?'ng':''):'')+'"><b>'+esc(a.m.date)+'</b> '+(a.r?esc(a.r.t):T('ui.280',{0:esc(a.m.next)}))+'</li>').join('')});
 h+=T('ui.285',{0:PP?T('ui.282',{0:esc(e.n),1:esc(PP.n),2:rows.length}):T('ui.283',{0:L.length}),1:rows.slice().reverse().map(r=>{const rr=replay(r.m);return T('ui.284',{0:esc(r.m.id),1:esc(r.m.id),2:r.m.__opp?'opp':'me',3:esc(r.lab),4:esc(r.m.id),5:esc(r.m.opp),6:resT(rr),7:rr.g.me,8:rr.g.opp,9:f(r.in1),10:r.dec,11:r.mis})}).join('')});
 v.innerHTML=h;$('#plBack').onclick=()=>{plSel=null;renderPl();scrollTo(0,0)};
 $$('.goM').forEach(b=>b.onclick=()=>{AGG=null;viewId=b.dataset.id;side=b.dataset.side;pk=plSel;go('ana')});
 $$('.goI').forEach(b=>b.onclick=()=>{curId=b.dataset.id;keepSel(M[curId]);showSetup=false;saveLocal();go('rec');openInfo()});
 $('#aggC').onchange=e=>$$('.aggc').forEach(c=>c.checked=e.target.checked);
 const ag=ids=>{if(!ids.length){$('#aggSel').textContent=T('ui.286');return}AGG={pid:plSel,n:e.n,ids};if(PP&&ids.every(i=>PP.ids.includes(i))){AGG.pair=plPart;AGG.pn=PP.n}go('ana')};
 $('#aggAll').onclick=()=>ag(rows.map(r=>r.m.id));if($('#plPart'))$('#plPart').onchange=ev=>{plPart=ev.target.value;renderPl()};$('#aggSel').onclick=()=>ag($$('.aggc').filter(c=>c.checked).map(c=>c.value))}
function render(){if(tab==='rec')renderRec();else if(tab==='ana')renderAna();else if(tab==='pl')renderPl();else renderList()}
