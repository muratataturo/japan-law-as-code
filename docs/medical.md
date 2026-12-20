# 医療保険・介護・児童手当をまとめて聞く

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で質問を入力すると、金額、年齢、期限のうち、質問に対応する項目の要点と出典が開きます。条件ごとに訂正してから判定します。個別の認定や今後の制度を保証するものではありません。法令基準日は2026年12月18日です。

## 出産前後の休業と給付

「出産育児一時金と出産手当金の違いとそれぞれの金額を知りたい」と聞くと、[一時金と手当金の2枚の説明](https://muratataturo.github.io/japan-law-as-code/#results/compound/childbirth-pay)に分かれます。

| 試してみる事例 | 条件と確認箇所 |
| --- | --- |
| [協会けんぽで双子](https://muratataturo.github.io/japan-law-as-code/#case/baby-twins) | [健康保険法施行令36条](https://muratataturo.github.io/japan-law-as-code/#laws/article/healthOrder.36.1)の基本額は1児488,000円。[協会けんぽ](https://www.kyoukaikenpo.or.jp/benefit/childbirth/002/index.html)の加算条件も満たすと1児500,000円で、2児なら1,000,000円。医療機関への直接支払い後の入金額とは区別する |
| [予定日より4日遅い出産](https://muratataturo.github.io/japan-law-as-code/#case/maternity-late) | 対象となる無給の全期間で産前42日（出産日を含む）と超過4日、産後56日の計102日。標準報酬月額の平均17万円なら日額3,780円で合計385,560円。[協会けんぽの対象期間と計算](https://www.kyoukaikenpo.or.jp/benefit/childbirth/001/) |
| [傷病手当金の金額と申請期限](https://muratataturo.github.io/japan-law-as-code/#results/compound/health-time) | [業務外の連続休業](https://www.kyoukaikenpo.or.jp/benefit/injury_and_sickness_allowance/index.html)では最初の3日は待期。4日目からの対象日を数える。[時効の起算日](https://www.kyoukaikenpo.or.jp/faq/benefit/001/index.html)は休業日ごとに分かれる。一時金は出産日の翌日、高額療養費は原則として診療月の翌月初日。休日補正前の満了日として表示する |
| [報酬月額と日額](https://muratataturo.github.io/japan-law-as-code/#results/compound/health-grade) | [健康保険法40条](https://muratataturo.github.io/japan-law-as-code/#laws/article/health.40.1)の50等級から算定済み報酬に対応する標準額を確認する。1か月の等級や年収を自動的に直近12か月分の平均に入れない |

傷病手当金と出産手当金の試算は、同じ保険者で12か月以上継続し、平均額が整数円で分かる場合を扱います。平均17万円に対しては、30で割って10円単位に丸めた5,670円から3分の2を求めます。併給、退職後、業務災害、給与との調整、休業の中断、任意継続中の給付は保険者にご確認ください。

<img alt="スマートフォンで、給付ごとの金額と対象日数を確認する画面" width="330" src="screenshots/overview-delivery.png">

## 退職日の違いと年齢の境界

- [9月30日に退職して、任意継続か国保かを比較](https://muratataturo.github.io/japan-law-as-code/#results/compound/health-options)する例では、どちらも10月1日を含めて数えます。[任意継続](https://www.kyoukaikenpo.or.jp/benefit/voluntary_continuation/index.html)は継続2か月以上が必要で、20日目の10月20日まで。[国保の届出](https://www.mhlw.go.jp/stf/newpage_21539.html)は14日目の10月14日を示します。加入先を選ぶ試算で、両方に加入する例ではありません。国保で窓口が閉まる場合は市区町村にご確認ください。
- 任意継続は通常の土日・祝日の翌営業日を調べます。休日表の期間外や、確認していない年末年始には確定日を出しません。[2026年末の協会けんぽの休業案内](https://www.kyoukaikenpo.or.jp/shibu/shiga/news/r08_dec/1600.html)も参照します。
- [医療費の窓口負担](https://muratataturo.github.io/japan-law-as-code/#results/compound/medical-age)は、[就学と70歳の年齢区分](https://www.city.inzai.lg.jp/0000019939.html)と[後期高齢者の所得区分](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/newpage_21060.html)を別々に確認します。自治体の助成や高額療養費の上限額は含めません。
- [介護保険と後期高齢者医療](https://muratataturo.github.io/japan-law-as-code/#results/compound/care-age)では、[40歳・65歳](https://www.city.saitama.lg.jp/faq/001/002/003/p110223.html)と[75歳・広域連合の認定](https://www.city.setagaya.lg.jp/02060/334.html)が主な境界です。生年月日から障害認定や要介護度を推定しません。

## 児童手当の開始月、支払月、金額

「申請日は2026年4月7日で、出生日は令和8年3月31日。児童手当は何月分からで、何月に支払い？」という聞き方で、二つの日付を区別できます。申請の受理日、出生か転入かを確認します。

[![出生日と申請日を別々に提案する相談画面](screenshots/overview-child.png)](screenshots/overview-child.png)

- [15日目と16日目の違い](https://muratataturo.github.io/japan-law-as-code/#pair/childrequest-fifteen/childrequest-sixteen)を比較できます。3月31日出生、4月15日申請なら[15日特例](https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai/)で4月分から、翌16日申請なら通常5月分からです。災害・閉庁日などの事情は個別に確認します。
- [定期払い](https://muratataturo.github.io/japan-law-as-code/#results/compound/child-claim)は原則偶数月に前月までの2か月分をまとめます。初回の振込日、審査の進み具合、自治体ごとの入金日は計算していません。
- [第3子以降の加算](https://muratataturo.github.io/japan-law-as-code/#results/compound/child-siblings)では、支払対象と多子加算で順位だけに含める人数を区別します。[こども家庭庁の案内](https://www.cfa.go.jp/policies/kokoseido/jidouteate/faq/ippan/)で監護相当・生計費負担等をご確認ください。[3歳の区分が変わる月](https://www.city.setagaya.lg.jp/02413/18187.html)や4月1日と4月2日生まれの違いも確認できます。

## 手元で確かめる

[計算](../src/rules/medical.ts)と[公開例](../src/examples/medical.ts)、[別計算による照合](../checks/medical.ts)を分けています。50等級の端は保存した条文の表から読み直し、児童手当は一人ずつ順位を数え直します。[追加前の535件の再計算差分](../checks/versions-medical-2026-12-20.json)と[入力を読み取らない場合の検査](../test/medical.test.ts)も確認できます。対象外の書類作成や振込口座変更を金額の相談に置き換えないことも検査します。

```sh
node --test test/medical.test.ts test/consult-dates.test.ts
node scripts/matrix.ts
npm run prove
npm run e2e -- e2e/medical.spec.ts
```
