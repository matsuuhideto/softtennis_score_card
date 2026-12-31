/* ソフトテニス スコアノート — words.js（ことば・言語・画面の明るさ）
   ・言語は i18n.js の3つ：ja-easy（日本語・やさしい）、ja（日本語・一般）、en（英語）
   ・「ことば：やさしい／一般」のボタンは、ja-easy と ja を切りかえる（英語のときは出さない）
   ・画面の文言はすべて辞書（i18n.js）から出す。固定の文言（data-i18n のついた所）は applyI18n で、
     プログラムがその場で作る文言は T() で入れる。画面の文字を探して置きかえる以前の方式は使わない
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */
let pro=LANG==='ja';
// 言語を切りかえる（端末に記憶する）。画面の文言を入れなおし、描きなおす
function setLang(l,keep){if(!DICT.languages[l])l=DICT.base;LANG=l;pro=l==='ja';
 if(!keep)try{localStorage.setItem(LSL,l)}catch(e){}
 document.documentElement.dataset.mode=pro?'pro':'kid';
 const b=$('#modeBtn');b.hidden=l==='en';b.textContent=T(pro?'mode.pro':'mode.easy');b.title=T('mode.title');b.setAttribute('aria-pressed',pro);
 const s=$('#langSel');if(s){s.value=l==='en'?'en':'ja';s.setAttribute('aria-label',T('lang.label'))}
 applyI18n();setDark(dark,true);
 if(typeof render==='function'&&keep!=='init')try{render()}catch(e){}
 if(typeof Store!=='undefined'&&Store.status)try{Store.status()}catch(e){}}
function setMode(v){setLang(v?'ja':'ja-easy')}           // 以前の呼び名（互換）
$('#modeBtn').onclick=()=>setMode(!pro);
if($('#langSel')){const ls=$('#langSel'),nm=k=>String(DICT.languages[k]||k).replace(/[\uff08(].*$/,'');ls.innerHTML='';[['ja','ja'],['en','en']].forEach(([v,k])=>{if(DICT.languages[k]){const o=document.createElement('option');o.value=v;o.textContent=nm(k);ls.appendChild(o)}})}
if($('#langSel'))$('#langSel').onchange=e=>setLang(e.target.value==='en'?'en':(pro?'ja':'ja-easy'));
let dark=false;
try{const s=localStorage.getItem('stn-theme');dark=s?s==='dark':matchMedia('(prefers-color-scheme: dark)').matches}catch(e){}
function setDark(v,noSave){dark=v;document.documentElement.dataset.dark=v?'on':'off';const b=$('#themeBtn');b.textContent=T(v?'theme.dark':'theme.light');b.title=T('theme.title');b.setAttribute('aria-pressed',v);if(!noSave)try{localStorage.setItem('stn-theme',v?'dark':'light')}catch(e){}}
$('#themeBtn').onclick=()=>setDark(!dark);
setDark(dark,true);
