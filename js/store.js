/* ソフトテニス スコアノート — store.js（保存の窓口）
   データの読み書きは、すべてここを通す。保存先は「端末（いつも）」＋「クラウド（使えるときだけ）」。
   クラウドは差しかえられる：claude.ai 上ではその保存場所、PWA版では将来 Supabase。
   電波がないときは「送信待ち」にためて、つながったら送る（端末を閉じても待ちは残る）。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */

const SCHEMA_V=4;                    // 試合データの形式の版（docs/data-mapping.md）。4＝左右を left / right で持つ形（採点票と共通）
const LS='softtennis-note-v1',LSQ=LS+'-queue';   // 保存キーの名前は変えない（キー名の v1 は保存場所の名前で、形式の版ではない）
let M={},curId=null,viewId=null,SAMPLE=null,sel={},tab='rec';
const setSync=t=>{const e=$('#sync');if(e)e.textContent=t};

/* ---- クラウドの保存先（アダプター） ----
   どのアダプターも同じ4つの関数を持つ：
   init() → 使えれば true / list() → {docs:[試合（版4の doc）…], complete:true|false} / put(版4の doc) / del(試合ID) */

// claude.ai の保存場所（アプリ版）。利用者ごとに data/users/<利用者ID>/<試合ID> に保存（本人にしか見えない）。
const ClaudeDb={kind:'claude',get label(){return T('store.1')},
 async init(){if(!IS_ART)return false;const d=await claude.use('db'),u=await claude.use('user');if(!d||!u)return false;this.uid=await u.id();this.d=d;return true},
 col(){return this.d.collection('data/users/'+this.uid)},
 async list(){const s=await this.col().get();return{docs:s.docs.map(x=>x.data()).filter(r=>r&&r.id),complete:!(s.metadata&&s.metadata.fromCache)}},
 async put(d){await this.col().doc(d.id).set(JSON.parse(JSON.stringify(d)))},
 async del(id){await this.col().doc(id).delete()}};

// Supabase（PWA版で将来使う）。いまは未接続。
// つなぐときは SUPABASE に URL と「公開用キー（anon key）」とチームIDを入れ、ログイン（auth）を用意して token を入れる。
// ※ service_role キーは絶対にここに書かない。表は matches（source='scorenote'）。項目の対応は docs/data-mapping.md。
const SUPABASE=null; // 例：{url:'https://xxxx.supabase.co',anonKey:'…',teamId:'…'}
const SupabaseDb={kind:'supabase',get label(){return T('store.2')},
 async init(){if(IS_ART||!SUPABASE||!this.token)return false;return true},
 h(){return{apikey:SUPABASE.anonKey,Authorization:'Bearer '+this.token,'Content-Type':'application/json'}},
 async list(){const r=await fetch(SUPABASE.url+'/rest/v1/matches?select=id,doc,updated_at&source=eq.scorenote&deleted_at=is.null',{headers:this.h()});if(!r.ok)throw new Error(r.status);
  return{docs:(await r.json()).map(x=>x.doc),complete:true}},
 async put(d){const r=await fetch(SUPABASE.url+'/rest/v1/matches',{method:'POST',headers:{...this.h(),Prefer:'resolution=merge-duplicates'},
  body:JSON.stringify({id:d.id,team_id:SUPABASE.teamId,source:'scorenote',doc:d,updated_at:new Date(d.updated||Date.now()).toISOString()})});if(!r.ok)throw new Error(r.status)},
 async del(id){const r=await fetch(SUPABASE.url+'/rest/v1/matches?id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:this.h(),body:JSON.stringify({deleted_at:new Date().toISOString()})});if(!r.ok)throw new Error(r.status)}};

/* ---- 試合データの2つの形（docs/data-mapping.md の2章） ----
   ・保存・送信する形（doc・版4）：サイドは left / right。どちらが自チームかは own（スコアノートで作る試合は 'left'）。
   ・画面と分析の中で使う形（作業用）：own のサイドを「自分たち」（'me'）、反対を「相手」（'opp'）として持つ。
     記録画面は自分たちを左に出すので、own='left' の試合では me＝left、opp＝right。
   変換は toDoc（作業用→doc）と toWork（doc→作業用）の2つだけ。保存と送信の直前・読み込みの直後にだけ使う。 */
const P0=()=>({id:null,n:'',team:'',pos:null});
const SIDE={me:'left',opp:'right'},WSIDE={left:'me',right:'opp'};
const toLR=v=>SIDE[v]||v,toMO=v=>WSIDE[v]||v;
// 作業用の形で、自分たちと相手を入れかえる（own='right' の試合を読むとき・書くときだけ使う）
function swapWork(w){const o=v=>v==='me'?'opp':v==='opp'?'me':v;
 const sp=p=>{const q={...p,w:o(p.w),srv:o(p.srv)};const sw=(a,b)=>{const x=p[a],y=p[b];delete q[a];delete q[b];if(y!==undefined)q[a]=y;if(x!==undefined)q[b]=x};
  sw('ps','ops');sw('pr','opr');sw('pa','oa');sw('ftm','fto');sw('fmMe','fmOpp');if(p.actor)q.actor=(p.actor[0]==='p'?'o':'p')+p.actor.slice(1);return q};
 const n={...w,first:o(w.first),points:(w.points||[]).map(sp)};const sw=(a,b)=>{const x=w[a],y=w[b];delete n[a];delete n[b];if(y!==undefined)n[a]=y;if(x!==undefined)n[b]=x};
 sw('me','opp');sw('pl','op');sw('fs','ofs');sw('rr','orr');sw('fmMe','fmOpp');if(w.endW)n.endW=o(w.endW);
 if(w.sty){n.sty={};for(const k in w.sty)n.sty[(k[0]==='p'?'o':'p')+k.slice(1)]=w.sty[k]}
 return n}
// 作業用 → doc（版4）。res（左右どちらの勝ちか）は保存のたびに計算して入れる
function toDoc(w){const own=w.own===undefined?'left':w.own,b=own==='right'?swapWork(w):w,d={};
 for(const k in b){if(k==='me'||k==='opp'||k==='pl'||k==='op')continue;d[k]=b[k]}
 const pp=L=>L?L.map(q=>({id:null,n:'',team:'',pos:null,...q})):null;
 d.sv=SCHEMA_V;d.source=w.source||'scorenote';d.own=own;
 d.first=toLR(b.first);if(b.endW)d.endW=toLR(b.endW);
 d.names={left:b.me||'',right:b.opp||''};
 d.players={left:pp(b.pl)||[{...P0(),n:b.me||''}],right:pp(b.op)||[{...P0(),n:b.opp||''}]};
 d.points=(b.points||[]).map(p=>{const q={...p,w:toLR(p.w)};if(p.srv!=null)q.srv=toLR(p.srv);return q});
 let fin=null;try{fin=replay(b).fin}catch(e){}d.res=fin?toLR(fin):'';d.done=!!w.done;
 // 終わり方：「途中だけど試合終了」（endW）は時間切れ・打ち切り（time_limit）。endW が無ければ入れない。ほかの値（採点票の retired など）はそのまま残す
 if(b.endW&&!d.end_reason)d.end_reason='time_limit';
 if(!b.pl)d.plMissing=true;   // 作業用に pl / op が無かった古い試合のしるし（toWork で元にもどす）
 return JSON.parse(JSON.stringify(d))}
// doc（版4）→ 作業用。own='right' の試合は、自分たち（own）が 'me' になるように入れかえる
function toWork(d){const w={};
 for(const k in d){if(k==='names'||k==='players'||k==='res'||k==='plMissing'||(k==='end_reason'&&d[k]==='time_limit'))continue;w[k]=d[k]}   // time_limit は endW から保存のたびに決めるので持たない
 w.first=toMO(d.first);if(d.endW)w.endW=toMO(d.endW);
 w.me=d.names?d.names.left:'';w.opp=d.names?d.names.right:'';
 if(!d.plMissing&&d.players){w.pl=JSON.parse(JSON.stringify(d.players.left||[]));w.op=JSON.parse(JSON.stringify(d.players.right||[]))}
 w.points=(d.points||[]).map(p=>{const q={...p,w:toMO(p.w)};if(p.srv!=null)q.srv=toMO(p.srv);return q});
 const r=d.own==='right'?swapWork(w):w;r.own=d.own===undefined?null:d.own;return r}
// 版2までの試合（me / opp・pl / op の形）を作業用にそろえる（何度実行しても同じ結果。試合IDは変えない）
function fromV2(m){const w=JSON.parse(JSON.stringify(m));
 [w.pl,w.op].forEach(L=>(L||[]).forEach(q=>{if(q&&q.id&&!isUUID(q.id))q.id=detUUID(q.id)}));
 if(!w.day)w.day=dayOf(w);w.done=!!w.done;w.own='left';w.source='scorenote';w.sv=SCHEMA_V;return w}
// 保存されていた1件（どの版でも）→ 作業用
function ingest(x){return (x.sv||1)<4?fromV2(x):toWork(x)}

const Store={
 remote:null,queue:new Map(),busy:false,timer:null,last:null,
 // 端末の保存データを読む。古い版（sv<4）の試合は、変換前のデータを控えてから作業用にそろえる
 loadLocal(){let raw={},s=null;const keep=()=>{if(s)try{localStorage.setItem(LS+'-broken',s)}catch(e){}};   // 読めないデータは、上書きする前に控えを残す
  try{s=localStorage.getItem(LS);const j=JSON.parse(s||'{}')||{};raw=j.m||{};curId=j.cur||null}catch(e){keep()}this.last=s;
  this.backup(Object.values(raw));M={};for(const id in raw){const x=raw[id];if(x&&x.id)try{M[x.id]=ingest(x)}catch(e){keep();console.warn(T('store.3'),id,e)}}
  // 古い版の試合と、end_reason がまだ入っていない「途中だけど試合終了」の試合は、読みこんだあと保存しなおす
  this.old=Object.values(raw).filter(x=>x&&x.id&&((x.sv||1)<4||(x.endW&&!x.end_reason))).map(x=>x.id);
  try{JSON.parse(localStorage.getItem(LSQ)||'[]').forEach(([id,op])=>this.queue.set(id,op))}catch(e){}},
 backup(list){const old=list.filter(m=>m&&m.id&&(m.sv||1)<4);if(!old.length)return;   // 変換前のデータを端末に残す（softtennis-note-v1-before-v4）
  try{const k=LS+'-before-v'+SCHEMA_V,prev=JSON.parse(localStorage.getItem(k)||'{}');old.forEach(m=>{if(!prev[m.id])prev[m.id]=JSON.parse(JSON.stringify(m))});localStorage.setItem(k,JSON.stringify(prev))}catch(e){}},
 docs(){const o={};for(const id in M)o[id]=toDoc(M[id]);return o},
 // 同じ端末の別の画面（タブ）が保存した試合を取りこむ（試合ごとに新しい方を残す。last＝この画面が最後に読んだ・書いた内容）。変わった試合のIDを返す
 pull(){const ch=[];let s,o,b;try{s=localStorage.getItem(LS);if(!s||s===this.last)return ch;o=JSON.parse(s).m}catch(e){return ch}if(!o)return ch;
  try{b=JSON.parse(this.last).m}catch(e){}b=b||{};this.last=s;const up=x=>x&&x.updated||0;
  for(const id in o){const x=o[id],m=M[id];if(!x||!x.id||(m?up(x)<=up(m):b[id]&&up(x)<=up(b[id])))continue;
   let w;try{w=ingest(x)}catch(e){continue}
   if(m){Object.keys(m).forEach(k=>delete m[k]);Object.assign(m,w)}else M[id]=w;ch.push(id)}   // 画面がつかんでいる試合は、入れ物を変えずに中身だけ変える
  for(const id in M)if(!o[id]&&b[id]&&up(M[id])<=up(b[id])){delete M[id];ch.push(id)}   // 別の画面で消した試合（こちらで続きを記録していれば残す）
  return ch},
 saveLocal(){this.pull();try{const s=JSON.stringify({m:this.docs(),cur:curId});localStorage.setItem(LS,s);this.last=s}catch(e){setSync(T('store.4'))}},
 saveQueue(){try{localStorage.setItem(LSQ,JSON.stringify([...this.queue]))}catch(e){}},
 // 試合を保存（端末にすぐ、クラウドには送信待ちを経由して）
 put(m){m.updated=Date.now();m.sv=SCHEMA_V;if(m.own===undefined)m.own='left';if(!m.source)m.source='scorenote';M[m.id]=m;this.saveLocal();this.enqueue(m.id,'put')},
 del(id){delete M[id];this.saveLocal();this.enqueue(id,'del')},
 enqueue(id,op){if(!this.remote&&!this.waiting)return;this.queue.set(id,op);this.saveQueue();this.flush()},
 status(){const n=this.queue.size;if(!this.remote)setSync(IS_ART?T('store.5'):navigator.onLine===false?T('store.6'):T('store.7'));
  else setSync(n?(navigator.onLine===false?T('store.8',{0:n}):T('store.9',{0:n})):T('store.10',{0:this.remote.label}))},
 async flush(){if(!this.remote||this.busy)return;this.busy=true;
  try{while(this.queue.size){const[id,op]=this.queue.entries().next().value;
    if(op==='del')await this.remote.del(id);else if(M[id])await this.remote.put(toDoc(M[id]));
    if(this.queue.get(id)===op)this.queue.delete(id);this.saveQueue()}}
  catch(e){clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),30000)}
  this.busy=false;this.status()},
 // 古い版から変換した試合を、版4で保存し直して送信待ちに入れる（loadLocal で変換ずみ。何度実行しても同じ結果）
 migrate(){const ch=(this.old||[]).filter(id=>M[id]);this.old=[];if(ch.length){this.saveLocal();ch.forEach(id=>this.enqueue(id,'put'))}return ch},
 // バックアップのファイルなどから試合を取りこむ（どの版でもよい）。新しいほうを残す
 ingestAll(list){let n=0;this.backup(list);list.forEach(x=>{if(!x||typeof x.id!=='string'||!Array.isArray(x.points))return;let w;try{w=ingest(x)}catch(e){return}
  if(!M[w.id]||(w.updated||0)>(M[w.id].updated||0)){M[w.id]=w;n++;this.enqueue(w.id,'put')}});this.saveLocal();return n},
 async start(){this.waiting=true;
  try{for(const a of [ClaudeDb,SupabaseDb]){if(await a.init()){this.remote=a;break}}}catch(e){}
  this.waiting=false;
  if(!this.remote){this.queue.clear();this.saveQueue();this.migrate();this.status();render();
   try{if(!IS_ART&&navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}return}
  setSync(T('store.11'));
  try{const{docs,complete}=await this.remote.list(),ids=new Set();
   this.backup(docs);docs.forEach(r=>{ids.add(r.id);if(this.queue.get(r.id)==='del')return;if((r.sv||1)<SCHEMA_V)this.queue.set(r.id,'put');if(this.queue.has(r.id)&&M[r.id])return;if(!M[r.id]||(r.updated||0)>(M[r.id].updated||0))try{M[r.id]=ingest(r)}catch(e){}else if((M[r.id].updated||0)>(r.updated||0))this.queue.set(r.id,'put')});
   if(complete)Object.values(M).forEach(m=>{if(!ids.has(m.id)&&!this.queue.has(m.id))this.queue.set(m.id,'put')});
   this.migrate();this.saveLocal();this.saveQueue();render();this.flush()}
  catch(e){setSync(T('store.12'));clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),30000)}}
};
// 以前のコードからの呼び名（互換）
const saveLocal=()=>Store.saveLocal();
function persist(m){Store.put(m)}

Store.loadLocal();Store.migrate();
// 別の画面で変わったとき・この画面に戻ったとき。文字の入力中や「試合の情報」を直している間は、描き直さない
function syncTabs(){const ch=Store.pull();if(!ch.length)return;if(ch.includes(curId)){if(editIdx!=null)sel={};editIdx=null;ytFixJ=null}
 const a=document.activeElement;if(infoOpen||(document.hasFocus()&&a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))return;render()}
addEventListener('storage',e=>{if(e.key===LS)syncTabs()});addEventListener('focus',syncTabs);addEventListener('pageshow',syncTabs);
addEventListener('online',()=>{Store.status();Store.flush()});addEventListener('offline',()=>Store.status());
