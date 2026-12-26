# 1日と1週間の残業を重ねて数えない

[相談画面](https://muratataturo.github.io/japan-law-as-code/#ask)で次の質問を試せます。入力は架空の勤務記録です。

> 年収5000万のそれぞれの税金と今週の残業時間を計算して。月〜金9時間、土曜3時間、日曜は法定休日で4時間

年収5,000万円は給与の試算へ、7日分の実働と法定休日は週の集計へ分けます。週の起点・勤務制度を本人が確認した後に計算します。月給から割増賃金を計算するときは、[その月の確定した内訳](month-premium.md)を使います。

<p><img src="screenshots/week-mix.png" width="250" alt="年収と勤務記録を別々に確認する画面"> <img src="screenshots/week-fill.png" width="250" alt="別の例。月曜から金曜を9時間、土日を休みとして曜日表に入力"> <img src="screenshots/week-hours.png" width="250" alt="実働52時間を40・5・3・4時間に分け、根拠条文を示した画面"></p>

## 52時間のうち法定時間外は8時間

[日曜が法定休日の設例](https://muratataturo.github.io/japan-law-as-code/#case/weekextra-both)は、会社が週の起点を月曜と定めた同一の7日間、通常の1日8時間・週40時間制、休憩を除いた実働が前提です。曜日の並びだけでは週の範囲や法定休日は決まりません。

| 操作                                 | 残る時間 | 分けた時間 |
| ------------------------------------ | -------: | ---------: |
| 月〜金各9時間と土曜3時間、日曜4時間  |   52時間 |            |
| 法定休日の日曜を別に集計             |   48時間 |      4時間 |
| 平日の8時間超を先に数える            |   43時間 |      5時間 |
| 残りのうち週40時間を超える分を加える |   40時間 |      3時間 |

法定時間外は5＋3で8時間。法定休日労働は4時間。勤務の適法性、36協定の上限、割増賃金額、未払いの有無は別に確認します。休日を確保できたかの判定や、深夜勤務の時間帯の判定もここには含みません。

- [平日に各9時間、土日休み](https://muratataturo.github.io/japan-law-as-code/#case/weekextra-daily)なら合計45時間。日ごとの超過だけで5時間です。
- [法定休日を水曜に指定した例](https://muratataturo.github.io/japan-law-as-code/#case/weekextra-wed)は、水曜の10時間を時間外に加えません。
- [日曜の実働が未回答](https://muratataturo.github.io/japan-law-as-code/#case/weekextra-incomplete)なら数字を出さず、日曜だけを聞きます。空欄と0分は区別します。曜日表の選択肢は入力済みの曜日を変更しません。

## 制度と資料の読み分け

根拠は[労働基準法](https://laws.e-gov.go.jp/law/322AC0000000049)32条、35条、37条などです。[厚生労働省の通達](https://www.mhlw.go.jp/web/t_doc?dataId=00tb1899&dataType=1&pageNo=1)では別の定めがなければ日曜から土曜を1週とします。[厚生労働省の休日の説明](https://www.check-roudou.mhlw.go.jp/qa/roudousya/roudoujikan/q7.html)を参照し、土日という名前だけで法定休日を決めません。

| 資料                                                                                                                             | 検査する範囲                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [沖縄労働局の翌週への振替](https://jsite.mhlw.go.jp/okinawa-roudoukyoku/yokuaru_goshitsumon/jigyounushi/question_1_kyujitu.html) | 土曜を8時間と仮定。前週の40時間超を翌週の休みと相殺しない                                      |
| [厚労省の雇用調整助成金ガイドブック・能登半島地震特例用、印刷頁12〜13](https://www.mhlw.go.jp/content/001195139.pdf#page=14)     | 所定7時間に残業2時間で日超過は1時間。ほかの日は0分と仮定。助成金の適否は扱わない               |
| [兵庫労働局の変形制の例、3頁](https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002482234.pdf#page=3)                  | 第2・3週で通常制の計算を停止。9時間や11時間の日だけで結論を出さない                            |
| [厚労省委託事業の計算表、38頁](https://www.mhlw.go.jp/content/001684461.pdf#page=38)                                             | 日超過・法定休日・週で追加する分の関係だけを照合。タクシー等の特則や改善基準告示の判定は対象外 |

上の4設例は公的資料から構成した例です。公表値と全条件をそのまま照合した件数には加えていません。西東京市の[公的年金の特別徴収のページ](https://www.city.nishitokyo.lg.jp/kurasi/zeikin/kozinsiminzei/nenkintokucyo.html)は出典追加時に関連FAQの3リンクが入れ替わりました。保存していたHTMLと比較して説明部分の一致を確認し、[取得記録](../data/references.lock.json)のバイト数とハッシュを更新しました。

## 数学と実装の検査

[実装](../src/rules/week-overtime.ts)は分単位の整数で日超過を先に除きます。[独立した計算](../checks/week-overtime.ts)では各日を480分で切った合計から日超過を求め、日超過と休日を除いた総分の2,400分超の大きい方を採ります。[Lean](../proofs/JapanLaw.lean)の `shift_two_limits` は任意の非負整数の列で2通りの一致を、`shift_holiday_partition` は内訳の保存を示します。適用制度や事実認定、法解釈の正しさは証明の対象外です。

| 検査                                                                | 対象                                                                           |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [手で期待値を置いた設例](../src/examples/week-overtime.ts)          | 30件。日・週の境界、法定休日、変形制、未入力、矛盾、範囲外                     |
| [組合せ](../checks/matrix.json)                                     | 93,498件。法定休日を各曜日に移し、0・480・481分の全7日分、欠落、個別確認も検査 |
| [定理](../proofs/manifest.json)と[実行比較](../proofs/Compare.lean) | 20定理、5,400行の結果をTypeScriptと照合                                        |
| [誤りを入れる検査](../scripts/mutations.ts)                         | 週44時間への置換や二重計上など19種類をすべて検出                               |
| [複合相談](../checks/compound-journeys.ts)                          | 税金・休憩・有休・月給などと組み合わせた16通り                                 |
| [ブラウザ](../e2e/week-overtime.spec.ts)                            | 320px幅、全角、未回答、入力の取消、複合相談、内訳、ログ、アクセシビリティ      |

```sh
node --test test/week-overtime.test.ts
npm run matrix
npm run prove
npm run mutations
npm run e2e -- e2e/week-overtime.spec.ts
```
