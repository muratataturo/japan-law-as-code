# 違反名から反則金と基礎点数を確かめる

[相談を開く](https://muratataturo.github.io/japan-law-as-code/#ask)　[信号無視の条件を指定する](https://muratataturo.github.io/japan-law-as-code/#rule/sigrate)　[反則金と点数の表](https://muratataturo.github.io/japan-law-as-code/#laws/traffic)

> 普通車の信号無視、点灯信号と点滅信号を通常の1件で比較。反則金と点数は？

普通車の通常の1件なら、[赤色等は9,000円](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-2/car)、[点滅は7,000円](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f17-1/car)。[通常の基礎点数](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/p1-10-3)はどちらも2点です。[比較のログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/sigrate-compare-car)には金額の行が2種類、施行令の点数の行が1種類記録されます。比較用の車種を変えても保存される入力は普通車のままです。

<p align="center">
  <img width="30%" alt="踏切か指定場所かを図と選択肢で確認" src="screenshots/offence-scene.png"/>
  <img width="30%" alt="点灯と点滅の金額差と基礎点数を比較" src="screenshots/offence-answer.png"/>
  <img width="30%" alt="普通車の入力を保存したまま6車種を比較し、自転車の出典を確認" src="screenshots/offence-trial.png"/>
</p>

## 何を区別するか

| 質問 | 確認できること |
| --- | --- |
| [自転車の信号無視と普通車の踏切](https://muratataturo.github.io/japan-law-as-code/#results/compound/fine-twocars) | 誰が何に乗ったかを分けます。自転車は16歳以上の反則行為が対象。自動車免許の点数は付きませんが、危険な違反による免許停止の可能性は別に確認します。 |
| [一時停止違反](https://muratataturo.github.io/japan-law-as-code/#logs/public/stoprate-compare-car) | 「一時不停止」だけでは金額を選びません。指定場所、踏切での停止・確認、警報中等の立入りを聞き分けます。 |
| [一般道路の車間距離不保持、高速道路で時速80キロの間隔](https://muratataturo.github.io/japan-law-as-code/#results/compound/fine-gap) | 反則金の道路区分と[教則の目安](spacing.md)を分離します。高速自動車国道等には自動車専用道路を含みます。高速道路に一般原付と自転車の反則金は表示しません。 |
| [年収5,000万円の税額・確定申告、通行帯違反・通行区分違反、分割納付](https://muratataturo.github.io/japan-law-as-code/#results/compound/fine-taxfive) | 給与額は税、普通車は違反、分割は反則金の支払いだけに使います。納付書の種類など不明な前提を確かめます。 |
| [同時に違反した場合](https://muratataturo.github.io/japan-law-as-code/#results/compound/fine-four) | 事故、飲酒、無免許、16歳未満や同時に複数の違反があれば、個別の確認を選びます。独立した表の額や点数を足しません。 |

## 対象と根拠

2026年12月18日を基準に、[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)125条と別表第二、[道路交通法施行令](https://laws.e-gov.go.jp/law/335CO0000000270)33条の2、45条と別表第二・第六を[保存した版](traffic-tables.md)で参照します。金額と点数は[警視庁の反則金一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)・[点数一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.html)で照合しました。免許と自転車については[警察庁のFAQ](https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html)も確認します。

対象は以下の19種別です。[条文・判定・事例への索引](coverage.md)にも対応を記載しています。登録された違反名を確認した後の標準的な扱いを示します。実際に違反が成立するか、刑事罰の罰金、点数の累積や処分の決定は対象外です。

| 相談テーマ | 違反名と普通車の反則金表 | 関係する道路交通法の条文 |
| --- | --- | --- |
| [信号無視](https://muratataturo.github.io/japan-law-as-code/#rule/sigrate) | [信号無視（赤色等）](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-2/car)、[信号無視（点滅）](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f17-1/car) | [第7条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.7.1) |
| [一時不停止と踏切](https://muratataturo.github.io/japan-law-as-code/#rule/stoprate) | [指定場所一時不停止等](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f17-11/car)、[踏切不停止等](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-6/car)、[遮断踏切立入り](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f12-2/car) | [第43条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.43.1)、[第33条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.33.1)、[第33条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.33.2) |
| [車間距離不保持](https://muratataturo.github.io/japan-law-as-code/#rule/gaprate) | [車間距離不保持](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-6/car)、[高速自動車国道等車間距離不保持](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-4/car) | [第26条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26.1)、[第75条の3第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_3.1) |
| [合図不履行・合図制限違反](https://muratataturo.github.io/japan-law-as-code/#rule/winkrate) | [合図不履行](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-18/car)、[合図制限違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-19/car) | [第53条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.1)、[第53条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.2)、[第53条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.53.4) |
| [横断歩行者等妨害等](https://muratataturo.github.io/japan-law-as-code/#rule/walkrate) | [横断歩行者等妨害等](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-9/car) | [第38条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.1)、[第38条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.2)、[第38条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38.3)、[第38条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.38_2.1) |
| [追越し違反](https://muratataturo.github.io/japan-law-as-code/#rule/passrate) | [追越し違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-5/car) | [第28条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.28.1)、[第28条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.28.2)、[第28条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.28.3)、[第28条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.28.4)、[第29条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.29.1)、[第30条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.30.1) |
| [割込み等](https://muratataturo.github.io/japan-law-as-code/#rule/cutrate) | [割込み等](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-10/car) | [第32条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.32.1) |
| [乗合自動車発進妨害](https://muratataturo.github.io/japan-law-as-code/#rule/busrate) | [乗合自動車発進妨害](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-9/car) | [第31条の2第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31_2.1) |
| [路面電車後方不停止](https://muratataturo.github.io/japan-law-as-code/#rule/tramrate) | [路面電車後方不停止](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f17-7/car) | [第31条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.31.1) |
| [追い付かれた車両の義務違反](https://muratataturo.github.io/japan-law-as-code/#rule/giverate) | [追い付かれた車両の義務違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-8/car) | [第27条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.1)、[第27条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.27.2) |
| [進路変更禁止違反](https://muratataturo.github.io/japan-law-as-code/#rule/lanerate) | [進路変更禁止違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-7/car) | [第26条の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26_2.2)、[第26条の2第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.26_2.3) |
| [安全運転義務違反](https://muratataturo.github.io/japan-law-as-code/#rule/saferate) | [安全運転義務違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-12/car) | [第70条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.70.1) |
| [通行区分違反](https://muratataturo.github.io/japan-law-as-code/#rule/sectionrate) | [通行区分違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f16-3/car) | [第17条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.1)、[第17条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.2)、[第17条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.3)、[第17条第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.4)、[第17条第6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.17.6) |
| [通行帯違反](https://muratataturo.github.io/japan-law-as-code/#rule/bandrate) | [通行帯違反](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f18-2/car) | [第20条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20.1)、[第20条第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20.2)、[第20条第3項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.20.3) |

「通行区分違反」と「指定通行区分違反」など、名称の一部が同じ別の行にはこの判定を使いません。対象外の場合は[違反名で表を検索](https://muratataturo.github.io/japan-law-as-code/#laws/traffic)できます。

## 検証方法

- [事例326件](../src/examples/offences.ts)と[2,987通りの入力](../checks/offences.ts)を判定プログラムとは別に記述した期待値に照合します。金額を返す134通り、個別確認115通り、入力エラー2,403通り、聞き返し335通りです。
- [質問とログのテスト](../test/offences.test.ts)には、6車種と区分未確定の2表現を組み合わせた512通り、反則金109種類と点数132種類の名称を使った482問、免許試験・国外・別の手続などの60問を含めました。行・列の取り違えは、保存したハッシュを再計算した場合にも、ログを入力から作り直して識別します。
- [複合相談70問](../checks/offences-consult.ts)の154論点を照合。402欄のうち161欄に入力候補を出し、241欄は空欄を期待します。句読点、全角など319通りの表記も検査します。開発中に用意した検査であり、未知の質問への精度とは別です。
- [Lean](../proofs/JapanLaw.lean)で32定理を検証し、単独、比較、対象外など245件でTypeScriptの判定と照合します。金額や基礎点数を適用しない場合はLeanでは0、TypeScriptでは値を省略しています。法解釈や事実認定、日本語の読み取りは証明に含めていません。
- [わざと誤りを入れる試験](../scripts/mutations.ts)では、行の取り違え、比較時の上書き、車種の除外など追加の27件をすべて検出します。異なる行に同じ金額・点数がある場合は参照した表の行も確認します。

```sh
node --test test/offences.test.ts
npm run verify:all
npm run e2e:check
```

[画面テスト](../e2e/offences.spec.ts)では320pxの表示、キーボード、根拠表への移動、比較前後のJSON、5論点の相談を確認できます。[画面からの再生手順](consult-replay.md)も参照してください。
