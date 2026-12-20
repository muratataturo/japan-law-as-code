# 20件の公開ログを資料と読み比べた記録

[画面で15の論点を読む](https://muratataturo.github.io/japan-law-as-code/#results/readings)　·　[記録した入力、結果、リンク、ハッシュ](../checks/readings-2026-12-18.json)　·　[対象コード](https://github.com/muratataturo/japan-law-as-code/tree/062573dd6a7922ebdafc890486fabfada29bc3a7)

2026年12月18日に、公開サイトをChromeで開き、出典付き15件と自作5件を確認しました。当時の法令基準日は2026年12月17日です。後の[12月18日版への更新](../data/refresh-2026-12-18.md)でも、以下20件の入力・主な判定・出力値・引用先を[照合](../test/readings.test.ts)しています。検討したのは、出典の事実と補った前提を分けて読めるか、境界で数値が変わる理由を説明できるか、判断材料のない場面で計算を止められるかの3点です。

**読み直しで、参考条文の取り違えを発見しました。** [株主総会の事例](https://muratataturo.github.io/japan-law-as-code/#results/readings/stock-reported)は特別決議を選択済みで、賛成数が空欄です。[当初の版](https://github.com/muratataturo/japan-law-as-code/tree/27c844594777e82a4764f0dcece86755e5c79711)では情報不足で停止したとき、一律に代表条文の会社法第309条第1項を示していました。[修正 #38](https://github.com/muratataturo/japan-law-as-code/pull/38)で[第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/company.309.2)を示すようにしました。種類が未指定なら両方を候補に残します。

修正前後の285件を比較し、8件で参考条文が変わり、全件で判定区分と出力値が同じことを確認しました。さらに、判定できる165件の各欄を1つずつ削除するか不正な型に変える[1,206通りの検査](../test/context.test.ts)を追加しました。変える前の判定で参照した項が、入力を止めた後の候補にも少なくとも一つ残ることを確認します。

## 数字が合っているか

| 公開ログ | 参照した資料 | 確認したこと |
| --- | --- | --- |
| [所得税](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-nta) | [国税庁の速算表と具体例](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm) | 控除後の課税所得700万円。税率の区分ごとに積み上げた本税974,000円が速算式と一致。税額控除がない前提で、[復興特別所得税](https://www.nta.go.jp/publication/pamph/shotoku/fukko_tokubetsu/)20,454円を別に試算。両税の計994,454円は源泉徴収額などを引く前の金額。 |
| [発効の前日](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-tokyo-before)・[発効日](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-tokyo) | [厚生労働省の地域別一覧](https://www.mhlw.go.jp/content/11200000/001753406.pdf#page=1) | 仮定した東京の時給1,226円は9月30日に基準と同額。10月1日に基準が1,280円となり54円不足。 |
| [月給22万円](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-a)・[端数の自作例](https://muratataturo.github.io/japan-law-as-code/#logs/public/wage-conversion-below) | [厚生労働省のAさんの例](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html) | 4万円を除外した公的設例は1,080円。別条件の自作例は159,999円÷160時間で、1,000円まで1/160円足りない。 |
| [短時間勤務の年休](https://muratataturo.github.io/japan-law-as-code/#logs/public/leave-miyazaki-30) | [宮崎県の相談例](https://www.pref.miyazaki.lg.jp/documents/53321/53321_20200811111052-1.pdf#page=1) | 週3日、勤続30か月の時点で6日付与。週18時間、156日すべて出勤を補った。残日数は求めていない。 |
| [解雇予告](https://muratataturo.github.io/japan-law-as-code/#logs/public/notice-kochi) | [高知県の相談回答](https://www.pref.kochi.lg.jp/doc/kaikoyokoku/) | 制度の適用を前提に10日前予告で不足20日。解雇の有効性は扱わない。 |
| [祝日に挟まれた日](https://muratataturo.github.io/japan-law-as-code/#logs/public/holiday-bridge) | [内閣府の公表表](https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html) | 2026年9月22日は第3条第3項による休日。振替休日と区別した。 |
| [再可決](https://muratataturo.github.io/japan-law-as-code/#logs/public/repass-piracy) | [2009年6月19日の本会議録](https://www.shugiin.go.jp/internet/itdb_kaigirokua.nsf/html/kaigirokua/000117120090619041.htm) | 投票総数467を出席数とすると必要312、賛成335。必要数が議長発表と一致。総議員480は定足数の検査で置いた前提。 |

## どの事実が欠けると決められないか

| 公開ログ | 参照した資料 | 確認したこと |
| --- | --- | --- |
| [実労働480分](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-eight)・[481分](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-overtime)・[仮眠](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-nap) | [休憩の規定](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.34.1)・[大星ビル管理事件の解説](https://www.mhlw.go.jp/churoi/chyousei_jirei/dl/12.pdf#page=1) | 自作例では45分を自由に使えたと仮定し、1分の差で不足0分から15分へ。待機義務の評価が必要な例は時間を補わず保留。 |
| [排水管洗浄](https://muratataturo.github.io/japan-law-as-code/#logs/public/cooling-drain) | [神奈川県の相談概要](https://www.pref.kanagawa.jp/documents/13949/h29kamisoudangaiyou.pdf#page=49) | 書面に不備があり起算日を確定できない。契約日で代用して末日を作らない。 |
| [大学の納付金](https://muratataturo.github.io/japan-law-as-code/#logs/public/cancellation-college) | [裁判所の判決文](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-80038.pdf#page=3) | 入学金を除く7,006,000円を抽出。平均的な損害の認定前として、金額だけで超過額を出さない。 |
| [八丁味噌の登録](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-miso)・[仮定を変更](https://muratataturo.github.io/japan-law-as-code/#logs/public/suit-miso-calendar) | [裁判所の判決文](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-91290.pdf#page=3) | 審査請求・起算日の評価が必要なら保留。知った日を2017年12月16日に固定して例外を除いた場合だけ、休日調整前の暦日2018年6月16日が出る。事件の実際の出訴期限ではない。 |
| [賛成数の矛盾](https://muratataturo.github.io/japan-law-as-code/#logs/public/repass-malformed)・[未集計](https://muratataturo.github.io/japan-law-as-code/#logs/public/repass-unspecified) | 自作の異常系2件 | 出席450人に対し賛成451人は入力エラー。未集計は情報不足とし、0票に置き換えない。 |
| [株主総会の概数](https://muratataturo.github.io/japan-law-as-code/#logs/public/stock-reported) | [裁判所の決定文](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-34882.pdf#page=14) | 資料には可決の記載がある。出席分17,430個と約88.7%から正確な個数を作らず、個数による検算を止める。 |
| [2000年の貸付](https://muratataturo.github.io/japan-law-as-code/#logs/public/damages-old) | [裁判所の判決文](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-84341.pdf#page=2) | 貸付500万円、約定年率29.20%。当時の規定と貸付の性質が未確定のまま現在の率を当てはめない。 |

## 検討の範囲と再現方法

- 選んだ20件の内訳は、条件を満たす4件、条件に届かない3件、計算結果5件、個別確認5件、情報不足2件、入力エラー1件です。境界と保留を意図的に選んでいるため、この比率から正答率や実務での出現頻度は推定できません。
- 公的資料の数値照合、入力条件を変えた検査、判断を保留する検査では、確認できることが違います。裁判事例では認定前の段階や仮定の違う場面も再構成しています。専門家による法的妥当性の独立評価は行っていません。
- 公開サイトの閲覧には Playwright を使用しました。画面の見出し、事例の種別、表示された条文名、出典リンク、配信中のログとの一致表示、SHA-256 を確認し、同じハッシュの判定ログから入力と出力の値を取り出しました。開始時と終了時の配信コミットは `062573d` でした。リンク先の公開画面は更新されるため、当時の結果は [JSON](../checks/readings-2026-12-18.json) に固定しています。
- [検討内容](../checks/readings.ts) は公開資料と判定ログの読み合わせから記述しました。[回帰検査](../test/readings.test.ts) は後から追加したものです。モデル作成に使っていない未知のデータでの成績とは扱いません。

Node.js 24 でリポジトリのルートから実行します。最後のコマンドは Chromium のインストール後に実行します。macOS では Google Chrome を使います。

```sh
npm ci
node --test test/readings.test.ts test/context.test.ts
node scripts/law.ts example stock-reported | node scripts/law.ts verify -
npm run build
npm run e2e -- e2e/readings.spec.ts
```

[検討ページ](https://muratataturo.github.io/japan-law-as-code/#results/readings)で結果を押すと、対応する公開ログが開きます。自分の検討結果を残す場合は、ログを端末に保存してから、履歴で参考にした項・評価・メモを指定できます。レビューに含めた文章や判断の正しさは、ログのハッシュ照合の対象外です。
