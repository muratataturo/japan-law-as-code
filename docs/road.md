# 道路交通と年齢の質問を試す

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask) の「ほかの質問例を見る」から始められます。法令基準日は2026年12月18日です。特例や取締りの見込み、事故の過失割合を判定するものではありません。

[道路の質問をまとめて聞く](road-questions.md)では、乗り物の聞き返し、スマホ・イヤホン・傘の扱い、事故と道路損傷の連絡先、出典の保存を画面で確認できます。

## 自転車で歩道を走れるか、ヘルメットと青切符はどうか

[3テーマの操作記録](https://muratataturo.github.io/japan-law-as-code/#results/compound/bike)ではそれぞれに別の設例を使っています。ひとりの年齢の設定を全相談に流用していません。

- [普通自転車の歩道通行](https://muratataturo.github.io/japan-law-as-code/#rule/sidewalk)では、車種、禁止の指示、標識等、年齢、障害、やむを得ない道路状況を分けます。13歳未満や70歳以上であっても、警察官等が歩行者の安全確保のため通行を禁じた場合にはその指示が優先します。[禁止の指示を優先した例](https://muratataturo.github.io/japan-law-as-code/#logs/public/sidewalk-directed)と[警察庁の解説](https://www.npa.go.jp/bureau/traffic/bicycle/info.html)を確認できます。
- [自転車のヘルメット](https://muratataturo.github.io/japan-law-as-code/#rule/helmet)では、運転する本人、同乗者を乗せる運転者、児童・幼児の保護責任者について、着用に努める対象を示します。同乗を許可する判定は行いません。[警察庁の交通ルール](https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html)も参照してください。
- [青切符の対象年齢](https://muratataturo.github.io/japan-law-as-code/#rule/blueticket)は、2026年4月1日以後に自転車を運転した際の年齢条件を確認します。[15歳](https://muratataturo.github.io/japan-law-as-code/#case/blueticket-fifteen)と[16歳](https://muratataturo.github.io/japan-law-as-code/#case/blueticket-sixteen)の差を見られます。個々の違反の認定や反則金額は[警察庁の制度案内](https://www.npa.go.jp/bureau/traffic/bicycle/portal/system.html)で確認してください。

## 短時間の停止と禁止場所

[駐車と停車を比較する](https://muratataturo.github.io/japan-law-as-code/#results/compound/park)ときは、以下の順で考えます。距離は「5.01m」「501cm」のどちらでも入力できます。センチメートル未満を丸めて判定することはありません。

| 確認すること | 境界の例 | 判定を読むときの注意 |
| --- | --- | --- |
| [駐車と停車](https://muratataturo.github.io/japan-law-as-code/#rule/stoptype) | 5分以内の積み下ろし | [車を離れて直ちに運転できない](https://muratataturo.github.io/japan-law-as-code/#case/stoptype-away)場合には時間だけで除外しません。客待ちと実際の乗降も区別します。 |
| [駐停車禁止](https://muratataturo.github.io/japan-law-as-code/#rule/nostop) | 横断歩道の端から5m、踏切の端から10m | 端からの距離を使い、境界も含みます。バス停の標示柱などは運行時間中が対象です。 |
| [駐車禁止](https://muratataturo.github.io/japan-law-as-code/#rule/nopark) | 車庫の出入口から3m、消火栓から5m | 一つの位置からの距離だけを比べます。別の禁止場所や規制も確認が必要です。 |
| [右側の余地](https://muratataturo.github.io/japan-law-as-code/#rule/clearance) | 3.5m | 駐車した後に車の右側に残る道路上の幅で比べます。標識の指定や例外がある場合は個別確認となります。 |

出典は[大阪府警の駐車の定義](https://www.police.pref.osaka.lg.jp/kotsu/tyusya/21011.html)と[警察庁「交通の方法に関する教則」第5章第8節](https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf#page=58)です。交差点内など、端からの距離によらず禁止される場所もあります。ほかの条件に抵触しないことや、場所全体の適法性は判定できません。

## 年齢が同じでも確認する基準が違う

- [普通・準中型の本免許の受験と取得](https://muratataturo.github.io/japan-law-as-code/#case/license-exam)では、17歳6か月で受験の年齢に達しても取得は18歳からです。[警視庁の改正案内](https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/exam_age.html)に沿って、2026年4月1日以後に限ります。
- [チャイルドシート](https://muratataturo.github.io/japan-law-as-code/#rule/childseat)は6歳未満が対象です。旅客として営業中のタクシーに乗る場合と、家族が送迎する場合を分けました。6歳以上でもシートベルトが体に合わない間は[警察庁の安全上の推奨](https://www.npa.go.jp/bureau/traffic/anzen/childseat.html)を確認してください。
- [飲酒](https://muratataturo.github.io/japan-law-as-code/#rule/alcohol)と[喫煙](https://muratataturo.github.io/japan-law-as-code/#rule/tobacco)の年齢基準は20歳です。[法務省の問4](https://www.moj.go.jp/MINJI/minji07_00238.html)も確認できます。[刑法41条](https://muratataturo.github.io/japan-law-as-code/#laws/article/penal.41.1)は14歳未満の行為について定めます。[年齢の比較例](https://muratataturo.github.io/japan-law-as-code/#results/compound/limits)から少年事件の具体的な処分は判断できません。

## この追加で行った検査

同じ基準日を指定して取得した[2回の索引](../data/catalog-followup.md)で、道路交通法の[前の版](https://laws.e-gov.go.jp/law/335AC0000000105/20260721_508AC0000000052)と[採用版](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)の改正IDが異なりました。今回採用した35条91項について、改正IDを指定して両方を取得し、[抽出後の本文、見出し、項番号とハッシュ](../data/selected-revisions.json)が同一であることを確認しました。対象を追加するときは再確認が必要です。オンラインの再実行は `npm run sources:verify`、保存版の照合は `npm run sources:check` です。

- [64の追加事例](../src/examples/road.ts)は公的資料から作成した仮定と独自の境界値・異常値です。[以前の286事例の再実行](../checks/versions-road-2026-12-20.json)で判定、数値、文言、適用範囲、基準日、引用の差は0件でした。版を含めたログ全体のハッシュは変わります。
- [Lean](../proofs/JapanLaw.lean)では今回12定理を追加し、[比較用の具体例](../proofs/Compare.lean)8,936行を増やしました。年齢・居場所などの事実を認定する工程や、自然文を読む工程は証明に含みません。
- [20の複合文](../checks/compound.ts)と[紛らわしい質問の検査](../test/road.test.ts)に、別人の年齢、違う場所の距離、制度改正前の相談などを含めました。これらは開発用です。[初見の質問の測定手順](external-evaluation.md)は別に定めています。
