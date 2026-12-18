自動テスト

1. ルールと計算のテスト（画面なし・数秒）
   node tests/logic.test.js
   - スコアの数え方、サーブの順番、1ポイントの記録、動画の時間、選手IDを確かめます。
   - 見本データの分析結果とコメントが、前と同じかを golden.json と比べます。
   - 分析やコメントをわざと変えたときは、内容を確かめてから
     node tests/logic.test.js --update で golden.json を作り直します。

2. 画面のテスト（ブラウザで操作・30秒ほど）
   pip install playwright && playwright install chromium
   python3 tests/ui_smoke.py
   - 試合の記録→ふりかえり→選手タブ、古いデータの自動変換、
     クラウドへの保存と「送信待ち」からの再送を確かめます。

コードを直したら、公開する前に必ず両方を実行し、すべて OK になることを確かめてください。
