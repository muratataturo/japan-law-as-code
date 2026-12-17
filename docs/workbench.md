# 画面で検証する

[判定画面](https://muratataturo.github.io/japan-law-as-code/) か、Node.js 24 で `npm ci` → `npm run dev` を実行した端末の localhost で開きます。静的サイトとして配信する場合は `npm run build` の出力 `dist/` が対象です。

## 最初の3分

1. [休憩の事例](https://muratataturo.github.io/japan-law-as-code/#case/break-overtime) で「現在の条件を固定して比較」を選び、実労働時間を「8時間」にします。1分の変更で最低休憩と不足がどう変わるかを読みます。適用関係も切り替え、待機時間等の判断を保留する動作を試します。
2. 判定結果の条項を開き、抜粋と e-Gov の改正版を照合します。「判定の流れ」の各段階には、使った項が個別に表示されます。Lean のタブから該当する定理の証明に進めます。
3. 「ログに保存」を選び、履歴で「妥当」「要確認」「要修正」と理由を記録します。照合用の「判定 JSON」と、保存日時や自己評価が付いた「レビュー付き JSON」を分けて取り出せます。別のブラウザで「履歴 → JSON を選ぶ」から判定部分を照合できます。
4. [事例集](https://muratataturo.github.io/japan-law-as-code/#examples) から公的設例や再構成事例を試します。出典の説明・省略した前提も確認します。編集すると元の事例の出典であることを表示します。
5. [検証レポート](https://muratataturo.github.io/japan-law-as-code/#results) で検査条件、意図的に入れた誤りとそれに反応した設例、分類の失敗例を確認できます。[法令索引](https://muratataturo.github.io/japan-law-as-code/#laws) の「判定に使用」は、判定で参照する法令に絞った一覧です。

## 公開データと端末上の記録

- 公開 URL は `#case/事例ID`、`#rule/ルールID` に対応します。後者は空欄から始めます。編集した事実や質問文は URL に含めません。
- ブラウザ内で分類・判定・照合します。質問文は保存しません。保存操作を選んだ判定の入力、根拠、出力、レビュー等は同じオリジンの localStorage（`jp-law-lab/history/v1`）に残ります。共有端末での利用や個人情報の入力は避けてください。端末内の記録は暗号化されず、同一オリジンの他のページから参照可能です。履歴から個別に削除できます。ダウンロード済みのファイルは端末側で管理します。
- ファイルを選んでも履歴には追加しません。ログの照合には HTTPS または localhost が必要です。サイトを開く際は配信元へ、外部リンクを開く際はリンク先へ通常のアクセスが発生します。
- `dist/data/receipts/<事例ID>.json` はビルド時に公開設例のみから作成します。[設例一覧 JSON](https://muratataturo.github.io/japan-law-as-code/data/examples.json) と [判定ログの例](https://muratataturo.github.io/japan-law-as-code/data/receipts/break-overtime.json) を取得できます。照合の対象は[判定ログの仕様](decisions.md)を参照してください。
- 編集の記録、第三者の署名、本人性、記入した事実の真偽は保証しません。法令の一部の条件から算出した結果です。実際の適用では関係法、経過措置、事実認定等を確認してください。

## ブラウザからの再現試験

```sh
npm ci
npm run build
npx playwright install chromium
npm run e2e
```

macOS ではローカルの Google Chrome を、Linux の CI では Playwright 付属の Chromium と日本語フォントを使います。CI は毎回静的サイトをビルドし、テストを通過した成果物を main への push 時だけ公開します。公開中の版と同じコミットでビルドした後、次のコマンドで接続先を変更できます。

```sh
APP_URL=https://muratataturo.github.io/japan-law-as-code/ npm run e2e
```

[ブラウザテスト](../e2e/app.spec.ts) は全設例の見出し・根拠・ログを Node.js 版と照合します。入力不足や異常入力、比較、質問の保留、JSON の変更検出、ログの削除、根拠や証明へのリンクも確認します。幅320pxでの横方向のはみ出しと、主要画面の axe-core による検査を含みます。自動検査だけで支援技術の使い心地や WCAG 適合を保証するものではありません。

「期待値と一致」から、検査する項目と再計算結果を並べて確認できます。数値を返さない設例では判定の種類だけを照合する場合があります。入力を変えた後は「変更前の期待値を確認」となり、元の設例だけが比較の対象です。この画面のリンク共有と JSON は公開設例のみを含みます。

「検証レポート」の「設例・補足資料の照合記録」では、資料から関連する事例とルールへ移動できます。資料が更新されたか調べる手順は[取得と照合の説明](../data/README.md)にあります。
