# 画面の自動テスト（ブラウザで実際に操作して確かめる）
# 使い方： pip install playwright && playwright install chromium
#          python3 tests/ui_smoke.py            … index.html を直接開いてテスト
# すべての項目が「OK」になればOK。
import json, os, sys
from playwright.sync_api import sync_playwright

URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'index.html'))
fails = []
def check(cond, msg):
    print(('OK  ' if cond else 'NG  ') + msg)
    if not cond: fails.append(msg)

# claude.ai の保存場所のまね（送信の失敗→再送も試す）
MOCK = """
window.__cloud={docs:{},fail:false,puts:0};
window.claude={use:async k=>{
 if(k==='user')return{id:async()=>'u1'};
 if(k==='db')return{collection:()=>({
   get:async()=>({docs:Object.values(__cloud.docs).map(d=>({data:()=>JSON.parse(JSON.stringify(d))})),metadata:{fromCache:false}}),
   doc:id=>({set:async m=>{if(__cloud.fail)throw new Error('offline');__cloud.puts++;__cloud.docs[id]=m},delete:async()=>{if(__cloud.fail)throw new Error('offline');delete __cloud.docs[id]}})})};
 return null}};
"""

LEGACY = {'m': {'old1': {'id': 'old1', 'created': 1, 'date': '2026/12/1', 'me': 'Hide・イトウ', 'opp': 'サイトウ・キムラ', 'fmt': 1, 'nf': True,
  'singles': False, 'first': 'me', 'lv': 1, 'adv': False,
  'pl': [{'id': 'もみじ台｜Hide', 'n': 'Hide', 'team': 'もみじ台', 'pos': 'back'}, {'id': 'もみじ台｜イトウ', 'n': 'イトウ', 'team': 'もみじ台', 'pos': 'front'}],
  'op': [{'id': 'もみじ台｜サイトウ', 'n': 'サイトウ', 'team': 'もみじ台', 'pos': 'back'}, {'id': 'もみじ台｜キムラ', 'n': 'キムラ', 'team': 'もみじ台', 'pos': 'front'}],
  'fs': 0, 'rr': 0, 'ofs': 0, 'orr': 0, 'points': [{'w': 'me', 'srv': 'me', 'sv': 1, 'actor': 'p0', 'how': 'nice', 'shot': 'stroke', 'who': 'back', 'ps': 0, 'opr': 0}]}}, 'cur': 'old1'}

with sync_playwright() as p:
    b = p.chromium.launch()
    errs = []
    # 1) PWA版（クラウドなし）で記録→分析→選手
    pg = b.new_page(viewport={'width': 390, 'height': 844}); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(300)
    check(pg.is_visible('#setupBox'), '最初は「新しい試合をはじめる」が出る')
    pg.click('.lvc[data-lv="1"]')
    for k, v in [('#sT1', 'もみじ台'), ('#sT0', 'もみじ台'), ('#sOT1', 'もみじ台'), ('#sOT0', 'もみじ台'), ('#sP0', 'Hide'), ('#sP1', 'イトウ'), ('#sO0', 'サイトウ'), ('#sO1', 'キムラ')]:
        pg.fill(k, v)
    pg.click('h2'); pg.select_option('#sFmt', '1n'); pg.click('button[type=submit]')
    for i in range(4):
        pg.wait_for_timeout(550); pg.click('[data-k=f1] [data-v=ace]'); pg.click('#wGo')
    check(pg.is_visible('#doneBox'), '4点で試合終了（1ゲームマッチ）')
    d = pg.evaluate("JSON.parse(localStorage.getItem('softtennis-note-v1'))")
    m = list(d['m'].values())[0]
    check(len(m['id']) == 36 and m['sv'] == 2, '新しい試合はUUIDと形式の版2で保存')
    check(all(len(q['id']) == 36 for q in m['pl']), '選手IDはUUID')
    pg.click('#dAna'); pg.wait_for_timeout(300)
    check('の分析' in pg.text_content('h3.solo'), 'ふりかえりが表示される')
    pg.click('nav button[data-tab=pl]'); pg.wait_for_timeout(200)
    check(pg.locator('.plb').count() == 4, '選手タブに4人')
    pg.close()

    # 2) 古い形式のデータを自動で変換
    pg = b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.evaluate("s=>localStorage.setItem('softtennis-note-v1',s)", json.dumps(LEGACY)); pg.reload(); pg.wait_for_timeout(300)
    d = pg.evaluate("JSON.parse(localStorage.getItem('softtennis-note-v1'))")['m']['old1']
    check(d['sv'] == 2 and all(len(q['id']) == 36 for q in d['pl'] + d['op']), '古い「所属｜名前」の選手IDがUUIDに変わる')
    check(d['day'] == '2026-12-01', '試合日が日付の形式で入る')
    pg.close()

    # 3) アプリ版（claude.ai の保存場所）のまね：同期と、送れなかったときの再送
    pg = b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.add_init_script(MOCK)
    pg.goto(URL); pg.evaluate("s=>localStorage.setItem('softtennis-note-v1',s)", json.dumps(LEGACY)); pg.reload(); pg.wait_for_timeout(500)
    c = pg.evaluate('__cloud')
    check('old1' in c['docs'] and c['docs']['old1']['sv'] == 2, '端末だけにあった試合がクラウドに送られる（変換後の形式で）')
    check('保存ずみ' in pg.text_content('#sync'), '表示：クラウドに保存ずみ')
    pg.evaluate('__cloud.fail=true')
    pg.click('#newBtn') if pg.is_visible('#newBtn') else None
    if pg.is_visible('#dNew'): pg.click('#dNew')
    pg.click('button[type=submit]'); pg.wait_for_timeout(300); pg.click('#wMe'); pg.wait_for_timeout(300)
    check('送信待ち' in pg.text_content('#sync'), '送れないときは「送信待ち」にためる')
    q = pg.evaluate("JSON.parse(localStorage.getItem('softtennis-note-v1-queue'))")
    check(len(q) >= 1, '送信待ちは端末にも残る')
    pg.evaluate("__cloud.fail=false;dispatchEvent(new Event('online'))"); pg.wait_for_timeout(500)
    check(pg.evaluate("Object.keys(__cloud.docs).length") == 2 and '保存ずみ' in pg.text_content('#sync'), 'つながったら送信待ちが送られる')
    pg.close()
    b.close()

check(not errs, 'JavaScriptのエラーなし ' + ('' if not errs else str(errs[:3])))
print('\n' + ('すべてOK' if not fails else 'NG が %d 件' % len(fails)))
sys.exit(1 if fails else 0)
