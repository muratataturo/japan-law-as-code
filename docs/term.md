# 雇止めの相談で何を確かめるか

[Askで相談](https://muratataturo.github.io/japan-law-as-code/#ask)　[予告が1日足りない例](https://muratataturo.github.io/japan-law-as-code/#logs/public/termnotice-late)　[年収・確定申告・雇止め予告・理由の証明をまとめて検査](https://muratataturo.github.io/japan-law-as-code/#results/compound/term-full)

> 契約更新で雇止めの心配がなくなるのはいつ？

この質問だけで雇止めの可否や無期転換の日付は決まりません。まず確かめたいことを選びます。「いつまでに予告が必要？」を選ぶと、契約の終わり方や、更新しないことがあらかじめ明示されていたかを確認します。質問から読める回数や日付は、訂正できる候補として示します。

<p>
  <img width="31%" alt="無期転換、更新拒否、予告、理由の証明、更新上限から選ぶ" src="screenshots/term-choice.png"/>
  <img width="31%" alt="3月31日満了で3月2日の予告は29日前。30日には1日不足" src="screenshots/term-answer.png"/>
  <img width="31%" alt="更新2回・1年ちょうどと3回以上の違いを試せる。元のログは維持する" src="screenshots/term-trial.png"/>
</p>

## 30日前の境目を確かめる

2026年3月31日に満了する有期契約で、これまでの更新は3回、今回更新しない旨の事前明示はなかったとします。満了日から暦日で30日戻すと3月1日です。3月2日に届いた予告は29日前で1日足りません。土日祝日も数えます。不足分から解雇予告手当や更新の成否を計算することはできません。

| 同じ契約について確認したこと | この基準による扱い |
| --- | --- |
| 更新2回、継続勤務1年ちょうど | いずれの条件にも届かず、告示の予告対象外 |
| 更新2回、継続勤務1年を超える | 期間の条件を満たす。事前の不更新明示がなければ予告が必要 |
| 更新3回、継続勤務1年以内 | 回数の条件を満たす。事前の不更新明示がなければ予告が必要 |
| 更新しない旨があらかじめ明示されていた | 告示第2条の対象外。拒絶の有効性は別途確認 |
| 過去のやり取りや契約内容が分からない | 判断に必要な欄を確認。法的評価を自動で補わない |

[同じ契約で予告と証明書を聞く例](https://muratataturo.github.io/japan-law-as-code/#results/compound/term-late)では、確認した共通の条件だけを引き継げます。[更新2回・勤続1年ちょうど](https://muratataturo.github.io/japan-law-as-code/#results/compound/term-both)では、対象から外れることが既に決まるので、事前明示の質問は省略します。比較欄の操作は判定や保存するログを変えません。

## 予告、証明、上限と更新の判断

[労働基準法14条2項・3項](https://laws.e-gov.go.jp/law/322AC0000000049)と[厚生労働省告示第357号](https://www.mhlw.go.jp/web/t_doc?dataId=73aa5469&dataType=0&pageNo=1)に基づく4項目、[労働契約法19条](https://laws.e-gov.go.jp/law/419AC0000000128)の要件を扱います。2026年12月18日を基準とし、2024年4月以降の民間の有期労働契約を想定します。期間の途中の解雇、公務員、船員、業務委託、派遣先との派遣契約などはこの試算の対象外です。日付比較の範囲は予告日が2024年4月1日以降、満了日が同年5月1日から2200年末までです。将来分は基準日の規定を固定した仮定です。

| 確認すること | どこまで分かるか |
| --- | --- |
| 更新上限（告示第1条） | 契約締結後に通算期間や更新回数の上限を新設・短縮しようとするときの事前の理由説明。[労働条件の明示](https://muki.mhlw.go.jp/rule.html)と分けます |
| 予告（第2条） | 更新3回以上、**または**継続勤務1年超。上の表のとおり事前の不更新明示を除きます |
| 理由の証明（第3条） | 対象契約で予告後や雇止め後に請求すると、使用者は遅滞なく交付。満了したことだけでは理由になりません。[厚生労働省の解説](https://www.mhlw.go.jp/content/001249464.pdf#page=2)も参照。請求文例は更新の申込みや離職票の請求とは別です |
| 期間への配慮（第4条） | 更新1回以上、**かつ**継続勤務1年超で更新しようとするとき。実態と希望に応じて期間をできるだけ長くする努力義務です |
| 更新申込み（労契法第19条） | 満了までの更新申込みか満了後遅滞なく行った新契約の申込み、解雇と実質的に同視できるか又は更新への合理的期待、拒絶の客観的合理性と社会的相当性を確認します。要件を満たしたと仮定すると、従前と同じ労働条件での承諾があったものと扱います。[無期転換との違い](https://muratataturo.github.io/japan-law-as-code/#results/compound/term-employment)も確認できます |

## 裁判例の扱い

<p>
 <img width="35%" alt="更新への合理的な期待の評価が異なる二つの裁判例と公表資料" src="screenshots/term-court.png"/>
 <img width="35%" alt="雇止めの理由証明書を請求する文例" src="screenshots/term-letter.png"/>
</p>

- [博報堂事件・福岡地裁2020年3月17日](https://www.check-roudou.mhlw.go.jp/hanrei/taisyoku/yatoidome.html)の[検査ログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/termrenew-hakuhodo)は、29回の更新、満了前の書面での継続希望、更新への合理的期待と拒絶に関する裁判所の評価を採りました。
- [日本通運事件・横浜地裁川崎支部2021年3月30日、24〜26頁](https://www.mhlw.go.jp/content/11201250/000885746.pdf#page=24)の[検査ログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/termrenew-express-limit)は、4回の更新、当初からの上限とその運用、第2号の期待が否定された点を採りました。満了前の申込みと第1号非該当は検査用の仮定です。

どちらも裁判所が行った法的評価を入力として使います。更新回数だけから他の事件の結果を予測しません。[施行通達](https://www.mhlw.go.jp/web/t_doc?dataId=00tc3845&dataType=1&pageNo=1)も参照できます。

## 検査の範囲

- [70例](../src/examples/term.ts)の内訳は告示等をもとに作った33例、上の2例、個別確認18例、不足6例、異常入力11例です。[独立した条件表](../checks/term.ts)と[実装](../src/rules/term.ts)を578通りで照合し、[境界と誤検出のテスト](../test/term.test.ts)で年越しやうるう日も確認します。
- [複合40問](../checks/fixed-consult.ts)は84論点で、381欄のうち91欄を候補に、290欄を空欄にします。追加回答は173回、表記は159通りです。いずれも開発用の検査です。
- 意図的に条件を誤らせた30か所を検出し、[Leanの24定理](../proofs/JapanLaw.lean)と[TypeScriptとの4,271行の照合](../proofs/Compare.lean)で境界や条件分岐を検査します。事実の認定や法解釈そのものは証明できません。

```sh
node --test test/term.test.ts
npm run verify:all
npm run e2e:check
npm run replay:compound -- --online --compare term-late term-trio term-both term-full
```
