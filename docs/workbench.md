# 画面で検証する

[判定画面](https://muratataturo.github.io/japan-law-as-code/) か、Node.js 24 で `npm ci` → `npm run dev` を実行した端末の localhost で開きます。静的サイトとして配信する場合は `npm run build` の出力 `dist/` が対象です。

## 画面の見方

判定結果を先に表示します。休憩の例では時計の目盛りが取得分と不足分を示します。充足率は必要休憩を分母にした百分率で、表示は100%が上限です。分数そのものを判定に使います。スマホの「判定の根拠を見る」から計算の説明へ移動できます。

- 見出しのルール名を押すと別の論点に移れます。判定条件の事例名から同じ論点の別事例も選べます。
- 検索は全ページで使えます。Macでは ⌘K、ほかのキーボードでは Ctrl+K で入力に移動します。Enter で候補を出し、Tab で候補を選べます。Esc で閉じます。
- [PCでの表示](screenshots/workspace.png) と [スマホでの表示](screenshots/mobile.png) は公開用の架空の設例です。[表示の変更点](interface.md) も確認できます。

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

## 組合せ検査を1行ずつ追う

[検証レポート](https://muratataturo.github.io/japan-law-as-code/#results)でルールを開くと、判定の種類別に件数が表示されます。分野やルール名で絞ると内訳の集計も変わります。棒は構成比を示します。少数の項目が見分けにくい場合は、各ラベルの件数を参照してください。

1. [所得税の7,001行目](https://muratataturo.github.io/japan-law-as-code/#probe/income/7001)で、入力の課税所得金額、速算表を使った期待額、段階ごとの計算、参照した条文を照合します。
2. [未入力の例](https://muratataturo.github.io/japan-law-as-code/#probe/income/330002)と[型違いの例](https://muratataturo.github.io/japan-law-as-code/#probe/income/330006)では、情報不足と入力エラーの違いを確認できます。入力に問題がある場合は、数値がどの型で渡されたかを「入力 JSON」で確認できます。
3. 「検査ログ JSON」で保存し、履歴にある「ログを照合」または [CLI](../checks/README.md) で再計算します。「この行のリンクをコピー」にはルール、行番号、入力と期待値の生成順を識別するハッシュの先頭16桁が含まれます。版が変わって同じ番号が別の内容を指す場合には警告が出ます。

行番号は各ルール内で1から始まります。全件を端末にダウンロードせず、選択した行を Web Worker で再生成します。検査の入力を判定画面に移して編集しても、元の検査行やその期待値は変わりません。

## 公開されたログを照合する

[公開ログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-nta) では、配信された JSON を開いてその事例の入力で再計算します。「照合済」は、事例 ID、出典、入力、判定、根拠とハッシュの一致を確認できたときに表示されます。裁判の結論や法令の解釈に対する認証ではありません。

「公開ログを選ぶ」から、[書面に不備のある相談例](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-drain)や[休憩時間の境界例](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-overtime)などを検索できます。公開ログのリンクには事例 ID だけが入り、端末に保存した評価は含まれません。「保存してレビュー」を押した場合だけローカル履歴に追加します。

開発用サーバーでは手元の設例からログを生成します。配信ファイルを含めた検証には `npm run build` 後の `npm run preview` または公開サイトを使います。
