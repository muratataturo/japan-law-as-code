# 画面でたどる条文ラボ

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[判定](https://muratataturo.github.io/japan-law-as-code/)　·　[比較](https://muratataturo.github.io/japan-law-as-code/#pair/break-eight/break-overtime)　·　[検証](https://muratataturo.github.io/japan-law-as-code/#results)　·　[ログ](https://muratataturo.github.io/japan-law-as-code/#logs)

## 相談する

法令名と条番号を指定して[条文を読む・検索する・参照記録を照合する](articles.md)手順もあります。

画面写真は撮影時のものです。[撮影時の5税のログ](screenshots/ask-captured-sum.json)と、復興特別所得税の条文と令和8年分の手引きを追加し[再度ブラウザーで保存したログ](screenshots/ask-captured-income.json)を残しています。[再発行時の検査](../scripts/reissue-examples.ts)で両者の入力、給与の試算、比較、贈与、合計を照合し、後者に対しては版とログのハッシュ以外に差があれば停止します。

[「相談する」を開く](https://muratataturo.github.io/japan-law-as-code/#ask)と、質問を入力するか、例を選んですぐに試せます。PCでは左のメニュー、スマートフォンでは下のメニューの左から2番目です。氏名や連絡先などの個人情報は入力しないでください。

[![入力欄の下から、年収や相続などの質問例も選べる](screenshots/ask-welcome.png)](https://muratataturo.github.io/japan-law-as-code/#ask)

複数のテーマがあるときは[要点と読み取った候補](compound.md)が先に並びます。「根拠」から出典を確認できます。「要点を閉じる」を押すと一覧を短くできます。

### 年収5,000万円にかかる税金を確かめる

1. 「年収5000万のそれぞれの税金について教えて」と送ります。「質問から」と付いた金額を見直します。
2. この例では「給与のみ・扶養やほかの控除なし」を選び、年間の社会保険料控除を仮に「150万円」とします。給与から保険料を推定する機能はありません。
3. 「東京都台東区を例に含める」から「この条件で試算する」を押します。2026年の所得税・復興特別所得税と、翌年度の住民税・森林環境税を分けて表示します。住所を仮定しない場合は「地域の税額は保留する」を選べます。

| 収入の種類 | 保険料の候補と入力欄 | 年税額の内訳 |
| --- | --- | --- |
| [![入力から読み取った年収と計算の前提](screenshots/ask-profile.png)](screenshots/ask-profile.png) | [![社会保険料控除を選ぶ](screenshots/ask-premium.png)](screenshots/ask-premium.png) | [![所得税から森林環境税まで4税を内訳で読む](screenshots/ask-taxes.png)](screenshots/ask-taxes.png) |

パソコンでは右端の条件から金額などを変更できます。社会保険料と税金を区別し、差し引いた後の年間の額も表示します。[対象範囲と計算の根拠](salary.md)を確認してください。

[![4税の試算結果と、右側の判定条件](screenshots/ask-calculation.png)](screenshots/ask-calculation.png)

### 給与を比較し、贈与税も続けて聞く

「続けて質問する」から「では6000万なら？」と送ると、同じ控除額と地域で比べられます。「親から500万円もらった分も」と続けると、給与とは別のテーマとして追加できます。「関係と年齢から入力」で[贈与の条件](compound.md#給与と一緒に贈与の区分も確かめる)を確認します。

| 続けて質問する | 比較した税額と差引額 | 贈与に関する確認 |
| --- | --- | --- |
| [![追加の質問を入力する画面](screenshots/ask-continue.png)](screenshots/ask-continue.png) | [![年収だけを変えて4税と差引額の増減を見る](screenshots/ask-difference.png)](screenshots/ask-difference.png) | [![贈与の候補額と区分を確認する入口](screenshots/ask-gift.png)](screenshots/ask-gift.png) |

「相談のまとめ」から結果ごとに戻れます。ここでは、2026年1月1日時点で18歳以上、父母からの贈与500万円の1件のみ、暦年課税で特例税率の要件を満たす例を扱いました。「相談ログの確認・保存」から[回答メモ](screenshots/ask-example.txt)と[再計算用のJSON](screenshots/ask-example.json)を保存しました。[履歴](https://muratataturo.github.io/japan-law-as-code/#logs)で照合する方法は[相談ログの説明](consult-log.md)を参照してください。

| 確定した結果を見直す | 計算の根拠と保存 |
| --- | --- |
| [![年収の比較と贈与税、二つの結果](screenshots/ask-summary.png)](screenshots/ask-summary.png) | [![給与・贈与の計算根拠と回答メモの保存ボタン](screenshots/ask-receipts.png)](screenshots/ask-receipts.png) |

### 有給休暇の質問と回答を再現する

[付与と取得の相談例](https://muratataturo.github.io/japan-law-as-code/#results/compound/paid-days)を開くと、実際にどの順で聞き返したかを読めます。2つ目のテーマを開き、直前に計算した10日の引き継ぎと、すでに取得した3日を確認します。ご自身で入力する場合は、同じ付与分かを確認してから引き継いでください。

| 一連の回答 | 日数の出所をチェック |
| --- | --- |
| [![年休の付与日数と取得を確認する再現例](screenshots/ask-leave.png)](screenshots/ask-leave.png) | [![付与日数をどこから引き継いだかと回答の一覧](screenshots/ask-transfer.png)](screenshots/ask-transfer.png) |

ここまでの12枚は[公開版 b45c3f1](https://github.com/muratataturo/japan-law-as-code/tree/b45c3f13f5e134ba5eb2db85db8bc8b092dd5754)をChromeで操作した[撮影記録](screenshots/ask-gallery.json)です。[撮影スクリプト](../scripts/compound-gallery.ts)が320〜1,920pxの21種類の幅で、ページと開いているダイアログが横にはみ出さないことを確認します。保存したファイルは架空の例です。個人の金額や家族構成を含むファイルの共有にはご注意ください。

~~~sh
npm run gallery:compound -- --online --layout
node scripts/law.ts verify docs/screenshots/ask-example.json
~~~

## 休憩時間の質問を一つずつ進める

以下は単独のテーマを扱う以前の画面です。相談の入口や質問例は現在と異なります。

[![相談タブの入力欄と、休憩時間・最低賃金・所得税・クーリングオフの質問例](screenshots/consult.png)](https://muratataturo.github.io/japan-law-as-code/#ask)

### 「実働8時間1分。休憩は足りる？」と聞いてみる

1. 読み取れた「8時間1分」が表示され、実際に休めた時間を聞かれます。「45分」を選ぶか「四十五分でした」と入力します。未確認なら「わからないので後で答える」で保留できます。空欄と0分で結果がどう変わるかも試してみてください。
2. この設例では「通常の労働者・休憩の特例なし」を選びます。自動で読み取った値には「質問から」と付きます。修正したい条件を押すと、その回答をやり直せます。
3. 「この条件で判定する」を押すと、判定と根拠条文が表示されます。「判定の詳細・ログを見る」から計算手順と JSON を開けます。実働を「8時間」に変え、[2つの判定を比較](https://muratataturo.github.io/japan-law-as-code/#pair/break-eight/break-overtime)してみてください。

| 1　残りの条件に答える | 2　条件を見直す | 3　根拠とログを開く |
| --- | --- | --- |
| [![休憩時間の質問と0分・30分・45分・60分の候補](screenshots/consult-reply.png)](screenshots/consult-reply.png) | [![実働8時間1分、休憩45分、適用関係の3項目を確認](screenshots/consult-review.png)](screenshots/consult-review.png) | [![不足時間と判断に使った条文、詳細とログへのボタン](screenshots/consult-result.png)](screenshots/consult-result.png) |

二つのテーマが含まれるときは、結果の下の「同じ質問で続ける」から次のテーマに進めます。[休憩と時給を一度に聞く例](workbench.md#一度に二つのテーマを聞く)では、条件とログがテーマごとに分かれます。

### まとめて伝えた条件を修正する

- **有給休暇**　「勤続6か月、週3日・週20時間です。有給は何日もらえる？」なら、勤続期間、週の所定労働時間、日数の単位、所定労働日数の4項目を確認し、全労働日数を聞き返します。
- **[地域別最低賃金](https://muratataturo.github.io/japan-law-as-code/#rule/wage)**　「東京でバイトしていて、時給は1,200円です。大丈夫？」なら、働いた日を聞き返します。和暦を入力すると、回答を確定する前に西暦で日付を確認できます。
- **[所得税の計算](https://muratataturo.github.io/japan-law-as-code/#case/income-nta)**　通常の判定画面でも「700万円」などの候補を押すと入力欄に反映され、金額は手入力でも変更できます。候補は入力しやすいように用意した例です。利用者の回答は集計していません。

| 有給休暇の4項目 | 勤務日を和暦で入力 | 金額を選んで再計算 |
| --- | --- | --- |
| [![質問から取り出した4項目と全労働日数の候補](screenshots/consult-leave.png)](screenshots/consult-leave.png) | [![令和八年九月二十二日を2026年9月22日と表示](screenshots/consult-wage.png)](screenshots/consult-wage.png) | [![判定画面で700万円を選択した入力欄](screenshots/consult-options.png)](screenshots/consult-options.png) |

通常の判定画面で途中まで入力した場合は「不足項目を一問ずつ入力」を押すと、入力済みの条件を引き継いで相談に移れます。[読み取れる表現と限界](classifier.md)も参照してください。

### 公開事例で聞き返しを確認する

「相談する」の質問例の下、または「検証レポート」から[相談の検査記録](https://muratataturo.github.io/japan-law-as-code/#results/consult)を開きます。スマートフォンでは検索欄の下の一覧か左右の矢印で事例を切り替えられます。PCでは事例を選ぶと右側にやり取りが表示されます。

[![相談の検査記録。左に検索欄と事例の一覧、右に実働8時間1分の設例、質問の順番、回答、根拠条文](screenshots/consult-inspection.png)](https://muratataturo.github.io/japan-law-as-code/#results/consult/break-overtime)

- [休憩時間がわからないとき](https://muratataturo.github.io/japan-law-as-code/#results/consult/break-unknown)は、未回答の項目を「後で答える」と表示します。
- [適用関係の確認で保留したとき](https://muratataturo.github.io/japan-law-as-code/#results/consult/cancellation-unknown)は、そこで聞き終えた理由と省略した項目を見られます。
- [勤務と休憩が合計25時間のとき](https://muratataturo.github.io/japan-law-as-code/#results/consult/break-impossible)は、回答の組み合わせに矛盾があることを示し、判定の確定を止めます。

「判定ログが一致」は、収録した結果と再計算の照合に成功した印です。法律上の条件を満たしているかは、見出しの上の判定区分で確認してください。質問と回答は公開設例と記録した質問順から復元しています。[記録の読み方と検査方法](consult-replay.md)に詳細があります。

上の検査記録の画像は、この画面を追加した版のローカルプレビューで撮影しました。

## 条件を変えて判定する

[実働8時間1分・休憩45分の例](https://muratataturo.github.io/japan-law-as-code/#case/break-overtime)を開いて比較しました。画像を押すと拡大できます。

### PC

最初に不足時間を表示し、その下に変更できる条件と計算の手順を並べています。時計は取得分と不足分の割合を表します。数値と判定も併記しています。

| 変更前 | 変更後 |
| --- | --- |
| [![変更前のPC版](screenshots/previous.png)](screenshots/previous.png) | [![変更後のPC版](screenshots/workspace.png)](screenshots/workspace.png) |

### スマートフォン

判定の下の「判定の根拠を見る」から計算手順へ移動できます。入力欄で条件を固定して値を変えると、「比較表を見る」から差を確認できます。「入れ替え」で両側の入力を交換できます。

| 変更前 | 変更後 | 2つの条件を比較 |
| --- | --- | --- |
| [![変更前のスマホ版](screenshots/previous-mobile.png)](screenshots/previous-mobile.png) | [![変更後のスマホ版](screenshots/mobile.png)](screenshots/mobile.png) | [![実働480分と481分を比較](screenshots/pair.png)](screenshots/pair.png) |

## 検索欄から条件を選ぶ

判定画面などの上部の検索欄に「実働8時間1分、休憩45分で足りる？」と入力できます。候補の数値を見直し、採用する欄だけを選んでください。適用関係は判定画面で確認します。[分類の方法と失敗例](classifier.md)も公開しています。

[![入力候補は実労働時間481分と休憩45分。個別にチェックを外せます。](screenshots/question.png)](https://muratataturo.github.io/japan-law-as-code/#case/break-overtime)

## 検証の量と中身を分けて見る

[レポート](https://muratataturo.github.io/japan-law-as-code/#results)で件数を確認し、ルールを開くと検査1行ごとの事実と期待値を復元できます。[事例を読み解く](https://muratataturo.github.io/japan-law-as-code/#results/readings)では、設例の条件と、検証のために補った前提を分けています。

| 検証レポート | 事例の検討記録 |
| --- | --- |
| [![ルール別の検査件数と結果の分布](screenshots/report.png)](screenshots/report.png) | [![事例の入力と仮定、コードの判定と人が確認すること](screenshots/readings.png)](screenshots/readings.png) |

## 新旧の違いと再計算結果を確かめる

[旧版との比較](https://muratataturo.github.io/japan-law-as-code/#logs/compare/wage)で、収録期間の変更によって計算できるようになった時給の例を試せます。[公開ログの一括照合](https://muratataturo.github.io/japan-law-as-code/#results/audit)では、マスの色で進捗が分かり、下の一覧から1件ずつ根拠を追えます。

| 以前の判定と現在の再計算 | 配信しているログを全件照合 |
| --- | --- |
| [![同じ入力を使い、前の版と現在の判定を比較](screenshots/versions.png)](screenshots/versions.png) | [![判定ログの照合を終え、各事例に移動できる状態](screenshots/audit.png)](screenshots/audit.png) |

## 同じ操作で検証する

休憩時間の相談タブ、金額の選択、PCとスマートフォンの変更後の判定画面の計9枚は、[公開版 d668e6c](https://github.com/muratataturo/japan-law-as-code/tree/d668e6ce6f8999cd65d7c0bfcba712592a2e727f)の画面です。[撮影記録](screenshots/consult.json)にはブラウザ、画像の寸法、SHA-256、確認した画面幅と場面を記載しています。比較表・検索・検証レポート・ログの画像は[以前の公開版 21fc08b](https://github.com/muratataturo/japan-law-as-code/tree/21fc08b6b68cfa6f00468f9a5ab4f6a1d325eb94)で撮影しました。

Node.js 24以上でリポジトリのルートから実行します。macOSではインストール済みのGoogle Chromeを使います。ほかのOSでは `npm ci` の後に `npx playwright install chromium` を実行してください。日本語のフォントが必要です。

```sh
npm ci
node --test test/consult-gallery.test.ts
npm run gallery:consult -- --online --layout
```

- [画像の照合](../test/consult-gallery.test.ts)はここに掲載した9枚を撮影記録と照合します。
- [操作の再実行](../scripts/consult-gallery.ts)は現在の公開画面を開き、判定結果と表示中の版を確認します。新たな画像と `manifest.json`、幅320〜1920pxの21種類で10場面ずつ点検した `layout.json` が `.local/consult-…/` に入ります。画像だけを撮影する場合は `--layout` を省略します。
- 端末の幅を変えて横方向のはみ出しを調べます。幅760px以下では質問の見出し・回答欄・判定ボタンと下部メニューの位置も確認します。これはブラウザの表示領域を変えた検査です。実機のソフトウェアキーボードやすべての文字サイズは再現しません。版・日付・フォント・環境で画像の見た目やハッシュは変わります。
- 手元の版を撮影するには `npm run build` の後に `npm run preview -- --port 4173 --strictPort` を起動し、別の端末で `npm run gallery:consult -- --layout` を実行します。

回答の訂正、タブをまたいだ操作、選択肢による再計算は次の[ブラウザ検査](../e2e/consult-touch.spec.ts)でも確認できます。[1872件を相談に一問ずつ入力する検査](consult-replay.md)と、[公開済みの判定ログの照合](published.md)も実行できます。

```sh
npm run build
npm run e2e -- e2e/consultation.spec.ts e2e/consult-touch.spec.ts e2e/fact-options.spec.ts e2e/consult-replay.spec.ts e2e/consult-topics.spec.ts
```

[使い方とキー操作](workbench.md)　·　[法令の版と出典](../data/README.md)　·　[書体とライセンス](../public/type/README.md)
