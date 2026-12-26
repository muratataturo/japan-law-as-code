# 仕事の相談をまとめて聞く

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で次の例を試せます。社名、個人名、実際の請求書は要りません。

> 仕事で客先の機械を壊した。全額を会社に弁償する必要ある？

まず全額負担かどうかの考え方を示します。取引先に対する責任、勤務先が本人に費用を請求すること、給与から差し引くこと、前もって決めた違約金を分けて確認します。[和歌山労働局](https://jsite.mhlw.go.jp/wakayama-roudoukyoku/yokuaru_goshitsumon/shurouchu.html)と[宮城県の解説](https://www.pref.miyagi.jp/site/soudannqa/soudan10-1.html)には、実際の損害に関する判断例があります。裁判例の負担割合を一律に適用することはできません。

![実際の損害、会社からの求償、天引き、先に決めた金額を分けて表示](screenshots/work-lost-237.png)

## 手続や金額を聞き分ける

| 質問 | 確認すること |
| --- | --- |
| 会社が給料カットを通告。ボーナスの減額もできる？ | 条件変更の合意、就業規則の周知と変更の合理性、賞与の約束や査定方法を別々に確認します。[厚労省の就業規則Q&A](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/syuugyoukisoku/q7.html) |
| 会社で副業が禁止されています。年収5000万円の税金も知りたい | [副業を制限する事情](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/sonota/q5.html)と、給与試算の前提を表示します。公務員の兼業許可は対象外です。給与以外の所得は、給与のみの試算例に加えません。 |
| セクハラを相談したら退職に追い込まれた | 相談した人、協力した人などの立場と、会社が示した理由を改めて聞きます。相談の直後だったというだけでは不利益取扱いの理由を確定しません。 |

| 給料と賞与 | 副業と給与試算の条件 | 理由は未確認と回答 |
| --- | --- | --- |
| ![二つの要点](screenshots/work-double-237.png) | ![民間企業の副業と税の仮定](screenshots/work-jobs-237.png) | ![事情の確認と根拠条文](screenshots/staff-demand.png) |

2026年12月26日の確認時、[厚労省の労働契約ポータル](https://roukeiseminar.mhlw.go.jp/alteration.html)は12月24日17時から2027年1月5日10時までの一時停止を告知していました。同じ論点について、上表の厚労省の就業規則Q&Aを確認し、出典を変更しました。案内ごとの「根拠を読む・保存する」から法令と資料を確認でき、保存した案内は履歴画面で再照合できます。

## 再現と限界

[分類](../src/router/work-concerns.ts)と[説明文・参照資料](../src/consult/staff-guides.ts)を分けています。金額や本人の責任を補完しません。再雇用後の給与が傷病手当金に与える影響、賞与払いのカード利用、減額を否定した場合などを区別します。

```sh
node --test test/staff.test.ts test/workplace-help.test.ts test/equality.test.ts test/guides.test.ts
npm run e2e -- e2e/staff.spec.ts
node scripts/practice-ninth.ts
```

[第9回初回の外部質問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth)を開発用に再利用しました。直前の版との比較で、仕事の振り分けの完全一致が5/16から10/16へ、全分野の複合例の完全一致が20/45から24/45へ変わりました。弁償に加えて賃金控除を案内した場合や、不利益の確認に加えて外部の相談先を示した場合も、採点対象と組合せが異なれば不一致です。初回の記録は固定しています。この再利用で未知の質問への精度は測れません。
