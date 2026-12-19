/* ソフトテニス スコアノート — ui.js（画面）
   記録・ふりかえり・選手・試合一覧の画面と、ボタンの動き。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */
let editIdx=null;
let ytFixJ=null;
function ytSync(m){const u=$('#ytU'),o=$('#ytO');if(document.activeElement!==u)u.value=m.yt||'';if(document.activeElement!==o)o.value=m.yto!=null?fmtT(m.yto):'';
 const msg=$('#ytMsg');msg.textContent=m.yt&&!ytId(m.yt)?'このURLからは動画が見つかりません。YouTubeの「共有」でコピーしたURLを入れてください。':m.yt&&!ytEnds(m)?'まだ動画の時間が1つも入っていません。ポイントを記録するときに「動画の時間」を入れるか、「✎」で入れると「▶」が出ます。':'各ポイントの「▶」で、その場面から動画を開けます。「⏱ ポイント開始」を押したポイントはサーブの直前から、「ポイント終了」の時間だけのポイントは前のポイントの終わりから再生します。入れていないポイントは前後の入れたポイントの間を等分して計算します。時間が入っていないポイントは「✎」であとから直せます。最後のポイントだけでも入れると、全体が動画の長さに収まります。'}
function renderRec(){
 const m=M[curId];$('#setupBox').hidden=!!m&&!showSetup;$('#input').hidden=!m||showSetup;$('#ytWrap').hidden=!m||showSetup;$('#doneBox').hidden=true;$('.board').hidden=!m||showSetup;
 if(showSetup||!m){infoOpen=false;$('#infoBox').hidden=true;$('#endBox').hidden=true;renderSetup();$('#setupBox').hidden=false;$('#ptBox').hidden=true;$('#lastPt').hidden=true;$('#toast').hidden=true;return}
 ytMount(m);
 ensureOp(m);if(editIdx!=null&&editIdx>=m.points.length)editIdx=null;const r=replay(editIdx!=null?{...m,points:m.points.slice(0,editIdx)}:m),i=r.c.me+r.c.opp;
 if(r.server&&editIdx==null){const key=srvKey(m,r);if(sel._sk!==key){sel._sk=key;const st=(m.sty||{})[key];if(st){if(sel.st1==null&&st.st1)sel.st1=st.st1;if(sel.st2==null&&st.st2)sel.st2=st.st2}}}
 $('#nmMe').innerHTML=(r.server==='me'?'<i class="sv" title="サーブ"></i>':'')+esc(m.me);
 $('#nmOpp').innerHTML=(r.server==='opp'?'<i class="sv" title="サーブ"></i>':'')+esc(m.opp);
 $('#gMe').textContent=r.g.me;$('#gOpp').textContent=r.g.opp;
 $('#call').textContent=r.fin?'試合終了':callTxt(r,m);
 $('#sub').textContent=r.fin?'':(r.final?'ファイナルゲーム（'+r.t+'点先取・サーブは2本ずつ交代）':'第'+(r.gi+1)+'ゲーム')+who2(m,r);
 const b=badge(r,m);$('#bdg').innerHTML=b?'<span class="badge">'+esc(b)+'</span>':'';
 $('#fmtInfo').textContent=m.fmt+'ゲームマッチ'+(m.fmt===1?(m.nf?'（4点）':'（7点）'):'')+(m.f4&&m.fmt>1?'（ファイナル4点）':'')+'・'+(m.singles?'シングルス':'ダブルス')+(m.evt?'・'+m.evt:'')+(m.adv&&!m.singles&&FM[m.fmMe]?'・陣形 '+FM[m.fmMe]+' vs '+(FM[m.fmOpp]||''):'');
 $('#goalInfo').textContent=m.goal?'目標：'+m.goal:'';
 $('#wMe').textContent=m.me+' の得点';$('#wOpp').textContent=m.opp+' の得点';
 if(r.server){const[sN,rN]=srName(m,r);$('#svTitle').innerHTML='① サーブ <small>'+esc(sN)+'</small>';$('#rcvTitle').innerHTML='② レシーブのコース <small>'+esc(rN)+'（'+(i%2===0?'右':'左')+'）</small>'}
 if(sel.shot==='serve'&&sel.how==='nice'&&!sel.f1&&lvOf(m)>0)sel.f1='ace';
 const par=parity(r,sel);if(par!=null&&sel.rally&&(sel.rally%2===1)!==par)sel.rally++;
 const SV=svOf(sel),df=SV==='0',ins=SV==='1'||SV==='2';
 $$('.grp.adv').forEach(e=>e.hidden=!m.adv);$$('.adv-i').forEach(e=>e.hidden=!m.adv);$('#gMiss .chips[data-k=fe]').hidden=!m.adv||!m.singles;$('#gMiss .chips[data-k=lure]').hidden=!!m.singles;
 $('#gSvc').hidden=!m.adv||!ins;$('#gSf1').hidden=sel.f1!=='out';$('#gS2').hidden=sel.f1!=='out';$('#gSf2').hidden=!(sel.f1==='out'&&sel.f2==='out');$('#gRcv').hidden=!m.adv||df;
 ['#gAct','#gRes','#gShot'].forEach(x=>$(x).hidden=df);$('#gMiss').hidden=df||sel.how!=='miss';$('#gOmi').hidden=df||!!m.singles||!dWin(r,sel);
 $('#gVh').hidden=df||!(m.adv&&sel.shot==='volley');$('#gStk').hidden=df||sel.shot!=='stk';$('#gVt').hidden=!ytId(m.yt);$('#vtIn').placeholder=ytReady&&!$('#ytPl').hidden?'空欄なら今の位置':'例：343 → 3:43';if(ytId(m.yt)&&!m.points.length)$('#vtHint').textContent='';if(document.activeElement!==$('#vtIn'))$('#vtIn').value=sel.vt||'';if(document.activeElement!==$('#vsIn'))$('#vsIn').value=sel.vs||'';$('#vsIn').placeholder=ytReady&&ytVis()?'⏱ボタンで入ります':'例：330';$('#ytSt').classList.toggle('on',!!sel.vs);{const E=ytId(m.yt)?ytEnds(m):null,k=editIdx!=null?editIdx:m.points.length,g=E&&k>0&&E[k-1]!=null?E[k-1]:null;$('#vtHint').textContent=g!=null?'前のポイントは '+fmtT(Math.round(g))+' ごろに終わっています。':''}$('#gRa').hidden=!ins||isAce(sel);$$('#gRa [data-v=miss]').forEach(e=>e.hidden=lvOf(m)===0);$('#gHand').hidden=df||!sel.shot||sel.shot==='serve';$('#gRally').hidden=!m.adv||df;$('#gFt').hidden=!m.adv||!!m.singles||df;
 if(isRm(sel)){['#gAct','#gRes','#gOmi','#gShot','#gVh','#gStk','#gRally','#gFt'].forEach(x=>$(x).hidden=true);$('#gMiss').hidden=false;$('#gHand').hidden=false}
 if(isAce(sel)||isRa(sel)){['#gAct','#gRes','#gMiss','#gOmi','#gShot','#gHand','#gVh','#gStk','#gRally','#gFt'].forEach(x=>$(x).hidden=true);if(isAce(sel))$('#gRcv').hidden=true}
 if(lvOf(m)===0){['#gRa','#gStk','#gSf1','#gSf2','#gAct','#gRes','#gMiss','#gOmi','#gShot','#gHand','#gVh','#gRally','#gFt','#gRcv','#gSvc'].forEach(x=>$(x).hidden=true);$$('.adv-i').forEach(e=>e.hidden=true)}
 $('#actChips').innerHTML=actors(m).map(a=>'<button class="chip '+(a.side==='me'?'cMe':'cOpp')+'" data-v="'+a.id+'">'+esc(a.n)+(a.pos&&!/前衛|後衛/.test(a.n)?'<small>'+(a.side==='opp'?'相手・':'')+(a.pos==='front'?'前衛':'後衛')+'</small>':'')+'</button>').join('');
 const ql=par==null?[1,2,3,4,5,6,8,10]:par?[1,3,5,7,9,11,13]:[2,4,6,8,10,12];
 $('#rQuick').innerHTML=ql.map(n=>'<button class="q" data-r="'+n+'">'+n+'</button>').join('');
 $('#rHint').textContent=par==null?'サーブも1回と数える':par?'奇数だけ表示（サーブ側が最後に打った）':'偶数だけ表示（レシーブ側が最後に打った）';
 $('#rN').textContent=sel.rally||'—';$('#ftMe').textContent=sel.ftm||0;$('#ftOpp').textContent=sel.fto||0;
 $('#ftMeL').textContent=frontName(m.pl,'自分たちの前衛');$('#ftOppL').textContent=frontName(m.op,'相手の前衛');
 const w=dWin(r,sel);$('#winTwo').hidden=!!w;$('#winOne').hidden=!w;
 if(w){const g=$('#wGo');g.textContent=(editIdx!=null?'修正を保存':'記録する')+' → '+nm(m,w)+' の得点';g.className=w==='me'?'gMe':'gOpp'}
 $('#hint').textContent=w?'':(lvOf(m)===0?'得点したほうのボタンを押してください。サーブが入ったかどうかは、わかれば先に押してください（なくてもOK）。':'③最後に打った人と④結果を選ぶと、どちらの得点か自動で決まります。わからないときは下のボタンで記録できます。');
 $('#swapS').hidden=$('#swapR').hidden=!!m.singles||!!r.fin||editIdx!=null||lvOf(m)===0;$('#endBtn').hidden=!!r.fin||!m.points.length||editIdx!=null;$('#undo').hidden=editIdx!=null;
 $('#editBar').hidden=editIdx==null;if(editIdx!=null){const x=timeline(m)[editIdx];$('#editTxt').textContent='第'+(editIdx+1)+'ポイント（'+(x.f?'ファイナル':'第'+(x.gi+1)+'ゲーム')+' '+x.cm+'-'+x.co+'）を修正中'}
 const tl=timeline(m);$('#ptBox').hidden=!m.points.length;
 {const lp=$('#lastPt'),n=m.points.length;lp.hidden=!n||editIdx!=null||!!r.fin;if(n){const q=m.points[n-1];lp.textContent='直前：'+nm(m,q.w)+'の得点・'+ptDesc(m,q)+'　（押すと修正）'}}
 const fin0=!!replay(m).fin,vid=ytId(m.yt);$('#ptSum').textContent='ポイント一覧（'+(fin0?'第1ゲームから順':'新しい順')+'・タップして修正）';ytSync(m);
 const YE=vid?ytEnds(m):null;const lis=m.points.map((p,j)=>{const x=tl[j],vt=vid?ptStart(m,YE,j):null,fx=p.vt!=null||(j===0&&m.yto!=null);return'<li><button class="pt'+(j===editIdx?' on':'')+(x.after?' dim':'')+'" data-j="'+j+'"><span class="pg">'+(x.f?'F':'第'+(x.gi+1)+'G')+' '+x.cm+'-'+x.co+'</span><span class="pw '+(p.w==='me'?'me':'op')+'">'+esc(nm(m,p.w))+'</span><span class="pd">'+esc(ptDesc(m,p))+'</span></button>'+(vid?(vt!=null?'<a class="ytl" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+vid+'&t='+vt+'s" title="動画のこの場面を開く">▶ '+fmtT(vt)+'</a>':'<span class="ytl off">▶ —</span>')+'<button type="button" class="ytfx'+(fx?' on':'')+'" data-fix="'+j+'" aria-label="動画の時間を直す" title="このポイントの動画の時間（開始・終了）を直す">'+(fx?'✓':'✎')+'</button>':'')+'</li>'+(vid&&ytFixJ===j?'<li class="ytfe"><div class="two2"><label>ポイント開始<input id="ytFs" placeholder="例：3:30" autocomplete="off" value="'+(p.vs!=null?fmtT(Math.round(p.vs)):'')+'"></label><label>ポイント終了<input id="ytF" placeholder="例：3:45" autocomplete="off" value="'+(YE&&YE[j]!=null?fmtT(Math.round(YE[j])):'')+'"></label></div><div class="ytfb"><button type="button" class="btnP" data-fs="'+j+'">保存</button>'+(fx?'<button type="button" class="btnS" data-fd="'+j+'">自動に戻す</button>':'')+'<button type="button" class="btnS" data-fc="1">やめる</button></div><p class="muted">動画を見て、このポイントが始まった時間（サーブの前）と終わった時間を入れてください。開始は空欄でもかまいません。直したポイントを目印にして、前後のポイントの時間も自動で調整されます。</p></li>':'')});
 $('#ptList').innerHTML=(fin0?lis:lis.reverse()).join('');
 const ab=$('#advBtn');ab.setAttribute('aria-pressed',!!m.adv);ab.textContent='記録：'+LVN[lvOf(m)];ab.title='押すと、かんたん→ふつう→上級の順に切りかわります';
 $$('.chips[data-k] .chip[data-v]').forEach(c=>c.setAttribute('aria-pressed',sel[c.parentNode.dataset.k]===c.dataset.v));
 $('#ptCount').textContent=m.points.length+'ポイント記録ずみ';
 if(r.fin&&editIdx==null){if(!m.done){m.done=true;persist(m)}$('#input').hidden=true;$('#ptDet').open=true;const d=$('#doneBox');d.hidden=false;
  d.innerHTML='<div class="done"><div class="muted">試合終了</div><div class="r">'+esc(m.me)+' '+r.g.me+' - '+r.g.opp+' '+esc(m.opp)+'</div><p>'+(r.early?(r.fin==='draw'?'途中で試合を終えました（勝敗なし）。':'途中で試合を終えました（'+esc(nm(m,r.fin))+'の勝ち）。'):r.fin==='me'?'勝ち！おつかれさま。':'負け。次につなげよう。')+'</p><div class="row" style="justify-content:center"><button id="dUndo">'+(r.early?'↶ 終了を取り消して続ける':'↶ 最後のポイントを戻す')+'</button><button class="btnP" id="dAna">ふりかえりを見る</button><button class="btnP" id="dNew">新しい試合をはじめる</button></div><p class="muted" style="margin:10px 0 0">ポイントを直すときは、下の「ポイント一覧」から直したいポイントを選んでください。</p></div>';
  $('#dUndo').onclick=undo;$('#dNew').onclick=()=>{showSetup=true;sel={};render();scrollTo(0,0)};$('#dAna').onclick=()=>{viewId=m.id;go('ana')}}
}
let showSetup=false;
function renderSetup(){if(!$('#sDay').value)$('#sDay').value=isoDay();const last=Object.values(M).filter(x=>x.next).sort((a,b)=>byOrd(b,a))[0];
 $('#prevAct').innerHTML=last?'<div class="prev"><b>前の試合で決めた「次の練習でやること」</b><br>'+esc(last.next)+'</div>':'';
 $('#cancelSetup').hidden=!M[curId];const lm=Object.values(M).sort((a,b)=>b.created-a.created)[0];
 if(lm&&!setupTouched){$('#sMode').value=String(lvOf(lm));if(FM[lm.fmMe])$('#sFmMe').value=lm.fmMe;if(FM[lm.fmOpp])$('#sFmOpp').value=lm.fmOpp;
  if(lm.pl&&lm.pl[0]){[0,1].forEach(i=>{const q=lm.pl[i];if(!q)return;$('#sP'+i).value=q.id||q.team!==undefined?(q.id?q.n:''):q.n;$('#sT'+i).value=q.team||'';$('#sPG'+i).checked=!!q.guest;if(q.guest){$('#sT'+i).value='';$('#sP'+i).value=/^ゲスト\d$/.test(q.n)?'':q.n}gstSync();if(q.pos)$('#sPos'+i).value=q.pos});$('#sFs').value=String(lm.fs||0);$('#sRr').value=String(lm.rr||0)}}
 const K=knownPlayers();$('#dlN').innerHTML=K.map(x=>'<option value="'+esc(x.n)+'">'+esc(x.team||'')+'</option>').join('');$('#dlT').innerHTML=[...new Set(K.map(x=>x.team).filter(Boolean))].map(t=>'<option value="'+esc(t)+'"></option>').join('');
 plOpts();fmRow()}
let setupTouched=false;
$('#sMode').onchange=()=>{setupTouched=true;fmRow()};
$('#sKind').onchange=()=>fmRow();
let fmtTouched=false;
$('#sFmt').addEventListener('change',()=>{fmtTouched=true;fmRow()});
const fmRow=()=>{$('#sF4L').hidden=parseInt($('#sFmt').value)<=1;const d=$('#sKind').value==='d',lv=+$('#sMode').value;if(!fmtTouched)$('#sFmt').value=lv===0?'5':'7';$('#sFmRow').hidden=!(lv===2&&d);$$('#setup .dbl').forEach(e=>e.hidden=!d);$$('#setup .lv1').forEach(e=>e.hidden=lv<1);$$('.lvc').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lv===String(lv)))};
$$('.lvc').forEach(b=>b.onclick=()=>{$('#sMode').value=b.dataset.lv;setupTouched=true;fmRow()});
const plOpts=()=>{[['#sFs','#sRr','#sP','選手'],['#sOfs','#sOrr','#sO','相手選手']].forEach(([a,b,P,d])=>[a,b].forEach(id=>{const o=$(id).options;o[0].textContent=$(P+'0').value.trim()||d+'1';o[1].textContent=$(P+'1').value.trim()||d+'2'}))};
const gstSync=()=>[['#sPG0','#sT0'],['#sPG1','#sT1'],['#sOG0','#sOT0'],['#sOG1','#sOT1']].forEach(([g,t])=>{$(t).disabled=$(g).checked;if($(g).checked)$(t).placeholder='ゲスト';else $(t).placeholder=''});
['#sPG0','#sPG1','#sOG0','#sOG1'].forEach(x=>$(x).onchange=()=>{setupTouched=true;gstSync()});
const autoP=(ni,ti,pi)=>{const n=$(ni).value.trim();if(!n||$(ti).value.trim())return;const k=knownPlayers().filter(x=>x.n===n);if(k.length===1){$(ti).value=k[0].team||'';if(k[0].pos)$(pi).value=k[0].pos}};
[['#sP0','#sT0','#sPos0'],['#sP1','#sT1','#sPos1'],['#sO0','#sOT0','#sOPos0'],['#sO1','#sOT1','#sOPos1']].forEach(([a,b,c])=>{$(a).addEventListener('input',plOpts);$(a).addEventListener('change',()=>{setupTouched=true;autoP(a,b,c);plOpts()})});
[['#sT0','#sT1'],['#sOT0','#sOT1']].forEach(([a,b])=>$(a).addEventListener('change',()=>{if(!$(b).value.trim())$(b).value=$(a).value}));
$('#setup').addEventListener('submit',e=>{e.preventDefault();const id=newId(),dbl=$('#sKind').value==='d',lv=+$('#sMode').value,adv=lv===2;
 const mk=(i,P,T,Q,dn)=>{const n=$(P+i).value.trim(),t=$(T+i).value.trim(),g=$((P==='#sP'?'#sPG':'#sOG')+i).checked||t==='ゲスト';return{id:n&&!g?pid(n,t):null,n:n||(g?'ゲスト'+(i+1):dn),team:g?'ゲスト':t,pos:dbl?$(Q+i).value:null,...(g?{guest:true}:{})}};
 const q0=$('#sOPos0').value,q1=$('#sOPos1').value,od=(ps,k)=>(ps==='front'?'相手前衛':'相手後衛')+(q0===q1?k:'');
 const pl=dbl?[mk(0,'#sP','#sT','#sPos','選手1'),mk(1,'#sP','#sT','#sPos','選手2')]:[mk(0,'#sP','#sT','#sPos','自分')];
 const op=dbl?[mk(0,'#sO','#sOT','#sOPos',od(q0,'1')),mk(1,'#sO','#sOT','#sOPos',od(q1,'2'))]:[mk(0,'#sO','#sOT','#sOPos','相手')];
 M[id]={id,created:Date.now(),day:$('#sDay').value||isoDay(),date:dayFmt($('#sDay').value||isoDay()),me:lv===0&&!pl.some(q=>q.id)?'自分たち':pl.map(q=>q.n).join('・'),opp:lv===0&&!op.some(q=>q.id)?'相手':op.map(q=>q.n).join('・'),fmt:parseInt($('#sFmt').value),nf:$('#sFmt').value==='1n',f4:parseInt($('#sFmt').value)>1&&$('#sF4').checked,singles:!dbl,first:$('#sFirst').value,evt:lv?$('#sEvt').value.trim():'',goal:lv?$('#sGoal').value.trim():'',yt:$('#sYt').value.trim()||null,lv,adv,fmMe:adv&&dbl?$('#sFmMe').value:null,fmOpp:adv&&dbl?$('#sFmOpp').value:null,
  pl,op,fs:dbl?+$('#sFs').value:0,rr:dbl?+$('#sRr').value:0,ofs:dbl?+$('#sOfs').value:0,orr:dbl?+$('#sOrr').value:0,next:'',points:[],done:false};
 ['#sO0','#sO1','#sOT0','#sOT1'].forEach(x=>$(x).value='');['#sOG0','#sOG1'].forEach(x=>$(x).checked=false);gstSync();
 curId=id;showSetup=false;sel={};fmtTouched=false;$('#sGoal').value='';$('#sDay').value='';$('#sYt').value='';persist(M[id]);render()});
$('#cancelSetup').onclick=()=>{showSetup=false;render()};
$('#newBtn').onclick=()=>{showSetup=true;render()};
$$('.chips[data-k]').forEach(g=>g.addEventListener('click',e=>{const c=e.target.closest('.chip[data-v]');if(!c)return;const k=g.dataset.k;sel[k]=sel[k]===c.dataset.v?null:c.dataset.v;if(k==='shot'&&sel.shot==='stk'&&!sel.stk)sel.stk='stroke';if(k==='stk'&&!sel.stk)sel.stk='stroke';renderRec()}));
let lastAdd=0,lastKey='',toastT=null;
function toast(t,noUndo){const b=$('#toast');$('#toastTxt').textContent=t;$('#toastUndo').hidden=!!noUndo;b.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{b.hidden=true},5000)}
function add(wf){const m=M[curId];if(!m)return;const ky=wf||'go';if(ky===lastKey&&Date.now()-lastAdd<500)return;lastAdd=Date.now();lastKey=ky;ensureOp(m);
 if(editIdx!=null){const j=editIdx,r=replay({...m,points:m.points.slice(0,j)}),p=makePoint(m,r,sel,wf);if(!p)return;p.t=m.points[j].t||p.t;m.points[j]=p;reflow(m,j+1);editIdx=null;sel={};m.done=!!replay(m).fin;persist(m);renderRec();toTop();return}
 const r=replay(m);if(r.fin)return;const yo=ytReady&&ytVis();if(yo&&!(sel.vt&&String(sel.vt).trim())){const t=ytT();if(t!=null)sel.vt=fmtT(t)}{const a=parseT(sel.vs),b=parseT(sel.vt);if(a!=null&&b!=null&&!Number.isNaN(a)&&!Number.isNaN(b)&&a>b){toast('ポイント開始の時間が、終了の時間より後になっています',1);return}}const p=makePoint(m,r,sel,wf);if(!p)return;if(yo&&$('#ytAuto').checked&&!replay({...m,points:m.points.concat([p])}).fin)setTimeout(()=>{try{ytP.playVideo()}catch(e){}},300);if(sel.st1||sel.st2){m.sty=m.sty||{};m.sty[srvKey(m,r)]={st1:sel.st1||null,st2:sel.st2||null}}m.points.push(p);sel={};persist(m);renderRec();toTop();toast(nm(m,p.w)+'の得点を記録しました')}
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
 if(t.dataset.fs!=null){const j=+t.dataset.fs,v=parseT($('#ytF').value);if(v==null||Number.isNaN(v)){$('#ytF').setCustomValidity('「3:45」の形で入れてください');$('#ytF').reportValidity();return}const sv=$('#ytFs').value.trim(),s0=sv?parseT(sv):null;if(sv&&(s0==null||Number.isNaN(s0)||s0>v)){$('#ytFs').setCustomValidity(s0>v?'終了より前の時間を入れてください':'「3:30」の形で入れてください');$('#ytFs').reportValidity();return}m.points[j].vt=v;if(s0!=null)m.points[j].vs=s0;else delete m.points[j].vs;if(j===0)m.yto=v;ytFixJ=null;persist(m);renderRec();$('#ytMsg').textContent='第'+(j+1)+'ポイントの時間を直しました。前後のポイントの時間も調整しました。'}},true);
let ytP=null,ytVid=null,ytReady=false,ytHide=false;
function ytApi(cb){if(window.YT&&YT.Player)return cb();(window.__ytq=window.__ytq||[]).push(cb);if(document.getElementById('ytApiJs'))return;
 window.onYouTubeIframeAPIReady=()=>{(window.__ytq||[]).splice(0).forEach(f=>{try{f()}catch(e){}})};
 const sc=document.createElement('script');sc.id='ytApiJs';sc.src='https://www.youtube.com/iframe_api';sc.onerror=()=>{$('#ytNow').textContent='動画を読みこめませんでした。インターネットにつながっているか確認してください。'};document.head.appendChild(sc)}
function ytMount(m){const id=ytId(m&&m.yt),box=$('#ytPl');if(!id||IS_ART||location.protocol==='file:'){box.hidden=true;return}box.hidden=false;
 $('#ytTg').textContent=ytHide?'動画を出す':'動画を隠す';$('#ytFr').classList.toggle('mini',ytHide);$('#ytCtl').hidden=ytHide;
 if(ytVid===id)return;ytVid=id;ytReady=false;$('#ytNow').textContent='動画を読みこんでいます…';
 ytApi(()=>{if(ytP&&ytP.cueVideoById){ytP.cueVideoById(id);ytReady=true;return}
  ytP=new YT.Player('ytPlayer',{videoId:id,playerVars:{playsinline:1,rel:0},events:{onReady:()=>{ytReady=true},
   onStateChange:e=>{$('#ytPP').textContent=e.data===1?'⏸ 止める':'▶ 再生'},
   onError:()=>{ytReady=false;$('#ytNow').textContent='この動画はここでは再生できません。YouTubeの動画の設定で「埋め込みを許可」をオンにしてください。'}}})})}
const ytVis=()=>{const b=$('#ytPl');return !b.hidden&&b.offsetParent!==null};
const ytT=()=>{try{return Math.floor(ytP.getCurrentTime()||0)}catch(e){return null}};
setInterval(()=>{if(!ytReady||!ytVis())return;const t=ytT();$('#vtIn').placeholder='空欄なら今の位置';if(t!=null)$('#ytNow').textContent='いまの再生位置 '+fmtT(t)+($('#input').hidden?'':'。サーブの前に「⏱ ポイント開始」、ポイントが終わったら動画を止めて記録すると、開始と終了の時間が残ります。')},500);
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
$('#ytSt').onclick=()=>{if(!ytReady)return;const t=ytT();if(t==null)return;sel.vs=fmtT(t);$('#vsIn').value=sel.vs;$('#ytSt').classList.add('on');toast('ポイント開始 '+sel.vs+' を残しました',1)};
$('#ytU').addEventListener('change',()=>{const m=M[curId];if(!m)return;m.yt=$('#ytU').value.trim()||null;persist(m);renderRec()});
$('#ytO').addEventListener('change',()=>{const m=M[curId];if(!m)return;const t=parseT($('#ytO').value);if(Number.isNaN(t)){$('#ytMsg').textContent='時間は「1:23」や「1:02:03」の形で入れてください。';return}m.yto=t;persist(m);renderRec()});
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
 if(!all.length&&!SAMPLE){v.innerHTML='<h2>ふりかえり</h2><p>まだ試合の記録がありません。「記録する」から試合をはじめましょう。</p><button id="smp">見本の試合を見てみる</button>';$('#smp').onclick=()=>{SAMPLE=makeSample();viewId='sample';renderAna()};return}
 const opts=(SAMPLE?[SAMPLE]:[]).concat(all);
 if(!opts.some(m=>m.id===viewId))viewId=(all[0]||opts[0]).id;
 const A=AGG?AGG.ids.map(id=>M[id]).filter(m=>m&&m.points.length).sort(byOrd).map(m=>m.pl.some(q=>q&&q.id===AGG.pid)?m:mirror(m)):null;
 if(AGG){if(!A.length||!stats(A).ind[AGG.pid]){AGG=null;return renderAna()}side='me';pk=AGG.pair?(AGG.view||null):AGG.pid}
 const ms0=A||opts.filter(m=>m.id===viewId),ms=A?A:side==='opp'?ms0.map(mirror):ms0,S=stats(ms),one=A?null:ms[0],f=x=>x==null?'—':x+'%';
 const det=ms.some(m=>m.points.some(p=>p.sv!==0&&(p.actor||p.how)));if(!det||(pk&&!S.ind[pk]))pk=null;const solo=pk?S.ind[pk]:null;
 let h=A?'<h2>ふりかえり（Check）</h2><div class="aggb"><p><b>'+esc(AGG.pair?AGG.n+'・'+AGG.pn+' ペア':AGG.n+'さん')+'：'+A.length+'試合を合わせた分析</b><br><span class="muted">'+A.map(m=>esc(shortDate(m.date))+' vs '+esc(m.opp)).join('、')+'</span></p><div class="row"><button id="aggP">← 選手タブにもどる</button><button id="aggX">1試合ずつの表示にする</button><button id="csv">CSVで保存</button></div></div>':'<h2>ふりかえり（Check）</h2><div class="pick"><select id="pk" aria-label="試合をえらぶ">'+opts.map(m=>{const r=replay(m);return'<option value="'+esc(m.id)+'"'+(m.id===viewId?' selected':'')+'>'+(m.id==='sample'?'【見本】':'')+esc(m.date)+' '+esc(m.me)+' vs '+esc(m.opp)+'（'+r.g.me+'-'+r.g.opp+'）</option>'}).join('')+'</select><button id="csv">CSVで保存</button></div><p class="muted" style="margin:-4px 0 10px">ここでは1試合ずつ見られます。何試合かを合わせた成績と成長は「選手」タブで見られます。</p>';
 const Im=side==='me'?S.ind:stats(ms0).ind,Io=side==='opp'?S.ind:stats(ms0.map(mirror)).ind,tb=(sd,k,l,sb)=>'<button data-side="'+sd+'" data-pk="'+esc(k||'')+'" aria-pressed="'+(side===sd&&(pk||'')===(k||''))+'">'+esc(l)+(sb?'<small>'+esc(sb)+'</small>':'')+'</button>';
 h+=(A?(AGG.pair?'<div class="tabs"><div class="seg">'+tb('me','','ペア',AGG.n+'・'+AGG.pn)+[AGG.pid,AGG.pair].filter(k=>S.ind[k]).map(k=>tb('me',k,S.ind[k].n,S.ind[k].team||'')).join('')+'</div></div>':''):'<div class="tabs"><div class="seg">'+tb('me','','ペア',ms0[0].me)+(det?Object.entries(Im):[]).map(([k,x])=>tb('me',k,x.n,x.team||(x.pos?(x.pos==='front'?'前衛':'後衛'):''))).join('')+'</div><div class="seg op">'+tb('opp','','ペア',ms0[0].opp)+(det?Object.entries(Io):[]).map(([k,x])=>tb('opp',k,x.n,x.team||(x.pos?(x.pos==='front'?'前衛':'後衛'):''))).join('')+'</div></div>')+(solo?'<h3 class="solo">'+ph(solo)+' の分析</h3>':'<h3 class="solo">'+esc(one?one.me:AGG?AGG.n+'・'+AGG.pn:'')+'（ペア）の分析</h3>')+'<!--T-->';
 if(one&&one.id==='sample')h+='<p><span class="sample">見本データです</span> 実際の試合ではありません。</p>';
 if(one&&one.goal&&!solo)h+='<p><b>今日の目標（Plan）：</b>'+esc(one.goal)+'</p>';
 const tipBox=(t,sc)=>{if(!t.length)return'';const pd=t.filter(x=>x.k==='pdca+'),gd=t.filter(x=>x.k!=='pdca+'&&x.p===1),bd=t.filter(x=>x.k!=='pdca+'&&x.p>1),rg=gd.slice(2),rx=bd.slice(2);
  const sec=(c,ttl,a)=>a.length?'<div class="tsec '+c+'"><h4>'+ttl+'</h4><ul>'+a.map(liB).join('')+'</ul></div>':'';
  return'<div class="tips"><h3>ここがポイント</h3>'+sec('pd','目標と前回との比較',pd)+sec('good','◎ 良かった点',gd.slice(0,2))+sec('bad','△ 課題',bd.slice(0,2))+(gd.length+bd.length?'':'<p class="muted" style="margin:6px 0 0">コメントを出せるほどの記録がまだありません。</p>')+(rg.length||rx.length?'<details><summary>ほかのコメント（'+(rg.length+rx.length)+'件）</summary>'+sec('good','◎ 良かった点（ほか）',rg)+sec('bad','△ 課題（ほか）',rx)+'</details>':'')+(sc?'<p class="muted scope">'+esc(sc)+'</p>':'')+'</div>'};
 const mkg=(a,c)=>'<div class="mk"'+(c?' style="grid-template-columns:repeat('+c+',minmax(0,1fr))"':'')+'>'+a.map(x=>'<div><b>'+x[0]+'</b><span>'+x[1]+'</span></div>').join('')+'</div>';
 const box=(t,b)=>'<div class="box" style="margin-bottom:14px"><h3>'+t+'</h3>'+b+'</div>';
 const more=(t,b)=>b?'<details class="more"><summary>'+t+'</summary>'+b+'</details>':'';
 const rb=(l,[w,n],col)=>'<div class="bar"><span>'+l+'<small class="muted"> '+n+'本</small></span><span class="t"><i style="width:'+(n?Math.round(w/n*100):0)+'%;background:'+col+'"></i></span><em>'+(n?Math.round(w/n*100)+'%':'—')+'</em></div>';
 const cw=(arr,map,key)=>{const r=Object.keys(map).map(k=>{const a=arr.filter(p=>p[key]===k);return a.length?rb(map[k],[a.filter(p=>p.w==='me').length,a.length],'var(--clay)'):''}).join('');return r||'<p class="muted" style="margin:0">記録なし</p>'};
 const sqRow=(lab,q,v)=>{const g=grade(q,v);return'<div class="sq"><div class="sqh"><b>'+lab+'</b><span class="gd">'+g[0]+' '+g[1]+'</span></div><div class="mk" style="grid-template-columns:repeat(2,minmax(0,1fr))">'+(v===1?[[f(q.inr),'入った率（'+q.n+'/'+q.att+'本）'],[f(q.win),'得点率'],[q.rn?f(q.s3):'—','3球目以内の得点率'],[f(q.rae),'レシーブで決められた率']]:[[f(q.inr),'ダブルフォルトを避けた率（'+q.n+'/'+q.att+'本）'],[f(q.win),'得点率'],[q.rn?f(q.h4):'—','4球目以内に決められた率'],[f(q.rae),'レシーブで決められた率']]).map(a=>'<div><b>'+a[0]+'</b><span>'+a[1]+'</span></div>').join('')+'</div></div>'};
 let SP=S.P;const svx=v=>{const a=SP.filter(p=>p.srv==='me'&&p.sv===v&&SVC[p.svc]),fk=v===1?'sf1':'sf2',fl={};SP.forEach(p=>{if(p.srv==='me'&&SF[p[fk]])fl[p[fk]]=(fl[p[fk]]||0)+1});const fe=Object.entries(fl).sort((x,y)=>y[1]-x[1]),fp=faultPat(fl);
  const sk=v===1?'st1':'st2',sp=SP.filter(p=>p.srv==='me'&&p[sk]&&(v===1?p.sv!=null:(p.sv===2||p.sv===0))),sl=['over','under'].map(k=>{const b=sp.filter(p=>p[sk]===k);return b.length?(k==='over'?'上から':'下から')+' '+b.length+'本（入った率'+pct(b.filter(p=>p.sv===v).length,b.length)+'%'+(()=>{const r=b.filter(p=>p.sv===v&&p.rally>0);return r.length?(v===1?'・3球目以内の得点率'+pct(r.filter(p=>p.w==='me'&&p.rally<=3).length,r.length):'・4球目以内に決められた率'+pct(r.filter(p=>p.w==='opp'&&(p.how==='nice'||p.fe==='forced')&&p.rally<=4).length,r.length))+'%':''})()+'）':''}).filter(Boolean).join('・');
  if(!a.length&&!fe.length&&!sl)return'';return(sl?'<p class="il"><b>打ち方（上から・下から）</b>'+sl+'</p>':'')+'<p class="il"><b>入ったコース（本数・得点率）</b>'+(a.length?Object.keys(SVC).map(k=>{const b=a.filter(p=>p.svc===k);return b.length?SVC[k]+' '+b.length+'本（'+pct(b.filter(p=>p.w==='me').length,b.length)+'%）':''}).filter(Boolean).join('・'):'記録なし')+'</p><p class="il"><b>'+(v===1?'1本目のミスの種類':'2本目のミスの種類（ダブルフォルト）')+'</b>'+(fe.length?fe.map(([k,n])=>SF[k]+' '+n+'本').join('・')+(fp?(fp.t==='bias'?'　→ <b>偏りあり</b>（'+SF[fp.k]+' '+fp.sh+'%）':fp.t==='spread'?'　→ <b>ばらつきあり</b>':''):''):'記録なし')+'</p>'};
 if(solo){const x=solo;SP=x.sv;
  h+=tipBox(tipsInd(x),'対象：'+x.n+'さんのサーブ '+x.sv.length+'本・レシーブ '+x.rc.length+'本・決めた '+x.dec.length+'本・ミス '+x.mis.length+'本');
  const q1=sqOf(x.sv,1),q2=sqOf(x.sv,2),g1=grade(q1,1),g2=grade(q2,2);
  h+=mkg([[g1[0]+' '+g1[1],'ファーストサーブ'],[g2[0]+' '+g2[1],'セカンドサーブ'],[f(pct(x.rc.filter(p=>p.w==='me').length,x.rc.length)),'レシーブ時の得点率（'+x.rc.length+'本）'],[x.dec.length+' / '+x.mis.length+'本','決めた / ミス']],2)+'<div style="height:14px"></div>';
  if(x.sv.length){
   h+=box('サーブ',sqRow('ファーストサーブ',q1,1)+sqRow('セカンドサーブ',q2,2)+more('くわしい内訳（打ち方・コース・ミスの種類）','<p class="il"><b>ファースト</b></p>'+svx(1)+'<p class="il"><b>セカンド</b></p>'+svx(2)+(()=>{const c=courseSplit(SP);return c?'<p class="il"><b>1本目・2本目 × サイド別のコース（割合）</b></p>'+c:''})())+more('評価の基準','<p class="muted" style="margin:6px 0 0">（仮）ファーストは入った率60%以上かつ3球目以内の得点率35%以上で◎、50%以上・20%以上で○。セカンドはダブルフォルトを避けた率85%以上かつ4球目以内に決められた率15%以下で◎、75%以上・30%以下で○。それ以外は△。ラリー数の記録が8本未満のときは得点率で判定します。打った本数が8本未満のときは「あと○本で評価」と表示し、数字だけ出します。</p>'))}
  if(x.rc.length){const rk=x.rc.filter(p=>p.rally>0).length;
   const rt=rcvTable(x.rc);h+=box('レシーブ',(rt||mkg([[f(pct(x.rc.filter(p=>p.w==='me').length,x.rc.length)),'得点率'],[rk?f(pe(x.rc,4)):'—','レシーブ有効率（4球目以内で得点）'],[x.mis.filter(p=>p.shot==='receive').length+'本','レシーブミス']],3))+more('コース別の得点率',x.rc.some(p=>p.sv===1||p.sv===2)?'<p class="il"><b>ファーストレシーブ</b></p>'+cw(x.rc.filter(p=>p.sv===1),RCVA,'rcv')+'<p class="il"><b>セカンドレシーブ</b></p>'+cw(x.rc.filter(p=>p.sv===2),RCVA,'rcv'):cw(x.rc,RCVA,'rcv')))}
  const hd=x.dec.concat(x.mis).some(p=>p.hand),mk=Math.max(1,...Object.keys(MISS).map(k=>x.mis.filter(p=>p.miss===k).length));
  const top=(arr)=>{const c={};arr.forEach(p=>{if(SHOT[p.shot])c[p.shot]=(c[p.shot]||0)+1});const e=Object.entries(c).sort((a,b)=>b[1]-a[1]);return e.length?e.map(([k,n])=>SHOT[k]+' '+n).join('・'):'—'};
  h+=box('ショットとミス',(x.mis.some(p=>p.fe)?mkg([[x.mis.filter(p=>p.fe==='unforced').length+'本','凡ミス'],[x.mis.filter(p=>p.fe==='forced').length+'本','打たされたミス'],[f(pct(x.mis.filter(p=>p.fe==='unforced').length,x.mis.filter(p=>p.fe).length)),'凡ミス率（分類したミスのうち）']],3)+'<div style="height:10px"></div>':'')+(hd?handTable(x.dec,x.mis):'<p class="il"><b>決めた打ち方</b>'+top(x.dec)+'</p><p class="il"><b>ミスした打ち方</b>'+top(x.mis)+'</p>')+more('ミスの種類（打ち方べつ）'+(x.dec.concat(x.mis).some(p=>p.vh)?'・ボレーの高さ':''),missTable(x.mis)+(x.dec.concat(x.mis).some(p=>p.vh)?'<p class="il"><b>ボレーの高さ（決めた / ミス）</b>'+['low','mid','high'].map(k=>({low:'ローボレー',mid:'ボレー',high:'ハイボレー'})[k]+' '+x.dec.filter(p=>p.vh===k).length+' / '+x.mis.filter(p=>p.vh===k).length).join('・')+'</p>':'')));
  if(x.pos==='front'&&(x.ft||x.lure)){const d=x.dec.filter(p=>p.shot==='volley'||p.shot==='smash').length;h+=box('前衛の働き',mkg([[x.ft+'回','ボレー・スマッシュで触った（'+esc(x.n)+'さん）'],[d+'本','決めた'],[x.ft?pct(d,x.ft)+'%':'—','決定率'],[x.lure+'本','動きで誘ったミス']].concat(x.fh?[[x.fh+'球','ペアがラリー中に打った球（サーブ・レシーブ以外）'],[pct(x.ftr,x.fh)+'%','前衛の関与率（そのうちボレー・スマッシュで触った割合）']]:[]),2)+(x.fh?'<p class="muted" style="margin:8px 0 0">ラリー数から、ペアが打った球の数を計算しています（サーブ側は1・3・5…球目、レシーブ側は2・4・6…球目）。サーブとレシーブはボレー・スマッシュができないので除いています。上級でラリー数を記録したポイントが対象です。</p>':''))}
 }
 else{
  h+=tipBox(tips(S,side==='opp'?null:one,true,det?'pair':'easy'),'対象：'+ms.length+'試合・'+S.P.length+'ポイント（打った人の記録あり '+S.P.filter(p=>p.actor&&p.sv!==0).length+'・ラリー数の記録あり '+S.P.filter(p=>p.rally>0).length+'）');
  const gs=ms.flatMap(m=>replay(m).games.map((g,i)=>({g,s:i%2===0?m.first:oth(m.first)}))).filter(x=>!x.g.final),ho=gs.filter(x=>x.s==='me'),br=gs.filter(x=>x.s==='opp');
  h+=mkg([[f(pct(S.won.length,S.P.length)),'得点率（'+S.won.length+' / '+S.P.length+'点）'],[ho.filter(x=>x.g.w==='me').length+' / '+ho.length,'自分たちのサーブのゲームを取った数'],[br.filter(x=>x.g.w==='me').length+' / '+br.length,'相手のサーブのゲームを取った数'],[S.deuce[0]+' / '+S.deuce[1],'デュースのゲームを取った数']],2)+'<div style="height:14px"></div>';
 if(S.pm&&det){const pm=S.pm,G=(v,g,o,lo)=>v==null?['—','8本未満']:(lo?(v<=g?['◎','良い']:v<=o?['○','ふつう']:['△','課題あり']):(v>=g?['◎','良い']:v>=o?['○','ふつう']:['△','課題あり']));
  const row=(no,l,v,gr,d)=>'<div class="pmr"><span class="pmn">'+no+'</span><span>'+l+(d?'<small>'+esc(d)+'</small>':'')+'</span><b>'+(v==null?'—':v+'%')+'</b><span class="gd">'+gr[0]+' '+gr[1]+'</span></div>';
  const r5=(a,b)=>b>=8?pct(a,b):null,s1=r5(pm.sv.hit,pm.sv.n),s2=r5(pm.rv.hit,pm.rv.n),m1=r5(pm.sv.mis+pm.rv.mis,pm.sv.n+pm.rv.n),iv=r5(...pm.inv),lv=r5(...pm.long),om=r5(...pm.omi),pv=r5(...pm.pr),rv=pm.rc[1]>=3?pct(...pm.rc):null;
  const I2=Object.values(S.ind);let bal=null,bd='2人の記録が必要';if(I2.length===2){const a=I2[0].mis.length,b=I2[1].mis.length;bd=I2[0].n+' '+a+'本 / '+I2[1].n+' '+b+'本';if(a+b>=5)bal=pct(Math.min(a,b),Math.max(a,b))}
  h+='<div class="box" style="margin-bottom:18px"><h3>ペアの成熟度</h3><p class="pmg">攻め</p>'+row('①','前衛の早い仕掛け（自分たちのサーブ・3球目まで）',s1,G(s1,15,8),pm.sv.hit+' / '+pm.sv.n+'本')+row('','前衛の早い仕掛け（相手のサーブ・4球目まで）',s2,G(s2,12,6),pm.rv.hit+' / '+pm.rv.n+'本')+row('②','前衛の早い仕掛けのミス',m1,G(m1,5,10,1),(pm.sv.mis+pm.rv.mis)+'本')+row('③','前衛のポイント関与率',iv,G(iv,25,15),pm.inv[0]+' / '+pm.inv[1]+'点')+
   '<p class="pmg">つなぎ・連携</p>'+row('④','5球目以降のラリーの得点率',lv,G(lv,50,40),pm.long[0]+' / '+pm.long[1]+'本')+row('⑤','ミスのバランス',bal,G(bal,70,50),bd)+row('⑥','お見合い・センターの失点（失点のうち）',om,G(om,3,7,1),pm.omi[0]+'本')+
   '<p class="pmg">勝負どころ</p>'+row('⑦','デュース・ゲームポイントでの得点率',pv,G(pv,50,40),pm.pr[0]+' / '+pm.pr[1]+'本')+row('⑧','3連続失点のあとの1点目を取った率',rv,G(rv,50,33),pm.rc[0]+' / '+pm.rc[1]+'回')+
   '<p class="muted" style="margin:10px 0 0">①〜③の「前衛の仕掛け」は、前衛が決めた点と前衛の動きで誘ったミスをふくみます。ラリー数を記録したポイントが対象で、ダブル後衛の試合は除きます。⑤は少ないほうのミス数÷多いほうのミス数（100%で同じ）。対象が8本未満は評価しません（⑧は3回未満）。◎○△の基準は仮です。</p></div>'}
  if(det&&!S.P.every(p=>!p.rally)){const R=rallyShare(S.P);if(R){const c=(x,y)=>'<td>'+x+'</td><td>'+y+'</td>';h+=box('ラリー中に打った球と前衛の関与','<div class="scroll"><table class="ht rsp"><thead><tr data-keep><th></th><th>このペア</th><th>対戦相手</th></tr></thead><tbody>'+'<tr><th>打った球（全部）</th>'+c(R.me.all+'球',R.opp.all+'球')+'</tr>'+'<tr><th>そのうちサーブ・レシーブ以外</th>'+c(R.me.hit+'球',R.opp.hit+'球')+'</tr>'+'<tr><th>前衛がボレー・スマッシュで触った</th>'+c(R.me.ft+'回',R.opp.ft+'回')+'</tr>'+'<tr><th>前衛の関与率</th>'+c(R.me.rate==null?'—':R.me.rate+'%',R.opp.rate==null?'—':R.opp.rate+'%')+'</tr>'+'</tbody></table></div><p class="muted" style="margin:6px 0 0">ラリー数を記録した'+R.n+'ポイント（ラリー数の合計'+R.tot+'球）が対象。サーブ側は1・3・5…球目、レシーブ側は2・4・6…球目を打つので、ラリー数からそれぞれのペアが打った球の数がわかります。前衛の関与率＝前衛がボレー・スマッシュで触った回数÷サーブ・レシーブ以外で打った球。高いほど前衛が積極的にラリーに関わっています。</p>')}}
  if(!det)h+=box('サーブ',mkg([[f(S.first),'1本目のサーブが入った'],[S.df+'本','ダブルフォルト'],[f(S.srvWin),'自分たちのサーブのときの得点率'],[f(S.rcvWin),'相手のサーブのときの得点率']],2))+'<div class="box hintbox" style="margin-bottom:14px"><p style="margin:0">記録を「<b>ふつう</b>」にすると、だれが決めた・ミスしたかがわかり、選手ごとの分析やペアの成熟度も見られます。試合中の「記録：かんたん」ボタンで切りかえられます。</p></div>';
  const wm=Math.max(1,S.won.length,S.lost.length),dbl=!ms.every(m=>m.singles);
  let ib=bar('決め球',S.niceMe,wm,'var(--clay)')+bar('相手のミス',S.oppMiss,wm,'var(--clay)')+'<p class="il"><b>失点</b></p>'+bar('決められた',S.niceOpp,wm,'var(--opp)')+bar('自分たちのミス',S.myMiss.length,wm,'var(--opp)');
  if(dbl){const pm=Math.max(1,...S.who.front,...S.who.back);ib+=more('前衛・後衛べつ',bar('前衛 決めた',S.who.front[0],pm,'var(--clay)')+bar('前衛 ミス',S.who.front[1],pm,'var(--opp)')+bar('後衛 決めた',S.who.back[0],pm,'var(--clay)')+bar('後衛 ミス',S.who.back[1],pm,'var(--opp)'))}
  if(S.P.some(p=>p.fe)){const atk=S.won.filter(p=>p.how==='nice'||(p.how==='miss'&&p.fe==='forced')).length,uf=S.myMiss.filter(p=>p.fe==='unforced').length,fo=S.myMiss.filter(p=>p.fe==='forced').length;ib+='<p class="il"><b>ミスの分類（上級）</b></p>'+mkg([[atk+'点','攻めの得点（決定打＋相手に打たせたミス）'],[uf+'本','自分たちの凡ミス'],[fo+'本','自分たちの打たされたミス']],3)}
  if(det)h+=box('得点と失点の内訳（'+S.won.length+'点 / '+S.lost.length+'点）',ib);
  const I=Object.entries(S.ind);
  if(I.length&&det)h+=box('選手の比較','<div class="scroll"><table class="ht cmp"><thead><tr><th>選手</th><th>決めた</th><th>ミス</th><th>ファースト</th><th>セカンド</th><th>レシーブ<br>得点率</th></tr></thead><tbody>'+I.map(([k,x])=>'<tr><th><button class="go" data-side="'+side+'" data-pk="'+esc(k)+'">'+esc(x.n)+'</button></th><td>'+x.dec.length+'</td><td>'+x.mis.length+'</td><td>'+grade(sqOf(x.sv,1),1)[0]+'</td><td>'+grade(sqOf(x.sv,2),2)[0]+'</td><td>'+f(pct(x.rc.filter(p=>p.w==='me').length,x.rc.length))+'</td></tr>').join('')+'</tbody></table></div><p class="muted" style="margin:6px 0 0">名前を押すと、その選手のくわしい分析（サーブ・レシーブ・ショット）を開きます。</p>');
  if(S.adv){let ex='';const rk=S.P.filter(p=>p.rally>0).length;
   if(rk)ex+=more('ラリーの長さ',mkg([[f(pct(...S.rShort)),'ラリー2本以下で終わった割合'],[S.rAvg==null?'—':S.rAvg+'本','3本以上続いたときの平均ラリー数']],2)+RB.map((b,i)=>rb(b[2],S.rally[i],'var(--clay)')).join(''));
   if(!one&&Object.values(S.fmMe).some(e=>e[1]))ex+=more('陣形べつの得点率','<p class="il"><b>自分たちの陣形</b></p>'+Object.keys(FM).map(k=>rb(FM[k],S.fmMe[k],'var(--clay)')).join('')+'<p class="il"><b>相手の陣形</b></p>'+Object.keys(FM).map(k=>rb(FM[k],S.fmOpp[k],'var(--opp)')).join(''));
   if(one&&FM[one.fmMe])ex='<p class="il"><b>基本陣形</b>自分たち '+FM[one.fmMe]+' ／ 相手 '+(FM[one.fmOpp]||'—')+'</p>'+ex;
   if(ex)h+=box('展開と陣形',ex)}
  if(one){const r=replay(one);h+='<div class="box flow" style="margin-bottom:14px"><h3>試合の流れ</h3><p class="muted">● '+esc(one.me)+'の得点　● '+esc(one.opp)+'の得点</p>'+r.games.map((g,i)=>'<div class="g"><span>'+(g.final?'ファイナル':'第'+(i+1)+'ゲーム')+'</span><span class="dots">'+g.pts.map(p=>'<i style="background:var(--'+(p.w==='me'?'clay':'opp')+')"></i>').join('')+'</span><b>'+g.me+'-'+g.opp+' '+esc(nm(one,g.w))+'</b></div>').join('')+'</div>';
   if(one.id!=='sample'&&side==='me')h+='<div class="box"><h3>次の練習でやること（Act）</h3><p class="muted">ふりかえりから、次にやることを1つ決めよう。次の試合をはじめるときに表示されます。</p><textarea class="act" id="act" rows="3" placeholder="例：2本目のサーブを毎日20本練習する">'+esc(one.next)+'</textarea></div>'}
 }
 {const i=h.indexOf('<!--T-->');h=h.slice(0,i)+h.slice(i).replace(/相手ペア/g,'対戦相手').replace(/自分たちペア/g,'このペア').replace(/自分たち/g,'このペア')}
 v.innerHTML=h;
 $$('.tabs button,.go').forEach(b=>b.onclick=()=>{side=b.dataset.side;pk=b.dataset.pk||null;if(AGG)AGG.view=pk;renderAna();if(b.classList.contains('go'))$('#v-ana').scrollIntoView()});if($('#pk'))$('#pk').onchange=e=>{viewId=e.target.value;renderAna()};if($('#aggX'))$('#aggX').onclick=()=>{viewId=A[A.length-1].id;side=A[A.length-1].__opp||!A[A.length-1].pl.some(q=>q&&q.id===AGG.pid)?'opp':'me';AGG=null;renderAna();scrollTo(0,0)};if($('#aggP'))$('#aggP').onclick=()=>{AGG=null;go('pl')};$('#csv').onclick=()=>exportCsv(ms);
 const a=$('#act');if(a){let tm;a.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{one.next=a.value.trim();persist(one)},600)}}
}
async function exportCsv(ms){const L={nice:'決め球',miss:'ミス',front:'前衛',back:'後衛',net:'ネット',out:'アウト',left:'左サイドアウト',long:'バックアウト',right:'右サイドアウト',other:'その他',fh:'フォア',bh:'バック',low:'ローボレー',mid:'ボレー',high:'ハイボレー'};
 const rows=[['日付','大会','自分たち（所属）','相手（所属）','ゲーム','得点した側','サーブ側','サーブ','決まり方','打った人','打ち方','ミスの種類','自分たちの陣形','相手の陣形','ラリー数','サーブのコース','レシーブのコース','フォア/バック','ボレーの高さ','サーブした人','レシーブした人','打った人','最後に打った人','前衛の動きで誘ったミス','1本目のミス','2本目のミス','前衛タッチ（自分たち）','前衛タッチ（相手）','お見合い・センター','ミスの分類']];
 ms.forEach(m=>{let gi=0,c={me:0,opp:0};const r=replay(m);r.games.forEach((g,i)=>g.pts.forEach(p=>rows.push(row(m,p,i+1))));const done=r.games.reduce((a,g)=>a+g.pts.length,0);m.points.slice(done).forEach(p=>rows.push(row(m,p,r.games.length+1)))});
 function row(m,p,g){return[m.date,m.evt||'',lab(m.pl,m.me),lab(m.op,m.opp),g,nm(m,p.w),nm(m,p.srv),p.sv===0?'ダブルフォルト':p.sv?p.sv+'本目':'',L[p.how]||'',L[p.who]||'',SHOT[p.shot]||'',L[p.miss]||'',FM[p.fmMe]||'',FM[p.fmOpp]||'',p.rally||'',SVC[p.svc]||'',RCVA[p.rcv]||'',L[p.hand]||'',L[p.vh]||'',m.pl&&p.ps!=null&&m.pl[p.ps]?m.pl[p.ps].n:'',m.pl&&p.pr!=null&&m.pl[p.pr]?m.pl[p.pr].n:'',m.pl&&p.pa!=null&&m.pl[p.pa]?m.pl[p.pa].n:'',actorName(m,p.actor),p.lure?'○':'',SF[p.sf1]||'',SF[p.sf2]||'',p.ftm??'',p.fto??'',p.omi?'○':'',p.fe==='forced'?'打たされたミス':p.fe==='unforced'?'凡ミス':'']}
 const csv='﻿'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 saveFile('softtennis-score.csv',csv,'text/csv').then(ok=>{if(!ok)$('#csv').textContent='保存できませんでした'})}
// ファイルの保存：アプリ版は claude.ai の保存機能、PWA版はブラウザのダウンロード
async function saveFile(name,text,type){if(IS_ART){try{const d=await claude.use('downloads');if(d){await d.save({filename:name,data:text});return true}}catch(e){}try{await navigator.clipboard.writeText(text);toast('ファイルにできなかったので、コピーしました');return true}catch(e){return false}}try{dl(name,text,type);return true}catch(e){return false}}
function dl(name,text,type){const u=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function renderList(){const all=Object.values(M).sort((a,b)=>byOrd(b,a)),v=$('#v-list');
 const bk='<div class="bk"><button id="bkSave">バックアップを保存</button><label class="bkL">バックアップから戻す<input type="file" id="bkLoad" accept=".json,application/json" hidden></label><span class="muted" id="bkMsg">記録はこの端末の中だけにあります。ときどきバックアップしておくと安心です。</span></div>';
 if(!all.length){v.innerHTML='<h2>試合一覧</h2>'+bk+'<p>まだ記録がありません。</p>';bindBk();return}
 v.innerHTML='<h2>試合一覧</h2>'+bk+all.map(m=>{const r=replay(m),res=[r.fin==='me'?'w':r.fin==='opp'?'l':'p',resT(r)];
  return'<div class="mi"><div><b>'+esc(m.me)+' vs '+esc(m.opp)+'</b> <span class="res '+res[0]+'">'+res[1]+'</span><div class="muted">'+esc(m.date)+(m.evt?'・'+esc(m.evt):'')+(()=>{const t=L=>[...new Set((L||[]).map(q=>q.team).filter(Boolean))].join('・');const a=t(m.pl),b=t(m.op);return a||b?'・'+esc(a||'—')+' vs '+esc(b||'—'):''})()+'・'+LVN[lvOf(m)]+'記録・'+m.points.length+'ポイント</div></div><div class="sc">'+r.g.me+' - '+r.g.opp+'</div><div class="acts"><button data-a="rec" data-id="'+esc(m.id)+'">'+(r.fin?'記録を見る':'続きを記録')+'</button><button data-a="ana" data-id="'+esc(m.id)+'">ふりかえり</button><button data-a="info" data-id="'+esc(m.id)+'">情報を直す</button><button class="del" data-a="del" data-id="'+esc(m.id)+'">削除</button></div></div>'}).join('');bindBk()}
function bindBk(){$('#bkSave').onclick=()=>{const d=new Date();saveFile('softtennis-backup-'+d.getFullYear()+(d.getMonth()+1+'').padStart(2,'0')+(d.getDate()+'').padStart(2,'0')+'.json',JSON.stringify({app:'softtennis-note',v:SCHEMA_V,matches:Object.values(M)}),'application/json')};
 $('#bkLoad').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());let n=0;(j.matches||[]).forEach(m=>{if(m&&typeof m.id==='string'&&Array.isArray(m.points)&&(!M[m.id]||(m.updated||0)>(M[m.id].updated||0))){M[m.id]=m;n++;Store.enqueue(m.id,'put')}});Store.migrate();saveLocal();renderList();$('#bkMsg').textContent=n+'試合を読みこみました。'}catch(err){$('#bkMsg').textContent='読みこめませんでした。バックアップのファイルを選んでください。'}}}
$('#v-list').addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const id=b.dataset.id,m=M[id];if(!m)return;
 if(b.dataset.a==='rec'){curId=id;keepSel(m);showSetup=false;saveLocal();go('rec')}
 else if(b.dataset.a==='ana'){viewId=id;go('ana')}
 else if(b.dataset.a==='info'){curId=id;keepSel(m);showSetup=false;saveLocal();go('rec');openInfo()}
 else if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='本当に消す？';setTimeout(()=>{if(b.isConnected){b.classList.remove('sure');b.textContent='削除'}},4000)}
 else{if(curId===id)curId=null;Store.del(id);renderList()}});
addEventListener('beforeprint',()=>{$$('details:not([open])').forEach(d=>{d.open=true;d.dataset.pr='1'})});
addEventListener('afterprint',()=>{$$('details[data-pr]').forEach(d=>{d.open=false;delete d.dataset.pr})});
let infoOpen=false;
function renderInfo(m){const dbl=!m.singles,row=(s,L,i)=>{const q=L[i]||{},k=s+i;return'<div class="prow"><label>'+(dbl?'選手'+(i+1)+'の名前':'選手の名前')+'<input id="iN'+k+'" list="dlN" autocomplete="off" value="'+esc(q.guest&&/^ゲスト\d$/.test(q.n)?'':q.n||'')+'"></label><label>所属（チーム・学校）<input id="iT'+k+'" list="dlT" autocomplete="off" value="'+esc(q.guest?'':q.team||'')+'"></label>'+(dbl?'<label>ポジション<select id="iP'+k+'"><option value="back"'+(q.pos==='back'?' selected':'')+'>後衛</option><option value="front"'+(q.pos==='front'?' selected':'')+'>前衛</option></select></label>':'')+'</div><label class="gst"><input type="checkbox" id="iG'+k+'"'+(q.guest?' checked':'')+'> ゲスト（選手タブに記録を残さない）</label>'};
 const side=(s,L,t)=>'<fieldset class="side"><legend>'+t+'</legend>'+L.map((q,i)=>row(s,L,i)).join('')+'</fieldset>';
 $('#infoBox').innerHTML='<form class="setup" id="infoForm"><h2>試合の情報を直す</h2><div class="two"><label>試合日<input id="iDay" type="date" value="'+esc(dayOf(m))+'"></label><label>大会名・練習名<input id="iEvt" value="'+esc(m.evt||'')+'"></label></div>'
  +side('p',m.pl||[],'記録画面の左側（'+esc(m.me)+'）')+side('o',m.op||[],'記録画面の右側（'+esc(m.opp)+'）')
  +(m.fmt>1?'<label class="f4l"><span><input type="checkbox" id="iF4"'+(m.f4?' checked':'')+'> ファイナルゲームを4ポイント先取にする（特別ルール）</span></label>':'')+'<label>今日の目標（Plan）<textarea id="iGoal" rows="2">'+esc(m.goal||'')+'</textarea></label><label>YouTube動画のURL<input id="iYt" type="url" autocomplete="off" value="'+esc(m.yt||'')+'"></label>'
  +'<p class="muted">名前・所属・ポジション・試合日を直すと、ふりかえりと選手タブにもすぐ反映されます。試合の形式（ゲーム数・シングルスかダブルス）と、サーブの順番は直せません。途中で終わった試合は、記録画面の「試合を終える」を使ってください。</p><div class="row"><button type="button" id="infoCancel">やめる</button><button type="submit" class="btnP">保存する</button></div></form>';
 $('#infoCancel').onclick=()=>{infoOpen=false;$('#infoBox').hidden=true};
 $('#infoForm').onsubmit=e=>{e.preventDefault();const fix=(s,L)=>L.map((q,i)=>{const k=s+i,n=$('#iN'+k).value.trim(),t=$('#iT'+k).value.trim(),g=$('#iG'+k).checked||t==='ゲスト';
   return{...q,id:n&&!g?pid(n,t):null,n:n||(g?'ゲスト'+(i+1):q.guest?q.n.replace(/^ゲスト/,'選手'):q.n||'選手'+(i+1)),team:g?'ゲスト':t,pos:dbl?$('#iP'+k).value:q.pos||null,guest:g||undefined}});
  const was0=lvOf(m)===0&&m.me==='自分たち'&&!m.pl.some(q=>q.id),wasO=lvOf(m)===0&&m.opp==='相手'&&!m.op.some(q=>q.id);
  m.pl=fix('p',m.pl||[]);m.op=fix('o',m.op||[]);m.pl.concat(m.op).forEach(q=>{if(!q.guest)delete q.guest});
  m.me=was0&&!m.pl.some(q=>q.id)?'自分たち':m.pl.map(q=>q.n).join('・');m.opp=wasO&&!m.op.some(q=>q.id)?'相手':m.op.map(q=>q.n).join('・');
  const d=$('#iDay').value;if(d){m.day=d;m.date=dayFmt(d)}m.evt=$('#iEvt').value.trim();m.goal=$('#iGoal').value.trim();m.yt=$('#iYt').value.trim()||null;
  m.points.forEach(p=>{if(p.actor){const L=p.actor[0]==='p'?m.pl:m.op,q=L[+p.actor[1]];p.who=q&&q.pos||null}});if($('#iF4')&&!!m.f4!==$('#iF4').checked){m.f4=$('#iF4').checked;reflow(m,0);m.done=!!replay(m).fin}
  infoOpen=false;$('#infoBox').hidden=true;persist(m);render();toTop()}}
function openInfo(){const m=M[curId];if(!m)return;infoOpen=true;renderInfo(m);$('#infoBox').hidden=false;$('#infoBox').scrollIntoView({block:'start'})}
$('#infoBtn').onclick=openInfo;
$('#endBtn').onclick=()=>{const m=M[curId];if(!m)return;const r=replay(m),lead=r.g.me!==r.g.opp?(r.g.me>r.g.opp?'me':'opp'):r.c.me!==r.c.opp?(r.c.me>r.c.opp?'me':'opp'):null,bx=$('#endBox');bx.innerHTML='<h3 style="margin:0 0 6px">ここで試合を終えますか？</h3><p class="muted" style="margin:0 0 10px">時間切れや特別ルールで、途中で終わったときに使います。いま '+r.g.me+' - '+r.g.opp+'（このゲーム '+r.c.me+' - '+r.c.opp+'）。記録したポイントはそのまま分析に使われます。</p><div class="row" style="flex-wrap:wrap">'+['me','opp'].map(w=>'<button data-end="'+w+'"'+(lead===w?' class="btnP"':'')+'>'+esc(nm(m,w))+'の勝ちで終える</button>').join('')+'<button data-end="draw"'+(lead?'':' class="btnP"')+'>勝敗なしで終える</button><button data-end="">やめる</button></div>';bx.hidden=false;bx.scrollIntoView({block:'center'});$$('#endBox [data-end]').forEach(b=>b.onclick=()=>{bx.hidden=true;if(!b.dataset.end)return;m.endW=b.dataset.end;m.done=true;editIdx=null;sel={};persist(m);renderRec();toTop()})};
function go(t){tab=t;$$('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===t));$('#v-rec').hidden=t!=='rec';$('#v-ana').hidden=t!=='ana';$('#v-list').hidden=t!=='list';$('#v-pl').hidden=t!=='pl';render();scrollTo(0,0)}
let plSel=null,plQ='',plPart='';
function renderPl(){const v=$('#v-pl'),P=playerIndex(),list=Object.values(P),f=x=>x==null?'—':x+'%';
 if(!list.length){v.innerHTML='<h2>選手</h2><p>名前を入れて記録した選手が、ここに表示されます。「ふつう」か「上級」で試合をはじめ、選手の名前と所属を入れてください。</p>';return}
 if(plSel&&!P[plSel])plSel=null;
 if(!plSel){const q=plQ.trim(),fl=list.filter(e=>!q||e.n.includes(q)||(e.team||'').includes(q)).sort((a,b)=>(a.team||'￮').localeCompare(b.team||'￮','ja')||a.n.localeCompare(b.n,'ja')),gr={};fl.forEach(e=>(gr[e.team||'']=gr[e.team||'']||[]).push(e));
  v.innerHTML='<h2>選手</h2><p class="muted">名前と所属で記録した選手の通算成績と、試合ごとの推移を見られます。相手の選手もふくみます。</p><input id="plQ" class="plq" type="search" placeholder="名前・所属でさがす" value="'+esc(plQ)+'">'+(Object.keys(gr).length?Object.entries(gr).map(([t,es])=>'<h3 class="plt">'+esc(t||'所属なし')+'</h3><div class="pll">'+es.map(e=>'<button class="plb" data-k="'+esc(e.k)+'"><b>'+esc(e.n)+'</b><small>'+(e.pos?(e.pos==='front'?'前衛':'後衛')+'・':'')+e.list.length+'試合</small></button>').join('')+'</div>').join(''):'<p>見つかりませんでした。</p>');
  const i=$('#plQ');i.oninput=e=>{plQ=e.target.value;const ps=e.target.selectionStart;renderPl();const j=$('#plQ');j.focus();try{j.setSelectionRange(ps,ps)}catch(err){}};
  $$('.plb').forEach(b=>b.onclick=()=>{plSel=b.dataset.k;plPart='';renderPl();scrollTo(0,0)});return}
 const e=P[plSel],L=e.list,S=stats(L),x=S.ind[plSel],w=L.filter(m=>replay(m).fin==='me').length,l=L.filter(m=>replay(m).fin==='opp').length;
 const g1=grade(sqOf(x.sv,1),1),g2=grade(sqOf(x.sv,2),2);
 let h='<button id="plBack">← 選手一覧</button><h2 style="margin-top:12px">'+esc(e.n)+' <small class="muted">'+[e.team,e.pos?(e.pos==='front'?'前衛':'後衛'):''].filter(Boolean).map(esc).join('・')+'</small></h2><p class="muted">'+L.length+'試合（'+w+'勝'+l+'敗）の通算</p>';
 h+=tipsHtml(tipsInd(x),'対象：'+L.length+'試合の、サーブ '+x.sv.length+'本・レシーブ '+x.rc.length+'本・決めた '+x.dec.length+'本・ミス '+x.mis.length+'本');
 h+='<div class="mk" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:16px">'+[[g1[0]+' '+g1[1],'ファーストサーブ'],[g2[0]+' '+g2[1],'セカンドサーブ'],[f(pct(x.rc.filter(p=>p.w==='me').length,x.rc.length)),'レシーブ時の得点率'],[x.dec.length+' / '+x.mis.length+'本','決めた / ミス']].map(a=>'<div><b>'+a[0]+'</b><span>'+a[1]+'</span></div>').join('')+'</div>';
 const rows=L.map(m=>{const xi=stats([m]).ind[plSel]||{sv:[],rc:[],dec:[],mis:[]},a=sqOf(xi.sv,1),b=sqOf(xi.sv,2),pm=pairStats([m]);return{m,lab:shortDate(dayFmt(dayOf(m))),in1:a.att?a.inr:null,dfa:b.att?b.inr:null,rw:xi.rc.length?pct(xi.rc.filter(p=>p.w==='me').length,xi.rc.length):null,dec:xi.dec.length,mis:xi.mis.length,inv:pm&&pm.inv[1]>=5?pct(...pm.inv):null,lg:pm&&pm.long[1]>=5?pct(...pm.long):null}});
 const parts={};L.forEach(m=>{if(m.singles)return;const q=(m.pl||[]).find(q=>q&&q.id&&q.id!==plSel&&!q.guest);if(q)(parts[q.id]=parts[q.id]||{n:q.n,ids:[]}).ids.push(m.id)});if(plPart&&!parts[plPart])plPart='';
 const PE=Object.entries(parts).sort((a,b)=>b[1].ids.length-a[1].ids.length),PP=plPart?parts[plPart]:null;if(PP)rows.splice(0,rows.length,...rows.filter(r=>PP.ids.includes(r.m.id)));
 if(PE.length)h+='<label class="pf">パートナーでしぼる<select id="plPart"><option value="">全部の試合（'+L.length+'）</option>'+PE.map(([k,v])=>'<option value="'+esc(k)+'"'+(plPart===k?' selected':'')+'>'+esc(v.n)+'と組んだ試合（'+v.ids.length+'）</option>').join('')+'</select></label>'+(PP?'<p class="muted" style="margin:4px 0 0">'+esc(e.n)+'・'+esc(PP.n)+'で組んだ試合だけを表示しています。</p>':'');
 const lb=rows.map(r=>r.lab),C1='var(--clay)',C2='light-dark(#2f5d8a,#7fb0e0)';
 h+='<h3>試合ごとの推移</h3>'+(L.length<2?'<p class="muted">2試合以上記録すると、推移が線でつながります。</p>':'')+'<div class="sparks">'+spark('サーブ',[{n:'1本目が入った率',c:C1,v:rows.map(r=>r.in1)},{n:'ダブルフォルトを避けた率',c:C2,v:rows.map(r=>r.dfa)}],lb,{max:100,unit:'%'})+spark('決めた数とミスの数',[{n:'決めた',c:C1,v:rows.map(r=>r.dec)},{n:'ミス',c:C2,v:rows.map(r=>r.mis)}],lb,{})+spark('レシーブ時の得点率',[{n:'',c:C1,v:rows.map(r=>r.rw)}],lb,{max:100,unit:'%'})+(L.some(m=>!m.singles)?spark('ペアの成熟度（出場した試合）',[{n:'前衛のポイント関与率',c:C1,v:rows.map(r=>r.inv)},{n:'5球目以降の得点率',c:C2,v:rows.map(r=>r.lg)}],lb,{max:100,unit:'%'}):'')+'</div>';
 const acts=L.map((m,i)=>!m.__opp&&m.next?{m,r:actCheck(m,L[i+1])}:null).filter(Boolean);
 if(acts.length)h+='<h3>「次の練習でやること」の判定</h3><ul class="acts">'+acts.map(a=>'<li class="'+(a.r?(a.r.ok===true?'ok':a.r.ok===false?'ng':''):'')+'"><b>'+esc(a.m.date)+'</b> '+(a.r?esc(a.r.t):'「'+esc(a.m.next)+'」→ 次の試合の記録を待っています。')+'</li>').join('')+'</ul>';
 h+='<h3>試合ごとの記録</h3><p class="muted" style="margin:0 0 8px">チェックした試合を合わせて、分析タブと同じ形で分析できます。</p><div class="row" style="margin-bottom:8px"><button id="aggAll" class="btnP">'+(PP?esc(e.n)+'・'+esc(PP.n)+'の試合を合わせて分析（'+rows.length+'試合）':'全部の試合を合わせて分析（'+L.length+'試合）')+'</button><button id="aggSel">チェックした試合を合わせて分析</button></div><div class="scroll"><table class="ht pmt"><thead><tr><th><input type="checkbox" id="aggC" checked aria-label="全部えらぶ"></th><th>試合日</th><th>相手</th><th>結果</th><th>1本目</th><th>決めた</th><th>ミス</th></tr></thead><tbody>'+rows.slice().reverse().map(r=>{const rr=replay(r.m);return'<tr><td><input type="checkbox" class="aggc" value="'+esc(r.m.id)+'" checked aria-label="合わせる"></td><th><button class="goM" data-id="'+esc(r.m.id)+'" data-side="'+(r.m.__opp?'opp':'me')+'">'+esc(r.lab)+'</button><button class="goI" data-id="'+esc(r.m.id)+'" aria-label="試合日などを直す" title="試合日などを直す">✎</button></th><td>'+esc(r.m.opp)+'</td><td>'+resT(rr)+' '+rr.g.me+'-'+rr.g.opp+'</td><td>'+f(r.in1)+'</td><td>'+r.dec+'</td><td>'+r.mis+'</td></tr>'}).join('')+'</tbody></table></div><p class="muted" style="margin:6px 0 0">試合日を押すと、その試合でのこの選手の分析を開きます。「✎」で試合日や名前を直せます（前からの記録は、アプリに登録した日が試合日になっています）。</p>';
 v.innerHTML=h;$('#plBack').onclick=()=>{plSel=null;renderPl();scrollTo(0,0)};
 $$('.goM').forEach(b=>b.onclick=()=>{AGG=null;viewId=b.dataset.id;side=b.dataset.side;pk=plSel;go('ana')});
 $$('.goI').forEach(b=>b.onclick=()=>{curId=b.dataset.id;keepSel(M[curId]);showSetup=false;saveLocal();go('rec');openInfo()});
 $('#aggC').onchange=e=>$$('.aggc').forEach(c=>c.checked=e.target.checked);
 const ag=ids=>{if(!ids.length){$('#aggSel').textContent='試合を1つ以上チェックしてください';return}AGG={pid:plSel,n:e.n,ids};if(PP&&ids.every(i=>PP.ids.includes(i))){AGG.pair=plPart;AGG.pn=PP.n}go('ana')};
 $('#aggAll').onclick=()=>ag(rows.map(r=>r.m.id));if($('#plPart'))$('#plPart').onchange=ev=>{plPart=ev.target.value;renderPl()};$('#aggSel').onclick=()=>ag($$('.aggc').filter(c=>c.checked).map(c=>c.value))}
function render(){if(tab==='rec')renderRec();else if(tab==='ana')renderAna();else if(tab==='pl')renderPl();else renderList()}
