/* ルールと計算の自動テスト（画面なし）
   使い方：  node tests/logic.test.js          … テストを実行
            node tests/logic.test.js --update … 分析結果の見本（golden.json）を作り直す
   コードを直したら必ず実行し、すべて「OK」になることを確かめる。 */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..'),ctx={console,Math,JSON,Date,Object,Array,String,Number,Set,Map,RegExp,crypto:require('crypto').webcrypto};
vm.createContext(ctx);
const code=['core','rules','analysis'].map(f=>fs.readFileSync(path.join(root,'js',f+'.js'),'utf8')).join('\n')+'\n;var side="me",pk=null,AGG=null;var M={};';
vm.runInContext(code+'\nthis.api={replay,roles,makePoint,dWin,svOf,parseT,fmtT,ytEnds,ytStart,detUUID,isUUID,pid,stats,tips,tipsInd,makeSample,mirror,sqOf,grade,pairStats,flow,dedup,basisOf,setM:x=>{M=x}};',ctx);
const A=ctx.api;let fail=0,pass=0;
const ok=(c,msg)=>{if(c)pass++;else{fail++;console.log('NG：'+msg)}};
const eq=(a,b,msg)=>ok(JSON.stringify(a)===JSON.stringify(b),msg+'（期待 '+JSON.stringify(b)+' / 結果 '+JSON.stringify(a)+'）');
const match=(o)=>Object.assign({id:'t',fmt:7,first:'me',singles:false,points:[],pl:[{n:'A',pos:'back'},{n:'B',pos:'front'}],op:[{n:'C',pos:'back'},{n:'D',pos:'front'}],fs:0,rr:0,ofs:0,orr:0},o);
const pts=s=>s.split('').map(c=>({w:c==='m'?'me':'opp'}));

// --- スコアの数え方 ---
{const m=match({points:pts('mmmm')});const r=A.replay(m);eq(r.g,{me:1,opp:0},'4点先取で1ゲーム');}
{const m=match({points:pts('mmmooo')});eq(A.replay(m).c,{me:3,opp:3},'3-3（デュース）でゲームは続く');
 m.points=m.points.concat(pts('mm'));eq(A.replay(m).g.me,1,'デュース後2点差でゲーム');}
{const m=match({fmt:3,points:pts('mmmm'+'oooo')});const r=A.replay(m);ok(r.final&&r.t===7,'3ゲームマッチ1-1でファイナル（7点）');
 const m2=match({fmt:3,f4:true,points:pts('mmmm'+'oooo')});eq(A.replay(m2).t,4,'特別ルール：ファイナル4点');
 m2.points=m2.points.concat(pts('mmmm'));eq(A.replay(m2).fin,'me','ファイナル4点で決着');}
{const m=match({fmt:1,nf:true,points:pts('mmmm')});eq(A.replay(m).fin,'me','1ゲームマッチ（4点）');}
{const m=match({points:pts('mm'),endW:'draw'});const r=A.replay(m);ok(r.fin==='draw'&&r.early,'途中終了（勝敗なし）');}
// --- サーブの順番 ---
{const m=match({points:[]});const r=A.replay(m);eq(r.server,'me','最初のサーブ');const ro=A.roles(m,r);eq([ro.ps,ro.opr],[0,0],'最初のサーバーとレシーバー');
 m.points=pts('mm');eq(A.roles(m,A.replay(m)).ps,1,'2本ごとにサーバー交代');}
// --- 1ポイントの記録 ---
{const m=match({lv:2,adv:true});const r=A.replay(m);
 let p=A.makePoint(m,r,{f1:'ace'});eq([p.w,p.shot,p.how,p.rally],['me','serve','nice',1],'サービスエース');
 p=A.makePoint(m,r,{f1:'in',ra:'miss',miss:'net'});eq([p.w,p.shot,p.how],['me','receive','miss'],'レシーブミス（相手）');
 p=A.makePoint(m,r,{f1:'out',f2:'out'});eq([p.w,p.sv],['opp',0],'ダブルフォルト');
 p=A.makePoint(m,r,{f1:'in',act:'p1',how:'nice',shot:'volley'});eq([p.w,p.who],['me','front'],'前衛のボレーで得点');}
// --- 動画の時間 ---
eq([A.parseT('343'),A.parseT('1203'),A.parseT('1:02:03'),A.parseT('23')],[223,723,3723,23],'動画の時間の読み取り');
{const m={points:[{vt:55},{},{},{vt:150}],yto:null};eq(A.ytEnds(m).map(Math.round),[55,87,118,150],'時間の間を等分');}
// --- ID ---
ok(A.isUUID(A.detUUID('もみじ台｜Hide')),'名前からUUIDを作れる');
eq(A.detUUID('もみじ台｜Hide'),A.detUUID('もみじ台｜Hide'),'同じ名前と所属からは同じUUID');
ok(A.detUUID('もみじ台｜Hide')!==A.detUUID('もみじ台｜イトウ'),'ちがう選手はちがうUUID');
eq(A.pid('Hide','もみじ台'),A.detUUID('もみじ台｜Hide'),'選手IDの作り方');

// --- 分析（見本データで結果が変わっていないか） ---
const sm=A.makeSample();A.setM({[sm.id]:sm});
const S=A.stats([sm]),S2=A.stats([A.mirror(sm)]);
const snap={
 score:A.replay(sm).g,
 me:{first:S.first,srvWin:S.srvWin,rcvWin:S.rcvWin,df:S.df,won:S.won.length,lost:S.lost.length},
 opp:{first:S2.first,srvWin:S2.srvWin,rcvWin:S2.rcvWin},
 tips:A.tips(S,sm,true).map(x=>x.p+' '+x.x),
 tipsPair:A.tips(S,sm,true,'pair').map(x=>x.p+' '+x.x),
 ind:Object.values(S.ind).map(x=>[x.n,A.tipsInd(x).map(t=>t.p+' '+t.x)]),
};
// どのコメントにも根拠がある
const allT=snap.tips.concat(...snap.ind.map(x=>x[1]));
allT.forEach(t=>ok(A.basisOf(t.slice(2)),'根拠がないコメント：'+t));
const gf=path.join(__dirname,'golden.json');
if(process.argv.includes('--update')||!fs.existsSync(gf)){fs.writeFileSync(gf,JSON.stringify(snap,null,1));console.log('golden.json を作りました')}
else{const g=JSON.parse(fs.readFileSync(gf,'utf8'));for(const k of Object.keys(snap))eq(snap[k],g[k],'見本データの分析結果「'+k+'」が前と同じ')}

/* サーブのボディ：得点率が高くてもほめず、課題として出す */
{const b=JSON.parse(JSON.stringify(sm));b.points.forEach(p=>{if(p.srv==='me'&&(p.sv===1||p.sv===2)){p.svc='body';p.w='me'}});
 const Sb=A.stats([b]),all=[...A.tips(Sb,b,true),...A.tips(Sb,b,true,'pair')].map(x=>x.p+' '+x.x),ind=Object.values(Sb.ind).flatMap(x=>A.tipsInd(x).map(t=>t.p+' '+t.x));
 ok(all.some(t=>/^3 サーブがボディに/.test(t)),'ボディに集まると課題（試合）');
 ok(ind.some(t=>/^3 サーブがボディに/.test(t)),'ボディに集まると課題（選手、得点率が高くても）');
 ok(![...all,...ind].some(t=>/^1 .*ボディ/.test(t)),'ボディはほめない');
 ok(A.basisOf('サーブがボディに60%集まっています'),'ボディの課題に根拠の説明がある');}
console.log((fail?'NG ':'OK ')+pass+'件成功・'+fail+'件失敗');process.exit(fail?1:0);
