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
const resT=r=>(r.fin==='me'?T('core.1'):r.fin==='opp'?T('core.2'):r.fin==='draw'?T('core.3'):T('core.4'))+(r.early&&r.fin!=='draw'?T('core.5'):'');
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

/* ---- 多言語化（辞書は i18n.js。手順は I18N.md） ---- */
const DICT=(typeof window!=='undefined'&&window.I18N)||{languages:{},base:'ja-easy'};
const LSL='stn-lang';                      // 端末ごとの言語の設定（データベースには送らない）
let LANG=DICT.base||'ja-easy';const i18nWarned={};
// 言語を決める：①選んだ言語 → ②以前の「ことば：一般」の設定 → ③辞書の fallback（日本語）。端末の言語設定には合わせない
function pickLang(){let v=null;try{v=localStorage.getItem(LSL)}catch(e){}
 if(v&&DICT.languages[v])return v;
 try{const m=localStorage.getItem('stn-mode');if(m)return m==='pro'?'ja':'ja-easy'}catch(e){}
 return (DICT.languages[DICT.fallback]&&DICT.fallback)||DICT.base||'ja-easy'}
// 辞書の文言を出す。{name} に vars の値を差し込む。無いキーは基準の言語（ja-easy）で出し、コンソールに警告
function T(key,vars){let s=DICT[LANG]&&DICT[LANG][key];
 if(s==null){if(!i18nWarned[LANG+key]){i18nWarned[LANG+key]=1;console.warn('[i18n] missing:',LANG,key)}s=DICT[DICT.base]&&DICT[DICT.base][key];if(s==null)s=key}
 return vars?String(s).replace(/\{(\w+)\}/g,(m,k)=>k in vars?vars[k]:m):s}
// 画面の data-i18n（文字）/ data-i18n-html（<small> などを含む文）/ -ph・-title・-aria（属性）に文言を入れる
function applyI18n(root){root=root||document;if(!root.querySelectorAll)return;
 for(const el of root.querySelectorAll('[data-i18n]'))el.textContent=T(el.dataset.i18n);
 for(const el of root.querySelectorAll('[data-i18n-html]'))el.innerHTML=T(el.dataset.i18nHtml);   // 辞書は自前のファイルなので信頼できる
 for(const el of root.querySelectorAll('[data-i18n-ph]'))el.setAttribute('placeholder',T(el.dataset.i18nPh));
 for(const el of root.querySelectorAll('[data-i18n-title]'))el.setAttribute('title',T(el.dataset.i18nTitle));
 for(const el of root.querySelectorAll('[data-i18n-aria]'))el.setAttribute('aria-label',T(el.dataset.i18nAria));
 if(root===document){document.documentElement.lang=LANG==='en'?'en':'ja';document.title=T('app.title');document.documentElement.style.setProperty('--advTag',JSON.stringify(T('rec.advTag')))}}
// データとして保存する既定の名前（自分たち・相手・ゲスト1 など）。どの言語で作った試合でも見分けられるようにする
const anyLang=key=>Object.keys(DICT.languages||{}).map(l=>DICT[l]&&DICT[l][key]).filter(v=>v!=null);
const isWord=(v,key)=>anyLang(key).includes(v);
const reEsc=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const isGuestName=v=>anyLang('word.guestN').some(t=>new RegExp('^'+reEsc(t).replace('\\{0\\}','\\d+')+'$').test(v||''));
function unGuest(n){n=String(n||'');for(const w of anyLang('word.guest'))if(w&&n.startsWith(w))return T('word.player')+n.slice(w.length);return n}
const hasPosWord=v=>{const s=String(v||'').toLowerCase();return anyLang('rules.11').concat(anyLang('rules.12')).some(w=>w&&s.includes(String(w).toLowerCase()))};
// 1試合の分析で「自分たち／相手」を「このペア／対戦相手」と言いかえる（言語ごとの表は i18n.js の I18N_PERSP）
function persp(h){for(const [a,b] of ((typeof window!=='undefined'&&window.I18N_PERSP&&window.I18N_PERSP[LANG])||[]))h=h.split(a).join(b);return h}
// 名前→辞書のキーの表を、読むたびに今の言語の文言にして返す（言語を切りかえてもそのまま使える）
const I18NRAWS=new WeakMap();
function I18NMAP(o){const p=new Proxy(o,{get:(t,k)=>{const v=t[k];return typeof v==='string'&&DICT[DICT.base]&&v in DICT[DICT.base]?T(v):v}});I18NRAWS.set(p,o);return p}
const I18NRAW=p=>I18NRAWS.get(p)||p;
LANG=pickLang();
