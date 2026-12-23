# 給与明細から平均賃金と手当を確かめる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[2日分の休業手当のログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/offamount-mixed)　·　[給与と二つの手当の相談を再生](https://muratataturo.github.io/japan-law-as-code/#results/compound/average-payments)

法令の基準日は2026年12月18日です。氏名、勤務先、給与明細の画像は不要です。下の例文だけで試せます。

> 日給と月額の通勤手当、固定部分合計2万1000円、日給部分合計39万3600円、暦日数91日、実働日数41日。2日分の休業手当はいくら？

1. 「使用者の責めに帰すべき終日休業」を選びます。所定労働日を丸1日休んだ例です。
2. 仮入力された日数と賃金を見直してから「対象期間と除く日数・賃金を確認済み」を選びます。
3. 「この条件で判定する」で日額を比較します。**原則4,556円04銭、最低保障5,990円76銭**なので高い方を使います。一括払いの下限は**7,189円**です。
4. 「判定の詳細・ログを見る」で入力と式、引用した法令、JSONを確認できます。`averageSen` は1日分を銭で、`payment` は合計を円で記録します。

## 公開例と見比べる

[神奈川労働局の3つの計算例](https://jsite.mhlw.go.jp/kanagawa-roudoukyoku/hourei_seido_tetsuzuki/saiteichingin_chinginseido/heikinchi.html)を、日額までの3件と手当までの3件に分けています。同じ資料を起点にした6件です。別に年を指定したカレンダーの例は、公的資料に基づく自作条件として区別します。

| 前提 | 賃金の期間と内訳 | 日額の計算 | 手当の額 |
| --- | --- | --- | --- |
| [月給と通勤手当](https://muratataturo.github.io/japan-law-as-code/#logs/public/offamount-monthly) | 3月21日〜6月20日の92日、843,990円 | 843,990 ÷ 92 → 9,173円80銭 | 60％ × 1日で5,504円 |
| [日給と月額手当](https://muratataturo.github.io/japan-law-as-code/#logs/public/offamount-mixed) | 9月26日〜12月25日の91日、日給分393,600円と固定分21,000円 | 414,600 ÷ 91 と、21,000 ÷ 91 ＋ 393,600 ÷ 41 × 60％を比較 | 高い方の60％ × 2日で7,189円 |
| [解雇の通告から11日](https://muratataturo.github.io/japan-law-as-code/#logs/public/fireamount-notice) | 12月16日〜3月15日の90日、896,320円 | 896,320 ÷ 90 → 9,959円11銭 | 3月20日通告、31日解雇で不足19日分の189,223円 |

[千葉労働局の説明（PDF）](https://jsite.mhlw.go.jp/chiba-roudoukyoku/content/contents/heikinchingin.pdf)に沿って、日額は銭未満を切り捨て、手当の端数処理に特約がない場合を計算します。混合給の最低保障額は、二つの項を分数のまま足した後で銭未満を切り捨てる仕様です。一括分の合計に対して円未満を四捨五入します。2日分を1日ずつ丸めると3,594円の2倍で7,188円になり、公開例と1円ずれます。

## 計算の前に確認すること

- [締め日のある場合](https://muratataturo.github.io/japan-law-as-code/#results/compound/average-first)は、休業初日や解雇通告日より前の直近の締め日までを使います。締め日と同じ日が基準なら前月までです。賃金支払日と区別します。月末、毎月1〜28日、締め日なしに対応します。入社直後、除外期間がある人、直前の3か月に対応する日付がない場合などは日付を保留します。
- [賃金の範囲](https://muratataturo.github.io/japan-law-as-code/#rule/wageitem)では、臨時の賃金、支給間隔が3か月を超える賃金と、育児休業など日数も除く期間とを区別します。毎月の通勤手当は賃金として支払われる前提です。現物の評価や、名目と実態が違う場合には個別確認が必要です。
- [非常時払い](https://muratataturo.github.io/japan-law-as-code/#rule/advancepay)は、すでに働いた分を、本人やその収入で生計を維持する人の病気、災害などの費用に充てる場合を扱います。やむを得ない帰郷は1週間以上が境目です。[兵庫労働局の解説](https://jsite.mhlw.go.jp/hyogo-roudoukyoku/hourei_seido_tetsuzuki/roudoukijun_keiyaku/_79870/chingin.html)で確認できます。
- [給与年収と手当](https://muratataturo.github.io/japan-law-as-code/#results/compound/average-tax)を一緒に聞いても、年間の収入を3か月分に換算しません。同じ人で算定期間や賃金が同じ場合だけ、画面で確認して給与の内訳を引き継げます。解雇と休業の基準日は違うことがあります。
- 使用者の責めに帰すべき事由に当たるか、部分休業、解雇制限や適用除外、民事上の賃金全額請求、解雇の有効性は計算とは別の判断です。退職の経緯や賃金台帳が不明な場合には保留を選べます。

## 検証の範囲

[実装](../src/rules/average.ts)と[検査](../checks/average.ts)では異なる方法で計算します。例えば、実装は締め日から月を移動し、検査側は毎日の履歴から締め日を拾います。賃金計算では検査側が整数の分数で原則額と最低保障額を先に比較します。[Lean](../proofs/JapanLaw.lean)では金額の大小、端数処理、帰郷日数など19定理を確認し、[照合用コード](../proofs/Compare.lean)から出す79,680行をTypeScriptの結果と突き合わせます。証明の前提となる法令解釈、本人の事実や自然言語の理解はこの証明の対象外です。

[自作の振り分け93問と入力の確認23問](../test/average.test.ts)は開発時に結果を見て修正した回帰テストです。93問の初回は69問で想定どおりでした。対象外の例ではこの6ルールが始まらないことを検査します。新しい相談への正答率としては扱いません。

```sh
node --test test/average.test.ts
npm run prove
npm run verify
```
