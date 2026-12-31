/* ソフトテニス スコアノート — roster.js（選手名簿）
   選手ノートの「スコアノート用の名簿」（JSON）を読みこみ、試合の選手を名簿から選べるようにする。
   ・名簿から選んだ選手：players.*[].id に名簿の選手ID（UUID）を入れる
   ・名簿にない選手：名簿を使っているときは id を null にする（名前だけ）。スコアノートの中で同じ選手として
     まとめるための目印（nk＝名前と所属から作るID）は別に持つが、データベースの選手IDとしては使わない
   ・名簿を使わないとき：これまでどおり、名前と所属から作るID（pid）を id に入れる（控えの仕組み）
   名簿の形は選手ノートの docs/data-mapping.md 6章。ここでの対応は docs/data-mapping.md 7章。
   ※ このファイルは「classic script」です。index.html で決まった順に読みこみ、上の階層の名前を共有します。 */

const LSR=LS+'-roster';

// 選手ノート版2までの日本語の値も読めるようにする
const RKIND={own:'own',rival:'rival','\u30e9\u30a4\u30d0\u30eb':'rival','\u76f8\u624b':'rival','\u81ea\u5206':'own','\u30c1\u30fc\u30e0\u30e1\u30a4\u30c8':'own','\u81ea\u30c1\u30fc\u30e0':'own'};
const RPOS={back:'back',front:'front',all:'all','\u5f8c\u885b':'back','\u524d\u885b':'front','\u30aa\u30fc\u30eb\u30e9\u30a6\u30f3\u30c9':'all'};
const RHAND={right:'right',left:'left',R:'right',L:'left','\u53f3':'right','\u5de6':'left'};

// 名簿のJSONを、スコアノートで使う形にそろえる（読めない行は飛ばす）。形がちがえば例外
function normRoster(j){
 if(!j||typeof j!=='object'||!Array.isArray(j.players)||(j.kind&&j.kind!=='roster'))throw new Error('roster');
 const seen=new Set(),out=[];
 for(const x of j.players){if(!x||!isUUID(x.id)||seen.has(x.id))continue;const n=String(x.name||x.n||'').trim();if(!n)continue;seen.add(x.id);
  out.push({id:x.id,n,team:String(x.team||'').trim(),pos:RPOS[x.pos]||null,kind:RKIND[x.kind]||null,hand:RHAND[x.hand]||null,grade:x.grade||null,is_self:!!x.is_self})}
 return out}

const Roster={list:[],at:0,
 load(){try{const j=JSON.parse(localStorage.getItem(LSR)||'null');if(j&&Array.isArray(j.players)){this.list=j.players;this.at=j.at||0}}catch(e){}},
 save(){try{localStorage.setItem(LSR,JSON.stringify({players:this.list,at:this.at}))}catch(e){}},
 get active(){return this.list.length>0},
 // 名簿を読みこむ（貼りつけた文字かファイルの中身）。読みこんだ人数を返す
 importText(text){const list=normRoster(JSON.parse(text));if(!list.length)throw new Error('empty');this.list=list;this.at=Date.now();this.save();return list.length},
 clear(){this.list=[];this.at=0;try{localStorage.removeItem(LSR)}catch(e){}},
 byId(id){return this.list.find(x=>x.id===id)||null},
 // 名前（と所属）で名簿の選手を探す。名前と所属が同じ人 → 所属が空なら同じ名前の人が1人だけのとき
 find(n,t){n=(n||'').trim();t=(t||'').trim();if(!n)return null;const L=this.list.filter(x=>x.n===n);
  if(t){const e=L.filter(x=>x.team===t);return e.length===1?e[0]:null}return L.length===1?L[0]:null},
 // 試合の選手1人分の ID の部分（id と nk）を決める
 ids(n,t,guest){if(!n||guest)return{id:null};const r=this.find(n,t);if(r)return{id:r.id};
  return this.active?{id:null,nk:pid(n,t)}:{id:pid(n,t)}}
};
Roster.load();
