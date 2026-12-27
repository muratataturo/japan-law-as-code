# ながらスマホの禁止・反則金・点数・法定刑

[相談を開く](https://muratataturo.github.io/japan-law-as-code/#ask)　[普通車の比較ログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/phonefine-compare-car)　[自転車の保持](https://muratataturo.github.io/japan-law-as-code/#logs/public/phonefine-holding-bike)

> 年収5000万の税金と普通車のながらスマホの反則金と自転車の信号無視の反則金は？

[3件の相談を再生](https://muratataturo.github.io/japan-law-as-code/#results/compound/mobile-trio)すると、給与には年収、携帯電話使用等には普通車、信号無視には自転車の候補が入ります。スマホを手で持っていたか、画面を注視したか、交通の危険を生じさせたかは、この一文だけでは分かりません。「保持」と「交通の危険」を別々の例で比較することもできます。

<p align="center">
  <img width="30%" alt="違反の区分を確認する5つの選択肢" src="screenshots/phone-intro.png"/>
  <img width="30%" alt="普通車の保持と交通の危険の差" src="screenshots/phone-answer.png"/>
  <img width="30%" alt="自転車に切り替えて反則金と根拠を確認" src="screenshots/phone-trial.png"/>
</p>

## 普通車での通常の1件

| 違反名 | 反則金 | 基礎点数 | 法定刑 |
| --- | --- | --- | --- |
| 携帯電話使用等（保持） | [18,000円](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f6-2/car) | [3点](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/p1-9-5) | 6か月以下の拘禁刑または10万円以下の罰金 |
| 携帯電話使用等（交通の危険） | 適用なし | [6点](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/p1-8-3) | 1年以下の拘禁刑または30万円以下の罰金 |

比較の2行は合計しません。法定刑の上限から、実際にいくら払うかは決まりません。反則金を通告に従って納めた場合は、その行為で起訴されず、家庭裁判所の審判にも付されません。[分割納付の相談と金額を分けた例](https://muratataturo.github.io/japan-law-as-code/#results/compound/mobile-split)もあります。

- [警察庁の案内](https://www.npa.go.jp/bureau/traffic/keitai/info.html)と[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)第71条第1項第5号の5では、停止中を除き、手で保持して行う通話や画像表示用装置に表示された画像の注視が問題になります。傷病者の救護や公共の安全の維持のため緊急やむを得ない通話などは別に確認します。運転中は操作せず、安全な場所に止まってください。
- 「保持」は第118条第1項第4号、「交通の危険」は第117条の4第1項第2号です。持っていた事実だけで「保持」とは決めません。違反によって交通の危険を生じさせたかも、事故の有無だけで判断しません。[固定画面の注視の相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/mobile-fixed)では、禁止の対象でも「保持」の金額を機械的に当てはめません。固定画面でも交通の危険を生じさせたときは区別します。
- 通告制度と納付は第125条・第128条第2項、額と基礎点数は[施行令](https://laws.e-gov.go.jp/law/335CO0000000270)別表第六・別表第二を参照します。警視庁の[反則金一覧表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)と[点数一覧表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.html)にも照らします。
- 保持の反則金は大型車25,000円、普通車18,000円、二輪車15,000円、小型特殊車・一般原付・自転車は各12,000円です。16歳以上の自転車では[警察庁の説明](https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html)に沿って免許の基礎点数を付けません。重大な違反等を理由とする停止処分は別です。特定小型原付、16歳未満、事故、飲酒、無免許、複数の違反が同時にある事例などでは通常の表の適用を保留します。

## 画面とコードを照合する

1. [入力例35件](../src/examples/phone-fine.ts)には公的資料をもとに作成した18件、個別確認9件、入力不足3件、不正な入力5件があります。公的資料から作った設例は、警察が実際に判断した個別事件ではありません。
2. [独立した期待値](../checks/phone-fine.ts)と[判定コード](../src/rules/phone-fine.ts)を照合します。区分や車種を未回答のままにしたケースを含む336通りと、検査ツールが付け加える不正・欠落入力10件を扱います。[変異テスト](../scripts/mutations.ts)では18種類の意図的な誤りを検出します。
3. [複合36問](../checks/mobile-consult.ts)を77論点に分け、222欄のうち86欄を仮入力し136欄を空欄で保ちます。追加回答は104回、表記の違いは174通りです。これらは開発用です。
4. [Lean](../proofs/JapanLaw.lean)の14定理で適用範囲、出力の有無、金額の範囲などを証明します。[比較プログラム](../proofs/Compare.lean)の336行をTypeScriptの計算・個別確認・不足・不正の各状態と照合します。法解釈や自然文の正しさ、違反の成立そのものは証明の対象に含みません。
5. [画面テスト](../e2e/phone-fine.spec.ts)で、車種を切り替えた試算が元の判定記録を変更しないこと、表の行へのリンク、比較の見やすさを確認できます。[全件を再生する方法](consult-replay.md)も参照してください。

```sh
node --test test/phone-fine.test.ts
npm run verify:all
npm run e2e:check
```
