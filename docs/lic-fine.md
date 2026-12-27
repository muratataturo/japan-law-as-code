# 免許証不携帯・免許条件違反・無免許運転を分ける

[Askで相談](https://muratataturo.github.io/japan-law-as-code/#ask)　[普通車の比較と根拠ログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfine-compare-car)　[年収・申告・免許・点数を同時に確認](https://muratataturo.github.io/japan-law-as-code/#results/compound/permit-full)

> 免許証を持たずに運転したら罰金はいくら？

この質問だけでは、その車を運転できる有効な免許があるか、単に免許証を忘れたのかを区別できません。通常の国内の1件を選ぶと、違反の種類を選ぶ操作に進みます。比較だけを選んで車種ごとの違いも試せます。運転資格や免許の条件を確認できるまでは運転を控えてください。

<p>
  <img width="30%" alt="種類が不明なら、3区分の比較を選べます" src="screenshots/permit-intro.png"/>
  <img width="30%" alt="普通車で有効な免許証が手元にない例と条件違反の例" src="screenshots/permit-answer.png"/>
  <img width="30%" alt="車種を切り替えて同じ区分で試す" src="screenshots/permit-trial.png"/>
</p>

## 普通車での3通り

2026年12月18日を基準に、互いに独立した通常の例を並べます。反則金と刑事罰の罰金は別の制度です。法定刑は上限で、実際の刑や行政処分を決めるものではありません。

| 確認した状況 | 反則金 | 基礎点数 | 法定刑 |
| --- | ---: | ---: | --- |
| その車の有効な免許はあるが、免許証を携帯していない | [3,000円](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f20-2/car) | 表に記載なし | 2万円以下の罰金又は科料 |
| 免許に付された運転の条件に従わなかった | [7,000円](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/f17-17/car) | [2点](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/p1-10-39) | 3か月以下の拘禁刑又は5万円以下の罰金 |
| 必要な免許を受けずに運転した。効力停止中の運転も含む | 通告制度の対象外 | [25点](https://muratataturo.github.io/japan-law-as-code/#laws/traffic/p1-1-1) | 3年以下の拘禁刑又は50万円以下の罰金 |

従来の免許証とマイナ免許証を両方持っている人は、いずれか有効な現物1枚を携帯します。[スマホに写真だけがある相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/permit-photo)で携帯義務と罰則を別に確認できます。[警視庁のマイナ免許証の案内](https://www.keishicho.metro.tokyo.lg.jp/faq/koutuanzen/mynumber.html)も参照してください。

免許条件違反の反則金は大型車9,000円、普通車7,000円、二輪車6,000円、小型特殊車・一般原付各5,000円。不携帯は5区分とも3,000円です。自転車や特定小型原付、外国免許、飲酒・事故を伴う場合、車両を貸した側などは対象外です。[同時に信号も無視した相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/permit-joint)では合計を出しません。[年収・普通車・自転車の相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/permit-trio)では別々に車種を読み取ります。

## 根拠と検査

- [道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)第95条第1項、第95条の2第7項、第121条第1項第12号（不携帯）、第91条、第91条の2第2項、第119条第1項第20号（条件違反）、第64条第1項、第117条の2の2第1項第1号（無免許）、第125条第2項、第128条第2項（通告制度）を使用します。点数と金額は[施行令](https://laws.e-gov.go.jp/law/335CO0000000270)の別表第二・第六、[警視庁の点数一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/gyosei/seido/tensu.html)と[反則金一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)に対応します。
- [公開36例](../src/examples/lic-fine.ts)は表から作った20例、個別確認8例、情報不足3例、異常入力5例です。[条件の組合せ](../checks/lic-fine.ts)294通りと追加検査10件の合計304件を[実装](../src/rules/lic-fine.ts)と照合します。意図的な誤り20件、[Leanの定理](../proofs/JapanLaw.lean)16本と294行の照合も含めます。入力事実の真偽や現実の事件への適用は証明していません。
- [開発用の複合34問](../checks/permit-consult.ts)は72論点と80回の追加回答です。196項目中98欄を仮入力、98欄を空欄とし、150通りの表記を検査します。[画面の検査](../e2e/lic-fine.spec.ts)で、車種を試しても相談記録が変わらないこと、金額と根拠の列をたどれることを確認できます。3件の比較ログはA4縦2枚に分けています。
- 出典再取得の際、[自動車安全運転センター](https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx)のHTMLでは非表示の `__VIEWSTATE` だけに差がある応答と、[佐賀県警](https://www.police.pref.saga.jp/koutsu/jikoboshi/_6705.html)では末尾のキャッシュ日時のコメント自体がない応答を確認しました。既存の照合条件を保ち、再取得で参考資料448件を照合して新しい対応関係を記録しました。変化した応答全体を同一と扱ってはいません。

```sh
node --test test/lic-fine.test.ts
npm run verify:all
npm run e2e:check
```
