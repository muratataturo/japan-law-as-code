# 外国の免許で日本を運転する場合

[Ask を開く](https://muratataturo.github.io/japan-law-as-code/#ask)で「国際免許で日本で車を運転できる？」と聞くと、証書・期間・用途のうち調べたい項目を選べます。3項目をまとめて確認すると、条件の不足、対象外、窓口での確認が必要な点を一緒に表示します。国内免許で海外へ行く場合は[国外運転免許証の申請](international.md)を参照してください。

![証書の種類、期間、用途と携帯の各欄を持つ確認画面](screenshots/visitors-plans.png)

| 確認したい項目を選ぶ | 免許と日本語訳の組み合わせ | 期限の数え方を確認 |
| --- | --- | --- |
| ![個別とまとめて確認](screenshots/visitors-next.png) | ![フランスの免許とJAFの訳文](screenshots/visitors-docs.png) | ![国際免許の様式を選択](screenshots/visitors-form.png) |

## 証書の種類と有効期間

- [道路交通法107条の2](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098#Mp-At_107_2)と[警察庁の案内](https://www.npa.go.jp/policies/application/license_renewal/have_DL_issed_another_country.html)に基づきます。国際運転免許証は締約国等の権限ある機関と様式を確認します。国籍・国名や「国際免許」の一語からは決めません。日本発給の国外運転免許証は日本での特例から除外します。
- [警察庁の取扱い要領の第3章](https://www.npa.go.jp/laws/notification/koutuu/menkyo/menkyo20260108_059.pdf#page=22)ではジュネーブ条約の附属書10は発給から1年、附属書9は発給国・地域が定める期限を使います。後から証書を得ても上陸日からの期間は延びず、入手前には運転できません。
- 現地の免許と日本語訳を使う場合は[道路交通法施行令39条の4・5](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248#Mp-At_39_4)を参照し、発給国・地域と訳文の作成者を組み合わせて確認します。訳文の作成日やパスポートの発給日は免許の起算日になりません。JAF会員であることをJAF作成の訳文の証明には使いません。
- 証書の種類を期間の確認に引き継ぐかを利用者が選べます。異なる種類の証書が混ざっていたら、まとめと保存記録に不一致を表示します。原本の真正、車両の指定、運転者の年齢や処分、個別の運転可否は別途確認が必要です。

## 再上陸で起算日が変わらない例

住民基本台帳に記録があり、所定の出国の確認を受け、3か月未満で再上陸したときは、以前の起算できる上陸日を確認します。3か月の条件を一律90日に置き換えません。[警察庁の図（3）](https://www.npa.go.jp/policies/application/license_renewal/pdf/HP3monthpicture.pdf#page=2)にある、ほかに起算できる上陸日がない例では、架空の日付を入れずに[期間を認められない例](https://muratataturo.github.io/japan-law-as-code/#case/visitperiod-none)を再現しています。

次の2例は比較用に日付を設定しました。どちらも今回の上陸は2026年4月1日、附属書10の発給日は2026年3月10日です。証書の期限は2027年3月9日ですが、上陸からの上限の方が早く来ます。

| 前の起算日が2025年8月5日 | 前の起算日が2025年4月1日 | 日付を聞き返す例 |
| --- | --- | --- |
| ![上限は2026年8月4日](screenshots/visitors-period.png) | ![2026年3月31日に満了](screenshots/visitors-expired.png) | ![上陸日の前日がうるう日の場合](screenshots/visitors-ask.png) |

[同じ質問で年収5,000万円の税金も聞く](https://muratataturo.github.io/japan-law-as-code/#results/compound/visitor-leap)場合、2024年2月29日という国際免許の発給日を給与の対象年に流用しません。給与について対象年を明示した場合は適用範囲を別に見ます。

![発給日を期間の欄に、収入を税金の欄に分ける](screenshots/visitors-tax.png)

## 検証

- [72事例](../src/examples/visitors.ts)を公表例1件、資料に基づく検査用18件、自作53件に区別。内訳は条件を満たす10、満たさない20、期間の計算14、要確認14、未入力6、不正8です。
- [24件の複合質問](../checks/compound.ts)で257項目を確認します。65項目を候補にして192項目を空欄のまま残します。表記違い128件を追加し、[対話の最後](../checks/compound-journeys.ts)まで52件の個別相談を再生します。
- [生成検査](../checks/visitors.ts)は共通の未入力・不正検査を含め247,175件。32種類の誤りを意図的に入れて設例で検出します。
- [Lean](../proofs/JapanLaw.lean)の28定理、[比較コード](../proofs/Compare.lean)とTypeScriptの93,764行の照合により、期限の早い方、期間の重なり、用途による除外などを検査します。法解釈、入力の真偽、質問の分類の正しさは証明対象外です。

```sh
node --test test/visitors.test.ts test/compound-journeys.test.ts
npm run matrix
npm run mutations
npm run prove
npm run e2e -- e2e/visitors.spec.ts
```
