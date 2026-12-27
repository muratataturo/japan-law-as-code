# 相談タブで5278件を一問ずつ確かめる

[相談を試す](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[画面例](interface.md#相談する)　·　[事例ごとに読む](https://muratataturo.github.io/japan-law-as-code/#results/consult)　·　[全件のJSON](consult-replay.json)　·　[回答を再現するコード](../scripts/walk-consult.ts)

[配信用ビルド b5a4e3f](https://github.com/muratataturo/japan-law-as-code/tree/b5a4e3f737140cd240602c4fd37b87e8f6d5f78e)の「相談する」をChromiumの幅390px、高さ844pxの画面で操作しました。433テーマの[事例](../src/examples/index.ts)を1件ずつ再現し、画面に現れた計13,827問に対応しました。各回は空の相談欄にテーマ名を入力して開始します。画面が聞いた項目にだけ事例の値で答え、記載のない項目では「わからないので後で答える」を選びます。

複数のテーマを組み合わせる検査は[別の1485例](compound.md#過去の検査を画面で再現する)にまとめています。年収の比較や追質問を含む[画面の記録](interface.md#相談する)も参照してください。

## 何が起きたか

| 画面の動作 | 件数 | 確認方法 |
| --- | ---: | --- |
| 条件の確認後に判定 | 2905 | 条件を満たす476件・満たさない542件・計算結果1887件。確認ボタンを押す前に結果が出ず、押した後に見出しとログが一致。うち11件は条件不足が確定して残り26項目を尋ねず、設例の全項目を渡した結果とも一致 |
| 個別確認へ進む | 1001 | このうち37件では、個別確認に移った時点で設例の情報が計75項目残り、それらを尋ねずに終了 |
| 情報不足で保留 | 583 | 未入力のまま判定画面へ移動し、未回答の値がログに追加されていないことを確認 |
| 1項目の値を拒否 | 611 | 入力エラーが表示され、その項目を再回答できる |
| 項目の組み合わせを拒否 | 79 | 複数の回答が矛盾する理由を表示し、判定を止める |
| 候補にない区分を排除 | 15 | 選択肢の一覧が定義どおりで、未定義コードを指定する手段がない |
| 条件によって消えた欄の値を拒否 | 84 | 実画面で入力欄がないことを確かめ、古い値を含む事例を別に判定コードへ渡す |

[申告する本人に一定の取組がない設例](https://muratataturo.github.io/japan-law-as-code/#logs/public/medotc-none)は支払者と薬代の2項目を聞く前に特例の要件を満たさないと分かります。離婚日、取決め、各期の発生日から制度の適用外と確定する3件は、残る8項目を尋ねずに終了します。入力済みの欄に誤りがあれば訂正を求めます。省いた欄を設例どおり入力しても同じ判定・根拠になることを照合しました。

上の3行、計4489件では、画面の「JSON」タブから読んだ内容を、回答済みの値だけで[直接計算した結果](../src/receipt.ts)と比較しました。入力、計算手順、根拠条文、SHA-256を含む記録全体が一致しました。残り789件では、事例にある不正な入力のまま結果や相談ログを確定しなかったことを確認しました。

[後続車に危険があるのに標示の例外が残った例](https://muratataturo.github.io/japan-law-as-code/#results/consult/lanechange-old-line)では、画面で回答できる項目だけを操作し、表示されなかった欄を記録します。不要な値を取り除けば判定に進めますが、その別の条件では確定しません。元の事例を判定コードに直接渡した際の入力エラーと、画面での非表示を別々に照合します。収録データではこの区分を `inactive` とし、画面上で入力エラーを表示した区分と分けています。

[位置が不明なのに古い車種が残っている例](https://muratataturo.github.io/japan-law-as-code/#results/consult/passzone-old-target)や[通行帯の種類が対象外の例](https://muratataturo.github.io/japan-law-as-code/#results/consult/passkeep-old-start)は、見えている質問だけで直ちに個別確認に移ります。画面に現れる別のログは、その場で回答できた値だけから再計算して全文を照合します。古い値を含む入力エラーの結果に、そのログを流用しません。[非表示にすべき項目と期待結果](../test/inactive-cases.ts)と[実画面の照合処理](../scripts/walk-consult.ts)で両方を確認できます。

### 事例を読み比べる

[相談の検査記録](https://muratataturo.github.io/japan-law-as-code/#results/consult)では「判定」「個別確認」「未回答」「入力エラー」で事例を絞り込めます。事例を選ぶと、[照合用のコード](../src/consult/inspection.ts)が端末上で質問の順序と判定を再現します。見出しや根拠、ハッシュに違いがある場合や、入力を止めた理由が変わった場合は「要確認」と表示します。

画面に表示する質問文と回答は現在の文言を使い、記録した項目の順序と公開設例の値から復元しています。利用者の相談履歴は含みません。「照合の詳細とデータ」では、収録した検査記録と、その場で再計算した判定ログを別々にダウンロードできます。入力エラーのときは検査記録だけを提供します。

| 入力を確認できる公開事例 | 相談画面で確かめる箇所 | 実行記録 |
| --- | --- | --- |
| [実働8時間1分と休憩45分](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-overtime) | 実働・休憩・適用関係を確認したときだけ結果が表示される | [質問と結果](https://muratataturo.github.io/japan-law-as-code/#results/consult/break-overtime) ・ [JSON](consult-replay.json#L15-L32) |
| [休憩時間が不明](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-unknown) | 「0分」と「後で答える」を区別できる | [質問と結果](https://muratataturo.github.io/japan-law-as-code/#results/consult/break-unknown) ・ [JSON](consult-replay.json#L156-L172) |
| [平均的な損害額に争いがある](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-unknown) | 適用関係の確認で保留した場合、解約料と平均的な損害額を聞かない | [質問と結果](https://muratataturo.github.io/japan-law-as-code/#results/consult/cancellation-unknown) ・ [JSON](consult-replay.json#L2142-L2160) |
| [実働と休憩が合計25時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-impossible) | 一つずつ入力できても、組み合わせが成立しないときに修正を求める | [質問と結果](https://muratataturo.github.io/japan-law-as-code/#results/consult/break-impossible) ・ [JSON](consult-replay.json#L143-L155) |
| [勤務地が「関東」](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-area) | 地域から特定の都道府県を決めず、その場で選び直せる | [質問と結果](https://muratataturo.github.io/japan-law-as-code/#results/consult/wage-area) ・ [JSON](consult-replay.json#L3623-L3633) |

公開事例のログには設例の情報が含まれています。相談から作ったログには設例の名前や回答しなかった項目が入らないため、同じ結論でもハッシュは異なります。[公開ログ自体の再計算](published.md)も別に実行できます。

## 中断しても続きから調べる

[全件の操作検査と再開方法](replay-all.md)に従い、`npm run replay:all -- --online` で単独と複合の記録をまとめて比較できます。サイトの版、ブラウザ、検査条件が同じ場合に完了分を再利用できます。

## 1件から再現する

Node.js 24以上で `npm ci` を実行し、macOSではインストール済みのGoogle Chrome、それ以外のOSでは `npx playwright install chromium` で用意したブラウザを使います。

```sh
npm run replay:consult -- --online --compare break-impossible
npm run replay:consult -- --online --compare income-nta break-unknown cancellation-unknown
npm run replay:consult -- --online --compare
```

- [検査コマンド](../scripts/consult-replay.ts)に事例IDを渡すと該当分だけ、IDを省略すると全件を実行します。結果は `.local/replay-…/results.json` に出力されます。実行中に公開版が切り替わると検査を止めます。
- `--compare` で[掲載した記録](consult-replay.json)と判定コードのハッシュ、各事例の記録を照合します。取得時刻、ブラウザの版、サイトのコミットは照合から除外します。変更後の挙動を新たに記録する場合は `--compare` を外します。
- 手元で `npm run build` の後に `npm run preview -- --port 4173 --strictPort` を起動し、別の端末で `--online` を外して実行すると、ビルドした画面が対象になります。
- [検査記録のテスト](../test/inspection.test.ts)は全件の照合に加え、質問の順番や拒否理由、根拠、ハッシュを変えた記録を検出します。[検査画面の操作テスト](../e2e/inspection.spec.ts)は絞り込み、条文、JSON、スマートフォン幅での表示を確認します。
- [CIの操作テスト](../e2e/consult-replay.spec.ts)では7件を選び、各回Chromium・Firefox・WebKitで同じ処理を通します。

### 対象ブラウザを切り替える

`E2E_BROWSER` に `chromium`（既定）、`firefox`、`webkit` を指定できます。各ブラウザの出力ファイルは分かれており、`browserName` にエンジン名、`browser` にブラウザの版を記録します。過去に収録したChromeの記録には `browserName` がありません。

```sh
npx playwright install firefox webkit
E2E_BROWSER=firefox npm run replay:consult -- --online --compare
E2E_BROWSER=webkit npm run replay:consult -- --online --compare
```

`npm run gallery:consult -- --online --layout` も同じ環境変数を受け付けます。[全入力候補を選んでログと照合する操作テスト](workbench.md#候補の表示と判定ログを照合する)は、テーマ名から始まる一連の相談とは別に実行できます。

### 記録の読み方

`questions` は画面が尋ねた項目の順番、`status` は事例の期待区分です。`reason` が `receipt` の行では、`omitted` に事例に値があっても尋ねなかった項目、`refs` に根拠のID、`sha256` に相談から作成したログのハッシュを記録しました。`input`・`combination` では修正対象と画面のメッセージを収録しました。`choice` の説明は検査側で付けています。

この検査は同じ判定器を呼ぶ2つの経路を比較します。実際の利用者の自由記述を正しく分類できる割合や、解釈の法的妥当性は測れません。[自然文の分類と失敗例](classifier.md)や[出典との読み合わせ](review.md)も参照してください。
