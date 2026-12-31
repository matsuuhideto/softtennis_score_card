/* ソフトテニス スコアノート — analysis.js（計算と分析コメント）
   成績の集計・評価・コメントの判定。画面（DOM）にはふれないので、テストで単体で動かせる。
   画面の状態（side・M など）は ui.js / store.js で決まり、実行時に参照する。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */
function knownPlayers(){const o={};Object.values(M).sort((a,b)=>a.created-b.created).forEach(m=>[m.pl,m.op].forEach(L=>(L||[]).forEach(q=>{const k=pkOf(q);if(k)o[k]={...q,id:k}})));return Object.values(o)}
const bar=(l,v,max,col,unit)=>'<div class="bar"><span>'+l+'</span><span class="t"><i style="width:'+(max?Math.round(v/max*100):0)+'%;background:'+col+'"></i></span><em>'+v+(unit||'')+'</em></div>';
// 「合計」の行か（どの言語の表でも見分ける。辞書の ana.total をふくむ見出し）
const isTotalRow=v=>{const s=String(v||'').toLowerCase();return anyLang('ana.total').some(w=>w&&s.includes(String(w).toLowerCase()))};
function missTable(mis){const ks=Object.keys(MISS).filter(k=>k!=='out'||mis.some(p=>p.miss==='out')),rows=[[T('ana.1'),p=>p.shot==='receive'],[T('ana.2'),p=>STK.includes(p.shot)],[T('ana.3'),p=>p.shot==='stroke'],[T('ana.4'),p=>p.shot==='midlob'],[T('ana.5'),p=>p.shot==='lob'],[T('ana.6'),p=>p.shot==='volley'],[T('ana.7'),p=>p.shot==='smash'],[T('ana.8'),p=>!p.shot]];
 const M=mis.filter(p=>p.shot!=='serve'),d=rows.map(([l,f])=>{const a=M.filter(f);return[l,...ks.map(k=>a.filter(p=>p.miss===k).length),a.filter(p=>!MISS[p.miss]).length,a.length]}).filter((r,i)=>r[r.length-1]||i===1);
 if(!M.length)return T('ana.9');const mx=Math.max(1,...d.filter(r=>!isTotalRow(r[0])).flatMap(r=>r.slice(1,ks.length+1)));
 const td=v=>'<td style="background:color-mix(in srgb,var(--opp) '+Math.round(v/mx*55)+'%,transparent)">'+(v||'')+'</td>';
 const tot=[T('ana.10'),...ks.map(k=>M.filter(p=>p.miss===k).length),M.filter(p=>!MISS[p.miss]).length,M.length];
 return T('ana.17',{0:ks.map(k=>'<th>'+({net:T('ana.11'),left:T('ana.12'),long:T('ana.13'),right:T('ana.14'),other:T('ana.15'),out:T('ana.16')}[k]||MISS[k])+'</th>').join(''),1:d.concat([tot]).map(r=>'<tr><th>'+r[0]+'</th>'+r.slice(1,-1).map(td).join('')+'<td><b>'+r[r.length-1]+'</b></td></tr>').join('')})}
function hitsOf(p,side){if(!(p.rally>0))return 0;const n=p.rally,h=p.srv===side?Math.ceil(n/2):Math.floor(n/2);return Math.max(0,h-1)}
function rallyShare(P){const a=P.filter(p=>p.rally>0);if(!a.length)return null;const o={n:a.length,tot:a.reduce((x,p)=>x+p.rally,0)};
 ['me','opp'].forEach(sd=>{const k=sd==='me'?'ftm':'fto';o[sd]={all:a.reduce((x,p)=>x+(p.srv===sd?Math.ceil(p.rally/2):Math.floor(p.rally/2)),0),hit:a.reduce((x,p)=>x+hitsOf(p,sd),0),ft:a.reduce((x,p)=>x+(p[k]||0),0)};o[sd].rate=pct(o[sd].ft,o[sd].hit)});return o}
function handTable(dec,mis){const all=dec.concat(mis),rows=[];
 for(const s in SHOT){if(s==='serve')continue;if(s==='stroke')rows.push([T('ana.18'),p=>STK.includes(p.shot)]);rows.push([(STK.includes(s)?'└ ':'')+SHOT[s],p=>p.shot===s]);if(s==='volley')[['low',T('ana.19')],['mid',T('ana.20')],['high',T('ana.21')]].forEach(([v,l])=>{if(all.some(p=>p.shot==='volley'&&p.vh===v))rows.push([l,p=>p.shot==='volley'&&p.vh===v])})}
 const c=(arr,f,hd)=>arr.filter(p=>f(p)&&p.hand===hd).length;
 const d=rows.map(([l,f])=>[l,c(dec,f,'fh'),c(mis,f,'fh'),c(dec,f,'bh'),c(mis,f,'bh'),all.filter(p=>f(p)&&!p.hand).length]);
 const mx=Math.max(1,...d.flatMap(r=>r.slice(1,5)));
 const td=(v,k)=>'<td style="background:color-mix(in srgb,var(--'+k+') '+Math.round(v/mx*55)+'%,transparent)">'+v+'</td>';
 return T('ana.23',{0:d.map(r=>'<tr><th>'+r[0]+'</th>'+td(r[1],'clay')+td(r[2],'opp')+td(r[3],'clay')+td(r[4],'opp')+'</tr>').join(''),1:d.some(r=>r[5])?T('ana.22',{0:d.reduce((a,r)=>a+r[5],0)}):''})}
const SQT={1:{g:[60,10],o:[50,20]},2:{g:[50,15],o:[40,25]}};
function sqOf(arr,v){const my=arr.filter(p=>p.srv==='me'),a=my.filter(p=>p.sv===v),ra=a.filter(p=>p.w==='opp'&&p.how==='nice'&&p.shot==='receive').length,rk=a.filter(p=>p.rally>0),att=v===1?my.filter(p=>p.sv!=null).length:my.filter(p=>p.sv===2||p.sv===0).length;
 return{v,n:a.length,att,inr:pct(a.length,att),win:pct(a.filter(p=>p.w==='me').length,a.length),rae:pct(ra,a.length),ra,rn:rk.length,s3:pct(rk.filter(p=>p.w==='me'&&p.rally<=3).length,rk.length),h4:pct(rk.filter(p=>p.w==='opp'&&p.how==='nice'&&p.rally<=4).length,rk.length),eff:pct(rk.filter(p=>p.w==='me'&&p.rally<=3).length,rk.length)}}
const pe=(arr,k)=>{const a=arr.filter(p=>p.rally>0);return pct(a.filter(p=>p.w==='me'&&p.rally<=k).length,a.length)};
function faultPat(c){const n=Object.values(c).reduce((a,b)=>a+b,0);if(n<8)return null;const e=Object.entries(c).sort((a,b)=>b[1]-a[1]);if(e[0][1]/n>=.6)return{t:'bias',k:e[0][0],sh:pct(e[0][1],n),n};if(e.length>=3&&e[0][1]/n<.5)return{t:'spread',n};return{t:'mid',n}}
const FADV=I18NMAP({long:'ana.24',net:'ana.25',side:'ana.26',center:'ana.27',foot:'ana.28',other:''});
const CSC={center:'var(--clay)',body:'var(--ball)',wide:'light-dark(#2f5d8a,#3a6a98)'};
function courseSplit(pts){const rows=[[1,'R',T('ana.29')],[1,'L',T('ana.30')],[2,'R',T('ana.31')],[2,'L',T('ana.32')]];
 const out=rows.map(([v,sd,l])=>{const a=pts.filter(p=>p.srv==='me'&&p.sv===v&&p.ss===sd&&SVC[p.svc]);if(!a.length)return'';const sg=Object.keys(SVC).map(k=>{const n=a.filter(p=>p.svc===k).length,w=pct(n,a.length);return n?T('ana.33',{0:k==='body'?'b':'',1:w,2:CSC[k],3:SVC[k],4:n,5:w>=14?w+'%':''}):''}).join('');return T('ana.34',{0:l,1:a.length,2:sg})}).join('');
 return out?T('ana.35',{0:Object.keys(SVC).map(k=>'<span><i style="background:'+CSC[k]+'"></i>'+SVC[k]+'</span>').join(''),1:out}):''}
function grade(q,v){if(!q.att)return['—',T('ana.36')];if(q.att<5)return['—',T('ana.37',{0:8-q.att})];if(q.att<8){const g=grade({...q,att:8},v);return g[0]==='◎'?g:['—',T('ana.37',{0:8-q.att})]}const r=q.rn>=8;
 if(v===1){if(q.inr>=60&&(r?q.s3>=35:q.win>=60))return['◎',T('ana.38')];if(q.inr>=50&&(r?q.s3>=20:q.win>=45))return['○',T('ana.39')];return['△',T('ana.40')]}
 if(q.inr>=85&&(r?q.h4<=15:q.win>=50))return['◎',T('ana.38')];if(q.inr>=75&&(r?q.h4<=30:q.win>=40))return['○',T('ana.39')];return['△',T('ana.40')]}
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
 S.ind={};ms.forEach(m=>{if(!m.pl)return;const g=i=>{const q=m.pl[i],k=pkOf(q)||(q.team===undefined?'name:'+q.n:m.id+':'+i);return S.ind[k]||(S.ind[k]={n:q.n,team:q.team||'',pos:q.pos,sv:[],rc:[],dec:[],mis:[],ft:0,lure:0,fh:0,ftr:0})};const fi=m.pl.filter(q=>q.pos==='front').length===1?m.pl.findIndex(q=>q.pos==='front'):-1;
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
// 目標の文から、どの数字で判定するかを決める（言葉の表は i18n.js の I18N_GOAL。日本語・英語どちらの文でも読める）
const GOAL=(typeof window!=='undefined'&&window.I18N_GOAL)||{metrics:[],num:{ten:[],pct:[],count:[]}};
function goalMetric(g){const s=String(g||'').toLowerCase();for(const [id,groups] of GOAL.metrics)if(groups.every(ws=>ws.some(w=>s.includes(String(w).toLowerCase()))))return id;return null}
function metricOf(g,S){const P=S.P,sec=P.filter(p=>p.srv==='me'&&(p.sv===2||p.sv===0)),mm=S.myMiss.length;let l,lc=null,v,u='%',lower=false,n=null,c=null;
 const id=goalMetric(g);
 if(id==='df'){l='goal.m.df';lc='goal.c.df';n=sec.length;c=S.df;v=pct(c,n);lower=true}
 else if(id==='rcvMiss'){const rn=P.filter(p=>p.srv==='opp'&&(p.sv===1||p.sv===2)).length;l='goal.m.rcvMiss';lc='goal.c.rcvMiss';n=rn;c=S.myMiss.filter(p=>p.shot==='receive').length;v=pct(c,n);lower=true}
 else if(id==='net'){l='goal.m.net';lc='goal.c.net';n=mm;c=S.net;v=pct(c,n);lower=true}
 else if(id==='rcv'){l='goal.m.rcv';n=P.filter(p=>p.srv==='opp').length;v=S.rcvWin}
 else if(id==='sec'){l='goal.m.sec';n=sec.length;v=pct(sec.filter(p=>p.sv===2).length,n)}
 else if(id==='first'){l='goal.m.first';n=S.sq1.att;v=S.first}
 else if(id==='miss'){l='goal.m.miss';lc='goal.c.miss';n=P.length;c=mm;v=pct(c,n);lower=true}
 else return null;
 return{l:T(l),lc:lc&&T(lc),v,u,lower,n,c}}
function goalNum(g){const N=GOAL.num,alt=a=>a.map(reEsc).join('|')||'(?!)';
 let mt=String(g).match(new RegExp('(\\d+(?:\\.\\d+)?)\\s*('+alt(N.ten.concat(N.pct))+')'));if(mt)return{num:N.ten.includes(mt[2])?+mt[1]*10:+mt[1],unit:'%'};
 mt=String(g).match(new RegExp('(\\d+)\\s*('+alt(N.count)+')(?!'+alt(N.countNot||[])+')','i'));return mt?{num:+mt[1],unit:'count'}:{num:null,unit:null}}
function goalCheck(g,S){const{num,unit}=goalNum(g);
 const q=metricOf(g,S);if(!q)return null;let{l,v,u,lower}=q;if(unit==='count'&&q.c!=null){l=q.lc;v=q.c;u='count'}
 const U=u==='count'?T('goal.unit.count'):u;
 if(v==null)return T('goal.noData',{0:g,1:l});
 let s=T('goal.result',{0:g,1:l,2:v,3:U});
 if(num!=null&&unit===u){const ok=lower?v<=num:v>=num;s+=ok?T('goal.ok'):(lower?T('goal.over',{0:Math.abs(Math.round((v-num)*10)/10),1:U}):T('goal.left',{0:Math.abs(Math.round((num-v)*10)/10),1:U}))}
 return s}
function actCheck(prev,cur){if(!prev||!prev.next)return null;const a=metricOf(prev.next,stats([prev])),b=metricOf(prev.next,stats([cur]));
 if(!a)return{t:T('ana.41',{0:prev.next}),ok:null};
 if(a.v==null||b.v==null||a.n<8||b.n<8)return{t:T('ana.42',{0:prev.next,1:a.l}),ok:null};
 const d=Math.round((b.v-a.v)*10)/10,better=a.lower?d<0:d>0;return{t:T('goal.change',{0:prev.next,1:a.l,2:a.v+a.u,3:b.v+b.u,4:d===0?T('ana.43'):better?T('ana.44'):T('ana.45')}),ok:d===0?null:better}}
function rcvSplit(arr,v){const a=arr.filter(p=>p.srv==='opp'&&p.sv===v),L=a.filter(p=>p.w==='opp'),W=a.filter(p=>p.w==='me'),ours=p=>p.actor&&p.actor[0]==='p',theirs=p=>p.actor&&p.actor[0]==='o';
 const ace=L.filter(p=>p.how==='nice'&&p.shot==='serve').length,rm=L.filter(p=>p.how==='miss'&&p.shot==='receive'&&ours(p)).length,rk=a.filter(p=>p.rally>0),k3=f=>L.filter(p=>p.rally===3&&p.how==='nice'&&theirs(p)&&f(p)).length;
 const cr=a.filter(p=>RCVA[p.rcv]);return{n:a.length,win:W.length,ace,rm,fail:ace+rm,ok:a.length-ace-rm,rk:rk.length,f3:k3(p=>p.who==='front'),b3:k3(p=>p.who!=='front'),dbl:a.some(p=>p.who),ra:W.filter(p=>p.how==='nice'&&p.shot==='receive'&&ours(p)).length,cr:cr.length,bh:cr.filter(p=>p.rcv==='bb'||p.rcv==='fb').length,e4:rk.filter(p=>p.w==='me'&&p.rally<=4).length}}
function rcvTips(arr,TP){const A=rcvSplit(arr,1),B=rcvSplit(arr,2),F=T('ana.46'),S2=T('ana.47');
 if(A.n>=8){const fr=pct(A.fail,A.n);if(fr>=20)TP(3,'rf1',T('ana.48',{0:F,1:pct(A.ok,A.n),2:A.ok,3:A.n,4:A.ace,5:A.rm}))}
 if(A.rk>=8){const f3=pct(A.f3,A.rk),b3=pct(A.b3,A.rk);
  if(A.dbl&&f3>=15)TP(3,'rf2',T('ana.49',{0:F,1:pct(A.rk-A.f3,A.rk),2:A.rk-A.f3,3:A.rk}));
  if(b3>=15)TP(2,'rf3',T('ana.52',{0:F,1:A.dbl?T('ana.50'):T('ana.51'),2:pct(A.rk-A.b3,A.rk),3:A.rk-A.b3,4:A.rk}))}
 if(A.ra)TP(1,'',T('ana.53',{0:F,1:A.ra}));
 if(A.cr>=5&&A.bh/A.cr>=.2)TP(1,'',T('ana.54',{0:F,1:pct(A.bh,A.cr),2:A.bh,3:A.cr}));
 if(A.n>=5&&pct(A.fail,A.n)<=10&&(A.rk<5||pct(A.f3+A.b3,A.rk)<=10))TP(1,'',T('ana.56',{0:F,1:pct(A.ok,A.n),2:A.rk>=5?T('ana.55',{0:pct(A.rk-A.f3-A.b3,A.rk)}):''}));
 if(B.rk>=5){const e=pct(B.e4,B.rk);if(e<25&&B.rk>=8)TP(3,'rs1',T('ana.57',{0:S2,1:e,2:B.e4,3:B.rk}));else if(e>=35)TP(1,'',T('ana.58',{0:S2,1:e,2:B.e4,3:B.rk}))}
 if(B.n>=8){const m=pct(B.rm,B.n),w=pct(B.win,B.n);if(m>=25)TP(2,'rs2',T('ana.59',{0:S2,1:m,2:B.rm,3:B.n}));
  if(B.rk<8&&w<45)TP(2,'rs3',T('ana.60',{0:S2,1:w,2:B.win,3:B.n}));
}
 if(B.ra)TP(1,'',T('ana.61',{0:S2,1:B.ra}))}
function rcvTable(arr){const A=rcvSplit(arr,1),B=rcvSplit(arr,2);if(!A.n&&!B.n)return'';const d=A.dbl||B.dbl,q=(a,b)=>b?pct(a,b)+'%<small class="muted"> '+a+'/'+b+'</small>':'—';
 const rows=[[T('ana.62'),x=>T('ui.139',{0:x.n})],[T('ana.63'),x=>q(x.win,x.n)],[T('ana.64'),x=>q(x.ok,x.n)],...(d?[[T('ana.65'),x=>q(x.rk-x.f3,x.rk)]]:[]),[d?T('ana.66'):T('ana.67'),x=>q(x.rk-x.b3,x.rk)],[T('ana.68'),x=>T('ui.139',{0:x.ra})],[T('ana.69'),x=>q(x.bh,x.cr)],[T('ana.70'),x=>q(x.e4,x.rk)]];
 return T('ana.71',{0:rows.map(([l,g])=>'<tr><th>'+l+'</th><td>'+g(A)+'</td><td>'+g(B)+'</td></tr>').join('')})}
const DUP=(((typeof window!=='undefined'&&window.I18N_MATCH)||{dup:[]}).dup).map(g=>g.map(x=>new RegExp(x)));
function dedup(t){let o=t;DUP.forEach(g=>{const ix=x=>g.findIndex(r=>r.test(x.x));const hit=o.filter(x=>ix(x)>=0);if(hit.length<2)return;const best=Math.min(...hit.map(ix));o=o.filter(x=>{const i=ix(x);return i<0||i===best})});return o}
const PAIRK=new Set(['r13','r14+','r16','r17','r22','r23','r26','r27','r30','r31','r32','r33','r34','r34+','r35','r36+','df0+','omi','pdca+','uf','fo','atk+']);
function tipsGen(S,one,deep=true,mode){const t=[],TP=(p,k,x)=>t.push({p,k,x,i:t.length}),P=S.P,ms=S.ms,nice=S.won.filter(p=>p.how==='nice'&&p.pa!==null);
 /* サーブ */
 if(S.first!=null&&S.sq1.att>=5){if(S.first<60){if(S.sq1.att>=8)TP(2,'first',T('ana.72',{0:S.first}))}else TP(1,'first+',T('ana.73',{0:S.first}))}
 {const n2=P.filter(p=>p.srv==='me'&&(p.sv===2||p.sv===0)).length,r=pct(S.df,n2);if(n2>=8&&S.df>=2&&r>=20)TP(2,'df',T('ana.74',{0:S.df,1:n2,2:r}))}
 {const sv=P.filter(p=>p.srv==='me'&&p.sv!=null),n2=sv.filter(p=>p.sv===2||p.sv===0).length;if(sv.length>=5&&S.df===0)TP(1,'df0+',T('ana.79',{0:ms.length===1?T('ana.75'):T('ana.76',{0:ms.length}),1:n2?T('ana.77',{0:n2}):T('ana.78')}))}
 const q1=S.sq1,q2=S.sq2;
 [[q1,1,T('ana.80')],[q2,2,T('ana.81')]].forEach(([q,v,l])=>{if(grade(q,v)[0]==='◎')TP(1,'',T('ana.84',{0:l,1:v===1?T('ana.82',{0:q.inr,1:q.rn?q.s3+'%':'—'}):T('ana.83',{0:q.inr,1:q.rn?q.h4+'%':'—'})}));else if(grade(q,v)[0]==='△')TP(2,'sq'+v,T('ana.87',{0:l,1:v===1?T('ana.85',{0:q.inr,1:q.win,2:q.rn?q.s3+'%':'—'}):T('ana.86',{0:q.inr,1:q.win,2:q.rn?q.h4+'%':'—'})}))});
 const svAdv=v=>{const sk=v===1?'st1':'st2',q=v===1?q1:q2,inP=P.filter(p=>p.srv==='me'&&p.sv===v);if(q.att<8||q.inr<(v===1?60:80))return;
  const bad=a=>{const r=a.filter(p=>p.rally>0);if(r.length<8)return null;const x=v===1?pct(r.filter(p=>p.w==='me'&&p.rally<=3).length,r.length):pct(r.filter(p=>p.w==='opp'&&p.how==='nice'&&p.rally<=4).length,r.length);return(v===1?x<20:x>=30)?x:null};
  const L=v===1?T('ana.80'):T('ana.81'),MT=v===1?T('ana.88'):T('ana.89'),ir=v===1?T('ana.90'):T('ana.91');
  [['over',inP.filter(p=>p[sk]==='over')],['under',inP.filter(p=>p[sk]==='under')],['',inP.filter(p=>!p[sk])]].forEach(([k,a])=>{const x=bad(a);if(x==null)return;
   const hd=T('ana.94',{0:L,1:k==='over'?T('ana.92'):k==='under'?T('ana.93'):'',2:ir,3:q.inr,4:MT,5:x});
   if(k==='under'){TP(3,'sa'+v+k,T('ana.95',{0:hd}));return}
   const c=a.filter(p=>SVC[p.svc]),bd=c.filter(p=>p.svc==='body').length;
   if(c.length>=4&&bd/c.length>=.4)TP(3,'sa'+v+k,T('ana.96',{0:hd,1:pct(bd,c.length)}));
   else if(c.length>=4)TP(3,'sa'+v+k,T('ana.99',{0:hd,1:v===1?T('ana.97'):T('ana.98')}));
   else TP(3,'sa'+v+k,T('ana.100',{0:hd}))})};
 svAdv(1);svAdv(2);
 const F=ms.map(flow),sum=k=>F.reduce((a,f)=>a+f[k],0);
 if(sum('dfImp')>=1)TP(2,'r3',T('ana.101',{0:sum('dfImp')}));
 const c1={};P.forEach(p=>{if(p.srv==='me'&&p.sv===1&&SVC[p.svc])c1[p.svc]=(c1[p.svc]||0)+1});const n1=Object.values(c1).reduce((a,b)=>a+b,0),e1=Object.entries(c1).sort((a,b)=>b[1]-a[1])[0];
 if(n1>=8&&e1[1]/n1>=.7)TP(2,'r4',T('ana.102',{0:SVC[e1[0]],1:pct(e1[1],n1)}));
 /* レシーブ */
 {const rm=S.myMiss.filter(p=>p.shot==='receive').length,rn=P.filter(p=>p.srv==='opp'&&(p.sv===1||p.sv===2)).length,r=pct(rm,rn);if(rn>=8&&rm>=2&&r>=20)TP(3,'r7',T('ana.103',{0:rm,1:rn,2:r}))}
 if(S.rcvWin!=null&&P.filter(p=>p.srv==='opp').length>=8&&S.rcvWin<40)TP(2,'rcv',T('ana.104',{0:S.rcvWin}));
 const rc=Object.keys(RCVA).map(k=>[k,S.rcv[k]]).filter(e=>e[1][1]>=8).map(([k,[w,n]])=>[k,pct(w,n)]).sort((a,b)=>b[1]-a[1]);
 if(rc.length>=2&&rc[0][1]-rc[rc.length-1][1]>=20)TP(2,'r8',T('ana.105',{0:RCVA[rc[0][0]],1:rc[0][1],2:RCVA[rc[rc.length-1][0]],3:rc[rc.length-1][1]}));
 const at=P.filter(p=>p.srv==='opp'&&p.rcv==='atk'),am=at.filter(p=>p.w==='opp'&&p.how==='miss').length;
 if(at.length>=8&&am>=2&&am/at.length>=.4)TP(2,'r9',T('ana.106',{0:am,1:pct(am,at.length)}));
 const tw=P.filter(p=>p.srv==='opp'&&['tb','tc','tf'].includes(p.rcv)),tww=pct(tw.filter(p=>p.w==='me').length,tw.length);
 if(tw.length>=5&&tww>=55)TP(1,'',T('ana.107',{0:tww,1:tw.length}));
 /* ラリーの長さ */
 const s3=P.filter(p=>p.srv==='me'&&p.rally>0&&p.rally<=3),r4=P.filter(p=>p.srv==='opp'&&p.rally>0&&p.rally<=4),ws=pct(s3.filter(p=>p.w==='me').length,s3.length),wr=pct(r4.filter(p=>p.w==='me').length,r4.length);
 {const a=S.sEff,b=S.rEff,x=pct(...a),y=pct(...b);if((a[1]>=8&&x<25)||(b[1]>=8&&y<20))TP(3,'r12',T('ana.108',{0:a[1]?x+'%':'—',1:b[1]?y+'%':'—'}));else if(a[1]>=5&&b[1]>=5&&x>=35&&y>=25)TP(1,'',T('ana.109',{0:x,1:y}))}
 {const ba=P.filter(p=>p.srv==='me'&&SVC[p.svc]),bn=ba.filter(p=>p.svc==='body').length;if(ba.length>=8&&bn/ba.length>=.4)TP(3,'body',T('ana.110',{0:pct(bn,ba.length),1:bn,2:ba.length}))}
 [['sf1',T('ana.111')],['sf2',T('ana.112')]].forEach(([k,l])=>{const c={};P.forEach(p=>{if(p.srv==='me'&&SF[p[k]])c[p[k]]=(c[p[k]]||0)+1});const fp=faultPat(c);if(!fp)return;
  if(fp.t==='bias')TP(3,'fb'+k,T('ana.113',{0:l,1:SF[fp.k],2:fp.sh,3:FADV[fp.k]}));else if(fp.t==='spread')TP(3,'fs'+k,T('ana.114',{0:l,1:fp.n}))});
 const sh=P.filter(p=>p.rally>0&&p.rally<=3),lg=P.filter(p=>p.rally>=7);
 if(sh.length>=5&&lg.length>=5){const a=pct(sh.filter(p=>p.w==='me').length,sh.length),b=pct(lg.filter(p=>p.w==='me').length,lg.length);
  if(b-a<=-15&&sh.length>=8&&lg.length>=8)TP(2,'r13',T('ana.115',{0:a,1:b}));
  else if(b-a>=10)TP(1,'r14+',T('ana.116',{0:a,1:b}))}
 /* ミス・決定打 */
 if(S.myMiss.length>=8&&S.myMiss.length>=2*nice.length)TP(3,'r16',T('ana.117',{0:S.myMiss.length,1:nice.length}));
 if(S.niceOpp>=3&&S.niceOpp>S.oppMiss)TP(2,'r17',T('ana.118',{0:S.niceOpp,1:S.oppMiss}));
 {const mn=S.myMiss.length;if(mn>=8&&S.net>=3&&S.net/mn>=.5)TP(2,'r18',T('ana.119',{0:pct(S.net,mn),1:S.net,2:mn}))}
 const Lf=S.missK.left,Rt=S.missK.right;if(Lf+Rt>=8&&Math.max(Lf,Rt)/(Lf+Rt)>=.7){const sd=Lf>Rt?T('ana.12'):T('ana.14');TP(2,'r19',T('ana.120',{0:sd,1:Lf,2:Rt,3:sd}))}
 if(S.myMiss.length>=8&&S.missK.long>=3&&S.missK.long/S.myMiss.length>=.3)TP(2,'r20',T('ana.121',{0:pct(S.missK.long,S.myMiss.length),1:S.missK.long,2:S.myMiss.length}));
 {const ev=shotEval(S.won.filter(p=>p.how==='nice'&&p.pa!==null),S.myMiss);if(ev.bad[0])TP(2,'shot',ev.bad[0].t)}
 const HN={fh:T('ana.122'),bh:T('ana.123')},cb={},ad=(p,i)=>{if(!p.hand||!SHOT[p.shot])return;const k=p.hand+'|'+p.shot;(cb[k]=cb[k]||[0,0])[i]++};nice.forEach(p=>ad(p,0));S.myMiss.forEach(p=>ad(p,1));
 const ce=Object.entries(cb),wm=[...ce].sort((a,b)=>b[1][1]-a[1][1])[0];if(wm&&wm[1][1]>=3){const[hd,s]=wm[0].split('|');TP(2,'hs',T('ana.124',{0:HN[hd],1:SHOT[s],2:wm[1][1],3:pct(wm[1][1],S.myMiss.length)}))}
 const best=ce.filter(e=>e[1][0]>=4&&e[1][0]+e[1][1]>=6&&e[1][0]/(e[1][0]+e[1][1])>=.6).sort((a,b)=>b[1][0]/(b[1][0]+b[1][1])-a[1][0]/(a[1][0]+a[1][1]))[0];
 if(best){const[hd,s]=best[0].split('|'),[d,mi]=best[1];TP(1,'',T('ana.125',{0:HN[hd],1:SHOT[s],2:pct(d,d+mi),3:d,4:d+mi}))}
 /* 前衛・後衛 */
 const wh=P.filter(p=>p.who&&p.pa!==null).length,fd=S.who.front[0],fm=S.who.front[1],bm=S.who.back[1];
 const wW=P.filter(p=>p.w==='me'&&p.who&&p.pa!==null).length;if(wW>=8&&fd/wW<.15)TP(3,'r22',T('ana.126',{0:pct(fd,wW),1:fd,2:wW}));
 if(fm>=2&&fm>fd)TP(2,'r23',T('ana.127',{0:fm,1:fd}));
 const bs=S.myMiss.filter(p=>p.who==='back'&&p.pa!==null&&STK.includes(p.shot)).length;if(bm>=8&&bs/bm>.5)TP(2,'r24',T('ana.128',{0:pct(bs,bm)}));
 {const sm=S.shotMiss.smash,sn=sm+nice.filter(p=>p.shot==='smash').length;if(sn>=6&&sm>=2&&sm/sn>=.4)TP(2,'r25',T('ana.129',{0:sm,1:sn,2:pct(sm,sn)}))}
 {const n=P.filter(p=>p.w==='opp'&&p.omi).length,lc=S.lost.length;if(lc>=8&&n>=2&&n/lc>=.1)TP(3,'omi',T('ana.130',{0:n,1:pct(n,lc)}))}
 /* 個人 */
 const I=Object.values(S.ind);
 if(I.length===2){const[a,b]=I[0].mis.length>=I[1].mis.length?I:[I[1],I[0]];if(a.pos&&a.pos===b.pos&&a.mis.length>=8&&a.mis.length>=2*b.mis.length)TP(3,'r26',T('ana.131',{0:a.n,1:a.mis.length,2:b.mis.length,3:a.n}));
  const rw=I.map(x=>[x.n,x.rc.length,pct(x.rc.filter(p=>p.w==='me').length,x.rc.length)]);if(rw.every(r=>r[1]>=8)&&Math.abs(rw[0][2]-rw[1][2])>=20)TP(2,'r27',T('ana.132',{0:rw[0][0],1:rw[0][2],2:rw[1][0],3:rw[1][2],4:rw[0][2]<rw[1][2]?rw[0][0]:rw[1][0]}))}
 I.forEach(x=>{{const c={};x.sv.forEach(p=>['sf1','sf2'].forEach(k=>{if(SF[p[k]])c[p[k]]=(c[p[k]]||0)+1}));const fp=faultPat(c);if(fp&&fp.t==='bias')TP(2,'fbi',T('ana.133',{0:x.n,1:SF[fp.k],2:fp.sh,3:FADV[fp.k]}));else if(fp&&fp.t==='spread')TP(2,'fsi',T('ana.134',{0:x.n}))}
  [1,2].forEach(v=>{const q=sqOf(x.sv,v);if(grade(q,v)[0]==='△')TP(2,'r28',T('ana.135',{0:x.n,1:v===1?T('ana.80'):T('ana.81'),2:v===1?T('ana.82',{0:q.inr,1:q.rn?q.s3+'%':'—'}):T('ana.83',{0:q.inr,1:q.rn?q.h4+'%':'—'})}))});
  {const ev=shotEval(x.dec,x.mis);if(ev.good[0])TP(1,'',T('ana.136',{0:x.n,1:ev.good[0].t}))}});
 /* 試合の流れ */
 if(S.deuce[1]>=2&&S.deuce[0]/S.deuce[1]<.5)TP(3,'r30',T('ana.137',{0:S.deuce[0],1:S.deuce[1]-S.deuce[0]}));
 if(sum('runs')>=1)TP(2,'r31',T('ana.138',{0:sum('runs')}));
 if(sum('gpMiss')>=1)TP(2,'r32',T('ana.139',{0:sum('gpMiss')}));
 const h0=F.reduce((a,f)=>[a[0]+f.halves[0][0],a[1]+f.halves[0][1]],[0,0]),h1=F.reduce((a,f)=>[a[0]+f.halves[1][0],a[1]+f.halves[1][1]],[0,0]);
 if(h0[1]>=8&&h1[1]>=8){const a=pct(...h0),b=pct(...h1);if(Math.abs(a-b)>=20)TP(2,'r33',T('ana.142',{0:a,1:b,2:a<b?T('ana.140'):T('ana.141')}))}
 const fw=F.filter(f=>f.final==='me').length,fl=F.filter(f=>f.final==='opp').length;if(ms.length===1&&fw)TP(1,'r34+',T('ana.143',{0:F[0].fsc}));else if(ms.length===1&&fl)TP(2,'r34',T('ana.144',{0:F[0].fsc}));else if(fw+fl>=2)TP(fw>=fl?1:2,fw>=fl?'r34+':'r34',T('ana.147',{0:fw,1:fl,2:fw>=fl?T('ana.145'):T('ana.146')}));
 /* 陣形 */
 const dP=P.filter(p=>p.fmOpp==='dfront'),oP=P.filter(p=>p.fmOpp&&p.fmOpp!=='dfront');
 if(dP.length>=10&&oP.length>=10){const a=pct(dP.filter(p=>p.w==='me').length,dP.length),b=pct(oP.filter(p=>p.w==='me').length,oP.length);if(b-a>=15)TP(2,'r35',T('ana.148',{0:a,1:b}))}
 const fm2=Object.entries(S.fmMe).filter(e=>e[1][1]>=5).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]);if(fm2.length>1)TP(1,'r36+',T('ana.149',{0:FM[fm2[0][0]],1:pct(...fm2[0][1])}));
 /* PDCA */
 if(deep&&one&&one.id!=='sample'){
  if(one.goal){const r=goalCheck(one.goal,S);if(r)TP(4,'pdca+',r)}
  const prev=Object.values(M).filter(m=>m.id!==one.id&&byOrd(m,one)<0&&m.points.length).sort((a,b)=>byOrd(b,a));
  if(prev[0]&&prev[0].next){const ac=actCheck(prev[0],one);if(ac)TP(4,'pdca+',T('ana.150',{0:ac.t}))}
  const pk0=pairKey(one),same=pk0?prev.filter(m=>pairKey(m)===pk0):[];
  if(same[0]){const Q=stats([same[0]]),dd=[],cmp=(l,a,b,u)=>{if(a==null||b==null)return;const d=a-b;if(Math.abs(d)>=(u==='count'?1:5))dd.push(l+' '+(d>0?'+':'−')+Math.abs(d)+u)};
   const NN=X=>{const me=X.P.filter(p=>p.srv==='me'),sc=me.filter(p=>p.sv===2||p.sv===0);return{f:X.sq1.att,s:me.length,r:X.P.filter(p=>p.srv==='opp').length,d:sc.length,dr:pct(X.df,sc.length)}},A=NN(S),Bq=NN(Q),ok=k=>A[k]>=8&&Bq[k]>=8;
   if(ok('f'))cmp(T('ana.151'),S.first,Q.first,'%');if(ok('s'))cmp(T('ana.152'),S.srvWin,Q.srvWin,'%');if(ok('r'))cmp(T('ana.153'),S.rcvWin,Q.rcvWin,'%');if(ok('d'))cmp(T('ana.154'),A.dr,Bq.dr,'%');
   if(dd.length)TP(4,'pdca+',T('ana.157',{0:one.singles?T('ana.155'):T('ana.156'),1:same[0].date,2:dd.join('・')}))}
  if(same.length>=2){const ks=[one,same[0],same[1]].map(m=>new Set(tips(stats([m]),m,false).map(x=>x.k).filter(k=>k&&!k.endsWith('+'))));const rp=[...ks[0]].filter(k=>ks[1].has(k)&&ks[2].has(k));
   if(rp.length){const lb=t.find(x=>x.k===rp[0]);TP(4,'pdca+',T('ana.158',{0:lb?lb.x.split('。')[0]:''}))}}}
 return t}
const tipsFinish=(t,mode)=>dedup(t).filter(x=>!mode||PAIRK.has(x.k)||(mode==='easy'&&['first','first+','df','df0+'].includes(x.k))).sort((a,b)=>b.p-a.p);
function ph(x){return esc(x.n)+' <small class="muted">'+[x.team,x.pos?(x.pos==='front'?T('ana.159'):T('ana.160')):T('ana.161')].filter(Boolean).map(esc).join('・')+'</small>'}
function serveAdvice(P,TP){[1,2].forEach(v=>{const sk=v===1?'st1':'st2',q=sqOf(P,v),inP=P.filter(p=>p.srv==='me'&&p.sv===v);if(q.att<8||q.inr<(v===1?60:80))return;
 const bad=a=>{const r=a.filter(p=>p.rally>0);if(r.length<8)return null;const x=v===1?pct(r.filter(p=>p.w==='me'&&p.rally<=3).length,r.length):pct(r.filter(p=>p.w==='opp'&&p.how==='nice'&&p.rally<=4).length,r.length);return(v===1?x<20:x>=30)?x:null};
 const L=v===1?T('ana.80'):T('ana.81'),MT=v===1?T('ana.88'):T('ana.89'),ir=v===1?T('ana.90'):T('ana.91');
 [['over',inP.filter(p=>p[sk]==='over')],['under',inP.filter(p=>p[sk]==='under')],['',inP.filter(p=>!p[sk])]].forEach(([k,a])=>{const x=bad(a);if(x==null)return;
  const hd=T('ana.94',{0:L,1:k==='over'?T('ana.92'):k==='under'?T('ana.93'):'',2:ir,3:q.inr,4:MT,5:x});
  if(k==='under'){TP(3,'sa'+v+k,T('ana.95',{0:hd}));return}
  const c=a.filter(p=>SVC[p.svc]),bd=c.filter(p=>p.svc==='body').length;
  if(c.length>=4&&bd/c.length>=.4)TP(3,'sa'+v+k,T('ana.96',{0:hd,1:pct(bd,c.length)}));
  else if(c.length>=4)TP(3,'sa'+v+k,T('ana.99',{0:hd,1:v===1?T('ana.97'):T('ana.98')}));
  else TP(3,'sa'+v+k,T('ana.100',{0:hd}))})})}
const KILL=['volley','smash'],LINK=['stroke','receive','lob','midlob'];
function shotEval(dec,mis){const o={good:[],bad:[]},c=s=>[dec.filter(p=>p.shot===s).length,mis.filter(p=>p.shot===s).length];
 KILL.forEach(s=>{const[d,m]=c(s);if(d+m<3)return;const n=d-m;if(n>=2&&d>=3)o.good.push({v:n,t:T('ana.162',{0:SHOT[s],1:n,2:d,3:m})});else if(n<=-3)o.bad.push({v:-n,t:T('ana.163',{0:SHOT[s],1:n,2:d,3:m})})});
 LINK.forEach(s=>{const[d,m]=c(s);if(d+m<5)return;const mr=pct(m,d+m),dr=pct(d,d+m);if(d+m>=8&&m>=4&&mr>=80)o.bad.push({v:m,t:T('ana.164',{0:SHOT[s],1:mr,2:d,3:m})});else if(d>=3&&dr>=35)o.good.push({v:dr,t:T('ana.165',{0:SHOT[s],1:dr,2:d,3:m,4:SHOT[s]})})});
 o.good.sort((a,b)=>b.v-a.v);o.bad.sort((a,b)=>b.v-a.v);return o}
function netShots(dec,mis){return Object.keys(SHOT).filter(s=>s!=='serve').map(s=>{const d=dec.filter(p=>p.shot===s).length,m=mis.filter(p=>p.shot===s).length;return[s,d,m,d-m]}).filter(e=>e[1]+e[2]>=3).sort((a,b)=>b[3]-a[3])}
const BASIS=((typeof window!=='undefined'&&window.I18N_MATCH)||{basis:[]}).basis;
/* アドバイスの選び方（重なりの整理 dedup・根拠 basisOf）は、基準の言語（ja-easy）の文で判定する。
   ほかの言語のときは、同じ条件でアドバイスを2回作り（基準の言語・表示する言語）、基準の言語で選んだものと同じ番号の文を出す */
function inBase(f){const L=LANG,b=DICT.base;if(!b||L===b)return f();LANG=b;try{return f()}finally{LANG=L}}
// finish は並べかえるので、写し（[...B]）を渡す。元の一覧の順番が変わると、番号（i）で文と根拠を取り違える
function dualTips(gen,finish){const B=inBase(gen),keep=finish([...B]),D=LANG===DICT.base?B:gen(),same=D.length===B.length&&D.every((x,i)=>x.k===B[i].k&&x.p===B[i].p);
 return keep.map(x=>({...(same?D[x.i]:x),b:basisOf(x.x)}))}
function tips(S,one,deep=true,mode){return dualTips(()=>tipsGen(S,one,deep,mode),t=>tipsFinish(t,mode))}
function tipsInd(x){return dualTips(()=>tipsIndGen(x),t=>dedup(t).sort((a,b)=>b.p-a.p))}
function basisOf(s){for(const[ks,b]of BASIS)if(ks.every(k=>s.includes(k)))return b;return""}
function liB(x){const bk=x.b!==undefined?x.b:basisOf(x.x),b=bk?T(bk):'';return'<li>'+esc(x.x)+(b?T('ana.166',{0:esc(b)}):'')+'</li>'}
function tipsIndGen(x){const t=[],TP=(p,k,s)=>t.push({p,k,x:s,i:t.length});
 [1,2].forEach(v=>{const q=sqOf(x.sv,v),g=grade(q,v),L=v===1?T('ana.80'):T('ana.81');if(g[0]==='△')TP(2,'',T('ana.87',{0:L,1:v===1?T('ana.82',{0:q.inr,1:q.rn?q.s3+'%':'—'}):T('ana.83',{0:q.inr,1:q.rn?q.h4+'%':'—'})}));else if(g[0]==='◎')TP(1,'',T('ana.167',{0:L}))});
 serveAdvice(x.sv,TP);
 [['sf1',T('ana.111')],['sf2',T('ana.112')]].forEach(([k,l])=>{const c={};x.sv.forEach(p=>{if(SF[p[k]])c[p[k]]=(c[p[k]]||0)+1});const fp=faultPat(c);if(fp&&fp.t==='bias')TP(3,'',T('ana.113',{0:l,1:SF[fp.k],2:fp.sh,3:FADV[fp.k]}));else if(fp&&fp.t==='spread')TP(3,'',T('ana.168',{0:l}))});
 {const df=x.sv.filter(p=>p.sv===0).length,n2=x.sv.filter(p=>p.sv===2||p.sv===0).length,r=pct(df,n2);if(n2>=8&&df>=2&&r>=20)TP(2,'',T('ana.74',{0:df,1:n2,2:r}))}
 {const sv=x.sv.filter(p=>p.sv!=null),n2=sv.filter(p=>p.sv===2||p.sv===0).length;if(sv.length>=5&&!sv.some(p=>p.sv===0))TP(1,'',T('ana.169',{0:n2?T('ana.77',{0:n2}):T('ana.78')}))}
 const hasSv=x.rc.some(p=>p.sv===1||p.sv===2);const rw=pct(x.rc.filter(p=>p.w==='me').length,x.rc.length);if(!hasSv&&x.rc.length>=8&&rw<40)TP(2,'',T('ana.170',{0:rw}));
 {const rm=x.mis.filter(p=>p.shot==='receive').length,rn=x.rc.filter(p=>p.sv===1||p.sv===2).length,r=pct(rm,rn);if(!hasSv&&rn>=8&&rm>=2&&r>=20)TP(3,'',T('ana.103',{0:rm,1:rn,2:r}))}
 const rk=x.rc.filter(p=>p.rally>0).length,re=pe(x.rc,4);if(!hasSv&&((rk>=8&&re<20)||(rk>=5&&re>=30)))TP(re<20?2:1,'',T('ana.173',{0:re,1:re<20?T('ana.171'):T('ana.172')}));
 const rc=Object.keys(RCVA).map(k=>{const a=x.rc.filter(p=>p.rcv===k);return[k,a.length,pct(a.filter(p=>p.w==='me').length,a.length)]}).filter(e=>e[1]>=8).sort((a,b)=>b[2]-a[2]);
 if(rc.length>=2&&rc[0][2]-rc[rc.length-1][2]>=20)TP(2,'',T('ana.174',{0:RCVA[rc[0][0]],1:rc[0][2],2:RCVA[rc[rc.length-1][0]],3:rc[rc.length-1][2]}));
 rcvTips(x.rc,TP);
 const cnt=(arr,f)=>{const c={};arr.forEach(p=>{const k=f(p);if(k)c[k]=(c[k]||0)+1});return Object.entries(c).sort((a,b)=>b[1]-a[1])};
 {const ev=shotEval(x.dec,x.mis);ev.bad.slice(0,2).forEach(e=>TP(2,'',e.t))}
 const HN={fh:T('ana.122'),bh:T('ana.123')},hm=cnt(x.mis,p=>p.hand&&SHOT[p.shot]?p.hand+'|'+p.shot:null)[0];if(hm&&hm[1]>=3){const[a,b]=hm[0].split('|');TP(2,'',T('ana.175',{0:HN[a],1:SHOT[b],2:hm[1],3:pct(hm[1],x.mis.length)}))}
 const cb={};[[x.dec,0],[x.mis,1]].forEach(([arr,i])=>arr.forEach(p=>{if(p.hand&&SHOT[p.shot]){const k=p.hand+'|'+p.shot;(cb[k]=cb[k]||[0,0])[i]++}}));
 const bs=Object.entries(cb).filter(e=>e[1][0]>=4&&e[1][0]+e[1][1]>=6&&e[1][0]/(e[1][0]+e[1][1])>=.6).sort((a,b)=>b[1][0]/(b[1][0]+b[1][1])-a[1][0]/(a[1][0]+a[1][1]))[0];if(bs){const[a,b]=bs[0].split('|');TP(1,'',T('ana.125',{0:HN[a],1:SHOT[b],2:pct(bs[1][0],bs[1][0]+bs[1][1]),3:bs[1][0],4:bs[1][0]+bs[1][1]}))}
 {const ev=shotEval(x.dec,x.mis);ev.good.slice(0,2).forEach(e=>TP(1,'',e.t))}
 const mk=c=>x.mis.filter(p=>p.miss===c).length,net=mk('net'),out=['out','left','long','right'].reduce((a,c)=>a+mk(c),0);
 const mn=x.mis.length;if(mn>=8&&net>=3&&net/mn>=.5)TP(2,'',T('ana.119',{0:pct(net,mn),1:net,2:mn}));
 if(mn>=8&&mk('long')>=3&&mk('long')/mn>=.3)TP(2,'',T('ana.121',{0:pct(mk('long'),mn),1:mk('long'),2:mn}));
 const Lf=mk('left'),Rt=mk('right');if(Lf+Rt>=8&&Math.max(Lf,Rt)/(Lf+Rt)>=.7){const sd=Lf>Rt?T('ana.12'):T('ana.14');TP(2,'',T('ana.120',{0:sd,1:Lf,2:Rt,3:sd}))}
 if(x.pos==='front'&&x.mis.length+x.dec.length>=8&&x.mis.length>=2*x.dec.length)TP(3,'',T('ana.176',{0:x.mis.length,1:x.dec.length}));
 
 {const cd=(arr,key,map,minSh,minN)=>{const a=arr.filter(p=>map[p[key]]);if(a.length<5)return null;const rows=Object.keys(map).map(k=>{const b=a.filter(p=>p[key]===k);return{k,n:b.length,sh:pct(b.length,a.length),w:pct(b.filter(p=>p.w==='me').length,b.length)}}).filter(r=>r.n).sort((p,q)=>q.n-p.n),top=rows[0];if(!top||top.n<minN||top.sh<minSh)return null;return{top,n:a.length,alt:rows.filter(r=>r!==top&&r.n>=3).sort((p,q)=>q.w-p.w)[0]}};
  [[T('ana.177'),x.sv.filter(p=>p.sv===1||p.sv===2),'svc',SVC,50,4],[T('ana.1'),x.rc,'rcv',RCVA,40,3]].forEach(([L,arr,key,map,ms,mn])=>{const r=cd(arr,key,map,ms,mn);if(!r)return;const t=r.top;if(key==='svc'&&r.alt&&r.alt.k==='body')r.alt=null;
   // ソフトテニスのサーブは硬式ほど球速がないので、ボディは相手が打ちやすい。得点率に関係なく課題にする（ほめない）
   if(key==='svc'&&t.k==='body'){TP(3,'',T('ana.178',{0:t.sh,1:t.n,2:t.w}));return}
   if(t.w<40&&r.n>=8)TP(3,'',T('ana.181',{0:L,1:map[t.k],2:t.sh,3:t.w,4:t.n,5:r.alt&&r.alt.w>=t.w+15?T('ana.179',{0:map[r.alt.k],1:r.alt.w}):T('ana.180')}));
   else if(t.w>=55)TP(1,'',T('ana.182',{0:L,1:map[t.k],2:t.sh,3:t.w,4:t.n}))})}
 if(x.pos==='front'){const s2=x.sv.filter(p=>p.sv===2&&RCVA[p.rcv]),bf=s2.filter(p=>p.rcv==='bf').length;if(s2.length>=5&&bf/s2.length>=.45)TP(1,'',T('ana.183',{0:pct(bf,s2.length),1:bf,2:s2.length}))}
 if(x.pos==='front'){const d=x.dec.filter(p=>p.shot==='volley'||p.shot==='smash').length,fm=x.mis.filter(p=>p.shot==='volley'||p.shot==='smash').length;
  if(x.ft>=5){const r=pct(d,x.ft);if(r>=30||x.ft>=8)TP(r<30?2:1,'',T('ana.186',{0:r,1:d,2:x.ft,3:r<30?T('ana.184'):T('ana.185')}))}
  if(x.lure)TP(1,'',T('ana.187',{0:x.lure}));
   if(x.fh>=20){const r=pct(x.ftr,x.fh);if(r>=25)TP(1,'',T('ana.188',{0:r,1:x.fh,2:x.ftr}));else if(r<10&&x.fh>=30)TP(2,'',T('ana.189',{0:r,1:x.fh,2:x.ftr}))}
  if(fm>=2&&fm>d)TP(2,'',T('ana.190',{0:fm,1:d}))}
 if(x.pos==='back'){const sm=x.mis.filter(p=>STK.includes(p.shot)).length;if(x.mis.length>=8&&sm/x.mis.length>.5)TP(2,'',T('ana.191',{0:pct(sm,x.mis.length)}))}
 return t}
function makeSample(){let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pk=a=>a[Math.floor(rnd()*a.length)];
 const m={id:'sample',created:0,date:T('ana.192'),me:T('ana.193'),opp:T('ana.194'),fmt:7,singles:false,first:'me',evt:T('ana.195'),goal:T('ana.196'),adv:true,fmMe:'gankou',fmOpp:'dfront',pl:[{id:T('ana.197'),n:T('ana.198'),team:T('ana.199'),pos:'back'},{id:T('ana.200'),n:T('ana.201'),team:T('ana.199'),pos:'front'}],fs:0,rr:0,op:[{id:T('ana.202'),n:T('ana.203'),team:T('ana.204'),pos:'back'},{id:T('ana.205'),n:T('ana.206'),team:T('ana.204'),pos:'front'}],ofs:0,orr:0,next:'',points:[]};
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
 return T('ana.212',{0:sec('good',T('ana.207'),gd.slice(0,2)),1:sec('bad',T('ana.208'),bd.slice(0,2)),2:rg.length||rx.length?T('ana.211',{0:rg.length+rx.length,1:sec('good',T('ana.209'),rg),2:sec('bad',T('ana.210'),rx)}):'',3:sc?'<p class="muted scope">'+esc(sc)+'</p>':''})}
function spark(title,series,labels,opt){const W=320,H=130,L=32,R=10,TP=12,B=22,n=labels.length,vals=series.flatMap(s=>s.v).filter(v=>v!=null);
 if(!vals.length)return T('ana.213',{0:title});
 const mx=opt.max??Math.max(1,...vals),x=i=>n<2?L+(W-L-R)/2:L+i*(W-L-R)/(n-1),y=v=>TP+(H-TP-B)*(1-v/mx);
 let g='<line x1="'+L+'" y1="'+y(0)+'" x2="'+(W-R)+'" y2="'+y(0)+'" stroke="var(--line)"/><line x1="'+L+'" y1="'+y(mx)+'" x2="'+(W-R)+'" y2="'+y(mx)+'" stroke="var(--line)" stroke-dasharray="3 3"/><text x="'+(L-5)+'" y="'+(y(mx)+4)+'" text-anchor="end" font-size="10" fill="var(--mute)">'+mx+(opt.unit||'')+'</text><text x="'+(L-5)+'" y="'+(y(0)+4)+'" text-anchor="end" font-size="10" fill="var(--mute)">0</text>';
 series.forEach(s=>{const pts=s.v.map((v,i)=>v==null?null:[x(i),y(v)]);let d='',pen=false;pts.forEach(p=>{if(!p){pen=false;return}d+=(pen?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);pen=true});g+=(d?'<path d="'+d+'" fill="none" stroke="'+s.c+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>':'')+pts.map(p=>p?'<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.5" fill="'+s.c+'"/>':'').join('')});
 g+=labels.map((l,i)=>(n<=7||i===0||i===n-1||i===Math.floor((n-1)/2))?'<text x="'+x(i).toFixed(1)+'" y="'+(H-6)+'" text-anchor="'+(n>1&&i===0?'start':n>1&&i===n-1?'end':'middle')+'" font-size="10" fill="var(--mute)">'+esc(l)+'</text>':'').join('');
 return'<div class="spark"><div class="sph"><b>'+title+'</b>'+(series.length>1?series.map(s=>'<span><i style="background:'+s.c+'"></i>'+s.n+'</span>').join(''):'')+'</div><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(title)+'">'+g+'</svg></div>'}
function playerIndex(){const o={};Object.values(M).filter(m=>m.points.length).sort(byOrd).forEach(m=>['me','opp'].forEach(sd=>{const mm=sd==='me'?m:{...mirror(m),__opp:true};const S=stats([mm]);
 Object.entries(S.ind).forEach(([k,x])=>{if(k.startsWith(m.id+':'))return;const e=o[k]||(o[k]={k,n:x.n,team:x.team,pos:x.pos,list:[]});e.n=x.n;if(x.team)e.team=x.team;if(x.pos)e.pos=x.pos;e.list.push(mm)})}));return o}
