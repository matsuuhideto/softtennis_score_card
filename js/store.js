/* ソフトテニス スコアノート — store.js（保存の窓口）
   データの読み書きは、すべてここを通す。保存先は「端末（いつも）」＋「クラウド（使えるときだけ）」。
   クラウドは差しかえられる：claude.ai 上ではその保存場所、PWA版では将来 Supabase。
   電波がないときは「送信待ち」にためて、つながったら送る（端末を閉じても待ちは残る）。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */

const SCHEMA_V=2;                    // データ形式の版（docs/schema.md）
const LS='softtennis-note-v1',LSQ=LS+'-queue';
let M={},curId=null,viewId=null,SAMPLE=null,sel={},tab='rec';
const setSync=t=>{const e=$('#sync');if(e)e.textContent=t};

/* ---- クラウドの保存先（アダプター） ----
   どのアダプターも同じ4つの関数を持つ：
   init() → 使えれば true / list() → {docs:[試合…], complete:true|false} / put(試合) / del(試合ID) */

// claude.ai の保存場所（アプリ版）。利用者ごとに data/users/<利用者ID>/<試合ID> に保存。
const ClaudeDb={label:'クラウド',
 async init(){if(!IS_ART)return false;const d=await claude.use('db'),u=await claude.use('user');if(!d||!u)return false;this.uid=await u.id();this.d=d;return true},
 col(){return this.d.collection('data/users/'+this.uid)},
 async list(){const s=await this.col().get();return{docs:s.docs.map(x=>x.data()).filter(r=>r&&r.id),complete:!(s.metadata&&s.metadata.fromCache)}},
 async put(m){await this.col().doc(m.id).set(JSON.parse(JSON.stringify(m)))},
 async del(id){await this.col().doc(id).delete()}};

// Supabase（PWA版で将来使う）。いまは未接続。
// つなぐときは SUPABASE に URL と「公開用キー（anon key）」を入れ、ログイン（auth）を用意する。
// ※ service_role キーは絶対にここに書かない。表の作り方は supabase/schema.sql、項目の意味は docs/schema.md。
const SUPABASE=null; // 例：{url:'https://xxxx.supabase.co',anonKey:'…',teamId:'…'}
const SupabaseDb={label:'クラウド（Supabase）',
 async init(){if(IS_ART||!SUPABASE||!this.token)return false;return true},   // token はログイン後に入れる
 h(){return{apikey:SUPABASE.anonKey,Authorization:'Bearer '+this.token,'Content-Type':'application/json'}},
 async list(){const r=await fetch(SUPABASE.url+'/rest/v1/matches?select=id,doc,updated_at&deleted_at=is.null',{headers:this.h()});if(!r.ok)throw new Error(r.status);
  return{docs:(await r.json()).map(x=>x.doc),complete:true}},
 async put(m){const r=await fetch(SUPABASE.url+'/rest/v1/matches',{method:'POST',headers:{...this.h(),Prefer:'resolution=merge-duplicates'},
  body:JSON.stringify({id:m.id,team_id:SUPABASE.teamId,played_on:dayOf(m),doc:m,schema_v:m.sv||SCHEMA_V,updated_at:new Date(m.updated||Date.now()).toISOString()})});if(!r.ok)throw new Error(r.status)},
 async del(id){const r=await fetch(SUPABASE.url+'/rest/v1/matches?id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:this.h(),body:JSON.stringify({deleted_at:new Date().toISOString()})});if(!r.ok)throw new Error(r.status)}};

const Store={
 remote:null,queue:new Map(),busy:false,timer:null,
 loadLocal(){try{const j=JSON.parse(localStorage.getItem(LS)||'{}');M=j.m||{};curId=j.cur||null}catch(e){}
  try{JSON.parse(localStorage.getItem(LSQ)||'[]').forEach(([id,op])=>this.queue.set(id,op))}catch(e){}},
 saveLocal(){try{localStorage.setItem(LS,JSON.stringify({m:M,cur:curId}))}catch(e){setSync('この端末に保存できません（容量がいっぱいかもしれません）')}},
 saveQueue(){try{localStorage.setItem(LSQ,JSON.stringify([...this.queue]))}catch(e){}},
 // 試合を保存（端末にすぐ、クラウドには送信待ちを経由して）
 put(m){m.updated=Date.now();m.sv=m.sv||SCHEMA_V;M[m.id]=m;this.saveLocal();this.enqueue(m.id,'put')},
 del(id){delete M[id];this.saveLocal();this.enqueue(id,'del')},
 enqueue(id,op){if(!this.remote&&!this.waiting)return;this.queue.set(id,op);this.saveQueue();this.flush()},
 status(){const n=this.queue.size;if(!this.remote)setSync(IS_ART?'この端末だけに保存中':navigator.onLine===false?'オフラインで使用中（記録はできます）':'この端末に保存');
  else setSync(n?(navigator.onLine===false?'オフライン：'+n+'件を送信待ち':'送信待ち '+n+'件'):this.remote.label+'に保存ずみ')},
 async flush(){if(!this.remote||this.busy)return;this.busy=true;
  try{while(this.queue.size){const[id,op]=this.queue.entries().next().value;
    if(op==='del')await this.remote.del(id);else if(M[id])await this.remote.put(M[id]);
    if(this.queue.get(id)===op)this.queue.delete(id);this.saveQueue()}}
  catch(e){clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),30000)}
  this.busy=false;this.status()},
 // 古い形式のデータを新しい形式に変換（何度実行しても同じ結果）
 migrate(){const ch=[],old=Object.values(M).filter(m=>m&&(m.sv||1)<SCHEMA_V);
  if(old.length)try{const k=LS+'-before-v'+SCHEMA_V,prev=JSON.parse(localStorage.getItem(k)||'{}');old.forEach(m=>{if(!prev[m.id])prev[m.id]=JSON.parse(JSON.stringify(m))});localStorage.setItem(k,JSON.stringify(prev))}catch(e){}  // 変換前のデータを念のため端末に残す
  old.forEach(m=>{
   [m.pl,m.op].forEach(L=>(L||[]).forEach(q=>{if(q&&q.id&&!isUUID(q.id))q.id=detUUID(q.id)}));
   if(!m.day)m.day=dayOf(m);m.sv=SCHEMA_V;ch.push(m.id)});
  if(ch.length){this.saveLocal();ch.forEach(id=>this.enqueue(id,'put'))}return ch},
 async start(){this.waiting=true;
  try{for(const a of [ClaudeDb,SupabaseDb]){if(await a.init()){this.remote=a;break}}}catch(e){}
  this.waiting=false;
  if(!this.remote){this.queue.clear();this.saveQueue();this.migrate();this.status();render();
   try{if(!IS_ART&&navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}return}
  setSync('クラウドと同期中…');
  try{const{docs,complete}=await this.remote.list(),ids=new Set();
   docs.forEach(r=>{ids.add(r.id);if(this.queue.has(r.id))return;if(!M[r.id]||(r.updated||0)>(M[r.id].updated||0))M[r.id]=JSON.parse(JSON.stringify(r));else if((r.sv||1)<SCHEMA_V)this.queue.set(r.id,'put')});
   if(complete)Object.values(M).forEach(m=>{if(!ids.has(m.id)&&!this.queue.has(m.id))this.queue.set(m.id,'put')});
   this.migrate();this.saveLocal();this.saveQueue();render();this.flush()}
  catch(e){setSync('この端末だけに保存中（あとで送ります）');clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),30000)}}
};
// 以前のコードからの呼び名（互換）
const saveLocal=()=>Store.saveLocal();
function persist(m){Store.put(m)}

Store.loadLocal();Store.migrate();
addEventListener('online',()=>{Store.status();Store.flush()});addEventListener('offline',()=>Store.status());
