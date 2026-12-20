# 相続と住所変更の期限を調べる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)に「父が亡くなりました。何をいつまでにする？」と入力すると、主な5つの手続きが並びます。期間を押すと日付や条件の確認に進みます。「根拠」から計算に使う条文・公的案内を確認できます。対象は2026年12月18日時点の制度です。該当するか分からない手続きは確認を保留できます。

[![5つの期間と起算の条件を並べた相談画面](screenshots/overview-inheritance-wide.png)](screenshots/overview-inheritance.png)

## 同じ日に知っても期限は違う

[5つの手続きの操作記録](https://muratataturo.github.io/japan-law-as-code/#results/compound/estate-steps)で、例ごとの前提、質問、回答の出所、計算過程を見比べられます。国内で1月6日に死亡を知り、同じ日に相続人が自分に相続が始まったことを認識したと仮定します。まだ財産を処分しておらず、特別な延長はなく、両方の申告が必要な場合です。家の取得は2月11日に知ったものとします。

| 手続き | 確認すること | この例での目安 |
| --- | --- | --- |
| [死亡届](https://muratataturo.github.io/japan-law-as-code/#case/registry-jan) | [届出義務者が死亡を知った日を含む7日](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/todokede/koseki-juminhyo/todokede-touroku/koseki/shiboutodoke.html) | 2026年1月12日。休日の調整前 |
| [相続放棄](https://muratataturo.github.io/japan-law-as-code/#case/renounce-jan) | [自分に相続が始まったと知った時から3か月](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_13/index.html) | 2026年4月6日。休日の調整前 |
| [所得税の準確定申告](https://muratataturo.github.io/japan-law-as-code/#case/lastreturn-jan) | [相続開始を知った日の翌日から4か月](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2022.htm) | 2026年5月6日が休日のため5月7日 |
| [相続税の申告](https://muratataturo.github.io/japan-law-as-code/#case/estatefile-nta) | [相続開始を知った日の翌日から10か月](https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4205.htm) | 2026年11月6日 |
| [相続登記](https://muratataturo.github.io/japan-law-as-code/#case/landheir-later) | [自分への相続開始と不動産の所有権取得をともに知った日から3年](https://www.city.osaka.lg.jp/zaisei/page/0000621703.html) | 2029年2月11日。休日の調整前 |

- 死亡日だけから他の人の認識日は決めません。同じ相続人が同じ事実を知った日のみ、利用者が明示的に選ぶと他の手続きへ引き継げます。所有権の取得を知った日は別に確認します。
- 放棄が受理されるか、財産の処分が単純承認に当たるか、誰が相続人か、税の申告が必要かは判定しません。調査が間に合わないときは[家庭裁判所への期間伸長の申立て](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_25/index.html)を期間内に検討してください。
- 2019年7月1日以降に開始した相続について、[遺留分侵害額の請求](https://www.courts.go.jp/saiban/syurui/syurui_kazi/lkazi_07_26/index.html)では相続と侵害を知ってから1年、相続開始から10年を別々に計算します。[長期の方が先に来る仮定](https://muratataturo.github.io/japan-law-as-code/#case/legitime-long)もあります。権利消滅の判断は保留します。調停の申立てに加え、相手方への意思表示が必要です。
- 申告・納付は国内の通常の期限を想定します。国税の末日の繰延べは[国税通則法10条2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/tax.10.2)、[同施行令2条2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/taxOrder.2.2)、[国税庁の講本](https://www.nta.go.jp/about/organization/ntc/kohon/tuusoku/pdf/all.pdf#page=20)を参照し、2022〜2027年の休日を照合します。暦の範囲を越えると保留します。[贈与税](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4429.htm)は贈与を受けた翌年2月1日から原則3月15日までです。出国や災害の特例は扱いません。
- それ以外の末日は、窓口の閉庁や休日の扱いを反映する前の目安です。日中の事由を前提にしています。具体的な手続きは早めに各窓口で確認してください。

## 過去の未登記と転居

義務化前の事由で既に要件がそろっていれば、施行日を初日に含めます。施行日の日中に初めて要件がそろうときは翌日から数えます。施行日そのものは[大阪市の案内](https://www.city.osaka.lg.jp/zaisei/page/0000621703.html)と[室蘭市の案内](https://www.city.muroran.lg.jp/life/?content=9541)、経過措置は不動産登記法の改正附則で確認できます。

| 義務 | 施行時に対象になる例 | 根拠 |
| --- | --- | --- |
| 相続登記 | 2024年4月1日より前から知っていた未登記の家は[2027年3月31日まで](https://muratataturo.github.io/japan-law-as-code/#case/landheir-prior) | [令和3年法律第24号附則5条6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/property.r3n24_5.6) |
| 住所・氏名等の変更登記 | 2026年4月1日より前に変更済みで未登記なら[2028年3月31日まで](https://muratataturo.github.io/japan-law-as-code/#case/landname-prior) | [同7項](https://muratataturo.github.io/japan-law-as-code/#laws/article/property.r3n24_5.7) |

[遺産分割後の追加登記](https://muratataturo.github.io/japan-law-as-code/#results/compound/estate-title)は、法定相続分に応じた登記後にその分を超えて取得した場合、または相続人申告登記の申出後に取得した場合を分けます。先の登記の状況が分からなければ保留します。

「市外へ引っ越し。転出届、転入届、住所変更登記の期限は？」という[相談例](https://muratataturo.github.io/japan-law-as-code/#results/compound/moving-time)では、[転出前の届出](https://muratataturo.github.io/japan-law-as-code/#laws/article/resident.24.1)、[転入後の14日](https://www.city.hiroshima.lg.jp/faq/koseki/1001558/1001860.html)、所有権の登記名義人の住所変更を分けます。実際に住み始めた日を、児童手当の申請に使う転出予定日に転記しません。転出と届出が同じ日なら時刻が必要です。受付開始日、必要書類や窓口の案内は提出先へ確認してください。

## 検査の再現

[判定器](../src/rules/succession.ts)、[公開事例](../src/examples/succession.ts)、[独立の暦の計算](../checks/succession.ts)、[質問の読み取り](../test/succession.test.ts)、[画面の検査](../e2e/succession.spec.ts)、[追加前の647件との比較](../checks/versions-succession-2026-12-20.json)を公開しています。

```sh
node --test test/succession.test.ts test/consult-dates.test.ts test/provision-index.test.ts
npm run matrix
npm run prove
npm run replay:compound
```

日付一覧と月の長さを使う別計算で、月末・うるう年・施行前後・届出の先後関係を照合します。Leanで証明したのは、認識日の順序や期間の境界などモデルの性質です。条文の解釈、調停での判断や法令全体の網羅性は証明対象に含みません。
