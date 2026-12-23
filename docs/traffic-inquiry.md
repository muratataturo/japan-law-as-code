# 交通の相談で乗り物を確かめる

[相談画面](https://muratataturo.github.io/japan-law-as-code/#ask)で「青キップは誰が対象で、いつから始まりましたか？」を入力します。乗り物を選ぶと質問に車種が加わり、続きに進みます。車種や区分が分からなければ「別の状況」で書き直せます。実在の氏名や免許証番号は入力しないでください。

![青キップについて車種を確かめる画面](screenshots/vehicles-desktop.png)

## 同じ質問を別の車種で試す

| 質問 | 確かめる点 | 画面 |
| --- | --- | --- |
| 青キップの対象者と開始時期は？ | 自転車は制度開始日と年齢を案内。普通車には自転車の施行日を適用せず、反則行為と除外条件を案内します。 | [自転車](screenshots/vehicles-bicycle.png)・[普通乗用車](screenshots/vehicles-car.png) |
| ヘルメットをかぶらないと青切符？ | 乗り物で着用義務が変わるため、普通乗用車を選択肢から外します。 | [320pxの選択画面](screenshots/vehicles-helmet.png)・[自動二輪車を選択](screenshots/vehicles-moped.png) |
| スマホの注視は何秒から？ | 警察庁の資料で2秒という数字が何を表すかを確認できます。秒数だけで違反や安全を判定しません。 | [スマホで質問](screenshots/vehicles-mobile.png)・[普通乗用車を選択](screenshots/vehicles-time.png) |

自転車の青切符について[免許停止だけを聞く](screenshots/vehicles-licence.png)ときは、年齢の入力を求めません。[対象年齢と免許停止の両方を聞く](screenshots/vehicles-age.png)と、案内と年齢判定を並べます。

「スマホの注視は何秒？別件です。年収5000万の税金は？」では[車種を選んだ後も別件の相談が残ります](screenshots/vehicles-combined.png)。年収は税金の相談で使い、違反の条件に流用しません。

## 根拠と範囲

- [道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)17条、63条の11、70条、71条、71条の4、125条、126条、128条などを案内別に参照できます。
- 警察庁の[自転車の新しい制度](https://www.npa.go.jp/bureau/traffic/bicycle/portal/system.html)・[交通違反の取締り](https://www.npa.go.jp/bureau/traffic/bicycle/portal/control.html)と、警視庁の[反則行為の種別及び反則金一覧表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)を使い分けます。現場での取締りの結果は確定しません。
- [運転中のスマートフォンの危険性](https://www.npa.go.jp/bureau/traffic/keitai/info.html)と[大阪府のイヤホンの規則](https://www.police.pref.osaka.lg.jp/kotsu/taisakushitsu/flyer/bicycleflyer/18882.html)を参照できます。地域の例を全国の基準にはしません。

## 再現と限界

[この版](https://github.com/muratataturo/japan-law-as-code/tree/cafa820fe1c55330fd68dc51a9c7898ccfd8c8cc)の[車種の聞き返し](../src/router/traffic-inquiry.ts)と[案内](../src/consult/traffic-guides.ts)は、自然文の表現を規則で見分けます。元の質問に足した条件も画面で読めます。同じ言葉を含む別の業務、外国の制度や助手席などは区別しますが、暗黙の状況すべてを判別できるわけではありません。

全履歴を含むクローンで `npm ci` を実行してください。最初の検査は質問例29通りと選択後の143通りを含みます。2つ目の検査には[第9回の資料の準備](ninth-sample.md)が必要です。

```sh
node --test test/traffic-inquiry.test.ts
npm run external:ninth:practice -- --details .local/vehicles.jsonl
```

[第9回の初回](ninth-results.md)で使った道路・交通の質問で再検査したところ、乗り物などを適切に聞き返したのは **13/25問**（初回6/25問）。判定・案内の一致は9/16問（対応可能8/9問、部分対応1/7問）、入力まで合ったのは8/16問です。対応外17問中1問では不要な判定を始めました。誤りを見た後の開発用の数値です。選択後の回答の正しさや、別の質問での精度は表しません。
