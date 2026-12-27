# 速度超過の反則金と基礎点数

[相談を開く](https://muratataturo.github.io/japan-law-as-code/#ask)　[条件を指定する](https://muratataturo.github.io/japan-law-as-code/#rule/speedfine)　[判定ログの例](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedfine-both30)

> 一般道と高速道路で普通車が30キロオーバー。通常の違反1件の反則金と基礎点数は？

この条件での一般道路の行は**反則金の対象外・基礎6点**、高速道路の行は**反則金25,000円・基礎3点**です。一般道路の欄には金額を置きません。刑事手続で罰金が科されるかや、実際の処分はこの表だけでは決まりません。

<p align="center">
  <img width="30%" alt="一般道路と高速道路で30km/h超過した場合の内訳" src="screenshots/velocity-answer.png"/>
  <img width="30%" alt="入力を保存したまま29km/hに切り替えて2つの行を比較" src="screenshots/velocity-trial.png"/>
  <img width="30%" alt="68から50を引いた差と、申告された15が食い違うときの聞き返し" src="screenshots/velocity-conflict.png"/>
</p>

## 伝え方を変えて確かめる

- 「一般道の制限速度50キロのところを普通車で68キロ出した。通常の表では反則金はいくら？」なら、差を18km/hと計算し、[12,000円・基礎1点の根拠](https://muratataturo.github.io/japan-law-as-code/#logs/public/speedfine-pair18)を表示します。
- 「制限50km/hで時速68キロ、15km/h超過」なら、両方の数字を見せてどちらを使うか確認します。小数や「15〜20キロ」のような幅のある値を勝手に丸めません。表の範囲、車種、道路も必要な分だけ尋ねます。年収や別の人の速度は使いません。
- 「一般道路と高速道路で普通車の速度超過の反則金の一覧」なら、一般6区分と高速8区分を確認できます。スライダーや1km/h刻みの試算は元の条件と判定ログに影響しません。選んだ行の原表は別タブで開きます。
- [年収5,000万円の税金・速度超過・分割払いの相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/speed-trio)では、税額と反則金を分けます。反則金の対象外のときは、納付方法の一般的な回答をそのまま適用できないことを相談一覧にも示します。「別件」と書いた場合は回答を引き継がず、別々に確認できます。

## どの数字を使うか

2026年12月18日を基準とします。適用される最高速度、または超過幅を確認済みとし、整数のkm/hで確認します。高速道路には高速自動車国道と自動車専用道路を含みます。[道路交通法22条1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.22.1)、[75条の3](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_3.1)、[125条・別表第二](https://laws.e-gov.go.jp/law/335AC0000000105)で速度と反則行為の範囲を確認します。

| 普通車の超過幅 | 一般道路 | 高速道路 |
| --- | --- | --- |
| 1〜14 km/h | 9,000円・1点 | 9,000円・1点 |
| 15〜19 km/h | 12,000円・1点 | 12,000円・1点 |
| 20〜24 km/h | 15,000円・2点 | 15,000円・2点 |
| 25〜29 km/h | 18,000円・3点 | 18,000円・3点 |
| 30〜34 km/h | 対象外・6点 | 25,000円・3点 |
| 35〜39 km/h | 対象外・6点 | 35,000円・3点 |
| 40〜49 km/h | 対象外・6点 | 対象外・6点 |
| 50 km/h以上 | 対象外・12点 | 対象外・12点 |

[道路交通法施行令](https://laws.e-gov.go.jp/law/335CO0000000270)の別表第六で車種別の額、別表第二で基礎点数を引きます。[警視庁の反則金表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)の千円単位の値を円に直し、[点数一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.html)の通常欄と照合します。ログの `record.schedule` に法令の版、表ごとのハッシュ、行、車種の列、警視庁の対応箇所を記録します。[原表の取得と検査](traffic-tables.md)を参照してください。

通常の単独の違反を扱います。事故、酒気帯び、無免許、16歳未満、同時に複数の違反などは保留します。自転車は16歳以上で適用される最高速度が確認済みのときに限ります。[自転車の違反と運転免許の扱い](https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html)に従い、免許の点数を表示しません。高速道路で自転車・一般原付は試算しません。測定の正確さ、検挙の可否、通行の資格、付加点数、累積点数や免停は判定の範囲外です。

## 何を検査したか

- [86件の事例](../src/examples/velocity.ts)と[160,004通りの入力](../checks/velocity.ts)を照合しました。後から非表示にした欄の持ち込み、閾値、車種、金額などを変える37通りの誤った実装を検出しました。
- [Leanの25定理](../proofs/JapanLaw.lean)では、点数の単調性、一般と高速の点数が異なる範囲、反則金の表に該当する境界などを扱います。Leanの計算とTypeScriptの判定を156,300行で比較します。証明中の金額0は金額を返さない場合の内部表現です。法令の解釈や文章の読み取りは証明の対象に含めません。
- [複合相談46件](../checks/velocity-consult.ts)を100論点に分け、入力候補184欄、保留253欄、表記違い262件を検査しました。[個別テスト](../test/velocity.test.ts)では別の制度や免許試験、国外など60件にこの表を案内しないこと、3つの速度の整合性1,260通りも確認します。これらは開発例に対する検査で、未知の質問への正答率は示しません。

```sh
node --test test/velocity.test.ts
npm run traffic:check
npm run matrix
npm run prove
npm run build
npm run e2e -- e2e/velocity.spec.ts
```
