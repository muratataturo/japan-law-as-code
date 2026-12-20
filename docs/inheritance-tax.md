# 相続税で使う金額を区別する

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で「父が他界。法定相続人は3人、死亡保険金は2000万円、死亡退職金は3000万円。非課税の枠をそれぞれ教えて」と入力するか、質問例の「死亡保険金と退職金」を選びます。

<p>
  <img src="screenshots/estate-read.png" width="310" alt="認識した人数と2種類の受取額、確認すべき3項目">
  <img src="screenshots/estate-difference.png" width="310" alt="同じ縮尺の棒で死亡保険金と死亡退職金の非課税額、課税対象額を比較">
</p>

## 2つの枠がある理由

[死亡保険金](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4114.htm)と[死亡退職金](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4117.htm)は、相続税法12条1項にそれぞれ非課税の規定があります。3人の場合、各1,500万円までです。ここでは故人が保険料を負担した部分と、死亡後3年以内に支給が確定した退職手当等を確認します。

| 相続人全員の分 | 受取額 | 非課税 | 課税価格に入る部分 |
| --- | ---: | ---: | ---: |
| 死亡保険金 | 2,000万円 | 1,500万円 | 500万円 |
| 死亡退職金 | 3,000万円 | 1,500万円 | 1,500万円 |

片方で使い切らなかった枠をもう片方に回すことはできません。表の右端は納税額でも、個人別に按分した結果でもありません。複数人への配分は別途確認が必要です。

相続放棄した人は放棄がなかったものとして法定相続人数に含めますが、その人の受取分には枠を使えません。[国税庁の具体例](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4117.htm)を[配偶者・長男の合計](https://muratataturo.github.io/japan-law-as-code/#logs/public/deathpay-ab)と[放棄した長女](https://muratataturo.github.io/japan-law-as-code/#logs/public/deathpay-c)に分けました。[養子の人数制限](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4170.htm)を先に確認してください。

## 金額を引き継いで確かめる

[基礎控除から税の総額まで](https://muratataturo.github.io/japan-law-as-code/#results/compound/estate-deduction)では、妻と子2人、各人の課税価格の合計が2億円のケースを再生できます。

1. 放棄・養子の扱いを整理した人数が3人なら基礎控除は4,800万円です。基本の算式は[国税庁 No.4152](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4152.htm)を参照してください。
2. 人数を引き継ぎ、各人の課税価格の合計から引くと課税遺産総額は1億5,200万円です。個人別の非課税財産や債務、贈与の加算と千円未満の端数を処理した合計額を使います。預金の残高しか分からない場合は保留します。
3. 課税遺産総額を引き継ぎ、法定相続分で仮に分けて計算した[税の総額は2,700万円](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4155.htm)です。各人への配分・加算・軽減・控除の前の金額です。

引き継ぎは毎回選べます。人数を変えると連動する計算を未確認に戻し、独立した手入力は保持します。保存したJSONの `origins` に入力元が残ります。保存するのは必要な条件と結果で、相談文そのものは含めません。

## 個別に検査できること

| 問い | ログで確認する点 |
| --- | --- |
| [配偶者は枠内か](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4158.htm) | 1億6,000万円と法定相続分相当額の大きい方を実際の課税価格と比較。[千円単位での境界](https://muratataturo.github.io/japan-law-as-code/#logs/public/spousecap-parents)を確認します。適用には申告等が必要で、未分割などは保留します。 |
| [孫の2割加算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4157.htm) | 代襲の有無を分け、税額に対する加算率を判定します。 |
| [未成年者](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4164.htm)と[障害者](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4167.htm) | 取得時の満年齢で[控除枠](https://muratataturo.github.io/japan-law-as-code/#results/compound/estate-credits)を計算。[15歳9か月の公的設例](https://muratataturo.github.io/japan-law-as-code/#logs/public/minorcredit-fifteen)も収録。過去の適用、海外関係や扶養義務者への振分けは対象外です。 |
| [葬式費用](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4129.htm)と[仏壇など](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4108.htm) | 葬儀の支出の扱いと故人が所有した物の用途を区別します。具体的な費目や用途は国税庁の例に依拠します。 |
| [暦年贈与の加算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4161.htm) | 本則19条と改正附則19条を区別し、[対象期間と加算額](https://muratataturo.github.io/japan-law-as-code/#results/compound/estate-gifts)を確認します。2024〜2035年の相続開始を対象とし、2月29日は個別確認にします。将来日は基準日の法令を用いた試算です。 |

## 追試

[TypeScriptの判定器](../src/rules/inheritanceTax.ts)、[90件の公開事例](../src/examples/inheritanceTax.ts)、[別計算](../checks/inheritanceTax.ts)、[自然言語とログの検査](../test/inheritance-tax.test.ts)、[ブラウザでの検査](../e2e/inheritance-tax.spec.ts)を比較できます。

```sh
node --test test/inheritance-tax.test.ts test/compound-journeys.test.ts
npm run matrix
npm run prove
npm run replay:compound
```

追加したLeanの14定理は、控除の境界、金額の保存、改正の経過措置などの数学的な性質を対象にしています。代表的な続柄や費目は区分表の照合です。法律解釈や事実の認定、自然言語の理解まで証明できるわけではありません。
