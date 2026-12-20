# 年金と雇用保険を確認する

[相談画面](https://muratataturo.github.io/japan-law-as-code/#ask)で例文を入力し、最初にどの条件が選ばれたか、何を聞き返すかを確認できます。試算は2026年12月18日の法令に基づきます。行政機関の決定や将来の制度を保証するものではありません。

## 加入者、支払い方法、金額を分けて聞く

| 相談例 | 確かめること |
| --- | --- |
| 妻が転職したら夫の私も国民年金の届出が必要？ | [第3号の継続と資格の空白、共済組合等への転職](https://www.nenkin.go.jp/service/kokunen/kanyu/20120712.html)を区別。配偶者の年齢を本人の欄に転記しません。[第1号への切替え](https://www.nenkin.go.jp/section/faq/kokunen/seido/kanyu/haigusha/20120306-11.html)には本人の勤務・年齢・扶養状況などを確認します。 |
| 週22時間のパート。厚生年金と雇用保険は？ | [短時間勤務の4分の3基準と適用拡大](https://www.nenkin.go.jp/section/faq/kounen/tekiyoukakudai/tanjikan/shutokuyouken.html)、[2026年10月の賃金要件撤廃と例外](https://www.nenkin.go.jp/oshirase/taisetu/jigyosho/2026/202610/100104.html)を案内し、雇用保険は別に確認します。 |
| 海外に移住した後も国民年金に入れる？ | [海外在住者の任意加入](https://www.nenkin.go.jp/service/kokunen/kanyu/20140627-02.html)を案内。国内の第1号の判定は始めません。 |
| 年収5000万のそれぞれの税金と国民年金保険料の納め方を教えて | [納め方](https://www.nenkin.go.jp/section/faq/kokunen/seido/hokenryo/seidosetsumei/20121003-01.html)を確認した上で給与の試算に進みます。保険料を聞いただけで支払い済みの控除額を仮定しません。「注意点と根拠」を開くと、案内と資料情報を保存できます。 |
| 国民年金の保険料はどう決まる？ 月額と納付期限は？ | [年度ごとの改定の仕組み](https://www.nenkin.go.jp/service/kokunen/hokenryo/hokenryogaku.html)に加えて、月額と期限を別々に確認します。 |
| 年金分割で老齢厚生年金の受給資格期間を満たせる？ | [分割の効果と本人の受給資格](https://www.nenkin.go.jp/section/faq/jukyu/seido/kyotsu/rikonbunkatsu/20140421-05.html)を案内。標準報酬の記録と受給資格期間を区別します。 |

[言い換えと誤作動の検査](../test/pension-purpose.test.ts)と[表示・根拠保存の検査](../e2e/pension-purpose.spec.ts)があります。公開FAQを読んでから加えた検査を、初見の成績には含めていません。

## 年金の月額・振込・納付は別々に確認する

| 試す質問と記録 | 見るポイント |
| --- | --- |
| [国民年金と厚生年金の加入年齢](https://muratataturo.github.io/japan-law-as-code/#results/compound/membership) | [国内の第1号・第3号](https://www.nenkin.go.jp/service/kokunen/kanyu/20140710-04.html)の20歳以上60歳未満と、[適用事業所の通常の常用従業員](https://www.nenkin.go.jp/service/kounen/tekiyo/jigyosho/20150518.html)の70歳未満を別々の例で確認します。扶養や勤務形態を自動認定しません。 |
| [老齢基礎年金と老齢厚生年金の受給資格は？](https://muratataturo.github.io/japan-law-as-code/#results/compound/oldage) | [65歳と10年の要件](https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-02.html)、[厚生年金の加入期間](https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20140421-01.html)を順に確認します。同じ人の同じ記録と確認した場合に年齢と受給資格期間だけを再利用できます。合算対象期間や繰上げなどは個別に確認します。 |
| [年金は何月分から？ 通常の振込日は？](https://muratataturo.github.io/japan-law-as-code/#results/compound/firstmonth) | [受給権の発生](https://www.nenkin.go.jp/service/jukyu/tetsuduki/rourei/seikyu/gaiyou.html)と[定期払いの日付](https://www.nenkin.go.jp/section/faq/jukyu/uketori/uketori/shiharaiduki/20140421-01.html)を別の設例で確認します。初回振込は請求や審査の状況で変わります。 |
| [2026年11月分の国民年金の保険料と納付期限は？](https://muratataturo.github.io/japan-law-as-code/#results/compound/premiums) | [日本年金機構の案内](https://www.nenkin.go.jp/service/kokunen/hokenryo/hokenryo.html)の通常月額と、年末休業にかかる[納付期限の繰下げ](https://muratataturo.github.io/japan-law-as-code/#case/pensiondue-yearend)を確認します。 |

[4月1日生まれ](https://muratataturo.github.io/japan-law-as-code/#case/pensionstart-first)と[4月2日生まれ](https://muratataturo.github.io/japan-law-as-code/#case/pensionstart-second)を比べると、原則65歳で受給権を得る場合の最初の対象月が4月分と5月分に分かれます。年齢計算では誕生日の前日が終わる時に65歳に達し、その月の翌月分から対象になるためです。

国民年金の通常の月額は[国民年金法87条3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/pension.87.3)の基準額17,000円に[政令2条の改定率](https://muratataturo.github.io/japan-law-as-code/#laws/article/pensionRate.2.1)を掛け、5円以上の端数を切り上げて10円単位にします。

| 月分 | 改定率 | 丸める前 | 通常月額 | 月ごとに12回納めた場合 |
| --- | ---: | ---: | ---: | ---: |
| [令和8年度](https://muratataturo.github.io/japan-law-as-code/#case/pensionfee-eight) | 1.054 | 17,918円 | 17,920円 | 215,040円 |
| [令和9年度](https://muratataturo.github.io/japan-law-as-code/#case/pensionfee-nine) | 1.076 | 18,292円 | 18,290円 | 219,480円 |

この2年度の合計額434,520円は、[日本年金機構の通常納付との比較](https://www.nenkin.go.jp/service/kokunen/hokenryo/ninenzenno.html)と一致します。付加保険料を納付する申出を確認した場合は月400円を加えます。免除、猶予、追納や口座振替・前納の割引は計算の対象外です。

## 雇用保険では加入、期間、日数の違いを確かめる

1. [週20時間、31日見込み](https://muratataturo.github.io/japan-law-as-code/#case/jobcover-both)は両方の下限に達します。[徳島労働局の案内](https://jsite.mhlw.go.jp/tokushima-roudoukyoku/newpage_02059.html)を参照しています。学生や季節雇用、複数事業所の申出などは別の確認が必要です。
2. [被保険者期間の数え方](https://muratataturo.github.io/japan-law-as-code/#results/compound/unemployment)では離職日から遡って区切った完全な1か月を使います。賃金支払基礎日数が11日未満でも、必要月数に足りない場合は80時間基準で再集計します。[10日・80時間の例](https://muratataturo.github.io/japan-law-as-code/#case/jobmonth-eighty)と[79時間59分の例](https://muratataturo.github.io/japan-law-as-code/#case/jobmonth-almost)を比較できます。端数期間は扱いません。
3. [基本手当の受給条件、待期、給付日数](https://muratataturo.github.io/japan-law-as-code/#results/compound/allowances)をまとめて確認します。[通常は2年に12か月、特定受給資格者等は直近1年に6か月以上でも可](https://www.hellowork.mhlw.go.jp/insurance/insurance_basicbenefit.html)です。[求職申込日から通算7日の待期](https://www.hellowork.mhlw.go.jp/help/question05.html)と、離職理由に応じた給付制限は異なります。
4. [給付日数の表](https://www.hellowork.mhlw.go.jp/insurance/insurance_benefitdays.html)を離職区分・年齢・算定基礎期間で照合します。[45歳・20年の特定受給資格者](https://muratataturo.github.io/japan-law-as-code/#case/jobdays-special)は330日、[同じ年齢と期間で一般区分](https://muratataturo.github.io/japan-law-as-code/#case/jobdays-twenty)なら150日です。離職理由は入力文から決めません。特定理由離職者の給付日数特例は個別確認です。
5. 65歳以上の離職は[高年齢求職者給付金](https://jsite.mhlw.go.jp/oita-roudoukyoku/content/contents/001051200.pdf#page=2)を確認します。受給資格と認定を前提として、日額に掛ける日数は1年未満30日、1年以上50日です。[受給期限まで9日](https://muratataturo.github.io/japan-law-as-code/#case/jobsenior-cap)なら9日分に制限されます。

## 再現と範囲

- [判定コード](../src/rules/insurance.ts)、[公開事例](../src/examples/insurance.ts)、[文言と境界のテスト](../test/insurance.test.ts)、[公表表と照合する組み合わせ](../checks/scenarios.ts)、[前の444件との比較](../checks/versions-insurance-2026-12-20.json)を公開しています。新規91件は自作の条件または公的資料を基にした設例です。
- [Leanの定理](../proofs/JapanLaw.lean)は年齢・期間・丸め・上限などの性質を扱います。[日付と整数を別に計算](../proofs/Compare.lean)し、[TypeScriptと照合](../scripts/proofs.ts)します。金融機関の臨時休業や本人の加入記録は証明の対象外です。
- 日付を確定できる休日表の範囲は2022〜2027年です。範囲を超える振込日や納付期限は個別確認にします。手入力した年月はその月の1日として保存し、年・月だけを判定に使います。
- 受給資格期間の再利用を加えたことで、複合計算の識別子が変わります。[元の記録](screenshots/ask-captured-sum.json)を残し、令和8年分の国税の根拠を追加した後の[ブラウザーの記録](screenshots/ask-captured-income.json)と金額を照合します。[再発行処理](../scripts/reissue-examples.ts)では後者の入力、結果、条文、資料を検査します。
