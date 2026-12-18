/* ソフトテニス スコアノート — words.js（ことば）
   「ことば：やさしい／一般」の切りかえと、画面の明るさ（ライト／ダーク）。
   いまは画面の文字を一括で置きかえる方式。将来は文ごとに2つの言い方を持つ方式に移す予定。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */
const AD={"自分たちのサーブで得点": "サービスゲーム得点率", "相手のサーブで得点（レシーブ）": "レシーブゲーム得点率", "1本目サーブが入った": "ファーストサーブ確率", "1本目のサーブが入った": "ファーストサーブ確率", "1本目が入った": "ファースト", "2本目が入った": "セカンド", "2本ともミス": "ダブルフォルト", "どうやって決まった？": "決まり方", "最後に打ったのは？": "打球者", "決めた人・ミスした人": "", "決め球": "決定打", "どうやって点を取った？": "得点の内訳", "どうやって点を取られた？": "失点の内訳", "自分たちのミス": "自ペアのエラー", "相手のミス": "相手のエラー", "決められた": "決定打を打たれた", "ふりかえり": "分析", "ここがポイント": "分析コメント", "次の練習でやること": "次回の練習課題", "今日の目標": "本日の目標", "記録する": "スコア入力", "ことばの説明（用語集）": "用語集", "新しい試合をはじめる": "新規試合", "新しい試合": "新規試合", "試合開始": "開始", "勝ち！おつかれさま。": "勝利", "負け。次につなげよう。": "敗戦", "自分たちペア": "自ペア", "自分たち": "自ペア", "決めた": "決定打", "打たされたミス": "フォーストエラー", "凡ミス": "アンフォーストエラー", "ミス": "エラー", "ラリーの数": "ラリー数", "サーブも1回と数える": "サーブを含む", "だれのどこへ返した？": "", "左右は打った人から見て": "左右は打球者基準", "③最後に打った人と④結果を選ぶと、どちらの得点か自動で決まります。わからないときは下のボタンで記録できます。": "③打球者と④結果で得点側を自動判定。不明時は下のボタンで記録。", "1つ戻す": "取り消し", "最後のポイントを戻す": "直前のポイントを取り消し", "見本の試合を見てみる": "サンプルデータを表示", "見本データです": "サンプルデータ", "実際の試合ではありません。": "", "上級者モード": "詳細モード", "上級者の分析": "詳細分析", "記録のくわしさ": "記録レベル", "ふつう（かんたん）": "標準", "上級者（陣形・ラリー数・コースなども記録）": "詳細（陣形・ラリー数・コース）", "先に取ったら勝ち": "先取", "決めた打ち方": "決定打の打ち方", "ミスした打ち方": "エラーの打ち方", "ふりかえりから、次にやることを1つ決めよう。次の試合をはじめるときに表示されます。": "分析結果から次回の課題を1つ設定。次の試合開始時に表示されます。", "前の試合で決めた「次の練習でやること」": "前回の練習課題", "レシーブ練習がカギ。": "レシーブ強化が課題。", "まずは入れることを優先して練習しよう。": "確率の改善が課題。", "おつかれさま": ""},EX=new Set(["レシーブがネット・アウト","速い打球","選ばなければシュート","ストローク・速い打球","ストローク・前衛の頭の上をこす","ストローク・高く上げる","真ん中", "体の正面", "外側", "ななめ", "まっすぐ", "短く", "ネットの近く", "うしろで打ち合う", "サーブを返す", "バウンド後に打つ", "ノーバウンドで打つ", "上から強く打つ", "高く上げる", "前衛の頭の上をこす", "ひざより低い", "腰〜胸の高さ", "肩より高い", "うしろに出た", "ファースト", "セカンド", "前衛の体をねらう", "相手後衛のフォア側", "相手後衛のバック側", "相手前衛のフォア側", "相手前衛のバック側", "相手が取れない球", "ネットやアウト", "→すぐ記録", "前衛＋後衛", "ダブルフォルト→すぐ記録"]);
const ADre=new RegExp(Object.keys(AD).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(/[ぁ-ん]$/.test(k)?'(?![ぁ-んァ-ヶ一-龠々])':'')).join('|'),'g');
const orig=new WeakMap();
let pro=false;
try{pro=localStorage.getItem('stn-mode')==='pro'}catch(e){}
function tone(){mo.disconnect();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const pe=n.parentElement;if(!pe||pe.closest('script,style,[data-keep]'))continue;
  if(!orig.has(n))orig.set(n,n.nodeValue);const o=orig.get(n);const v=pro?(EX.has(o.trim())?'':o.replace(ADre,x=>AD[x])):o;if(n.nodeValue!==v)n.nodeValue=v}
 mo.observe(document.body,{childList:true,subtree:true,characterData:true})}
const mo=new MutationObserver(()=>tone());
function setMode(v){pro=v;document.documentElement.dataset.mode=v?'pro':'kid';$('#modeBtn').textContent=v?'ことば：一般':'ことば：やさしい';$('#modeBtn').title='押すと、ことばが「やさしい」（説明つき）と「一般」（競技用語）で切りかわります';$('#modeBtn').setAttribute('aria-pressed',v);try{localStorage.setItem('stn-mode',v?'pro':'kid')}catch(e){}tone()}
$('#modeBtn').onclick=()=>setMode(!pro);
let dark=false;
try{const s=localStorage.getItem('stn-theme');dark=s?s==='dark':matchMedia('(prefers-color-scheme: dark)').matches}catch(e){}
function setDark(v){dark=v;document.documentElement.dataset.dark=v?'on':'off';const b=$('#themeBtn');b.textContent=v?'画面：ダーク':'画面：ライト';b.title='押すと画面の色（ライト／ダーク）が切りかわります';b.setAttribute('aria-pressed',v);try{localStorage.setItem('stn-theme',v?'dark':'light')}catch(e){}}
$('#themeBtn').onclick=()=>setDark(!dark);
setDark(dark);
