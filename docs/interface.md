# 画面でたどる条文ラボ

[判定](https://muratataturo.github.io/japan-law-as-code/)　·　[比較](https://muratataturo.github.io/japan-law-as-code/#pair/break-eight/break-overtime)　·　[検証](https://muratataturo.github.io/japan-law-as-code/#results)　·　[ログ](https://muratataturo.github.io/japan-law-as-code/#logs)

同じ[実働8時間1分・休憩45分の例](https://muratataturo.github.io/japan-law-as-code/#case/break-overtime)を開いて比較しました。変更後の画像は[公開版 21fc08b](https://github.com/muratataturo/japan-law-as-code/tree/21fc08b6b68cfa6f00468f9a5ab4f6a1d325eb94)をChromeで撮影したものです。

## PC

最初に不足時間を表示し、その下に変更できる条件と計算の手順を並べています。時計は取得分と不足分の割合を表します。数値と判定も併記しています。画像を押すと拡大できます。

| 変更前 | 変更後 |
| --- | --- |
| [![変更前のPC版](screenshots/previous.png)](screenshots/previous.png) | [![変更後のPC版](screenshots/workspace.png)](screenshots/workspace.png) |

## スマートフォン

判定の下の「判定の根拠を見る」から計算手順へ移動できます。入力欄で条件を固定して値を変えると、「比較表を見る」から差を確認できます。「入れ替え」で両側の入力を交換できます。

| 変更前 | 変更後 | 2つの条件を比較 |
| --- | --- | --- |
| [![変更前のスマホ版](screenshots/previous-mobile.png)](screenshots/previous-mobile.png) | [![変更後のスマホ版](screenshots/mobile.png)](screenshots/mobile.png) | [![実働480分と481分を比較](screenshots/pair.png)](screenshots/pair.png) |

## 質問から条件を選ぶ

[相談タブ](https://muratataturo.github.io/japan-law-as-code/#ask)では不足した条件を一つずつ確認できます。判定画面などの上部の検索欄に「実働8時間1分、休憩45分で足りる？」と入力できます。候補の数値を見直し、採用する欄だけを選んでください。適用関係は判定画面で確認します。[分類の方法と失敗例](classifier.md)も公開しています。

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

[使い方とキー操作](workbench.md)　·　[法令の版と出典](../data/README.md)　·　[書体とライセンス](../public/type/README.md)
