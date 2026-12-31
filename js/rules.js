/* ソフトテニス スコアノート — rules.js（ルールと記録）
   スコアの数え方・サーブ順・1ポイントの記録の作り方。画面（DOM）にはふれないので、テストで単体で動かせる。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */
function replay(m){
 const n=Math.ceil(m.fmt/2);let g={me:0,opp:0},c={me:0,opp:0},gi=0,games=[],cur=[],fin=null;
 const isF=()=>!m.nf&&g.me===n-1&&g.opp===n-1;
 for(const p of m.points){if(fin)break;const f=isF(),t=f?(m.f4?4:7):4;c[p.w]++;cur.push(p);
  if(c[p.w]>=t&&c[p.w]-c[oth(p.w)]>=2){g[p.w]++;games.push({w:p.w,pts:cur,final:f,me:c.me,opp:c.opp,deuce:Math.min(c.me,c.opp)>=t-1});cur=[];c={me:0,opp:0};gi++;if(g[p.w]>=n)fin=p.w}}
 let early=false;if(!fin&&m.endW){fin=m.endW;early=true}
 const f=!fin&&isF(),base=gi%2===0?m.first:oth(m.first);
 const server=fin?null:f?(Math.floor(cur.length/2)%2===0?base:oth(base)):base;
 return{g,c,gi,games,fin,early,final:f,server,t:f?(m.f4?4:7):4,n};
}
function roles(m,r){if(!r.server)return{};if(m.singles){const o={};if(r.server==='me'){if(m.pl)o.ps=0;if(m.op)o.opr=0}else{if(m.op)o.ops=0;if(m.pl)o.pr=0}return o}const i=r.c.me+r.c.opp,k=r.final?Math.floor(Math.floor(i/2)/2):Math.floor(i/2),o={},sv=f=>k%2===0?(f||0):1-(f||0),rc=f=>i%2===0?(f||0):1-(f||0);
 if(r.server==='me'){if(m.pl)o.ps=sv(m.fs);if(m.op)o.opr=rc(m.orr)}else{if(m.op)o.ops=sv(m.ofs);if(m.pl)o.pr=rc(m.rr)}return o}
function srName(m,r){const ro=roles(m,r);return[r.server==='me'?(ro.ps!=null?m.pl[ro.ps].n:m.me):(ro.ops!=null?m.op[ro.ops].n:m.opp),r.server==='me'?(ro.opr!=null?m.op[ro.opr].n:m.opp):(ro.pr!=null?m.pl[ro.pr].n:m.me)]}
function who2(m,r){if(!r.server)return'';const[a,b]=srName(m,r),i=r.c.me+r.c.opp;return T('rules.3',{0:a,1:b,2:i%2===0?T('rules.1'):T('rules.2')})}
function callTxt(r,m){const{c,t}=r;if(c.me>=t-1&&c.opp>=t-1){if(c.me===c.opp)return T('rules.4');return T('rules.5',{0:nm(m,c.me>c.opp?'me':'opp')})}return c.me+' - '+c.opp}
function badge(r,m){if(r.fin)return'';for(const s of['me','opp']){const a=r.c[s]+1,b=r.c[oth(s)];if(a>=r.t&&a-b>=2)return(r.g[s]+1>=r.n?T('rules.6'):T('rules.7'))+T('core.paren',{0:nm(m,s)})}return''}
const LVN=I18NMAP(['rules.8','rules.9','rules.10']),lvOf=m=>m.lv??(m.adv?2:1);
function ensureOp(m){if(m.singles)return;if(!m.pl){m.pl=[{n:T('rules.11'),pos:'back'},{n:T('rules.12'),pos:'front'}];m.fs=0;m.rr=0}if(!m.op){m.op=[{n:T('rules.13'),pos:'back'},{n:T('rules.14'),pos:'front'}];m.ofs=0;m.orr=0}}
function actors(m){if(m.singles)return[{id:'p0',side:'me',n:m.me},{id:'o0',side:'opp',n:m.opp}];return m.pl.map((q,i)=>({id:'p'+i,side:'me',n:q.n,pos:q.pos})).concat(m.op.map((q,i)=>({id:'o'+i,side:'opp',n:q.n,pos:q.pos})))}
function actorName(m,a){if(!a)return'';const ix=+a.slice(1);if(m.singles)return a[0]==='p'?m.me:m.opp;const L=a[0]==='p'?m.pl:m.op;return L&&L[ix]?L[ix].n:''}
function svOf(s){return s.f1==='in'||s.f1==='ace'?'1':s.f1==='out'?(s.f2==='in'||s.f2==='ace'?'2':s.f2==='out'?'0':null):null}
const isAce=s=>s.f1==='ace'||(s.f1==='out'&&s.f2==='ace'),isRa=s=>s.ra==='1'&&!isAce(s)&&(svOf(s)==='1'||svOf(s)==='2'),isRm=s=>s.ra==='miss'&&!isAce(s)&&(svOf(s)==='1'||svOf(s)==='2');
function rcvKey(m,r){const ro=roles(m,r);return r.server==='me'?'o'+(ro.opr??0):'p'+(ro.pr??0)}
function dWin(r,s){if(!r.server)return null;if(svOf(s)==='0')return oth(r.server);if(isAce(s)||isRm(s))return r.server;if(isRa(s))return oth(r.server);if(s.act&&s.how){const sd=s.act[0]==='p'?'me':'opp';return s.how==='nice'?sd:oth(sd)}return null}
function parity(r,s){if(!s.act||!r.server)return null;return(s.act[0]==='p'?'me':'opp')===r.server}
function frontName(L,d){if(!L)return d;const f=L.filter(q=>q.pos==='front');return f.length===1?T('rules.15',{0:f[0].n}):d}
function sides(m){const n=Math.ceil(m.fmt/2);let g={me:0,opp:0},c={me:0,opp:0},fin=null;const o=[],isF=()=>!m.nf&&g.me===n-1&&g.opp===n-1;
 for(const p of m.points){if(fin){o.push(null);continue}const t=isF()?7:4;o.push((c.me+c.opp)%2===0?'R':'L');c[p.w]++;if(c[p.w]>=t&&c[p.w]-c[oth(p.w)]>=2){g[p.w]++;c={me:0,opp:0};if(g[p.w]>=n)fin=p.w}}return o}
function timeline(m){const n=Math.ceil(m.fmt/2);let g={me:0,opp:0},c={me:0,opp:0},fin=null,gi=0;const o=[],isF=()=>!m.nf&&g.me===n-1&&g.opp===n-1;
 for(const p of m.points){const f=isF();o.push({gi,f,cm:c.me,co:c.opp,after:!!fin});if(fin)continue;const t=f?7:4;c[p.w]++;if(c[p.w]>=t&&c[p.w]-c[oth(p.w)]>=2){g[p.w]++;gi++;c={me:0,opp:0};if(g[p.w]>=n)fin=p.w}}return o}
function makePoint(m,r,s,wf){if(s.shot==='stk')s={...s,shot:s.stk||'stroke'};const AC=isAce(s),RA=isRa(s),RM=isRm(s),L0=lvOf(m)===0,VT=parseT(s.vt);
 if(RM)s={...s,act:L0?null:rcvKey(m,r),how:L0?null:'miss',shot:L0?null:'receive',lure:null,omi:null,ftm:null,fto:null,rally:2};
 if(AC)s={...s,act:L0?null:srvKey(m,r),how:L0?null:'nice',shot:L0?null:'serve',hand:null,rcv:null,miss:null,lure:null,omi:null,fe:null,ftm:null,fto:null,rally:1};
 if(RA)s={...s,act:L0?null:rcvKey(m,r),how:L0?null:'nice',shot:L0?null:'receive',hand:null,miss:null,lure:null,omi:null,fe:null,ftm:null,fto:null,rally:2};const SV=svOf(s),w=dWin(r,s)||wf;if(!w)return null;const df=SV==='0',i=r.c.me+r.c.opp;
 const p={w,srv:r.server,sv:SV!=null?+SV:null,ss:i%2===0?'R':'L',sf1:s.f1==='out'?(s.sf1||null):null,sf2:df?(s.sf2||null):null,t:Date.now()};Object.assign(p,roles(m,r));if(AC)p.ace=1;if(RA)p.ra=1;if(RM)p.rm=1;if(VT!=null&&!Number.isNaN(VT))p.vt=VT;{const VS=parseT(s.vs);if(VS!=null&&!Number.isNaN(VS)&&!(p.vt!=null&&VS>p.vt))p.vs=VS}
 if(df){p.how='miss';p.shot='serve';p.miss=null;p.hand=null;const si=r.server==='me'?p.ps:p.ops;p.actor=(r.server==='me'?'p':'o')+(si??0)}
 else{p.how=s.how||null;p.shot=s.shot||null;p.miss=s.how==='miss'?(s.miss||null):null;p.hand=s.shot&&s.shot!=='serve'?(s.hand||null):null;if(s.how==='miss'&&s.lure&&!m.singles)p.lure=true;if(s.omi&&!m.singles)p.omi=true;if(s.act)p.actor=s.act}
 if(p.actor){const sd=p.actor[0]==='p'?'me':'opp',ix=+p.actor.slice(1),L=sd==='me'?m.pl:m.op;p.who=!df&&!m.singles&&L&&L[ix]?L[ix].pos:null;if(sd==='me'){p.pa=ix;p.oa=null}else{p.oa=ix;p.pa=null}}
 if(m.adv){const ins=SV==='1'||SV==='2';Object.assign(p,{svc:ins?(s.svc||null):null,st1:s.f1?(s.st1||null):null,st2:s.f1==='out'&&s.f2?(s.st2||null):null,rcv:df?null:(s.rcv||null),fe:m.singles&&!df&&s.how==='miss'?(s.fe||null):null,vh:s.shot==='volley'?(s.vh||null):null,rally:df?null:(s.rally||(s.shot==='serve'?1:s.shot==='receive'?2:null))});
  if(p.rally===2&&p.actor&&(p.actor[0]==='p')!==(p.srv==='me')&&STK.includes(p.shot)){p.rstk=p.shot;p.shot='receive'}
  if(!m.singles&&!df){let a=s.ftm,b=s.fto;const fv=p.actor&&p.who==='front'&&(p.shot==='volley'||p.shot==='smash');if(fv&&p.actor[0]==='p')a=Math.max(a||0,1);if(fv&&p.actor[0]==='o')b=Math.max(b||0,1);p.ftm=a??null;p.fto=b??null}}
 return p}
function selFromPoint(p){const s={};if(p.vt!=null)s.vt=fmtT(Math.round(p.vt));if(p.vs!=null)s.vs=fmtT(Math.round(p.vs));if(p.sv===1)s.f1='in';else if(p.sv===2){s.f1='out';s.f2='in'}else if(p.sv===0){s.f1='out';s.f2='out'}else if(p.sf1)s.f1='out';
 ['sf1','sf2','svc','st1','st2','rcv','how','miss','shot','hand','vh','fe'].forEach(k=>{if(p[k]!=null)s[k]=String(p[k])});if(p.actor&&p.sv!==0)s.act=p.actor;if(p.lure)s.lure='1';if(p.omi)s.omi='1';if(p.rally)s.rally=p.rally;if(p.ftm!=null)s.ftm=p.ftm;if(p.fto!=null)s.fto=p.fto;
 if(STK.includes(s.shot)){s.stk=s.shot;s.shot='stk'}if(p.ace||(p.shot==='serve'&&p.how==='nice')){if(p.sv===2)s.f2='ace';else s.f1='ace';['act','how','shot','hand','rally'].forEach(k=>delete s[k])}if(p.ra||(p.shot==='receive'&&p.how==='nice')){s.ra='1';['act','how','shot','hand','rally'].forEach(k=>delete s[k])}else if(p.rm||(p.shot==='receive'&&p.how==='miss')){s.ra='miss';['act','how','shot','rally','stk'].forEach(k=>delete s[k])}if(p.sv===0){delete s.how;delete s.shot;delete s.stk}return s}
function ptDesc(m,p){if(p.sv===0)return T('rules.16',{0:p.sf2?T('core.paren',{0:SF[p.sf2]}):''});if(p.ace||(p.shot==='serve'&&p.how==='nice'))return T('rules.17',{0:p.actor?actorName(m,p.actor)+' ':'',1:p.svc&&SVC[p.svc]?T('core.paren',{0:SVC[p.svc]}):''});if(p.ra||(p.shot==='receive'&&p.how==='nice'))return T('rules.18',{0:p.actor?actorName(m,p.actor)+' ':'',1:p.rcv&&RCVA[p.rcv]?T('core.paren',{0:RCVA[p.rcv]}):''});const a=[];if(p.actor)a.push(actorName(m,p.actor));if(p.hand&&p.shot)a.push(p.hand==='fh'?T('rules.19'):T('rules.20'));if(p.shot)a.push(SHOT[p.shot]);if(p.how)a.push(p.how==='nice'?T('rules.21'):T('rules.22',{0:p.miss?T('core.paren',{0:MISS[p.miss]}):''}));if(p.lure)a.push(T('rules.23'));if(p.fe)a.push(p.fe==='forced'?T('rules.24'):T('rules.25'));if(p.omi)a.push(T('rules.26'));return a.length?a.join(' '):(p.sv===1?T('rules.27'):p.sv===2?T('rules.28'):'—')}
function ytId(u){if(!u)return null;const x=String(u).match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|live|embed)\/)([A-Za-z0-9_-]{11})/);return x?x[1]:null}
function parseT(v){v=String(v||'').trim().replace(/：/g,':').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));if(!v)return null;if(/^\d{3,6}$/.test(v))v=v.length<=4?v.slice(0,-2)+':'+v.slice(-2):v.slice(0,-4)+':'+v.slice(-4,-2)+':'+v.slice(-2);if(!/^\d+(:\d{1,2}){0,2}$/.test(v))return NaN;return v.split(':').reduce((a,b)=>a*60+(+b),0)}
function fmtT(t){const h=Math.floor(t/3600),mi=Math.floor(t%3600/60),se=t%60;return(h?h+':'+String(mi).padStart(2,'0'):mi)+':'+String(se).padStart(2,'0')}
function ytEnds(m){const P=m.points,A=[];if(!P.length)return null;P.forEach((p,j)=>{const v=p.vt!=null?p.vt:j===0?m.yto:null;if(v!=null)A.push([j,v])});if(!A.length)return null;
 const f=A[0],l=A[A.length-1],sl=A.length>1&&l[0]>f[0]?Math.max(8,(l[1]-f[1])/(l[0]-f[0])):30;
 return P.map((p,j)=>{let a=null,b=null;for(const x of A){if(x[0]<=j)a=x;if(x[0]>=j&&!b)b=x}
  if(a&&b&&a!==b)return a[1]+(j-a[0])/(b[0]-a[0])*(b[1]-a[1]);if(a&&a===b)return a[1];if(a)return a[1]+(j-a[0])*sl;return b[1]-(b[0]-j)*sl})}
function ytStart(E,j){if(!E||E[j]==null)return null;const e=E[j],s=j>0&&E[j-1]!=null?Math.max(E[j-1]-2,e-45):e-20;return Math.max(0,Math.round(Math.min(s,e-3)))}
function ytSec(m,j){return ptStart(m,ytEnds(m),j)}
// ポイントの再生開始位置：「ポイント開始」を記録していればその1秒前から、なければ前後の終了時間から推定
function ptStart(m,E,j){const p=m.points[j];if(p&&p.vs!=null)return Math.max(0,Math.round(p.vs)-1);return ytStart(E,j)}
function srvKey(m,r){const ro=roles(m,r);return r.server==='me'?'p'+(ro.ps??0):'o'+(ro.ops??0)}
// 選手ID：名前と所属から作るUUID（以前の「所属｜名前」から自動で変換される）
const pid=(n,t)=>detUUID((t||'')+'｜'+n);
// 選手が「同じ人か」を見分ける目印：名簿の選手ID → なければスコアノートの目印（nk＝名簿にない選手の、名前と所属から作るID）
const pkOf=q=>q?(q.id||q.nk||null):null;
function reflow(m,from){for(let j=from;j<m.points.length;j++){const r=replay({...m,points:m.points.slice(0,j)});if(!r.server)break;const p=m.points[j];p.srv=r.server;['ps','pr','ops','opr'].forEach(k=>delete p[k]);Object.assign(p,roles(m,r));p.ss=(r.c.me+r.c.opp)%2===0?'R':'L'}}
const SHOT=I18NMAP({serve:'rules.29',receive:'rules.30',stroke:'rules.31',midlob:'rules.32',lob:'rules.33',volley:'rules.34',smash:'rules.35'}),STK=['stroke','midlob','lob'];
const FM=I18NMAP({gankou:'rules.36',dback:'rules.37',dfront:'rules.38'}),SVC=I18NMAP({center:'rules.39',body:'rules.40',wide:'rules.41'}),RCV=I18NMAP({bf:'rules.42',bb:'rules.43',ff:'rules.44',fb:'rules.45',atk:'rules.46',lob:'rules.47',clob:'rules.48',tb:'rules.49',tc:'rules.50',tf:'rules.51'}),RCV0=I18NMAP({cross:'rules.52',center:'rules.39',straight:'rules.53',short:'rules.54'}),RCVA=I18NMAP({...I18NRAW(RCV),...I18NRAW(RCV0)}),SF=I18NMAP({net:'rules.55',long:'rules.56',side:'rules.57',center:'rules.58',foot:'rules.59',other:'rules.60'}),MISS=I18NMAP({net:'rules.55',left:'rules.61',long:'rules.62',right:'rules.63',other:'rules.60',out:'rules.64'}),RB=[[1,3,'rules.65'],[4,6,'rules.66'],[7,9,'rules.67'],[10,999,'rules.68']];
function pairKey(m){const L=m&&m.pl;if(!L||!L.length||L.some(q=>!pkOf(q)))return null;return(m.singles?'s:':'d:')+L.map(q=>pkOf(q)).sort().join('/')}
const lab=(L,d)=>L?L.map(q=>q.n+(q.team?T('core.paren',{0:q.team}):'')).join('・'):d;
function mirror(m){const sw=p=>{const q={...p,w:oth(p.w),srv:oth(p.srv),ps:p.ops,pr:p.opr,ops:p.ps,opr:p.pr,pa:p.oa??null,oa:p.pa??null,ftm:p.fto,fto:p.ftm};if(p.actor)q.actor=(p.actor[0]==='p'?'o':'p')+p.actor.slice(1);if(p.fmMe||p.fmOpp){q.fmMe=p.fmOpp;q.fmOpp=p.fmMe}return q};
 return{...m,me:m.opp,opp:m.me,first:oth(m.first),pl:m.op,op:m.pl,fs:m.ofs,ofs:m.fs,rr:m.orr,orr:m.rr,fmMe:m.fmOpp,fmOpp:m.fmMe,goal:'',points:m.points.map(sw)}}
