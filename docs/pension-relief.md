# 退職後の国民年金の申請を調べる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[免除・猶予と国保を同時に尋ねる](https://muratataturo.github.io/japan-law-as-code/#results/compound/pens-four)　·　[年収5,000万円の税金も尋ねる](https://muratataturo.github.io/japan-law-as-code/#results/compound/pens-triple)

> 2026年3月31日に退職。国保の軽減期間と国民年金の失業特例免除の期間を知りたい。

[2つの計算を再生する](https://muratataturo.github.io/japan-law-as-code/#results/compound/pens-two)と、同じ離職日を使った場合の始期と終期を比べられます。離職日の翌日が2026年4月1日です。

| 制度 | 最も早い月 | 最も遅い月 | この期間のほかに確認すること |
| --- | --- | --- | --- |
| [国保料の離職軽減](nhi-loss.md) | 2026年4月分 | 2028年3月分 | 国保に加入した月、離職理由など |
| [国民年金の免除・納付猶予](https://www.nenkin.go.jp/service/pamphlet/kokuminnenkin.files/LN07.pdf#page=1) | 2026年3月分 | 2028年6月分 | 未納付の第1号の月、所得の審査、年度別の申請、月ごとの期限 |
| [学生納付特例](https://www.city.kyoto.lg.jp/hokenfukushi/cmsfiles/contents/0000267/267759/R07gakutoku.pdf#page=5) | 2026年3月分 | 2028年3月分 | 第1号で対象校に在学した月、本人の所得、申請期限など |

年金の表は失業の特例を検討できる期間の上限です。たとえば3月末まで厚生年金だけに加入していた人に、3月の第1号の保険料が発生するとは限りません。最も早い月をそのまま免除の承認月と読まないでください。離職日、最終出勤日、失業日、資格喪失日を区別し、一つに決められなければ聞き直します。

![国保と年金を分けて確認する画面。離職票と雇用保険の受給資格者証の違いを示す](screenshots/pension-plan.png)

## 審査する人と申請の期限を分ける

| 免除と納付猶予で違う点 | 3年度にまたがる申請 | 窓口や郵送の受理期限 |
| --- | --- | --- |
| ![配偶者と親のいる世帯で誰の所得を確認するかを比較する表](screenshots/pension-people.png) | ![3月末の退職後の上限を28か月に分けたカレンダー](screenshots/pension-calendar.png) | ![納付期限の2年後が日曜のため金曜が受理期限となる例](screenshots/pension-due.png) |

- **誰の所得を確認するか。** [日本年金機構の免除・納付猶予の案内](https://www.nenkin.go.jp/service/kokunen/menjo/20150428.html)に基づき、免除は本人・配偶者・世帯主、納付猶予は本人・配偶者を確認します。配偶者が世帯主を兼ねれば一人として扱います。失業した人について特例が認められても、ほかの対象者については個別に審査します。学生納付特例の審査は[学生本人](https://www.nenkin.go.jp/service/kokunen/menjo/20150514.html)のみです。対象月の第1号の未納付期間を前提とし、20～59歳の一般の申請では50歳到達月の前月まで猶予の選択肢を示します。年齢は誕生日の前日に達します。
- **何年分の所得か。** 一般の年度は7月、学生は4月に始まります。2026年5月分なら一般は2024年、学生は2025年の1～12月の所得を使います。申請書は年度で分かれ、失業特例の申請は翌年度も必要です。2024年3月～2027年6月分の年度を整理します。
- **どこまで遡れるか。** [日本年金機構の令和8年度の期限表](https://www.nenkin.go.jp/service/kokunen/menjo/20150402-01.html)に掲載された2024年3月～2025年2月分を計算します。たとえば2024年4月分は納付期限の2年後が日曜で、郵送・窓口は2026年5月29日の受理まで。郵便の消印や電子申請の時刻に読み替えません。表の範囲外では個別確認を促します。遅れは障害・遺族年金にも影響し得るため早めに年金事務所にご相談ください。
- **書類と届出先。** [年金の加入区分の切替](https://www.nenkin.go.jp/service/kokunen/kanyu/20140710-04.html)と免除の申請を分けます。本人の失業を示す離職票等の写しは年金の申請で利用できます。国保の軽減に必要な番号とは別です。個人番号や書類の画像を入力する必要はありません。

## 追試する

```sh
npm ci
npm run pension:verify
node --test test/pension-relief.test.ts
npm run matrix
npm run prove
```

- `pension:verify` は[機構の公開表](https://www.nenkin.go.jp/service/kokunen/menjo/20150402-01.html)を取得し、ファイルの指紋と3表の見出しを確かめます。12行の納付・受理期限と曜日、一般40か月と学生37か月の審査対象の所得年を[判定結果と比較](../checks/pension-table.ts)します。表は2026年4月時点で申請可能な月を示しているので、最初の年度は途中からです。相談内容は送信しません。
- [4つのルール](../src/rules/pension-relief.ts)に[97事例](../src/examples/pension-relief.ts)を追加しました。公表資料から組み立てた49件と編集した48件です。[21,918入力](../checks/pension-relief.ts)で日付、世帯、未回答、不正入力を確認し、38種類の[誤った変更](../scripts/mutations.ts)をすべて検出しました。
- [Lean](../proofs/JapanLaw.lean)で所得審査、申請年度、月数、営業日の選択など29の性質を証明し、[TypeScriptとの照合](../scripts/proofs.ts)に7,271行を追加しました。証明の対象は実装した定義です。条文の解釈、証拠の評価、行政機関の個別判断を証明するものではありません。
- [複合50問](../checks/pension-relief-consult.ts)には106項目、190回の聞き返しがあります。257欄のうち80欄だけを読み取り、177欄は推測せず、273件の表記違いも照合します。これらは開発用の確認であり、初見の質問での正答率は測りません。各相談の「判定の詳細・ログを見る」で根拠と回答を確認できます。
