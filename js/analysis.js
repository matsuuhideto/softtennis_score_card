/* ソフトテニス スコアノート — analysis.js（計算と分析コメント）
   成績の集計・評価・コメントの判定。画面（DOM）にはふれないので、テストで単体で動かせる。
   画面の状態（side・M など）は ui.js / store.js で決まり、実行時に参照する。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */
function knownPlayers(){const o={};Object.values(M).sort((a,b)=>a.created-b.created).forEach(m=>[m.pl,m.op].forEach(L=>(L||[]).forEach(q=>{if(q&&q.id)o[q.id]={...q}})));return Object.values(o)}
const bar=(l,v,max,col,unit)=>'<div class="bar"><span>'+l+'</span><span class="t"><i style="width:'+(max?Math.round(v/max*100):0)+'%;background:'+col+'"></i></span><em>'+v+(unit||'')+'</em></div>';
function missTable(mis){const ks=Object.keys(MISS).filter(k=>k!=='out'||mis.some(p=>p.miss==='out')),rows=[['レシーブ',p=>p.shot==='receive'],['<b>ストローク</b>',p=>STK.includes(p.shot)],['└ シュート',p=>p.shot==='stroke'],['└ 中ロブ',p=>p.shot==='midlob'],['└ ロブ',p=>p.shot==='lob'],['ボレー',p=>p.shot==='volley'],['スマッシュ',p=>p.shot==='smash'],['打ち方なし',p=>!p.shot]];
 const M=mis.filter(p=>p.shot!=='serve'),d=rows.map(([l,f])=>{const a=M.filter(f);return[l,...ks.map(k=>a.filter(p=>p.miss===k).length),a.filter(p=>!MISS[p.miss]).length,a.length]}).filter((r,i)=>r[r.length-1]||i===1);
 if(!M.length)return'<p class="muted" style="margin:0">ミスの記録はありません。</p>';const mx=Math.max(1,...d.filter(r=>!/合計/.test(r[0])).flatMap(r=>r.slice(1,ks.length+1)));
 const td=v=>'<td style="background:color-mix(in srgb,var(--opp) '+Math.round(v/mx*55)+'%,transparent)">'+(v||'')+'</td>';
 const tot=['<b>合計</b>',...ks.map(k=>M.filter(p=>p.miss===k).length),M.filter(p=>!MISS[p.miss]).length,M.length];
 return'<div class="scroll"><table class="ht mtb"><thead><tr><th>打ち方</th>'+ks.map(k=>'<th>'+({net:'ネット',left:'左',long:'バック',right:'右',other:'他',out:'アウト'}[k]||MISS[k])+'</th>').join('')+'<th>なし</th><th>計</th></tr></thead><tbody>'+d.concat([tot]).map(r=>'<tr><th>'+r[0]+'</th>'+r.slice(1,-1).map(td).join('')+'<td><b>'+r[r.length-1]+'</b></td></tr>').join('')+'</tbody></table></div><p class="muted" style="margin:6px 0 0">左＝左サイドアウト、右＝右サイドアウト（打った人から見た向き）、バック＝バックアウト、なし＝ミスの種類を入れていないもの。サーブのミス（ダブルフォルト）はサーブの欄で見られます。</p>'}
function hitsOf(p,side){if(!(p.rally>0))return 0;const n=p.rally,h=p.srv===side?Math.ceil(n/2):Math.floor(n/2);return Math.max(0,h-1)}
function rallyShare(P){const a=P.filter(p=>p.rally>0);if(!a.length)return null;const o={n:a.length,tot:a.reduce((x,p)=>x+p.rally,0)};
 ['me','opp'].forEach(sd=>{const k=sd==='me'?'ftm':'fto';o[sd]={all:a.reduce((x,p)=>x+(p.srv===sd?Math.ceil(p.rally/2):Math.floor(p.rally/2)),0),hit:a.reduce((x,p)=>x+hitsOf(p,sd),0),ft:a.reduce((x,p)=>x+(p[k]||0),0)};o[sd].rate=pct(o[sd].ft,o[sd].hit)});return o}
function handTable(dec,mis){const all=dec.concat(mis),rows=[];
 for(const s in SHOT){if(s==='serve')continue;if(s==='stroke')rows.push(['<b>ストローク（合計）</b>',p=>STK.includes(p.shot)]);rows.push([(STK.includes(s)?'└ ':'')+SHOT[s],p=>p.shot===s]);if(s==='volley')[['low','└ ローボレー'],['mid','└ ボレー（ふつう）'],['high','└ ハイボレー']].forEach(([v,l])=>{if(all.some(p=>p.shot==='volley'&&p.vh===v))rows.push([l,p=>p.shot==='volley'&&p.vh===v])})}
 const c=(arr,f,hd)=>arr.filter(p=>f(p)&&p.hand===hd).length;
 const d=rows.map(([l,f])=>[l,c(dec,f,'fh'),c(mis,f,'fh'),c(dec,f,'bh'),c(mis,f,'bh'),all.filter(p=>f(p)&&!p.hand).length]);
 const mx=Math.max(1,...d.flatMap(r=>r.slice(1,5)));
 const td=(v,k)=>'<td style="background:color-mix(in srgb,var(--'+k+') '+Math.round(v/mx*55)+'%,transparent)">'+v+'</td>';
 return'<div class="scroll"><table class="ht"><thead><tr><th>打ち方</th><th>フォア<br>決めた</th><th>フォア<br>ミス</th><th>バック<br>決めた</th><th>バック<br>ミス</th></tr></thead><tbody>'+d.map(r=>'<tr><th>'+r[0]+'</th>'+td(r[1],'clay')+td(r[2],'opp')+td(r[3],'clay')+td(r[4],'opp')+'</tr>').join('')+'</tbody></table></div>'+(d.some(r=>r[5])?'<p class="muted" style="margin:6px 0 0">フォア・バック未入力：'+d.reduce((a,r)=>a+r[5],0)+'本</p>':'')}
const SQT={1:{g:[60,10],o:[50,20]},2:{g:[50,15],o:[40,25]}};
function sqOf(arr,v){const my=arr.filter(p=>p.srv==='me'),a=my.filter(p=>p.sv===v),ra=a.filter(p=>p.w==='opp'&&p.how==='nice'&&p.shot==='receive').length,rk=a.filter(p=>p.rally>0),att=v===1?my.filter(p=>p.sv!=null).length:my.filter(p=>p.sv===2||p.sv===0).length;
 return{v,n:a.length,att,inr:pct(a.length,att),win:pct(a.filter(p=>p.w==='me').length,a.length),rae:pct(ra,a.length),ra,rn:rk.length,s3:pct(rk.filter(p=>p.w==='me'&&p.rally<=3).length,rk.length),h4:pct(rk.filter(p=>p.w==='opp'&&(p.how==='nice'||p.fe==='forced')&&p.rally<=4).length,rk.length),eff:pct(rk.filter(p=>p.w==='me'&&p.rally<=3).length,rk.length)}}
const pe=(arr,k)=>{const a=arr.filter(p=>p.rally>0);return pct(a.filter(p=>p.w==='me'&&p.rally<=k).length,a.length)};
function faultPat(c){const n=Object.values(c).reduce((a,b)=>a+b,0);if(n<8)return null;const e=Object.entries(c).sort((a,b)=>b[1]-a[1]);if(e[0][1]/n>=.6)return{t:'bias',k:e[0][0],sh:pct(e[0][1],n),n};if(e.length>=3&&e[0][1]/n<.5)return{t:'spread',n};return{t:'mid',n}}
const FADV={long:'オーバーが多いのは、打点が後ろになっている、または頭が前に突っ込んでいる可能性があります。',net:'ネットが多いのは、打点が前すぎる可能性があります。',side:'サイドアウトが多いのは、体やラケット面の向きがずれている可能性があります。',center:'センター側へのアウトが多いのは、体やラケット面の向きがずれている可能性があります。',foot:'フットフォルトが多いので、立ち位置と踏み込みを確認しよう。',other:''};
const CSC={center:'var(--clay)',body:'var(--ball)',wide:'light-dark(#2f5d8a,#3a6a98)'};
function courseSplit(pts){const rows=[[1,'R','ファースト・右サイド'],[1,'L','ファースト・左サイド'],[2,'R','セカンド・右サイド'],[2,'L','セカンド・左サイド']];
 const out=rows.map(([v,sd,l])=>{const a=pts.filter(p=>p.srv==='me'&&p.sv===v&&p.ss===sd&&SVC[p.svc]);if(!a.length)return'';const sg=Object.keys(SVC).map(k=>{const n=a.filter(p=>p.svc===k).length,w=pct(n,a.length);return n?'<i class="'+(k==='body'?'b':'')+'" style="width:'+w+'%;background:'+CSC[k]+'" title="'+SVC[k]+' '+n+'本">'+(w>=14?w+'%':'')+'</i>':''}).join('');return'<div class="cs"><div>'+l+' <small class="muted">'+a.length+'本</small></div><div class="csb">'+sg+'</div></div>'}).join('');
 return out?'<div class="lg">'+Object.keys(SVC).map(k=>'<span><i style="background:'+CSC[k]+'"></i>'+SVC[k]+'</span>').join('')+'</div>'+out+'<p class="muted" style="margin:4px 0 0">右サイド＝各ゲームの1・3・5…本目、左サイド＝2・4・6…本目のサーブ。黄色のボディが多いのは要注意。</p>':''}
function grade(q,v){if(!q.att)return['—','記録なし'];if(q.att<5)return['—','あと'+(8-q.att)+'本で評価'];if(q.att<8){const g=grade({...q,att:8},v);return g[0]==='◎'?g:['—','あと'+(8-q.att)+'本で評価']}const r=q.rn>=8;
 if(v===1){if(q.inr>=60&&(r?q.s3>=35:q.win>=60))return['◎','良い'];if(q.inr>=50&&(r?q.s3>=20:q.win>=45))return['○','ふつう'];return['△','課題あり']}
 if(q.inr>=85&&(r?q.h4<=15:q.win>=50))return['◎','良い'];if(q.inr>=75&&(r?q.h4<=30:q.win>=40))return['○','ふつう'];return['△','課題あり']}
function pressure(m){const n=Math.ceil(m.fmt/2);let g={me:0,opp:0},c={me:0,opp:0},fin=null;const o=[],isF=()=>!m.nf&&g.me===n-1&&g.opp===n-1;
 for(const p of m.points){if(fin){o.push(false);continue}const t=isF()?7:4;o.push((c.me>=t-1&&c.opp>=t-1)||['me','opp'].some(s=>c[s]+1>=t&&c[s]+1-c[oth(s)]>=2));c[p.w]++;if(c[p.w]>=t&&c[p.w]-c[oth(p.w)]>=2){g[p.w]++;c={me:0,opp:0};if(g[p.w]>=n)fin=p.w}}return o}
function pairStats(ms){const D=ms.filter(m=>!m.singles);if(!D.length)return null;const fP=D.filter(m=>m.fmMe!=='dback').flatMap(m=>m.points),fr=p=>p.pa!=null&&p.who==='front';
 const early=p=>p.rally>0&&(p.srv==='me'?p.rally<=3:p.rally<=4),hit=p=>p.w==='me'&&((p.how==='nice'&&fr(p))||p.lure),fm=p=>p.w==='opp'&&p.how==='miss'&&fr(p);
 const side=sv=>{const a=fP.filter(p=>p.srv===sv&&p.rally>0);return{n:a.length,hit:a.filter(p=>early(p)&&hit(p)).length,mis:a.filter(p=>early(p)&&fm(p)).length}};
 const DP=D.flatMap(m=>m.points),lost=DP.filter(p=>p.w==='opp'),lg=DP.filter(p=>p.rally>=5);let pr=[0,0],rc=[0,0];
 D.forEach(m=>{const im=pressure(m);m.points.forEach((p,j)=>{if(im[j]){pr[1]++;if(p.w==='me')pr[0]++}});let run=0,pend=false;m.points.forEach(p=>{if(pend){rc[1]++;if(p.w==='me')rc[0]++;pend=false}if(p.w==='opp'){run++;if(run===3)pend=true}else run=0})});
 return{D:D.length,sv:side('me'),rv:side('opp'),inv:[fP.filter(hit).length,fP.filter(p=>p.w==='me').length],long:[lg.filter(p=>p.w==='me').length,lg.length],omi:[lost.filter(p=>p.omi).length,lost.length],pr,rc}}
function stats(ms){const P=ms.flatMap(m=>{const sd=sides(m);return m.points.map((p,j)=>({...p,...(m.fmMe?{fmMe:m.fmMe,fmOpp:m.fmOpp}:{}),ss:p.ss||sd[j]}))});const S={P,ms};
 const my=P.filter(p=>p.srv==='me'),op=P.filter(p=>p.srv==='opp'),k=my.filter(p=>p.sv!=null);
 S.first=pct(k.filter(p=>p.sv===1).length,k.length);S.df=my.filter(p=>p.sv===0).length;
 S.srvWin=pct(my.filter(p=>p.w==='me').length,my.length);S.rcvWin=pct(op.filter(p=>p.w==='me').length,op.length);
 S.sq1=sqOf(P,1);S.sq2=sqOf(P,2);const ef=(sv,k)=>{const a=P.filter(p=>p.srv===sv&&p.rally>0);return[a.filter(p=>p.w==='me'&&p.rally<=k).length,a.length]};S.sEff=ef('me',3);S.rEff=ef('opp',4);S.won=P.filter(p=>p.w==='me');S.lost=P.filter(p=>p.w==='opp');
 S.niceMe=S.won.filter(p=>p.how==='nice').length;S.oppMiss=S.won.filter(p=>p.how==='miss').length;
 S.niceOpp=S.lost.filter(p=>p.how==='nice').length;S.myMiss=S.lost.filter(p=>p.how==='miss');
 const mine=S.won.filter(p=>p.how==='nice');
 S.who={front:[mine.filter(p=>p.who==='front'&&p.pa!==null).length,S.myMiss.filter(p=>p.who==='front'&&p.pa!==null).length],back:[mine.filter(p=>p.who==='back'&&p.pa!==null).length,S.myMiss.filter(p=>p.who==='back'&&p.pa!==null).length]};
 S.shotWin={},S.shotMiss={};for(const s in SHOT){S.shotWin[s]=mine.filter(p=>p.shot===s).length;S.shotMiss[s]=S.myMiss.filter(p=>p.shot===s).length}
 S.net=S.myMiss.filter(p=>p.miss==='net').length;S.out=S.myMiss.filter(p=>['out','left','long','right'].includes(p.miss)).length;
 S.missK={};for(const k in MISS)S.missK[k]=S.myMiss.filter(p=>p.miss===k).length;
 const rate=f=>{const a=P.filter(f);return[a.filter(p=>p.w==='me').length,a.length]};
 S.adv=P.some(p=>p.fmMe||p.fmOpp||p.rally||p.svc||p.rcv||p.vh);
 S.fmMe={};S.fmOpp={};for(const k in FM){S.fmMe[k]=rate(p=>p.fmMe===k);S.fmOpp[k]=rate(p=>p.fmOpp===k)}
 S.rally=RB.map(([a,b])=>rate(p=>p.rally>=a&&p.rally<=b));
 const rk=P.filter(p=>p.rally>0),r3=rk.filter(p=>p.rally>=3);S.rShort=[rk.filter(p=>p.rally<=2).length,rk.length];S.r3n=r3.length;S.rAvg=r3.length?Math.round(r3.reduce((a,p)=>a+p.rally,0)/r3.length*10)/10:null;
 S.svc={};for(const k in SVC)S.svc[k]=rate(p=>p.srv==='me'&&p.svc===k);
 S.rcv={};for(const k in RCVA)S.rcv[k]=rate(p=>p.srv==='opp'&&p.rcv===k);
 const wm2=(k,v)=>[mine.filter(p=>p[k]===v).length,S.myMiss.filter(p=>p[k]===v).length];
 S.hand={fh:wm2('hand','fh'),bh:wm2('hand','bh')};S.vh={low:wm2('vh','low'),mid:wm2('vh','mid'),high:wm2('vh','high')};
 const gs=ms.flatMap(m=>replay(m).games).filter(g=>g.deuce);S.deuce=[gs.filter(g=>g.w==='me').length,gs.length];
 S.ind={};ms.forEach(m=>{if(!m.pl)return;const g=i=>{const q=m.pl[i],k=q.id||(q.team===undefined?'name:'+q.n:m.id+':'+i);return S.ind[k]||(S.ind[k]={n:q.n,team:q.team||'',pos:q.pos,sv:[],rc:[],dec:[],mis:[],ft:0,lure:0,fh:0,ftr:0})};const fi=m.pl.filter(q=>q.pos==='front').length===1?m.pl.findIndex(q=>q.pos==='front'):-1;
  const sd=sides(m);m.points.forEach((p0,j)=>{const p={...p0,ss:p0.ss||sd[j]};if(fi>=0){if(p.ftm)g(fi).ft+=p.ftm;if(p.rally>0){g(fi).fh+=hitsOf(p,'me');g(fi).ftr+=p.ftm||0}if(p.w==='me'&&p.lure)g(fi).lure++}if(p.ps!=null)g(p.ps).sv.push(p);if(p.pr!=null)g(p.pr).rc.push(p);
   if(p.pa!=null&&m.pl[p.pa]){if(p.w==='me'&&p.how==='nice')g(p.pa).dec.push(p);if(p.w==='opp'&&p.how==='miss')g(p.pa).mis.push(p)}
   else if(p.sv===0&&p.srv==='me'&&p.ps!=null)g(p.ps).mis.push(p)})});
 S.pm=pairStats(ms);
 return S}
function flow(m){const n=Math.ceil(m.fmt/2),G=replay(m).games.length,B=Math.ceil(G/2);let g={me:0,opp:0},c={me:0,opp:0},fin=null,run=0,runs=0,gpMiss=0,hadGP=false,dfImp=0,final=null,fsc=null;const halves=[[0,0],[0,0]];
 const isF=()=>!m.nf&&g.me===n-1&&g.opp===n-1;
 for(const p of m.points){if(fin)break;const f=isF(),t=f?(m.f4?4:7):4;
  const imp=(c.me>=t-1&&c.opp>=t-1)||['me','opp'].some(s=>c[s]+1>=t&&c[s]+1-c[oth(s)]>=2);
  if(c.me+1>=t&&c.me+1-c.opp>=2)hadGP=true;
  if(imp&&p.sv===0&&p.srv==='me')dfImp++;
  const hf=(g.me+g.opp)<B?0:1;halves[hf][1]++;if(p.w==='me')halves[hf][0]++;
  if(p.w==='opp'){run++;if(run===4)runs++}else run=0;
  c[p.w]++;
  if(c[p.w]>=t&&c[p.w]-c[oth(p.w)]>=2){if(p.w==='opp'&&hadGP)gpMiss++;g[p.w]++;if(f){final=p.w;fsc=c.me+'-'+c.opp}c={me:0,opp:0};hadGP=false;if(g[p.w]>=n)fin=p.w}}
 return{runs,gpMiss,dfImp,halves,final,fsc}}
function metricOf(g,S){const P=S.P,sec=P.filter(p=>p.srv==='me'&&(p.sv===2||p.sv===0)),mm=S.myMiss.length;let l,v,u='%',lower=false,n=null,c=null;
 if(/ダブルフォルト|DF/.test(g)){l='ダブルフォルト率（2本目のうち）';n=sec.length;c=S.df;v=pct(c,n);lower=true}
 else if(/レシーブ/.test(g)&&/ミス/.test(g)){const rn=P.filter(p=>p.srv==='opp'&&(p.sv===1||p.sv===2)).length;l='レシーブミス率';n=rn;c=S.myMiss.filter(p=>p.shot==='receive').length;v=pct(c,n);lower=true}
 else if(/凡ミス/.test(g)){l='ミスのうち凡ミスの割合';n=mm;c=S.myMiss.filter(p=>p.fe==='unforced').length;v=pct(c,n);lower=true}
 else if(/ネット/.test(g)){l='ミスのうちネットの割合';n=mm;c=S.net;v=pct(c,n);lower=true}
 else if(/レシーブ/.test(g)){l='レシーブ時の得点率';n=P.filter(p=>p.srv==='opp').length;v=S.rcvWin}
 else if(/セカンド|2本目/.test(g)){l='セカンドサーブの成功率';n=sec.length;v=pct(sec.filter(p=>p.sv===2).length,n)}
 else if(/ファースト|1本目|サーブ/.test(g)){l='1本目のサーブ';n=S.sq1.att;v=S.first}
 else if(/ミス/.test(g)){l='自分たちのミスで終わったポイントの割合';n=P.length;c=mm;v=pct(c,n);lower=true}
 else return null;
 return{l,v,u,lower,n,c}}
function goalCheck(g,S){const mt=g.match(/(\d+(?:\.\d+)?)\s*(割|%|％)/)||g.match(/(\d+)\s*(本)(?!目)/),num=mt?(mt[2]==='割'?+mt[1]*10:+mt[1]):null,unit=mt?(mt[2]==='本'?'本':'%'):null;
 const q=metricOf(g,S);if(!q)return null;let{l,v,u,lower}=q;if(unit==='本'&&q.c!=null){l=l.replace(/率.*$|の割合$/,'').replace('ミスのうち','')+'の本数';v=q.c;u='本'}
 if(v==null)return'目標「'+g+'」→ '+l+'のデータがまだありません。';
 let s='目標「'+g+'」→ '+l+' '+v+u+'。';
 if(num!=null&&unit===u){const ok=lower?v<=num:v>=num;s+=ok?'目標達成！':(lower?'目標より'+Math.abs(Math.round((v-num)*10)/10)+u+'多い。':'目標まであと'+Math.abs(Math.round((num-v)*10)/10)+u+'。')}
 return s}
function actCheck(prev,cur){if(!prev||!prev.next)return null;const a=metricOf(prev.next,stats([prev])),b=metricOf(prev.next,stats([cur]));
 if(!a)return{t:'「'+prev.next+'」→ 数字で判定できる言葉（サーブ・2本目・レシーブ・ダブルフォルト・凡ミス・ネット・ミスなど）が入っていないため、自動判定できません。',ok:null};
 if(a.v==null||b.v==null||a.n<8||b.n<8)return{t:'「'+prev.next+'」→ '+a.l+'の対象が8本未満のため判定できません。',ok:null};
 const d=Math.round((b.v-a.v)*10)/10,better=a.lower?d<0:d>0;return{t:'「'+prev.next+'」→ '+a.l+' '+a.v+a.u+' → '+b.v+b.u+'（'+(d===0?'変わらず':better?'良くなった！':'まだ改善が必要')+'）',ok:d===0?null:better}}
function rcvSplit(arr,v){const a=arr.filter(p=>p.srv==='opp'&&p.sv===v),L=a.filter(p=>p.w==='opp'),W=a.filter(p=>p.w==='me'),ours=p=>p.actor&&p.actor[0]==='p',theirs=p=>p.actor&&p.actor[0]==='o';
 const ace=L.filter(p=>p.how==='nice'&&p.shot==='serve').length,rm=L.filter(p=>p.how==='miss'&&p.shot==='receive'&&ours(p)).length,rk=a.filter(p=>p.rally>0),k3=f=>L.filter(p=>p.rally===3&&p.how==='nice'&&theirs(p)&&f(p)).length;
 const cr=a.filter(p=>RCVA[p.rcv]);return{n:a.length,win:W.length,ace,rm,fail:ace+rm,ok:a.length-ace-rm,rk:rk.length,f3:k3(p=>p.who==='front'),b3:k3(p=>p.who!=='front'),dbl:a.some(p=>p.who),ra:W.filter(p=>p.how==='nice'&&p.shot==='receive'&&ours(p)).length,cr:cr.length,bh:cr.filter(p=>p.rcv==='bb'||p.rcv==='fb').length,e4:rk.filter(p=>p.w==='me'&&p.rally<=4).length}}
function rcvTips(arr,T){const A=rcvSplit(arr,1),B=rcvSplit(arr,2),F='ファーストレシーブ：',S2='セカンドレシーブ：';
 if(A.n>=8){const fr=pct(A.fail,A.n);if(fr>=20)T(3,'rf1',F+'レシーブ成功率が'+pct(A.ok,A.n)+'%（'+A.ok+'/'+A.n+'本。サービスエース'+A.ace+'本・レシーブミス'+A.rm+'本）。まずは確実に返すことを最優先に。')}
 if(A.rk>=8){const f3=pct(A.f3,A.rk),b3=pct(A.b3,A.rk);
  if(A.dbl&&f3>=15)T(3,'rf2',F+'3球目を相手前衛からしのいだ率が'+pct(A.rk-A.f3,A.rk)+'%（'+(A.rk-A.f3)+'/'+A.rk+'本）。前衛につかまらないよう、後衛へ深く返すかロブでかわそう。');
  if(b3>=15)T(2,'rf3',F+'3球目を'+(A.dbl?'相手後衛':'相手')+'からしのいだ率が'+pct(A.rk-A.b3,A.rk)+'%（'+(A.rk-A.b3)+'/'+A.rk+'本）。レシーブが浅く甘くなっています。深く返そう。')}
 if(A.ra)T(1,'',F+'レシーブエースが'+A.ra+'本。ファーストを攻め返せています。');
 if(A.cr>=5&&A.bh/A.cr>=.2)T(1,'',F+'バックハンドストロークを打たせた率が'+pct(A.bh,A.cr)+'%（'+A.bh+'/'+A.cr+'本）。相手のバック側をしっかり突けています。');
 if(A.n>=5&&pct(A.fail,A.n)<=10&&(A.rk<5||pct(A.f3+A.b3,A.rk)<=10))T(1,'',F+'レシーブ成功率'+pct(A.ok,A.n)+'%'+(A.rk>=5?'、3球目をしのいだ率'+pct(A.rk-A.f3-A.b3,A.rk)+'%':'')+'。ファーストへのレシーブは安定しています。');
 if(B.rk>=5){const e=pct(B.e4,B.rk);if(e<25&&B.rk>=8)T(3,'rs1',S2+'4球目以内に得点した率が'+e+'%（'+B.e4+'/'+B.rk+'本）。セカンドはチャンス。前衛アタックや厳しいコースで攻めよう。');else if(e>=35)T(1,'',S2+'4球目以内に得点した率が'+e+'%（'+B.e4+'/'+B.rk+'本）。セカンドへのレシーブから攻めきれています。')}
 if(B.n>=8){const m=pct(B.rm,B.n),w=pct(B.win,B.n);if(m>=25)T(2,'rs2',S2+'レシーブミスが'+m+'%（'+B.rm+'/'+B.n+'本）。攻めるのはOK。コースをねらいつつ、ネットとアウトを減らそう。');
  if(B.rk<8&&w<45)T(2,'rs3',S2+'得点率が'+w+'%（'+B.win+'/'+B.n+'本）。セカンドへのレシーブから攻めの形を作ろう。');
}
 if(B.ra)T(1,'',S2+'レシーブエースが'+B.ra+'本。セカンドをしっかり攻められています。')}
function rcvTable(arr){const A=rcvSplit(arr,1),B=rcvSplit(arr,2);if(!A.n&&!B.n)return'';const d=A.dbl||B.dbl,q=(a,b)=>b?pct(a,b)+'%<small class="muted"> '+a+'/'+b+'</small>':'—';
 const rows=[['レシーブした数',x=>x.n+'本'],['得点率',x=>q(x.win,x.n)],['レシーブ成功率<small>サービスエース・レシーブミス以外</small>',x=>q(x.ok,x.n)],...(d?[['3球目を相手前衛からしのいだ率',x=>q(x.rk-x.f3,x.rk)]]:[]),[d?'3球目を相手後衛からしのいだ率':'3球目をしのいだ率',x=>q(x.rk-x.b3,x.rk)],['レシーブエース',x=>x.ra+'本'],['バックハンドストロークを打たせた率<small>後衛バック・前衛バックへのレシーブ</small>',x=>q(x.bh,x.cr)],['4球目以内に得点した率',x=>q(x.e4,x.rk)]];
 return'<p class="il"><b>相手のファースト・セカンド別</b></p><div class="scroll"><table class="ht rsp"><thead><tr data-keep><th></th><th>ファースト<br>レシーブ</th><th>セカンド<br>レシーブ</th></tr></thead><tbody>'+rows.map(([l,g])=>'<tr><th>'+l+'</th><td>'+g(A)+'</td><td>'+g(B)+'</td></tr>').join('')+'</tbody></table></div><p class="muted" style="margin:6px 0 0">ファーストへのレシーブは「返す→3球目をしのぐ」が目標、セカンドへのレシーブは「4球目以内に得点」が目標です。3球目・4球目の数字は上級でラリー数を記録すると出ます。バックハンドストロークを打たせた率はレシーブのコースを記録すると出ます（相手の後衛・前衛どちらでも数えます）。</p>'}
const DUP=[[/^ファーストサーブ.*と高いのに/,/^ファーストサーブは課題あり/,/^1本目のサーブが入ったのは/],[/^ファーストサーブは良い状態/,/^1本目のサーブは.*安定/],
 [/^大事な場面.*ダブルフォルト/,/^セカンドサーブ.*と高いのに/,/^セカンドサーブは課題あり/,/^ダブルフォルトが/],
 [/と高いのに.*ボディに/,/^サーブのコースが「.*かたよっていますが/,/^サーブがボディに/,/^ファーストサーブのコースが「/],
 [/^ファーストレシーブ：レシーブ成功率が/,/^ファーストレシーブ：3球目を相手前衛から/,/^ファーストレシーブ：3球目を相手(後衛)?から/],[/^セカンドレシーブ：4球目以内.*攻めよう/,/^セカンドレシーブ：レシーブミス/,/^セカンドレシーブ：得点率/],
 [/^(ファースト|セカンド)レシーブ：.*(最優先|かわそう|深く返そう|攻めよう|減らそう|作ろう)/,/^レシーブは「.*効果的/,/^レシーブのコースが「.*かたよっていますが/,/^レシーブ有効率.*工夫/,/^(相手サーブのとき|レシーブのとき)の得点率が/,/^レシーブミスが/],[/^レシーブは「.*得意コース/,/^レシーブ有効率.*主導権/,/^ツイストの得点率/],
 [/が凡ミス（|^凡ミスがミスの/,/の2倍以上。まずは安定感/],
 [/^ボレー・スマッシュの決定率は.*見きわめ/,/決め球の「.*」は差し引き-/,/^スマッシュのミスが/,/^前衛のミス（/,/^ボレー・スマッシュのミス（/],[/^ボレー・スマッシュの決定率は.*決めきれ/,/決め球の「.*」は差し引き\+/],
 [/「シュート」で終わったポイントの.*がミス/,/^後衛のミスの.*ストローク/,/^ミスの.*%がストローク/]];
function dedup(t){let o=t;DUP.forEach(g=>{const ix=x=>g.findIndex(r=>r.test(x.x));const hit=o.filter(x=>ix(x)>=0);if(hit.length<2)return;const best=Math.min(...hit.map(ix));o=o.filter(x=>{const i=ix(x);return i<0||i===best})});return o}
const PAIRK=new Set(['r13','r14+','r16','r17','r22','r23','r26','r27','r30','r31','r32','r33','r34','r34+','r35','r36+','df0+','omi','pdca+','uf','fo','atk+']);
function tips(S,one,deep=true,mode){const t=[],T=(p,k,x)=>t.push({p,k,x}),P=S.P,ms=S.ms,nice=S.won.filter(p=>p.how==='nice'&&p.pa!==null);
 /* サーブ */
 if(S.first!=null&&S.sq1.att>=5){if(S.first<60){if(S.sq1.att>=8)T(2,'first','1本目のサーブが入ったのは'+S.first+'%。まずは入れることを優先して練習しよう。')}else T(1,'first+','1本目のサーブは'+S.first+'%入っていて安定しています。')}
 {const n2=P.filter(p=>p.srv==='me'&&(p.sv===2||p.sv===0)).length,r=pct(S.df,n2);if(n2>=8&&S.df>=2&&r>=20)T(2,'df','ダブルフォルトが'+S.df+'本（2本目を打った'+n2+'本のうち'+r+'%）。セカンドサーブを確実に入れる練習を。')}
 {const sv=P.filter(p=>p.srv==='me'&&p.sv!=null),n2=sv.filter(p=>p.sv===2||p.sv===0).length;if(sv.length>=5&&S.df===0)T(1,'df0+',(ms.length===1?'この試合':ms.length+'試合を通して')+'ダブルフォルト0本'+(n2?'（2本目を打った'+n2+'本はすべて入りました）。セカンドサーブを確実に入れられています。':'。2本目を打つ場面もなく、サーブが安定していました。'))}
 const q1=S.sq1,q2=S.sq2;
 [[q1,1,'ファースト'],[q2,2,'セカンド']].forEach(([q,v,l])=>{if(grade(q,v)[0]==='◎')T(1,'',l+'サーブは良い状態です（'+(v===1?'入った率'+q.inr+'%・3球目以内の得点率'+(q.rn?q.s3+'%':'—'):'ダブルフォルトを避けた率'+q.inr+'%・4球目以内に決められた率'+(q.rn?q.h4+'%':'—'))+'）。');else if(grade(q,v)[0]==='△')T(2,'sq'+v,l+'サーブは課題あり（'+(v===1?'入った率'+q.inr+'%・得点率'+q.win+'%・3球目以内の得点率'+(q.rn?q.s3+'%':'—'):'ダブルフォルトを避けた率'+q.inr+'%・得点率'+q.win+'%・4球目以内に決められた率'+(q.rn?q.h4+'%':'—'))+'）。')});
 const svAdv=v=>{const sk=v===1?'st1':'st2',q=v===1?q1:q2,inP=P.filter(p=>p.srv==='me'&&p.sv===v);if(q.att<8||q.inr<(v===1?60:80))return;
  const bad=a=>{const r=a.filter(p=>p.rally>0);if(r.length<8)return null;const x=v===1?pct(r.filter(p=>p.w==='me'&&p.rally<=3).length,r.length):pct(r.filter(p=>p.w==='opp'&&(p.how==='nice'||p.fe==='forced')&&p.rally<=4).length,r.length);return(v===1?x<20:x>=30)?x:null};
  const L=v===1?'ファースト':'セカンド',MT=v===1?'3球目以内の得点率':'4球目以内に決められた率',ir=v===1?'入った率':'ダブルフォルトを避けた率';
  [['over',inP.filter(p=>p[sk]==='over')],['under',inP.filter(p=>p[sk]==='under')],['',inP.filter(p=>!p[sk])]].forEach(([k,a])=>{const x=bad(a);if(x==null)return;
   const hd=L+'サーブ'+(k==='over'?'（上から）':k==='under'?'（下から）':'')+'は'+ir+'が'+q.inr+'%と高いのに、'+MT+'が'+x+'%。';
   if(k==='under'){T(3,'sa'+v+k,hd+'下からのサーブは、コースや球速よりも、スピン量や角度を変えてバウンドが低くなるように工夫しよう。');return}
   const c=a.filter(p=>SVC[p.svc]),bd=c.filter(p=>p.svc==='body').length;
   if(c.length>=4&&bd/c.length>=.4)T(3,'sa'+v+k,hd+'まずコースを確認：ボディに'+pct(bd,c.length)+'%集まっています。センターやワイドに打ち分けよう。');
   else if(c.length>=4)T(3,'sa'+v+k,hd+'コースはセンター・ワイドに入っているので、'+(v===1?'球速アップや緩急（速いサーブと遅いサーブの使い分け）':'球速アップ')+'を取り入れよう。');
   else T(3,'sa'+v+k,hd+'まずコースがボディに集まっていないか確認しよう（コースを記録すると、次に何を直すべきかまで判定できます）。')})};
 svAdv(1);svAdv(2);
 const F=ms.map(flow),sum=k=>F.reduce((a,f)=>a+f[k],0);
 if(sum('dfImp')>=1)T(2,'r3','大事な場面（デュース・ゲームポイント）でダブルフォルトが'+sum('dfImp')+'本。大事な場面のセカンドサーブを練習しよう。');
 const c1={};P.forEach(p=>{if(p.srv==='me'&&p.sv===1&&SVC[p.svc])c1[p.svc]=(c1[p.svc]||0)+1});const n1=Object.values(c1).reduce((a,b)=>a+b,0),e1=Object.entries(c1).sort((a,b)=>b[1]-a[1])[0];
 if(n1>=8&&e1[1]/n1>=.7)T(2,'r4','ファーストサーブのコースが「'+SVC[e1[0]]+'」に'+pct(e1[1],n1)+'%かたよっています。コースが読まれやすいので注意。');
 /* レシーブ */
 {const rm=S.myMiss.filter(p=>p.shot==='receive').length,rn=P.filter(p=>p.srv==='opp'&&(p.sv===1||p.sv===2)).length,r=pct(rm,rn);if(rn>=8&&rm>=2&&r>=20)T(3,'r7','レシーブミスが'+rm+'本（レシーブ'+rn+'本のうち'+r+'%）。まずはレシーブを返すことを優先しよう。')}
 if(S.rcvWin!=null&&P.filter(p=>p.srv==='opp').length>=8&&S.rcvWin<40)T(2,'rcv','相手サーブのときの得点率が'+S.rcvWin+'%。レシーブ練習がカギ。');
 const rc=Object.keys(RCVA).map(k=>[k,S.rcv[k]]).filter(e=>e[1][1]>=8).map(([k,[w,n]])=>[k,pct(w,n)]).sort((a,b)=>b[1]-a[1]);
 if(rc.length>=2&&rc[0][1]-rc[rc.length-1][1]>=20)T(2,'r8','レシーブは「'+RCVA[rc[0][0]]+'」が効果的（得点率'+rc[0][1]+'%）、「'+RCVA[rc[rc.length-1][0]]+'」は狙われています（'+rc[rc.length-1][1]+'%）。');
 const at=P.filter(p=>p.srv==='opp'&&p.rcv==='atk'),am=at.filter(p=>p.w==='opp'&&p.how==='miss').length;
 if(at.length>=8&&am>=2&&am/at.length>=.4)T(2,'r9','前衛アタックのミスが'+am+'本（'+pct(am,at.length)+'%）。無理な前衛アタックを減らそう。');
 const tw=P.filter(p=>p.srv==='opp'&&['tb','tc','tf'].includes(p.rcv)),tww=pct(tw.filter(p=>p.w==='me').length,tw.length);
 if(tw.length>=5&&tww>=55)T(1,'','ツイストの得点率が'+tww+'%（'+tw.length+'本）。ツイストを増やす価値あり。');
 /* ラリーの長さ */
 const s3=P.filter(p=>p.srv==='me'&&p.rally>0&&p.rally<=3),r4=P.filter(p=>p.srv==='opp'&&p.rally>0&&p.rally<=4),ws=pct(s3.filter(p=>p.w==='me').length,s3.length),wr=pct(r4.filter(p=>p.w==='me').length,r4.length);
 {const a=S.sEff,b=S.rEff,x=pct(...a),y=pct(...b);if((a[1]>=8&&x<25)||(b[1]>=8&&y<20))T(3,'r12','サーブ有効率（自分たちのサーブで3本以内に得点）'+(a[1]?x+'%':'—')+'、レシーブ有効率（相手のサーブで4本以内に得点）'+(b[1]?y+'%':'—')+'。サーブ・レシーブからの攻めが課題。');else if(a[1]>=5&&b[1]>=5&&x>=35&&y>=25)T(1,'','サーブ有効率'+x+'%、レシーブ有効率'+y+'%。サーブ・レシーブからの攻めが有効に働いています。')}
 {const ba=P.filter(p=>p.srv==='me'&&SVC[p.svc]),bn=ba.filter(p=>p.svc==='body').length;if(ba.length>=8&&bn/ba.length>=.4)T(3,'body','サーブがボディに'+pct(bn,ba.length)+'%集まっています（'+bn+'/'+ba.length+'本）。ソフトテニスのサーブは硬式ほど速くないので、ボディは相手にとって打ちやすいコースです。センターやワイドに打ち分けよう。')}
 [['sf1','1本目'],['sf2','2本目']].forEach(([k,l])=>{const c={};P.forEach(p=>{if(p.srv==='me'&&SF[p[k]])c[p[k]]=(c[p[k]]||0)+1});const fp=faultPat(c);if(!fp)return;
  if(fp.t==='bias')T(3,'fb'+k,l+'のサーブミスは「'+SF[fp.k]+'」に偏っています（'+fp.sh+'%）。'+FADV[fp.k]);else if(fp.t==='spread')T(3,'fs'+k,l+'のサーブミスがばらついています（'+fp.n+'本）。トスが安定していない、構えが一定でない可能性があります。')});
 const sh=P.filter(p=>p.rally>0&&p.rally<=3),lg=P.filter(p=>p.rally>=7);
 if(sh.length>=5&&lg.length>=5){const a=pct(sh.filter(p=>p.w==='me').length,sh.length),b=pct(lg.filter(p=>p.w==='me').length,lg.length);
  if(b-a<=-15&&sh.length>=8&&lg.length>=8)T(2,'r13','ラリーが長いほど得点率が下がっています（3本以下'+a+'%→7本以上'+b+'%）。長いラリーでの粘り負けに注意。');
  else if(b-a>=10)T(1,'r14+','ラリーが長いほど得点率が上がっています（3本以下'+a+'%→7本以上'+b+'%）。つないで相手のミスを待つ作戦が合っています。')}
 /* ミス・決定打 */
 if(S.myMiss.length>=8&&S.myMiss.length>=2*nice.length)T(3,'r16','自分たちのミス（'+S.myMiss.length+'本）が決めた数（'+nice.length+'本）の2倍以上。まずは安定感を。');
 {const cl=S.myMiss.filter(p=>p.fe),uf=cl.filter(p=>p.fe==='unforced').length,fo=cl.length-uf,lc=S.lost.length,atk=S.won.filter(p=>p.how==='nice'||(p.how==='miss'&&p.fe==='forced')).length;
  if(cl.length>=8&&uf/Math.max(1,lc)>=.5)T(3,'uf','失点の'+pct(uf,lc)+'%が凡ミス（'+uf+'本）。まずは自分からのミスを減らして安定感を。');
  if(cl.length>=8&&fo/cl.length>=.6)T(2,'fo','打たされたミスがミスの'+pct(fo,cl.length)+'%（'+fo+'/'+cl.length+'本）。相手の攻めに対する守りのポジションとつなぎ球を練習しよう。');
  if(S.won.some(p=>p.fe)&&S.won.length>=5&&atk/S.won.length>=.45)T(1,'atk+','得点の'+pct(atk,S.won.length)+'%が攻めの得点（決定打＋相手に打たせたミス）。自分たちから攻めて点を取れています。')}
 if(S.niceOpp>=3&&S.niceOpp>S.oppMiss)T(2,'r17','相手に決められた数（'+S.niceOpp+'本）が相手のミス（'+S.oppMiss+'本）より多い。相手に攻め負けています。');
 {const mn=S.myMiss.length;if(mn>=8&&S.net>=3&&S.net/mn>=.5)T(2,'r18','ネットがミスの'+pct(S.net,mn)+'%（'+S.net+'/'+mn+'本）と多いので打点や軌道を見直そう。')}
 const Lf=S.missK.left,Rt=S.missK.right;if(Lf+Rt>=8&&Math.max(Lf,Rt)/(Lf+Rt)>=.7){const sd=Lf>Rt?'左':'右';T(2,'r19','サイドアウトが'+sd+'サイドにかたよっています（左'+Lf+'本・右'+Rt+'本）。'+sd+'側へのコントロールが課題。')}
 if(S.myMiss.length>=8&&S.missK.long>=3&&S.missK.long/S.myMiss.length>=.3)T(2,'r20','バックアウトがミスの'+pct(S.missK.long,S.myMiss.length)+'%（'+S.missK.long+'/'+S.myMiss.length+'本）と多いので、ドライブ回転をしっかり意識しよう。');
 {const ev=shotEval(S.won.filter(p=>p.how==='nice'&&p.pa!==null),S.myMiss);if(ev.bad[0])T(2,'shot',ev.bad[0].t)}
 const HN={fh:'フォアハンド',bh:'バックハンド'},cb={},ad=(p,i)=>{if(!p.hand||!SHOT[p.shot])return;const k=p.hand+'|'+p.shot;(cb[k]=cb[k]||[0,0])[i]++};nice.forEach(p=>ad(p,0));S.myMiss.forEach(p=>ad(p,1));
 const ce=Object.entries(cb),wm=[...ce].sort((a,b)=>b[1][1]-a[1][1])[0];if(wm&&wm[1][1]>=3){const[hd,s]=wm[0].split('|');T(2,'hs','フォア・バックべつでは「'+HN[hd]+'の'+SHOT[s]+'」のミスがいちばん多い（'+wm[1][1]+'本・ミス全体の'+pct(wm[1][1],S.myMiss.length)+'%）。')}
 const best=ce.filter(e=>e[1][0]>=4&&e[1][0]+e[1][1]>=6&&e[1][0]/(e[1][0]+e[1][1])>=.6).sort((a,b)=>b[1][0]/(b[1][0]+b[1][1])-a[1][0]/(a[1][0]+a[1][1]))[0];
 if(best){const[hd,s]=best[0].split('|'),[d,mi]=best[1];T(1,'','「'+HN[hd]+'の'+SHOT[s]+'」の決定率が'+pct(d,d+mi)+'%（'+d+'/'+(d+mi)+'本）。得意ショットとして使おう。')}
 /* 前衛・後衛 */
 const wh=P.filter(p=>p.who&&p.pa!==null).length,fd=S.who.front[0],fm=S.who.front[1],bm=S.who.back[1];
 const wW=P.filter(p=>p.w==='me'&&p.who&&p.pa!==null).length;if(wW>=8&&fd/wW<.15)T(3,'r22','前衛が決めた点は得点の'+pct(fd,wW)+'%（'+fd+'/'+wW+'点）。前衛がもっと動いてポイントに関わろう。');
 if(fm>=2&&fm>fd)T(2,'r23','前衛のミス（'+fm+'本）が決めた数（'+fd+'本）より多い。無理に出すぎているかも。');
 const bs=S.myMiss.filter(p=>p.who==='back'&&p.pa!==null&&STK.includes(p.shot)).length;if(bm>=8&&bs/bm>.5)T(2,'r24','後衛のミスの'+pct(bs,bm)+'%がストローク（シュート・中ロブ・ロブ）。後衛のストロークの安定が課題。');
 {const sm=S.shotMiss.smash,sn=sm+nice.filter(p=>p.shot==='smash').length;if(sn>=6&&sm>=2&&sm/sn>=.4)T(2,'r25','スマッシュのミスが'+sm+'本（スマッシュ'+sn+'本のうち'+pct(sm,sn)+'%）。スマッシュの練習を。')}
 {const n=P.filter(p=>p.w==='opp'&&p.omi).length,lc=S.lost.length;if(lc>=8&&n>=2&&n/lc>=.1)T(3,'omi','お見合い・センターの失点が'+n+'本（失点の'+pct(n,lc)+'%）。センターのボールはどちらが取るか、ペアで決めておこう。')}
 /* 個人 */
 const I=Object.values(S.ind);
 if(I.length===2){const[a,b]=I[0].mis.length>=I[1].mis.length?I:[I[1],I[0]];if(a.pos&&a.pos===b.pos&&a.mis.length>=8&&a.mis.length>=2*b.mis.length)T(3,'r26',a.n+'さんのミス（'+a.mis.length+'本）がパートナー（'+b.mis.length+'本）の2倍以上。'+a.n+'さんのミスを減らせばペアの得点力が上がります。');
  const rw=I.map(x=>[x.n,x.rc.length,pct(x.rc.filter(p=>p.w==='me').length,x.rc.length)]);if(rw.every(r=>r[1]>=8)&&Math.abs(rw[0][2]-rw[1][2])>=20)T(2,'r27','レシーブ時の得点率は'+rw[0][0]+'さん'+rw[0][2]+'%、'+rw[1][0]+'さん'+rw[1][2]+'%と差があります。'+(rw[0][2]<rw[1][2]?rw[0][0]:rw[1][0])+'さんは、レシーブの質（ミスを減らす・コースと深さ）を上げる練習をしよう。')}
 I.forEach(x=>{{const c={};x.sv.forEach(p=>['sf1','sf2'].forEach(k=>{if(SF[p[k]])c[p[k]]=(c[p[k]]||0)+1}));const fp=faultPat(c);if(fp&&fp.t==='bias')T(2,'fbi',x.n+'さんのサーブミスは「'+SF[fp.k]+'」に偏っています（'+fp.sh+'%）。'+FADV[fp.k]);else if(fp&&fp.t==='spread')T(2,'fsi',x.n+'さんのサーブミスはばらついています。トスや構えを一定にしよう。')}
  [1,2].forEach(v=>{const q=sqOf(x.sv,v);if(grade(q,v)[0]==='△')T(2,'r28',x.n+'さんの'+(v===1?'ファースト':'セカンド')+'サーブは課題あり（'+(v===1?'入った率'+q.inr+'%・3球目以内の得点率'+(q.rn?q.s3+'%':'—'):'ダブルフォルトを避けた率'+q.inr+'%・4球目以内に決められた率'+(q.rn?q.h4+'%':'—'))+'）。')});
  {const ev=shotEval(x.dec,x.mis);if(ev.good[0])T(1,'',x.n+'さん：'+ev.good[0].t)}});
 /* 試合の流れ */
 if(S.deuce[1]>=2&&S.deuce[0]/S.deuce[1]<.5)T(3,'r30','デュースになったゲームは'+S.deuce[0]+'勝'+(S.deuce[1]-S.deuce[0])+'敗。勝負どころに弱い傾向。');
 if(sum('runs')>=1)T(2,'r31','4ポイント以上の連続失点が'+sum('runs')+'回。流れを止める工夫を（タイムの代わりの声かけなど）。');
 if(sum('gpMiss')>=1)T(2,'r32','ゲームポイントを取りきれなかったゲームが'+sum('gpMiss')+'回。あと1本が取れていない。');
 const h0=F.reduce((a,f)=>[a[0]+f.halves[0][0],a[1]+f.halves[0][1]],[0,0]),h1=F.reduce((a,f)=>[a[0]+f.halves[1][0],a[1]+f.halves[1][1]],[0,0]);
 if(h0[1]>=8&&h1[1]>=8){const a=pct(...h0),b=pct(...h1);if(Math.abs(a-b)>=20)T(2,'r33','前半の得点率'+a+'%、後半'+b+'%。'+(a<b?'スタートが遅い傾向。':'後半にばてている傾向。'))}
 const fw=F.filter(f=>f.final==='me').length,fl=F.filter(f=>f.final==='opp').length;if(ms.length===1&&fw)T(1,'r34+','ファイナルゲームを'+F[0].fsc+'で取りきりました。');else if(ms.length===1&&fl)T(2,'r34','ファイナルゲームを'+F[0].fsc+'で落としました。競った場面の1本（サーブ・レシーブ）を練習しよう。');else if(fw+fl>=2)T(fw>=fl?1:2,fw>=fl?'r34+':'r34','ファイナルゲームは'+fw+'勝'+fl+'敗。'+(fw>=fl?'競った試合を取りきれています。':'競った場面の1本（サーブ・レシーブ）を練習しよう。'));
 /* 陣形 */
 const dP=P.filter(p=>p.fmOpp==='dfront'),oP=P.filter(p=>p.fmOpp&&p.fmOpp!=='dfront');
 if(dP.length>=10&&oP.length>=10){const a=pct(dP.filter(p=>p.w==='me').length,dP.length),b=pct(oP.filter(p=>p.w==='me').length,oP.length);if(b-a>=15)T(2,'r35','相手がダブル前衛の試合は得点率が'+a+'%（ほかの陣形の相手には'+b+'%）。ダブル前衛への対策を練習しよう。')}
 const fm2=Object.entries(S.fmMe).filter(e=>e[1][1]>=5).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]);if(fm2.length>1)T(1,'r36+','自分たちの陣形は「'+FM[fm2[0][0]]+'」のときの得点率がいちばん高い（'+pct(...fm2[0][1])+'%）。この陣形をおすすめします。');
 /* PDCA */
 if(deep&&one&&one.id!=='sample'){
  if(one.goal){const r=goalCheck(one.goal,S);if(r)T(4,'pdca+',r)}
  const prev=Object.values(M).filter(m=>m.id!==one.id&&byOrd(m,one)<0&&m.points.length).sort((a,b)=>byOrd(b,a));
  if(prev[0]&&prev[0].next){const ac=actCheck(prev[0],one);if(ac)T(4,'pdca+','前回の「次の練習でやること」'+ac.t)}
  const pk0=pairKey(one),same=pk0?prev.filter(m=>pairKey(m)===pk0):[];
  if(same[0]){const Q=stats([same[0]]),dd=[],cmp=(l,a,b,u)=>{if(a==null||b==null)return;const d=a-b;if(Math.abs(d)>=(u==='本'?1:5))dd.push(l+' '+(d>0?'+':'−')+Math.abs(d)+u)};
   const NN=X=>{const me=X.P.filter(p=>p.srv==='me'),sc=me.filter(p=>p.sv===2||p.sv===0);return{f:X.sq1.att,s:me.length,r:X.P.filter(p=>p.srv==='opp').length,d:sc.length,dr:pct(X.df,sc.length)}},A=NN(S),Bq=NN(Q),ok=k=>A[k]>=8&&Bq[k]>=8;
   if(ok('f'))cmp('1本目のサーブ',S.first,Q.first,'%');if(ok('s'))cmp('サーブ時の得点率',S.srvWin,Q.srvWin,'%');if(ok('r'))cmp('レシーブ時の得点率',S.rcvWin,Q.rcvWin,'%');if(ok('d'))cmp('ダブルフォルト率',A.dr,Bq.dr,'%');
   if(dd.length)T(4,'pdca+','前回（'+(one.singles?'同じ選手':'同じペア')+'・'+same[0].date+'）より '+dd.join('・')+'。')}
  if(same.length>=2){const ks=[one,same[0],same[1]].map(m=>new Set(tips(stats([m]),m,false).map(x=>x.k).filter(k=>k&&!k.endsWith('+'))));const rp=[...ks[0]].filter(k=>ks[1].has(k)&&ks[2].has(k));
   if(rp.length){const lb=t.find(x=>x.k===rp[0]);T(4,'pdca+','同じ課題が3試合続けて出ています（'+(lb?lb.x.split('。')[0]:'')+'）。練習メニューを見直そう。')}}}
 return dedup(t).filter(x=>!mode||PAIRK.has(x.k)||(mode==='easy'&&['first','first+','df','df0+'].includes(x.k))).sort((a,b)=>b.p-a.p)}
function ph(x){return esc(x.n)+' <small class="muted">'+[x.team,x.pos?(x.pos==='front'?'前衛':'後衛'):'シングルス'].filter(Boolean).map(esc).join('・')+'</small>'}
function serveAdvice(P,T){[1,2].forEach(v=>{const sk=v===1?'st1':'st2',q=sqOf(P,v),inP=P.filter(p=>p.srv==='me'&&p.sv===v);if(q.att<8||q.inr<(v===1?60:80))return;
 const bad=a=>{const r=a.filter(p=>p.rally>0);if(r.length<8)return null;const x=v===1?pct(r.filter(p=>p.w==='me'&&p.rally<=3).length,r.length):pct(r.filter(p=>p.w==='opp'&&(p.how==='nice'||p.fe==='forced')&&p.rally<=4).length,r.length);return(v===1?x<20:x>=30)?x:null};
 const L=v===1?'ファースト':'セカンド',MT=v===1?'3球目以内の得点率':'4球目以内に決められた率',ir=v===1?'入った率':'ダブルフォルトを避けた率';
 [['over',inP.filter(p=>p[sk]==='over')],['under',inP.filter(p=>p[sk]==='under')],['',inP.filter(p=>!p[sk])]].forEach(([k,a])=>{const x=bad(a);if(x==null)return;
  const hd=L+'サーブ'+(k==='over'?'（上から）':k==='under'?'（下から）':'')+'は'+ir+'が'+q.inr+'%と高いのに、'+MT+'が'+x+'%。';
  if(k==='under'){T(3,'sa'+v+k,hd+'下からのサーブは、コースや球速よりも、スピン量や角度を変えてバウンドが低くなるように工夫しよう。');return}
  const c=a.filter(p=>SVC[p.svc]),bd=c.filter(p=>p.svc==='body').length;
  if(c.length>=4&&bd/c.length>=.4)T(3,'sa'+v+k,hd+'まずコースを確認：ボディに'+pct(bd,c.length)+'%集まっています。センターやワイドに打ち分けよう。');
  else if(c.length>=4)T(3,'sa'+v+k,hd+'コースはセンター・ワイドに入っているので、'+(v===1?'球速アップや緩急（速いサーブと遅いサーブの使い分け）':'球速アップ')+'を取り入れよう。');
  else T(3,'sa'+v+k,hd+'まずコースがボディに集まっていないか確認しよう（コースを記録すると、次に何を直すべきかまで判定できます）。')})})}
const KILL=['volley','smash'],LINK=['stroke','receive','lob','midlob'];
function shotEval(dec,mis){const o={good:[],bad:[]},c=s=>[dec.filter(p=>p.shot===s).length,mis.filter(p=>p.shot===s).length];
 KILL.forEach(s=>{const[d,m]=c(s);if(d+m<3)return;const n=d-m;if(n>=2&&d>=3)o.good.push({v:n,t:'決め球の「'+SHOT[s]+'」は差し引き+'+n+'（決めた'+d+'本・ミス'+m+'本）。強みとして使おう。'});else if(n<=-3)o.bad.push({v:-n,t:'決め球の「'+SHOT[s]+'」は差し引き'+n+'（決めた'+d+'本・ミス'+m+'本）。決めにいく球の見きわめを。'})});
 LINK.forEach(s=>{const[d,m]=c(s);if(d+m<5)return;const mr=pct(m,d+m),dr=pct(d,d+m);if(d+m>=8&&m>=4&&mr>=80)o.bad.push({v:m,t:'「'+SHOT[s]+'」で終わったポイントの'+mr+'%がミス（決めた'+d+'本・ミス'+m+'本）。つなぎの球を安定させよう。'});else if(d>=3&&dr>=35)o.good.push({v:dr,t:'「'+SHOT[s]+'」で終わったポイントの'+dr+'%を決めています（決めた'+d+'本・ミス'+m+'本）。攻めの'+SHOT[s]+'が効いています。'})});
 o.good.sort((a,b)=>b.v-a.v);o.bad.sort((a,b)=>b.v-a.v);return o}
function netShots(dec,mis){return Object.keys(SHOT).filter(s=>s!=='serve').map(s=>{const d=dec.filter(p=>p.shot===s).length,m=mis.filter(p=>p.shot===s).length;return[s,d,m,d-m]}).filter(e=>e[1]+e[2]>=3).sort((a,b)=>b[3]-a[3])}
const BASIS=[[["前衛の関与率が"], "上級でラリー数を記録したポイントで、ペアがサーブ・レシーブ以外で打った球のうち、前衛がボレー・スマッシュで触った割合。20球以上で25%以上なら良い点、30球以上で10%未満なら課題（基準は仮）。"], [["ダブルフォルト0本"], "自分たちのサーブで、入ったかどうかを5本以上記録し、ダブルフォルトが1本もなかったとき。"], [["ファーストレシーブ：レシーブ成功率が"], "相手のファーストへのレシーブが8本以上あり、レシーブ成功率（サービスエースとレシーブミス以外の割合）が80%以下のとき。ファーストへのレシーブは守りなので、まず「返す」を最優先で判定します。"], [["3球目を相手前衛から"], "相手のファーストへのレシーブで、ラリー数を記録したものが8本以上あり、ラリー3本目を相手前衛からしのいだ率（決められなかった割合）が85%以下のとき。"], [["ファーストレシーブ：3球目を相手"], "相手のファーストへのレシーブで、ラリー数を記録したものが8本以上あり、ラリー3本目を相手後衛（シングルスは相手）からしのいだ率が85%以下のとき。"], [["ファーストレシーブ：レシーブエース"], "相手のファーストに対してレシーブエース（レシーブで決めた）が1本以上あったとき。"], [["バックハンドストロークを打たせた率"], "ファーストレシーブでコースを5本以上記録し、20%以上を「後衛バック」か「前衛バック」に返したとき。相手が後衛でも前衛でも、バックハンドで打たせたものとして数えます（基準は仮）。"], [["ファーストへのレシーブは安定"], "ファーストレシーブが5本以上あり、レシーブ成功率が90%以上（ラリー数の記録が5本以上なら、3球目をしのいだ率も90%以上）のとき。"], [["セカンドレシーブ：4球目以内"], "セカンドレシーブで、ラリー数を記録したものが8本以上あり4球目以内に得点した率が25%未満なら課題、5本以上あり35%以上なら良い点。セカンドへのレシーブは攻めとして判定します。"], [["セカンドレシーブ：レシーブミス"], "相手のセカンドへのレシーブが8本以上あり、レシーブミスが25%以上のとき。"], [["セカンドレシーブ：得点率"], "相手のセカンドへのレシーブが8本以上あり、ラリー数の記録が8本未満で、得点率が45%未満のとき。"], [["セカンドレシーブ：レシーブエース"], "相手のセカンドに対してレシーブエースが1本以上あったとき。"], [["目標「"], "「今日の目標」の文から、サーブ・2本目・レシーブ・ダブルフォルト・凡ミス・ネット・ミスなどの言葉と「○割」「○%」「○本」を読みとって、この試合の数字と照らし合わせています。"], [["前回の「次の練習でやること」"], "前の試合で決めた「次の練習でやること」の文から言葉を読みとり、前の試合とこの試合の同じ数字（ダブルフォルト・レシーブミス・ネットなどは割合）をくらべています。どちらの試合も対象が8本以上のときだけ判定します。"], [["前回（","）より"], "名前と所属が同じペア（シングルスは同じ選手）の前の試合とくらべて、1本目のサーブ・サーブ時の得点率・レシーブ時の得点率・ダブルフォルト率（2本目のうち）が5ポイント以上変わったものを出しています。どちらの試合も対象が8本以上の数字だけをくらべます。"], [["同じ課題が3試合"], "同じペア（シングルスは同じ選手）の、この試合とその前の2試合で、同じ課題のコメントが続けて出たときに出しています。"], [["%と高いのに、"], "入った率がファースト60%以上（セカンドはダブルフォルトを避けた率80%以上）なのに、ファーストの3球目以内の得点率が20%未満、またはセカンドの4球目以内に決められた率が30%以上のとき（打った本数8本以上・ラリー数の記録8本以上）。上から打つサーブはコースを4本以上記録していればボディ40%以上かを先に確認、下から打つサーブはスピンと角度のアドバイスになります。"], [["サーブは良い状態です"], "ファースト：入った率60%以上かつ3球目以内の得点率35%以上で◎。セカンド：ダブルフォルトを避けた率85%以上かつ4球目以内に決められた率15%以下で◎。ラリー数の記録が8本未満のときは得点率（ファースト60%、セカンド50%）で判定。良い点は打った本数5本以上、課題は8本以上で判定。"], [["サーブは課題あり"], "ファースト：入った率50%未満、または3球目以内の得点率20%未満で△。セカンド：ダブルフォルトを避けた率75%未満、または4球目以内に決められた率30%超で△。ラリー数の記録が8本未満のときは得点率（ファースト45%、セカンド40%）で判定。打った本数8本以上が対象。"], [["大事な場面（デュース"], "デュース・アドバンテージ・どちらかのゲームポイントの場面で、ダブルフォルトが1本以上あったときに出しています。"], [["ファーストサーブのコースが「", "読まれやすい"], "ファーストのコースを8本以上記録し、同じコースが70%以上のとき。"], [["サーブがボディに"], "試合の分析：コースを記録したサーブが8本以上で、ボディが40%以上のとき。選手タブ：コースを5本以上記録し、いちばん多いコースがボディで50%以上（4本以上）のとき。ソフトテニスのサーブは硬式ほど球速がなく、ボディは相手が打ちやすいため、得点率が高くても課題として出します（ほめる対象にはしません）。"], [["サーブミス", "偏って"], "サーブミスの種類を8本以上記録し、1つの種類が60%以上のとき「偏り」と判定。"], [["サーブミス", "ばらつ"], "サーブミスの種類を8本以上記録し、3種類以上あって、いちばん多い種類でも50%未満のとき「ばらつき」と判定。"], [["のコースが「", "かたよっていますが"], "コースを8本以上記録し、いちばん多いコースがサーブは50%以上（4本以上）、レシーブは40%以上（3本以上）のとき判定。そのコースの得点率が40%未満で課題。"], [["得意コースです"], "コースを5本以上記録し、いちばん多いコースがサーブは50%以上（4本以上）、レシーブは40%以上（3本以上）で、そのコースの得点率が55%以上のとき。サーブのボディは対象外（課題として出します）。"], [["セカンドサーブのとき、相手のレシーブの"], "前衛の選手のセカンドサーブで、相手のレシーブのコースを5本以上記録し、その45%以上が「後衛フォア」のとき。"], [["ダブルフォルトが", "セカンドサーブを確実に"], "2本目のサーブを打った数が8本以上で、ダブルフォルトが2本以上、かつその20%以上のとき。"], [["1本目のサーブが入ったのは"], "自分たちのサーブで、入ったかどうかを記録したポイントが8本以上あり、1本目が入った率が60%未満のとき。"], [["入っていて安定"], "入ったかどうかを記録したサーブが5本以上あり、1本目が入った率が60%以上のとき（課題のほうは8本以上で判定）。"], [["レシーブミスが"], "相手のサーブが入って自分たちがレシーブした数が8本以上で、レシーブミスが2本以上、かつその20%以上のとき。"], [["レシーブは「", "効果的"], "8本以上記録したレシーブのコースが2つ以上あり、得点率の差が20ポイント以上のとき。"], [["前衛アタックのミス"], "前衛アタックを8本以上記録し、ミスが2本以上かつ40%以上のとき。"], [["ツイストの得点率"], "ツイストを5本以上記録し、得点率が55%以上のとき。"], [["レシーブ有効率（4本以内で得点）は"], "ラリー数を記録したレシーブで、4本以内に得点した割合が20%未満なら課題（8本以上）、30%以上なら良い点（5本以上）。"], [["サーブ有効率"], "サーブ有効率（自分たちのサーブで3本以内に得点）が25%未満、またはレシーブ有効率（相手のサーブで4本以内に得点）が20%未満で課題（ラリー数の記録8本以上）。それぞれ35%・25%以上で良い点（5本以上）。"], [["相手サーブのときの得点率が"], "相手のサーブのポイントが8本以上あり、得点率が40%未満のとき。"], [["レシーブのときの得点率が"], "レシーブが8本以上で、得点率が40%未満のとき。"], [["ラリーが長いほど"], "ラリー3本以下と7本以上のポイントで得点率をくらべます。良い点はそれぞれ5本以上で10ポイント以上上がったとき、課題はそれぞれ8本以上で15ポイント以上下がったとき。"], [["2倍以上。まずは安定感を"], "ペア：ミスが8本以上で、決めた数の2倍以上のとき。選手：前衛だけが対象で、決めた数とミスの合計が8本以上、ミスが決めた数の2倍以上のとき。後衛とシングルスはラリーをつなぐ役割なので、この判定はせず「シュートで終わったポイントの○%がミス」などで見ます。"], [["相手に決められた数（"], "相手に決められた数が3本以上で、相手のミスより多いとき。"], [["ネットが", "打点や軌道"], "ミスが8本以上あり、ネットのミスが3本以上、かつミス全体の50%以上のとき。"], [["サイドアウトが"], "左右のサイドアウトの合計が8本以上で、片方が70%以上のとき。左右は打った人から見た向き。"], [["バックアウトが"], "ミスが8本以上あり、バックアウトが3本以上、かつミス全体の30%以上のとき。"], [["決め球の「"], "決め球（ボレー・スマッシュ）は「決めた数−ミスの数」で判定。決めた数とミスの合計が3本以上で、差し引き+2以上（決めた3本以上）なら良い点、−3以下なら課題。"], [["で終わったポイントの"], "つなぎの球（シュート・中ロブ・ロブ・レシーブ）は、その打ち方で終わったポイントのうち、ミスが80%以上（8本以上・ミス4本以上）なら課題、決めた割合が35%以上（5本以上・決めた3本以上）なら良い点。"], [["得意ショット"], "同じ打ち方×フォア・バックで、決めた4本以上・合計6本以上・決定率60%以上のとき。"], [["のミスがいちばん多い（"], "フォア・バックと打ち方を記録したミスの中で、同じ組み合わせが3本以上のとき。"], [["前衛が決めた点は"], "打った人を記録した得点が8点以上で、前衛が決めた点が得点の15%未満のとき。"], [["前衛のミス（"], "前衛のミスが2本以上で、前衛が決めた数より多いとき。"], [["ボレー・スマッシュの決定率は"], "前衛の選手で、ボレー・スマッシュで触った回数が5回以上で決定率30%以上なら良い点、8回以上で30%未満なら課題。"], [["ボレー・スマッシュのミス（"], "前衛の選手で、ボレー・スマッシュのミスが2本以上かつ決めた数より多いとき。"], [["前衛の動きで相手のミスを"], "「前衛の動きで誘ったミス」が1本以上のとき。"], [["がストローク。"], "ミスが8本以上で、その半分より多くがストローク（シュート・中ロブ・ロブ）のとき。"], [["スマッシュのミスが"], "スマッシュ（決めた＋ミス）が6本以上で、ミスが2本以上、かつ40%以上のとき。"], [["パートナー（"], "2人が同じポジション（ダブル後衛・ダブル前衛）のときだけ判定。一方のミスが8本以上で、もう一方の2倍以上のとき。後衛と前衛のペアは、打つ回数がちがうのでくらべません。"], [["と差があります"], "2人ともレシーブが8本以上で、得点率の差が20ポイント以上のとき。得点率が低いほうの人に、レシーブの質を上げる練習をすすめます。"], [["デュースになったゲームは"], "デュースになったゲームが2回以上で、勝率50%未満のとき。"], [["連続失点が"], "4ポイント以上続けて失点した回数が1回以上のとき。"], [["ゲームポイントを取りきれなかった"], "自分たちのゲームポイントがあったのに、そのゲームを落とした回数が1回以上のとき。"], [["前半の得点率"], "前半・後半のゲームでそれぞれ8ポイント以上あり、得点率の差が20ポイント以上のとき。"], [["ファイナルゲーム"], "ファイナルゲームがあった試合で出しています。取ったときは良い点、落としたときは課題。何試合かまとめて見るときは、ファイナルゲームが2回以上あれば勝ち越しで良い点、負け越しで課題。"], [["ダブル前衛の試合は"], "相手がダブル前衛の試合とそれ以外の試合のポイントがそれぞれ10本以上あり、得点率の差が15ポイント以上のとき。"], [["陣形は「"], "5ポイント以上記録した基本陣形が2つ以上あるとき、得点率がいちばん高い陣形を出しています。"], [["お見合い"], "失点が8本以上あり、お見合い・センターの失点が2本以上、かつ失点の10%以上のとき。"], [["凡ミス"], "凡ミス・打たされたミスに分類したミスが8本以上あり、ペアは凡ミスが失点の50%以上、選手は凡ミスがミスの60%以上のとき（シングルスの上級で記録）。"], [["打たされたミス"], "凡ミス・打たされたミスに分類したミスが8本以上あり、打たされたミスが60%以上のとき（シングルスの上級で記録）。"], [["攻めの得点"], "得点が5点以上で、決め球と相手に打たせたミスの合計が得点の45%以上のとき。"]];
function basisOf(s){for(const[ks,b]of BASIS)if(ks.every(k=>s.includes(k)))return b;return""}
function liB(x){const b=basisOf(x.x);return'<li>'+esc(x.x)+(b?' <details class="why"><summary>根拠</summary><span class="wb">'+esc(b)+'</span></details>':'')+'</li>'}
function tipsInd(x){const t=[],T=(p,k,s)=>t.push({p,k,x:s});
 [1,2].forEach(v=>{const q=sqOf(x.sv,v),g=grade(q,v),L=v===1?'ファースト':'セカンド';if(g[0]==='△')T(2,'',L+'サーブは課題あり（'+(v===1?'入った率'+q.inr+'%・3球目以内の得点率'+(q.rn?q.s3+'%':'—'):'ダブルフォルトを避けた率'+q.inr+'%・4球目以内に決められた率'+(q.rn?q.h4+'%':'—'))+'）。');else if(g[0]==='◎')T(1,'',L+'サーブは良い状態です。')});
 serveAdvice(x.sv,T);
 [['sf1','1本目'],['sf2','2本目']].forEach(([k,l])=>{const c={};x.sv.forEach(p=>{if(SF[p[k]])c[p[k]]=(c[p[k]]||0)+1});const fp=faultPat(c);if(fp&&fp.t==='bias')T(3,'',l+'のサーブミスは「'+SF[fp.k]+'」に偏っています（'+fp.sh+'%）。'+FADV[fp.k]);else if(fp&&fp.t==='spread')T(3,'',l+'のサーブミスがばらついています。トスが安定していない、構えが一定でない可能性があります。')});
 {const df=x.sv.filter(p=>p.sv===0).length,n2=x.sv.filter(p=>p.sv===2||p.sv===0).length,r=pct(df,n2);if(n2>=8&&df>=2&&r>=20)T(2,'','ダブルフォルトが'+df+'本（2本目を打った'+n2+'本のうち'+r+'%）。セカンドサーブを確実に入れる練習を。')}
 {const sv=x.sv.filter(p=>p.sv!=null),n2=sv.filter(p=>p.sv===2||p.sv===0).length;if(sv.length>=5&&!sv.some(p=>p.sv===0))T(1,'','ダブルフォルト0本'+(n2?'（2本目を打った'+n2+'本はすべて入りました）。セカンドサーブを確実に入れられています。':'。2本目を打つ場面もなく、サーブが安定していました。'))}
 const hasSv=x.rc.some(p=>p.sv===1||p.sv===2);const rw=pct(x.rc.filter(p=>p.w==='me').length,x.rc.length);if(!hasSv&&x.rc.length>=8&&rw<40)T(2,'','レシーブのときの得点率が'+rw+'%。レシーブ練習がカギ。');
 {const rm=x.mis.filter(p=>p.shot==='receive').length,rn=x.rc.filter(p=>p.sv===1||p.sv===2).length,r=pct(rm,rn);if(!hasSv&&rn>=8&&rm>=2&&r>=20)T(3,'','レシーブミスが'+rm+'本（レシーブ'+rn+'本のうち'+r+'%）。まずはレシーブを返すことを優先しよう。')}
 const rk=x.rc.filter(p=>p.rally>0).length,re=pe(x.rc,4);if(!hasSv&&((rk>=8&&re<20)||(rk>=5&&re>=30)))T(re<20?2:1,'','レシーブ有効率（4本以内で得点）は'+re+'%。'+(re<20?'レシーブからの攻めを工夫しよう。':'レシーブから主導権をとれています。'));
 const rc=Object.keys(RCVA).map(k=>{const a=x.rc.filter(p=>p.rcv===k);return[k,a.length,pct(a.filter(p=>p.w==='me').length,a.length)]}).filter(e=>e[1]>=8).sort((a,b)=>b[2]-a[2]);
 if(rc.length>=2&&rc[0][2]-rc[rc.length-1][2]>=20)T(2,'','レシーブは「'+RCVA[rc[0][0]]+'」が効果的（'+rc[0][2]+'%）、「'+RCVA[rc[rc.length-1][0]]+'」は狙われています（'+rc[rc.length-1][2]+'%）。');
 rcvTips(x.rc,T);
 const cnt=(arr,f)=>{const c={};arr.forEach(p=>{const k=f(p);if(k)c[k]=(c[k]||0)+1});return Object.entries(c).sort((a,b)=>b[1]-a[1])};
 {const ev=shotEval(x.dec,x.mis);ev.bad.slice(0,2).forEach(e=>T(2,'',e.t))}
 const HN={fh:'フォアハンド',bh:'バックハンド'},hm=cnt(x.mis,p=>p.hand&&SHOT[p.shot]?p.hand+'|'+p.shot:null)[0];if(hm&&hm[1]>=3){const[a,b]=hm[0].split('|');T(2,'','「'+HN[a]+'の'+SHOT[b]+'」のミスがいちばん多い（'+hm[1]+'本・ミス全体の'+pct(hm[1],x.mis.length)+'%）。')}
 const cb={};[[x.dec,0],[x.mis,1]].forEach(([arr,i])=>arr.forEach(p=>{if(p.hand&&SHOT[p.shot]){const k=p.hand+'|'+p.shot;(cb[k]=cb[k]||[0,0])[i]++}}));
 const bs=Object.entries(cb).filter(e=>e[1][0]>=4&&e[1][0]+e[1][1]>=6&&e[1][0]/(e[1][0]+e[1][1])>=.6).sort((a,b)=>b[1][0]/(b[1][0]+b[1][1])-a[1][0]/(a[1][0]+a[1][1]))[0];if(bs){const[a,b]=bs[0].split('|');T(1,'','「'+HN[a]+'の'+SHOT[b]+'」の決定率が'+pct(bs[1][0],bs[1][0]+bs[1][1])+'%（'+bs[1][0]+'/'+(bs[1][0]+bs[1][1])+'本）。得意ショットとして使おう。')}
 {const ev=shotEval(x.dec,x.mis);ev.good.slice(0,2).forEach(e=>T(1,'',e.t))}
 const mk=c=>x.mis.filter(p=>p.miss===c).length,net=mk('net'),out=['out','left','long','right'].reduce((a,c)=>a+mk(c),0);
 const mn=x.mis.length;if(mn>=8&&net>=3&&net/mn>=.5)T(2,'','ネットがミスの'+pct(net,mn)+'%（'+net+'/'+mn+'本）と多いので打点や軌道を見直そう。');
 if(mn>=8&&mk('long')>=3&&mk('long')/mn>=.3)T(2,'','バックアウトがミスの'+pct(mk('long'),mn)+'%（'+mk('long')+'/'+mn+'本）と多いので、ドライブ回転をしっかり意識しよう。');
 const Lf=mk('left'),Rt=mk('right');if(Lf+Rt>=8&&Math.max(Lf,Rt)/(Lf+Rt)>=.7){const sd=Lf>Rt?'左':'右';T(2,'','サイドアウトが'+sd+'サイドにかたよっています（左'+Lf+'本・右'+Rt+'本）。'+sd+'側へのコントロールが課題。')}
 if(x.pos==='front'&&x.mis.length+x.dec.length>=8&&x.mis.length>=2*x.dec.length)T(3,'','ミス（'+x.mis.length+'本）が決めた数（'+x.dec.length+'本）の2倍以上。まずは安定感を。');
 {const cl=x.mis.filter(p=>p.fe),uf=cl.filter(p=>p.fe==='unforced').length,fo=cl.length-uf;if(cl.length>=8){if(uf/cl.length>=.6)T(3,'','凡ミスがミスの'+pct(uf,cl.length)+'%（'+uf+'本）。余裕のある球を確実に返す練習を。');else if(fo/cl.length>=.6)T(2,'','打たされたミスがミスの'+pct(fo,cl.length)+'%（'+fo+'本）。相手の攻めへの守り方（ポジション・つなぎ球）を練習しよう。')}}
 {const cd=(arr,key,map,minSh,minN)=>{const a=arr.filter(p=>map[p[key]]);if(a.length<5)return null;const rows=Object.keys(map).map(k=>{const b=a.filter(p=>p[key]===k);return{k,n:b.length,sh:pct(b.length,a.length),w:pct(b.filter(p=>p.w==='me').length,b.length)}}).filter(r=>r.n).sort((p,q)=>q.n-p.n),top=rows[0];if(!top||top.n<minN||top.sh<minSh)return null;return{top,n:a.length,alt:rows.filter(r=>r!==top&&r.n>=3).sort((p,q)=>q.w-p.w)[0]}};
  [['サーブ',x.sv.filter(p=>p.sv===1||p.sv===2),'svc',SVC,50,4],['レシーブ',x.rc,'rcv',RCVA,40,3]].forEach(([L,arr,key,map,ms,mn])=>{const r=cd(arr,key,map,ms,mn);if(!r)return;const t=r.top;if(key==='svc'&&r.alt&&r.alt.k==='body')r.alt=null;
   // ソフトテニスのサーブは硬式ほど球速がないので、ボディは相手が打ちやすい。得点率に関係なく課題にする（ほめない）
   if(key==='svc'&&t.k==='body'){T(3,'','サーブがボディに'+t.sh+'%集まっています（'+t.n+'本・得点率'+t.w+'%）。ソフトテニスのサーブは硬式ほど速くないので、ボディは相手にとって打ちやすいコースです。センターやワイドに打ち分けよう。');return}
   if(t.w<40&&r.n>=8)T(3,'',L+'のコースが「'+map[t.k]+'」に'+t.sh+'%かたよっていますが、そのコースの得点率は'+t.w+'%（'+t.n+'本）。'+(r.alt&&r.alt.w>=t.w+15?'得点率の高い「'+map[r.alt.k]+'」（'+r.alt.w+'%）を増やそう。':'コースを散らして、相手に的をしぼらせないようにしよう。'));
   else if(t.w>=55)T(1,'',L+'は「'+map[t.k]+'」に'+t.sh+'%集めて、得点率'+t.w+'%（'+t.n+'本）。得意コースです。')})}
 if(x.pos==='front'){const s2=x.sv.filter(p=>p.sv===2&&RCVA[p.rcv]),bf=s2.filter(p=>p.rcv==='bf').length;if(s2.length>=5&&bf/s2.length>=.45)T(1,'','セカンドサーブのとき、相手のレシーブの'+pct(bf,s2.length)+'%を後衛のフォアに返させています（'+bf+'/'+s2.length+'本）。相手に攻めさせない、いいプレッシャーをかけられています。')}
 if(x.pos==='front'){const d=x.dec.filter(p=>p.shot==='volley'||p.shot==='smash').length,fm=x.mis.filter(p=>p.shot==='volley'||p.shot==='smash').length;
  if(x.ft>=5){const r=pct(d,x.ft);if(r>=30||x.ft>=8)T(r<30?2:1,'','ボレー・スマッシュの決定率は'+r+'%（'+d+'/'+x.ft+'回）。'+(r<30?'決めにいく球の見きわめと、ラケット面の安定を練習しよう。':'前衛として決めきれています。'))}
  if(x.lure)T(1,'','前衛の動きで相手のミスを'+x.lure+'本誘っています。');
   if(x.fh>=20){const r=pct(x.ftr,x.fh);if(r>=25)T(1,'','前衛の関与率が'+r+'%（ラリー中にペアが打った'+x.fh+'球のうち'+x.ftr+'回をボレー・スマッシュで触った）。積極的にラリーに関わっています。');else if(r<10&&x.fh>=30)T(2,'','前衛の関与率が'+r+'%（ラリー中にペアが打った'+x.fh+'球のうち'+x.ftr+'回）。もっとポーチに出て、ラリーに関わろう。')}
  if(fm>=2&&fm>d)T(2,'','ボレー・スマッシュのミス（'+fm+'本）が決めた数（'+d+'本）より多い。無理に出すぎているかも。')}
 if(x.pos==='back'){const sm=x.mis.filter(p=>STK.includes(p.shot)).length;if(x.mis.length>=8&&sm/x.mis.length>.5)T(2,'','ミスの'+pct(sm,x.mis.length)+'%がストローク（シュート・中ロブ・ロブ）。ストロークの安定が課題。')}
 return dedup(t).sort((a,b)=>b.p-a.p)}
function makeSample(){let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pk=a=>a[Math.floor(rnd()*a.length)];
 const m={id:'sample',created:0,date:'見本',me:'山田・佐藤',opp:'青葉A・青葉B',fmt:7,singles:false,first:'me',evt:'練習試合',goal:'1本目のサーブを7割入れる',adv:true,fmMe:'gankou',fmOpp:'dfront',pl:[{id:'さくら中｜山田',n:'山田',team:'さくら中',pos:'back'},{id:'さくら中｜佐藤',n:'佐藤',team:'さくら中',pos:'front'}],fs:0,rr:0,op:[{id:'青葉中｜青葉A',n:'青葉A',team:'青葉中',pos:'back'},{id:'青葉中｜青葉B',n:'青葉B',team:'青葉中',pos:'front'}],ofs:0,orr:0,next:'',points:[]};
 while(!replay(m).fin){const r=replay(m),x=rnd(),q={sv:x<.06?'0':x<.66?'1':'2',svc:pk(Object.keys(SVC)),rcv:pk(Object.keys(RCV))};
  q.f1=q.sv==='1'?'in':'out';if(q.sv!=='1')q.f2=q.sv==='2'?'in':'out';q.st1=rnd()<.8?'over':'under';q.st2=rnd()<.5?'over':'under';if(q.sv!=='1')q.sf1=pk(['long','long','long','net','side','center']);if(q.sv==='0')q.sf2=pk(Object.keys(SF));
  if(q.sv!=='0'){const sd=rnd()<.5?'p':'o',ix=rnd()<.55?0:1,odd=(sd==='p'?'me':'opp')===r.server;q.act=sd+ix;q.how=rnd()<.4?'nice':'miss';
   q.shot=ix===1?pk(['volley','volley','smash','stroke']):pk(['stroke','stroke','lob','midlob','receive']);if(q.shot==='receive'&&odd)q.shot='stroke';
   q.hand=rnd()<.62?'fh':'bh';if(q.shot==='volley')q.vh=pk(['low','mid','mid','high']);if(q.how==='miss'){q.miss=pk(['net','net','left','long','right','other']);if(rnd()<.12)q.lure='1'}if(rnd()<.06)q.omi='1';
   let ra=1+Math.floor(rnd()*rnd()*12);if((ra%2===1)!==odd)ra++;q.rally=q.shot==='receive'?2:ra;{const sm=r.server==='me',hm=Math.max(0,(sm?Math.ceil(q.rally/2):Math.floor(q.rally/2))-1),ho=Math.max(0,(sm?Math.floor(q.rally/2):Math.ceil(q.rally/2))-1);q.ftm=Math.min(hm,Math.floor(rnd()*3));q.fto=Math.min(ho,Math.floor(rnd()*2))}}
  const p=makePoint(m,r,q);p.t=0;m.points.push(p)}
 return m}
function tipsHtml(t,sc){if(!t.length)return'';const pd=t.filter(x=>x.k==='pdca+'),gd=t.filter(x=>x.k!=='pdca+'&&x.p===1),bd=t.filter(x=>x.k!=='pdca+'&&x.p>1),rg=gd.slice(2),rx=bd.slice(2);
 const sec=(c,ttl,a)=>a.length?'<div class="tsec '+c+'"><h4>'+ttl+'</h4><ul>'+a.map(liB).join('')+'</ul></div>':'';
 return'<div class="tips"><h3>ここがポイント（通算）</h3>'+sec('good','◎ 良かった点',gd.slice(0,2))+sec('bad','△ 課題',bd.slice(0,2))+(rg.length||rx.length?'<details><summary>ほかのコメント（'+(rg.length+rx.length)+'件）</summary>'+sec('good','◎ 良かった点（ほか）',rg)+sec('bad','△ 課題（ほか）',rx)+'</details>':'')+(sc?'<p class="muted scope">'+esc(sc)+'</p>':'')+'</div>'}
function spark(title,series,labels,opt){const W=320,H=130,L=32,R=10,T=12,B=22,n=labels.length,vals=series.flatMap(s=>s.v).filter(v=>v!=null);
 if(!vals.length)return'<div class="spark"><div class="sph"><b>'+title+'</b></div><p class="muted" style="margin:8px 0">記録なし</p></div>';
 const mx=opt.max??Math.max(1,...vals),x=i=>n<2?L+(W-L-R)/2:L+i*(W-L-R)/(n-1),y=v=>T+(H-T-B)*(1-v/mx);
 let g='<line x1="'+L+'" y1="'+y(0)+'" x2="'+(W-R)+'" y2="'+y(0)+'" stroke="var(--line)"/><line x1="'+L+'" y1="'+y(mx)+'" x2="'+(W-R)+'" y2="'+y(mx)+'" stroke="var(--line)" stroke-dasharray="3 3"/><text x="'+(L-5)+'" y="'+(y(mx)+4)+'" text-anchor="end" font-size="10" fill="var(--mute)">'+mx+(opt.unit||'')+'</text><text x="'+(L-5)+'" y="'+(y(0)+4)+'" text-anchor="end" font-size="10" fill="var(--mute)">0</text>';
 series.forEach(s=>{const pts=s.v.map((v,i)=>v==null?null:[x(i),y(v)]);let d='',pen=false;pts.forEach(p=>{if(!p){pen=false;return}d+=(pen?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);pen=true});g+=(d?'<path d="'+d+'" fill="none" stroke="'+s.c+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>':'')+pts.map(p=>p?'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.5" fill="'+s.c+'"/>':'').join('')});
 g+=labels.map((l,i)=>(n<=7||i===0||i===n-1||i===Math.floor((n-1)/2))?'<text x="'+x(i).toFixed(1)+'" y="'+(H-6)+'" text-anchor="'+(n>1&&i===0?'start':n>1&&i===n-1?'end':'middle')+'" font-size="10" fill="var(--mute)">'+esc(l)+'</text>':'').join('');
 return'<div class="spark"><div class="sph"><b>'+title+'</b>'+(series.length>1?series.map(s=>'<span><i style="background:'+s.c+'"></i>'+s.n+'</span>').join(''):'')+'</div><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(title)+'">'+g+'</svg></div>'}
function playerIndex(){const o={};Object.values(M).filter(m=>m.points.length).sort(byOrd).forEach(m=>['me','opp'].forEach(sd=>{const mm=sd==='me'?m:{...mirror(m),__opp:true};const S=stats([mm]);
 Object.entries(S.ind).forEach(([k,x])=>{if(k.startsWith(m.id+':'))return;const e=o[k]||(o[k]={k,n:x.n,team:x.team,pos:x.pos,list:[]});e.n=x.n;if(x.team)e.team=x.team;if(x.pos)e.pos=x.pos;e.list.push(mm)})}));return o}
