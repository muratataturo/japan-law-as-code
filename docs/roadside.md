# 車庫の適用地域と路上の長時間駐車

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)に「車庫証明の適用区域と、道路上の同じ場所に連続12時間駐車した場合の禁止」を入力すると、地域と行為を分けて確認できます。手続では使用の本拠、路上の行為では実際に車を置く場所を答えます。別の場所の答えを流用しません。

[同名の村を探す](screenshots/roadside-names.png) ・ [区域別の比較](screenshots/roadside-board.png) ・ [駐車場所の確認](screenshots/roadside-select.png) ・ [夜間8時間](screenshots/roadside-dark.png) ・ [全体12時間](screenshots/roadside-noon.png)

## 現在の市名で判断できない理由

[自動車の保管場所の確保等に関する法律](https://laws.e-gov.go.jp/law/337AC0000000145)附則2・3項と[施行令](https://laws.e-gov.go.jp/law/337CO0000000329)附則2・3項の基準は **2000年6月1日時点の区域** です。合併で同じ市になっても、区域が一致するとは限りません。[新潟県警](https://www.pref.niigata.lg.jp/site/kenkei/tetuzuki-syako-syako-top.html)・[神奈川県警](https://www.police.pref.kanagawa.jp/tetsuzuki/kotsukankei/mesf1084.html)・[北海道警](https://www.police.pref.hokkaido.lg.jp/guide/jidousya/jidousya.html)の案内と照合できます。

| 当時の区域 | 登録車の証明 | 軽自動車の届出 | 11条の適用 |
| --- | --- | --- | --- |
| [特別区](https://muratataturo.github.io/japan-law-as-code/#case/garagearea-wards)・[別表第二の市](https://muratataturo.github.io/japan-law-as-code/#case/garagearea-sapporo) | 地域内 | 地域内 | 地域内 |
| [その他の市](https://muratataturo.github.io/japan-law-as-code/#case/garagearea-other)・[町](https://muratataturo.github.io/japan-law-as-code/#case/garagearea-town)・[別表第一の村](https://muratataturo.github.io/japan-law-as-code/#case/garagearea-listed) | 地域内 | 地域外 | 地域内 |
| 別表第一にない村 | 地域外 | 地域外 | 地域外 |
| [区域が分からない](https://muratataturo.github.io/japan-law-as-code/#case/garagearea-unknown) | 要確認 | 要確認 | 要確認 |

一覧では[別表の31村・247市](../data/garage-tables.json)を検索できます。現在の住所は不要です。検索に出ないだけでは地域外と判断できません。区域が分かったら[車庫の条件や手続](garage.md)も確認できます。手続と長時間駐車の画面で補助的に調べたときは、地域の内外を選んでから反映します。この場合のログには内外を記録します。選んだ市村名を残すには、適用地域の判定を個別に行います。

## 時間まで待たなくても禁止される場合

11条の適用地域内で、政令の例外に当たらない一般の自動車を想定します。[道路上を車庫として使う](https://muratataturo.github.io/japan-law-as-code/#case/roadtime-store)行為には、同条1項で時間の条件がありません。2項は同じ場所で **連続12時間以上**、または日没から日出までに **連続8時間以上** の駐車を禁止します。開始・終了時刻からの日没や日出の算出はしません。別々の日や移動を挟んだ時間を足しません。

| 連続した駐車 | 夜間の連続分 | 確認結果 |
| --- | --- | --- |
| [7時間59分](https://muratataturo.github.io/japan-law-as-code/#case/roadtime-short) | 質問を省略 | 時間基準に届かない |
| [9時間](https://muratataturo.github.io/japan-law-as-code/#case/roadtime-cross) | 8時間 | 夜間の基準に該当 |
| [11時間59分](https://muratataturo.github.io/japan-law-as-code/#case/roadtime-just) | 7時間59分 | 両方の基準に届かない |
| [12時間](https://muratataturo.github.io/japan-law-as-code/#case/roadtime-noon) | 質問を省略 | 全体の基準に該当 |
| [8時間](https://muratataturo.github.io/japan-law-as-code/#case/roadtime-more) | 8時間1分 | 全体より長く入力矛盾 |

特別な用務・災害等による例外は、11条3項と施行令4条による個別の確認を促します。時間基準未満でも駐車できるとは限りません。道路交通法の規制、標識、駐車方法などが別に関係します。[兵庫県警の注意事項](https://www.police.pref.hyogo.lg.jp/online/data/setsumei3.pdf)・[姫路市の案内](https://www.city.himeji.lg.jp/sangyo/0000022848.html)も確認してください。

## 検査の範囲

- [質問とログの検査](../test/roadside.test.ts)には開発用の40文、対象外50文、場所を確定しない25文、時間を確定しない50文があります。既知の質問に対する検査です。
- [生成検査](../checks/roadside.ts)は区域・時間の組み合わせと異常入力を調べます。12種類の誤った実装が公開例と異なる結果を出すことを確認します。
- [Leanの8定理](../proofs/JapanLaw.lean)と[照合用の7,211行](../proofs/Compare.lean)は、区域の分類後の関係、連続した分数の境界などを対象にします。地名や自然文の解釈、事実認定や法解釈の正しさは証明の対象外です。
- 区域の判定では施行令附則2項の条文と別表の行を根拠ログに記録します。前の版から引き継いだ2,822事例のうち、22件に別表を追加しました。判定結果・数値・説明文の変更はありません。

```sh
npm run garage:verify
node --test test/roadside.test.ts
npm run matrix
npm run mutations
npm run prove
npm run e2e -- e2e/roadside.spec.ts
```
