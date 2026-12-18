/* ソフトテニス スコアノート — core.js（共通の小さな道具）
   日付・文字のエスケープ・ID など、どのファイルからも使う関数。画面（DOM）にはふれない。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const oth=s=>s==='me'?'opp':'me';
const today=()=>{const d=new Date();return d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()};
const isoDay=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dayFmt=v=>{const x=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');return x?x[1]+'/'+(+x[2])+'/'+(+x[3]):v};
function dayOf(m){if(m.day)return m.day;const x=/^(\d{4})\/(\d{1,2})\/(\d{1,2})/.exec(m.date||'');if(x)return x[1]+'-'+x[2].padStart(2,'0')+'-'+x[3].padStart(2,'0');return m.created?isoDay(new Date(m.created)):'0000-00-00'}
const ordKey=m=>dayOf(m)+'#'+String(m.created||0).padStart(15,'0'),byOrd=(a,b)=>{const x=ordKey(a),y=ordKey(b);return x<y?-1:x>y?1:0};
const nm=(m,s)=>s==='me'?m.me:m.opp;
const resT=r=>(r.fin==='me'?'勝ち':r.fin==='opp'?'負け':r.fin==='draw'?'勝敗なし':'途中')+(r.early&&r.fin!=='draw'?'（打ち切り）':'');
const pct=(a,b)=>b?Math.round(a/b*100):null;
const shortDate=d=>{const s=String(d||'').split('/');return s.length>=3?s[1]+'/'+s[2]:String(d||'')};

/* ---- ID（Supabase などのデータベースに移せる形） ---- */
// 名前と所属から、いつも同じUUIDを作る（どの端末で変換しても同じ結果になる）
function detUUID(str){let h1=1779033703,h2=3144134277,h3=1013904242,h4=2773480762;for(let i=0;i<str.length;i++){const k=str.charCodeAt(i);h1=h2^Math.imul(h1^k,597399067);h2=h3^Math.imul(h2^k,2869860233);h3=h4^Math.imul(h3^k,951274213);h4=h1^Math.imul(h4^k,2716044179)}
 h1=Math.imul(h3^(h1>>>18),597399067);h2=Math.imul(h4^(h2>>>22),2869860233);h3=Math.imul(h1^(h3>>>17),951274213);h4=Math.imul(h2^(h4>>>19),2716044179);
 const x=[h1^h2^h3^h4,h2^h1,h3^h1,h4^h1].map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');return x.slice(0,8)+'-'+x.slice(8,12)+'-8'+x.slice(13,16)+'-'+((parseInt(x[16],16)&3)|8).toString(16)+x.slice(17,20)+'-'+x.slice(20,32)}
// 新しい試合などに使う、ランダムなUUID
function newId(){try{if(crypto&&crypto.randomUUID)return crypto.randomUUID()}catch(e){}const r=()=>Math.floor(Math.random()*0x10000).toString(16).padStart(4,'0');return r()+r()+'-'+r()+'-4'+r().slice(1)+'-'+((8+Math.floor(Math.random()*4)).toString(16))+r().slice(1)+'-'+r()+r()+r()}
const isUUID=s=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(String(s||''));
// claude.ai 上で動いているか（アプリ版）。false なら自分で公開したPWA版。
const IS_ART=typeof window!=='undefined'&&!!window.claude;
