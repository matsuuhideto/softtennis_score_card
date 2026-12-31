/* ソフトテニス スコアノート — main.js（起動）
   すべてのファイルを読みこんだあとに、画面を表示して保存先につなぐ。 */
$$('nav button').forEach(b=>b.onclick=()=>{AGG=null;go(b.dataset.tab)});
keepSel(M[curId]);setLang(LANG,'init');render();
if(!IS_ART&&'serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
Store.start();
