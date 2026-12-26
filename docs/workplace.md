# 労働・育児・介護の質問を確かめる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[16テーマの判定式](../src/rules/workplace.ts)　·　[94件の公開例](../src/examples/workplace.ts)　·　[根拠と証明の一覧](coverage.md)

[月給制の残業代と休日・深夜の手当](month-premium.md)を確認できます。法定時間外の考え方、算入する手当、毎日の切り捨て、シフトの年休も別々に質問できます。

法令基準日は2026年12月18日です。一般の民間事業場を想定しています。質問から読み取った数字は仮入力として表示します。適用除外や例外が未確認の場合には、わかっていない数字を補わずに個別確認へ進みます。

## 相談画面で試す

| 確定した勤務日と休みの長さを選ぶ | 予告手当と解雇の有効性を分ける |
|---|---|
| ![シフトを削られたときの選択肢](screenshots/shift-choice.png) | ![解雇の効力と予告期間を区別](screenshots/dismissal-guide.png) |

- **シフトを削られた。バイト代の補償は？**　確定後に丸1日休みになったときは休業理由などを確認します。確定前・不明の場合は契約や勤務表の確認を、一部の短縮ではその日に働いた分の賃金も考慮する[厚生労働省の説明](https://www.check-roudou.mhlw.go.jp/qa/roudousya/chingin/q6.html)を案内します。[シフト制の留意事項](https://www.mhlw.go.jp/content/11200000/001749108.pdf#page=2)も参照できます。
- **解雇は20日前に予告されました。予告が短くても有効？ 手当はどれだけ？**　原則が適用される場合、予告手当は平均賃金の10日分以上です。[解雇理由などの有効性](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/keiyakushuryo_rule.html)は別途確認が必要です。解雇権濫用の一般規定には基準日時点の労働契約法16条を使います。
- **労働時間と休日の決まり、残業は無制限にさせられる？ 割増率も教えて。**　法定の労働時間、休日数、一般の時間外労働の原則限度、最低割増率を別々に確認します。時間外と法定休日の労働時間を足して比べる上限にも案内があります。

[14件の案内と出典](../src/consult/employment-guides.ts)は、個別の事情から計算できる項目に加えて表示します。[言い換えや順序を変える検査](../test/employment-questions.test.ts)と[スマホ画面の操作](../e2e/employment.spec.ts)を再現できます。

[第2回の測定](external-second-results.md)後に気付いた採点上の揺れがあります。年俸制で残業代を支払う必要があるかについて、初回の8106・8178は計算対象外、第2回のgov-8238は割増率の対象と採点しました。元の期待値を保存し、現在の案内は[年俸制でも適用される割増賃金の原則](https://www.check-roudou.mhlw.go.jp/qa/roudousya/chingin/q4.html)を説明します。率を直接聞かれた場合に勤務区分を質問します。したがって、義務だけを聞くgov-8238では元の期待と不一致が残ります。

## 健診と職場での扱いを確認する

「妊娠24週で、どれくらい休める？」と[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)と、休みの種類を選べます。健診なら「妊娠24週」を引き継ぎ、医師や助産師の別の指示があるかを聞きます。通常の間隔は[23週](https://muratataturo.github.io/japan-law-as-code/#case/visitweeks-lastfour)で4週間以内に1回、[24週](https://muratataturo.github.io/japan-law-as-code/#case/visitweeks-firsttwo)で2週間以内に1回、[36週](https://muratataturo.github.io/japan-law-as-code/#case/visitweeks-firstone)からは1週間以内に1回です。必要な通院時間を確保するための規定で、診療の指示や有給の判断は扱いません。[別の指示](https://muratataturo.github.io/japan-law-as-code/#case/visitweeks-direction)があれば週数を聞かずに保留します。[20週と分かっている場合](https://muratataturo.github.io/japan-law-as-code/#case/visitweeks-directedweek)も同じです。

| 試す質問 | 確認する違い |
| --- | --- |
| [妊娠中に解雇された。予告手当も確認したい](https://muratataturo.github.io/japan-law-as-code/#results/compound/maternity-dismiss) | 均等法9条4項の特則と予告期間の計算。解雇制限は産前産後の休業時期を別途確認 |
| [上司の叱責と取引先からの暴言は？](https://muratataturo.github.io/japan-law-as-code/#results/compound/workplace-clients) | 言動をした相手と許容範囲の違い。どちらも不明な要素があれば保留 |
| [カスハラを社内で相談したら異動に](https://muratataturo.github.io/japan-law-as-code/#results/compound/client-timing) | 相談の後に起きたか、相談したこと自体が理由か。事実関係が不明でも相談先を表示 |
| [パートが正社員と同じ仕事なら？](https://muratataturo.github.io/japan-law-as-code/#results/compound/workplace-equal) | 職務と責任、将来の配置変更の範囲がそろう場合の均等待遇と、待遇差の説明を求める権利 |
| [団交を拒否され、組合に入って不利益を受けた](https://muratataturo.github.io/japan-law-as-code/#results/compound/union-bargain) | 交渉の申入れと拒否の理由、加入や活動と不利益との関係 |
| [ストの決議と公職選挙の投票年齢は？](https://muratataturo.github.io/japan-law-as-code/#results/compound/vote-separate) | 組合員全員による直接無記名の投票と、公職選挙の資格。棄権、無効票、特別多数決などは保留 |

カスハラの3要素とハラスメント相談を理由にした不利益取扱いは2026年10月1日以降の制度を対象としています。改正前の日付を読み取った場合は現行制度の判定を保留します。職場での言動がどの要素に当たるかや個々の解雇の最終的な効力は自動で認定しません。

[104件の事例](../src/examples/equality.ts)のうち、公的資料に基づく仮定例は34件です。公表事例の再構成は、[愛知県労委の出張業務の例](https://muratataturo.github.io/japan-law-as-code/#case/unionharm-travel)と[大阪府労委の団交拒否の例](https://muratataturo.github.io/japan-law-as-code/#case/bargain-osaka)の2件です。記載された事実のうち、判定に使う部分を「出典」で確認できます。残り68件は独自例です。[独立の期待表](../checks/equality.ts)で253,078件、[入力の検査](../test/equality.test.ts)で不明点や似た質問、[画面の検査](../e2e/equality.spec.ts)で聞き返しから根拠とログまでを照合します。

## 賃金と証明書を確認する

「平均賃金1万円、賃金総額20万円、減給最大5001円、減給合計2万1円。減給の上限は？」と[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)に入力します。4つの金額を確認し、就業規則による制裁で各事案の金額が確定した場合を選びます。

| 確認する額 | 上限の求め方 | 入力 | 結果 |
| --- | --- | ---: | --- |
| 一番大きい1件 | 1日分の平均賃金10,000円の半額 | 5,001円 | 1円超過 |
| その支払期の合計 | 減給前の賃金総額200,000円の10分の1 | 20,001円 | 1円超過 |

同じ減給が両方の比較に入ります。2つの超過額を足して返還額とはしません。[大阪労働局 Q7](https://jsite.mhlw.go.jp/osaka-roudoukyoku/yokuaru_goshitsumon/shurouchu/tingin.html)と[山梨労働局](https://jsite.mhlw.go.jp/yamanashi-roudoukyoku/kantoku/roudoukijun/29.html)を参照してください。平均賃金は労基法12条に従って確定した整数円を使います。月給や手取りを代入したり、銭単位の値を切り捨てたりしません。就業規則上の根拠、個々の懲戒の有効性、同一事案の分割などは個別に確認します。

| 相談と再現ログ | 質問を分ける理由 |
| --- | --- |
| [ミスをした場合の違約金と減給](https://muratataturo.github.io/japan-law-as-code/#results/compound/sanction-limits) | 労働契約の不履行に対する[違約金と賠償額の予定](https://www.check-roudou.mhlw.go.jp/qa/roudousya/koyou/q6.html)を、事故後の実損の請求や制裁としての減給と区別します。実際の賠償責任や金額は扱いません。 |
| [毎月第4金曜の支払いと社宅費の天引き](https://muratataturo.github.io/japan-law-as-code/#results/compound/monthly-deduction) | [賃金の支払い](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/joken_kankyou_rule.html)は毎月1回以上と一定期日を別に判定します。[控除](https://www.pref.saitama.lg.jp/a0816/rodo/912-2009-1207-160.html)では、法令や書面協定がこの費目を対象としているかを確認します。 |
| [解雇予告と2通の証明書](https://muratataturo.github.io/japan-law-as-code/#results/compound/notice-reasons) | 予告の日数、[解雇理由の証明を請求した時点](https://www.check-roudou.mhlw.go.jp/qa/roudousya/kaiko/q5.html)、[退職証明で請求した項目](https://www.check-roudou.mhlw.go.jp/qa/roudousya/kaiko/q9.html)を分けます。退職後の初回請求は退職証明の規定に戻って確認します。 |
| [年収5,000万円の税と減給の上限](https://muratataturo.github.io/japan-law-as-code/#results/compound/sanction-tax) | 給与年収、平均賃金、支払期の総額、1件と合計の減給額は別々に読み取ります。税の試算には保険料などの追加条件があります。 |

[判定コード](../src/rules/workProtection.ts)と[独立した比較表・整数計算](../checks/workProtection.ts)は6判定で276,521入力を照合します。[75事例](../src/examples/workProtection.ts)の内訳は、公的資料から作成した18件、公表事例を基に再構成した5件、自作52件です。出典と、検査用に補った条件は事例ごとに記録しました。[旧版との比較](../checks/versions-work-protection.json)では、追加前の1,482件で判定、出力、文面、適用範囲、基準日、根拠に差がありませんでした。[Askの検査](../test/work-protection.test.ts)と[画面からログまでの検査](../e2e/work-protection.spec.ts)も実行できます。

## 似た条件を切り分ける

「[介護休暇と介護休業はどう違う？](https://muratataturo.github.io/japan-law-as-code/#results/compound/care)」と聞くと、回答を入力する前に2つの制度の要点と根拠を読めます。例えば、今年度の介護休暇を2日使い、父についての介護休業が今回を含めて3回・通算93日の場合を考えます。

| 制度 | 何を数えるか | 結果を確かめる |
| --- | --- | --- |
| [介護休暇](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/shorttime-leave/) | 要介護状態の対象家族の人数と年度内の利用日数。1人なら5労働日、2人以上なら合計10労働日 | [1人で2日使うと残り3日](https://muratataturo.github.io/japan-law-as-code/#case/carebreak-one) |
| [介護休業](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/leave/index.html) | 同じ対象家族1人についての通算暦日と回数。93日・3回まで | [両方の上限に一致](https://muratataturo.github.io/japan-law-as-code/#case/careleave-max)　[80日でも4回は超過](https://muratataturo.github.io/japan-law-as-code/#case/careleave-four) |
| [子の看護等休暇](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/nursing/) | 小学校3年生修了までの子を何人養育しているか。労働日単位なら年度内の利用日数も確認 | [子2人の枠で3日取得すると残り7日](https://muratataturo.github.io/japan-law-as-code/#case/childcare-two) |
| [産後パパ育休](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/paternity/) | 原則として出生後8週間以内で同じ子について通算28日・2回。分割の場合はまとめて申し出る | [2回に分けて計28日](https://muratataturo.github.io/japan-law-as-code/#case/papaleave-max) |

年度開始日は別段の定めがなければ4月1日です。家族の範囲、要介護状態、取得事由、契約期間と労使協定、時間単位の利用、予定日と出生日のずれ等の個別認定は行いません。給付額、申請書や事業主の独自制度は勤務先や管轄機関に確認してください。

## 働いた時間を比べる

[残業の上限と割増率を一緒に確認](https://muratataturo.github.io/japan-law-as-code/#results/compound/overtime)すると、何を足すかが異なる基準を別々の設問で確認できます。

| 確認する条件 | 数え方 | 境界の例 |
| --- | --- | --- |
| [法定労働時間](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/roudouzikan/index.html) | 通常は1日8時間・週40時間。休憩を除く。日と週で重なる超過を足さない | [1日だけ1分超過](https://muratataturo.github.io/japan-law-as-code/#case/hours-day) |
| [休日の最低日数](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/roudouzikan/index.html) | 毎週1日、または起算日を定めて4週間に4日。年休は別枠 | [指定した4週で4日](https://muratataturo.github.io/japan-law-as-code/#case/dayoff-four) |
| [36協定の原則限度](https://www.startup-roudou.mhlw.go.jp/36_pact.html) | 法定休日労働を除く時間外労働。原則月45時間・年360時間。1年単位の変形制で対象期間が3か月を超える場合は月42時間・年320時間 | [年360時間を1分超過](https://muratataturo.github.io/japan-law-as-code/#case/overtime-year) |
| [休日労働を含む上限](https://www.startup-roudou.mhlw.go.jp/36_pact.html) | 一般には単月100時間未満、連続する2〜6か月の各平均は月80時間以内 | [単月100時間](https://muratataturo.github.io/japan-law-as-code/#case/workload-hundred)　[2か月平均80時間](https://muratataturo.github.io/japan-law-as-code/#case/workload-eighty) |
| [割増率](https://www.check-roudou.mhlw.go.jp/pdf/shakaijinmukeshiryou_2_1.pdf#page=9) | 法定時間外は25％、月60時間を超える部分は50％、法定休日は35％が最低の割増率。深夜が重なると25ポイント加算 | [法定休日の深夜は合計60％増し](https://muratataturo.github.io/japan-law-as-code/#case/premium-holiday)　[月60時間を超えた時間外の深夜は75％増し](https://muratataturo.github.io/japan-law-as-code/#case/premium-night) |

ここで比較するのは選んだ一つの対象期間・区間です。単月だけの結果で全期間の上限を判断することはできません。一般の制度に該当するかを先に確かめます。特別条項・業種別の特則、実際の協定の上限、時間帯の認定や割増賃金額は別途確認が必要です。

## 事業場の手続・休業・退職

- [就業規則](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/syuugyoukisoku/q1.html)は事業場ごとにパート等を含めた常時使用人数で判定します。[ちょうど10人](https://muratataturo.github.io/japan-law-as-code/#case/regulations-ten)では作成・届出の義務と意見聴取の条項を確認できます。
- [解雇制限](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/kaiko/q2.html)は業務上の傷病による療養休業中と法定の産前産後休業中、各終了後の30日間が原則です。[期間と予告手当](https://muratataturo.github.io/japan-law-as-code/#results/compound/dismissal)は別の確認です。解雇全体の有効性は判断しません。
- [休業手当](https://www.mhlw.go.jp/bunya/roudoukijun/faq_kijyunhou_26.html)は使用者の責に帰すべき事由で終日休業した場合に、法定の平均賃金と手当を比較します。[6割に1円未満の差](https://muratataturo.github.io/japan-law-as-code/#case/suspension-fraction)でも端数処理前の違いを残します。
- [退職後の賃金支払・金品返還](https://jsite.mhlw.go.jp/osaka-roudoukyoku/yokuaru_goshitsumon/jigyounushi/taisyoku.html)は請求が基準です。[請求後7日目](https://muratataturo.github.io/japan-law-as-code/#case/finalpay-seven)と8日目を分けます。退職金や争いのある部分は別に確認します。
- [産前休業](https://www.bosei-navi.mhlw.go.jp/ninshin/sanzen_sango.html)の週数は単胎と多胎で異なります。[産後の就業制限と出生時育児休業](https://muratataturo.github.io/japan-law-as-code/#results/compound/pregnancy)もそれぞれの条件で確認します。
- [育児時間](https://www.bosei-navi.mhlw.go.jp/glossary/returntowork01.html)は法定の休憩と別に扱います。[子が11か月の場合](https://muratataturo.github.io/japan-law-as-code/#case/feeding-eleven)を試せます。短時間勤務などは個別確認にしています。
- [定年と雇用確保措置](https://www.kourei-koyou.mhlw.go.jp/businessowner.html)は定年の下限と65歳までの措置の要否を別々に表示します。[定年60歳の例](https://muratataturo.github.io/japan-law-as-code/#case/retirement-sixty)を確認できます。

## 追試

今回の追加前の[350件の比較](../checks/versions-work-2026-12-20.json)では、判定区分、値、表示文、適用範囲、基準日、引用に差がありません。新規の公的資料に基づく16例では、資料が示す基準や表を使い、数値等の仮定を補っています。公表された判決をそのまま採点した件数ではありません。

[Lean](../proofs/JapanLaw.lean)で18の性質を追加し、[比較データの生成](../proofs/Compare.lean)と[TypeScriptでの照合](../scripts/proofs.ts)で220,262行を加えました。各項の解釈や、質問文や証拠からの事実認定は証明に含みません。

```sh
node --test test/workplace.test.ts test/compound-journeys.test.ts
npm run matrix
npm run mutations
npm run prove
```

## 手続と個別の計算を分ける

| 相談の例 | 最初に確認すること |
| --- | --- |
| 夕方まで電話番です。実働7時間の休憩は何分必要？ | [電話番と手待ち時間](https://www.pref.saitama.lg.jp/a0816/rodo/912-2009-1207-165.html)の扱いと、仕事から離れて休める時間。休憩と書かれた時間を無条件に使いません |
| この店で16年間勤務しています。有休は何日？ | 16年を192か月として仮入力し、対象期間の所定労働日数と実際の出勤などを確認。前職・離職済み・将来の予定・訂正は別に検査します |
| 皆勤手当で不利になると年休を取れない。年休の付与日数も知りたい | [皆勤手当](https://www.pref.saitama.lg.jp/a0816/rodo/912-2009-1207-164.html)と日数の相談を両方残します |
| 業績悪化を理由に解雇された。解雇予告は何日前？ | [整理解雇の判断材料](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/keiyakushuryo_rule.html)と、予告についての日数や手当。解雇の有効性は自動判定しません |
| 有期契約を更新し続けて5年を超えました。会社から雇止めを告げられました | [更新の扱い](https://www.pref.saitama.lg.jp/a0816/rodo/912-2009-1207-191.html)を説明し、無期転換を別に確認。「5年超」だけから更新回数や通算月数を補いません |
| 介護休業の規定がないと断られた。何日まで休める？ | [取得の条件](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/kaigo/leave/index.html)と労使協定による除外を確認します。日数・回数も聞かれた場合だけ、同じ家族の取得予定などを追加で確認します |

[質問の切り分け](../src/consult/plan/employment-context.ts)・[説明の根拠](../src/consult/work-scenarios.ts)・[賃金と休憩の説明](../src/consult/employment-guides.ts)・[12組の順序を両方試す検査](../test/work-scenarios.test.ts)・[ブラウザでの確認](../e2e/employment.spec.ts)で追跡できます。第3回の外部設問は改善の材料として使ったため、同じ設問での再検査と初見の成績を区別します。

## 困りごとから相談する

[質問を入力する](https://muratataturo.github.io/japan-law-as-code/#ask)と、手続や窓口を知りたい場合は根拠のある案内を表示します。個別の判定に進む場合は、不足している条件を確認します。

| 入力例 | 最初に確かめること |
| --- | --- |
| 仕事でミスをして、修理代を給料から引かれた | [あらかじめ決めた違約金・賠償額](https://www.check-roudou.mhlw.go.jp/qa/roudousya/koyou/q6.html)、[実際の損害と天引き](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/koyou/q8.html)を分けます。明細や会社の説明を確認するリストを表示します。 |
| 職場でいじめを受けた。社内では話しにくい | [外部の相談窓口](https://www.no-harassment.mhlw.go.jp/inquiry-counter/)と[メモの例](https://www.no-harassment.mhlw.go.jp/worry/)を表示します。記録がそろう前でも相談できます。 |
| 時給が最低賃金を下回る。どこに相談すればいい？ | [勤務先を管轄する監督署など](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43880.html)を案内します。金額も聞かれたら、別途、賃金の比較を始めます。 |
| 退職届を書けと言われた。試用期間の満了時で困っている | [退職勧奨](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/kaiko/q8.html)に応じるか、解雇が告げられたかを分けて確認します。 |
| 解雇通知書を30日前に発送したが返送された。予告手当はどうなる？ | [通知の到達が問題になる例](https://www.mhlw.go.jp/new-info/kobetu/roudou/gyousei/kantoku/dl/syugyo_03.pdf#page=7)を表示します。発送日や無断欠勤の日数は予告日数に使いません。 |
| 休憩中の外出に許可は必要？ | [休憩の自由利用と許可制・届出制の考え方](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/roudoujikan/q1.html)を案内します。休憩時間が何分かを確認する質問を添えると計算にも進めます。 |
| 代休を取ったら休日出勤手当は出ない？ | 振替休日と代休の違いを示し、法定休日か、深夜だったかを確認します。 |
| 育児中に残業を免除してもらえる？ | [所定外労働の制限](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/koyoukintou/ryouritsu/ikuji/unscheduled/)を確認します。時間外労働の上限や残業代とは別の制度です。 |
| 休職中の給与がなく手術後の生活費が心配 | [協会けんぽの傷病手当金](https://www.kyoukaikenpo.or.jp/faq/benefit/002/index.html)について、業務外の傷病か、加入や給与などの条件を確認します。 |
| 児童手当の支給月と金額を知りたい | [支給月と月額](https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai)を分けて確認します。個別の入金日は支給元の案内を確認してください。 |

天引き・ハラスメント・解雇通知のリストは、自分の手元で確認するために使えます。チェックの有無は判定に影響しません。「案内と根拠を保存」には説明と項目を収め、相談文やチェック状態を入れません。個人名、勤務先、診断書、給与明細を送る必要はありません。

### 検査の読み方

[第6回の外部質問](external-sixth-results.md)で使った長野県の労働相談47問と堺市の児童手当25問を、改善後にもう一度検査しました。既存の判定・案内が必要な労働28問と児童手当6問で、必要な項目の組み合わせに一致しました。労働の対象外19問のうち1問で、社会保険の質問に厚生年金の案内も出ました。採点基準は変えず、追加の案内として記録します。

生活相談全体の再検査では、税を含む183問のうち従来の判定や案内の対象が79問です。79問で期待した組み合わせに一致し、候補にしない値も含む32項目を照合しました。設問を確認した上での改修で、初めて受ける質問の精度は別に測る必要があります。個々の相談への結論、判決や有効性の正しさはこの集計では評価していません。

[照合の準備](external-sixth-sample.md#原本からの照合)後、次のコマンドで現在の応答を確認できます。後の版では項目の追加により数値が変わります。

```sh
npm run -s external:sixth:practice -- --details
node --test test/workplace-help.test.ts test/guides.test.ts
npm run e2e -- e2e/workplace-help.spec.ts
```
