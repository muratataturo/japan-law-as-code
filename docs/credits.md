# 違反点数が加算されない条件と記録の確かめ方

[相談を開く](https://muratataturo.github.io/japan-law-as-code/#ask)　[2件の点数で試す](https://muratataturo.github.io/japan-law-as-code/#rule/pointcarry)　[通知の対象を調べる](https://muratataturo.github.io/japan-law-as-code/#rule/pointnotice)　[証明書を選ぶ](https://muratataturo.github.io/japan-law-as-code/#rule/pointdoc)

> 年収5000万の税金と、普通車の信号無視の反則金と点数、いつ消えるか知りたい。今の累積点数も確認したい

[4つの相談を再生](https://muratataturo.github.io/japan-law-as-code/#results/compound/pts-four)すると、年収と車種はそれぞれの質問に入ります。信号の種類や所得控除などは本人に確認します。「今の累積点数」は照会方法の案内です。点数の加算条件は別に確認できるので、免許番号や氏名を入力する必要はありません。

<p align="center">
  <img width="30%" alt="短い質問に対する5つの選択肢" src="screenshots/credit-intro.png"/>
  <img width="30%" alt="無事故無違反の1年と3か月の違い" src="screenshots/credit-answer.png"/>
  <img width="30%" alt="前回2点を加算しない場合の試算" src="screenshots/credit-trial.png"/>
</p>

## 前回2点で、4か月後に3点。合計は？

どちらも国内の免許が継続して有効で、事故・処分・講習がなく、別の日に1件ずつ、ほかに加算する点数がない例です。[2件の入力と根拠を並べる](https://muratataturo.github.io/japan-law-as-code/#pair/pointcarry-pair-short/pointcarry-pair-clear)と、前回までの期間だけが変わります。

| 前回の直前まで | 前回分 | 今回分 | 合計 |
| --- | ---: | ---: | ---: |
| 免許取得から1年 | 2点 | 3点 | 5点 |
| 2年以上、無事故・無違反・無処分 | 0点 | 3点 | 3点 |

[警視庁の計算原則](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/gyosei16.html)は今回の違反の日から過去3年以内。次の2つは[加算しない条件](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/gyosei17.html)です。

- 前回の翌日から免許が有効な期間で通算1年以上、無事故・無違反・無処分なら、それ以前の点数を加算しません。免許停止中や失効中の期間は数えません。
- 前回までに2年以上無事故・無違反・無処分で、前回が1〜3点。その後も有効な免許で3か月以上無事故・無違反なら、前回分を加算しません。前の期間は前回の違反時点の過去3年以内で見ます。前回が4点ならこの扱いは使えません。

期間の最後の日まで無違反である必要があります。[道路交通法施行令](https://laws.e-gov.go.jp/law/335CO0000000270)第33条の2第3項第1号・第6号、第38条第5項と[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)第103条第1項を参照できます。**点数が加算されなくても違反歴は残ります。**

試算は付いた点数が各回1〜5点で確定し、上記の前提を確認できる場合に限定しています。カレンダーの日付から期間を推定しません。同時の違反、途中の失効や停止、処分・講習、事故、期間が不明な場合などは個別に確認してください。免停の有無・日数も判定しません。結果で試算の条件を変えても、判定の記録には反映されません。

## 今の点数・過去の違反・届いた通知

<p align="center">
  <img width="35%" alt="現在の点数と履歴に対応する証明書" src="screenshots/credit-cert.png"/>
  <img width="35%" alt="前歴がない場合に累積4点で対象となる通知" src="screenshots/credit-letter.png"/>
</p>

| 確認したいこと | 確認先 |
| --- | --- |
| 今の累積点数 | 累積点数等証明書 |
| 過去1年・3年・5年の違反など | 運転記録証明書 |
| 無事故・無違反の期間 | 無事故・無違反証明書 |
| 累積点数通知書の対象 | 行政処分の前歴なしで累積4・5点、前歴1回で2・3点。違反回数を前歴として使いません。 |

[今と過去を両方知りたい場合のログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointdoc-both)と[前歴なしで4点のログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/pointnotice-none-4)を確認できます。自動車安全運転センターの[証明書の種類](https://www.jsdc.or.jp/certificate/tabid/109/Default.aspx)と[よくある質問](https://www.jsdc.or.jp/library/research/tabid/126/Default.aspx)を参照しています。自主返納後は発行できる証明書が異なります。累積点数通知書は安全運転を促すはがきで、それだけで手続きは要りません。出頭・講習など別の通知は文面の期限と連絡先を確認してください。実際に通知が発送されたかは分かりません。

[自動車安全運転センター法](https://laws.e-gov.go.jp/law/350AC0000000057)第29条第1項と[同施行規則](https://laws.e-gov.go.jp/law/350M50000002053)第8条・第9条の各第1項に加え、具体的な通知対象や証明期間についてセンターの案内を示します。

### 出典を再取得したときの差

[自動車安全運転センターの証明書案内](https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx)は、出典を追加する際に1回、保存したページと一致せず処理を停止しました。その際の差分の原因は特定できていません。続けて取得した4回は一致しました。別の再照合では、保存したページと異なる応答を比較でき、非表示フォームの `__VIEWSTATE` の1行だけに差がありました。今回の確認では本文、リンク、その他の行は一致しています。照合条件は緩めていません。

## 検証できる範囲

- [設例60件](../src/examples/credits.ts)は計算13、該当8、非該当13、個別確認8、入力不足7、入力エラー11です。[条件検査](../checks/credits.ts)は自動生成分込み487件。3か月・1年・前2年や前回3点と4点の違いのほか、前歴と点数の組合せも検査します。
- [複合相談38件](../checks/credits-consult.ts)は80論点、追加回答61回。入力258欄のうち116欄を仮入力し、残る142欄は空欄にします。205通りの表記違いも検査します。いずれも開発中に用意したテストです。
- [Lean](../proofs/JapanLaw.lean)では16定理を追加し、[比較プログラム](../proofs/Compare.lean)とTypeScriptを41,276行で照合します。確認済みの期間を月単位で与えた加算条件や点数、通知の対象などを検証します。法解釈、期間の認定、自然文の読み取りは証明に含めません。[処理の一部を意図的に変えるテスト](../scripts/mutations.ts)は24件追加しました。
- [画面テスト](../e2e/credits.spec.ts)では試算前後の記録、不要な質問の省略、表で示す該当箇所、証明書の区別、複合質問を確認できます。[ブラウザでの再生方法](consult-replay.md)も参照してください。

```sh
node --test test/credits.test.ts
npm run verify:all
npm run e2e:check
```
