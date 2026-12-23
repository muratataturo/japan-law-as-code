# 駐車場を変えたら、何を届ける？

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で「駐車場を変えたらどうする？」と聞くと、車種を選べます。住所やナンバーの入力は要りません。「車庫証明の申請方法と必要書類」なら先に書類と窓口を読めます。

[車種を選ぶ](screenshots/garage-question.png) ・ [書類と窓口](screenshots/garage-steps.png) ・ [直線距離の入力](screenshots/garage-measures.png) ・ [上限から1m超過](screenshots/garage-over.png) ・ [軽の新規使用](screenshots/garage-light.png)

## 適用地域内の自家用車の例

| 相談 | 結論 | 根拠 |
| --- | --- | --- |
| [普通車を新規登録する](https://muratataturo.github.io/japan-law-as-code/#case/garageproof-new) | 登録時の車庫証明が必要。窓口は車庫の場所を管轄する警察署 | 自動車保管場所法4条、施行令2条、施行規則1条、[警察庁の申請案内](https://www.npa.go.jp/bureau/traffic/seibi2/shinsei-todokede/hokanbasyo-shinsei.html) |
| [登録車で証明済みの車庫だけ変える](https://muratataturo.github.io/japan-law-as-code/#case/garageproof-parking) | 変更の日から15日以内に届け出る。使用の本拠も変わる変更・移転登録は別の選択肢 | 同法7条、[警察庁の届出案内](https://www.npa.go.jp/bureau/traffic/seibi2/shinsei-todokede/hokanbasyo-todokede.html) |
| [軽四輪を新たに運行に使う](https://muratataturo.github.io/japan-law-as-code/#case/garagekei-start) | 保管場所の届出が必要。変更時の15日は表示しない | 同法5条、7条、[大阪府警の案内](https://www.police.pref.osaka.lg.jp/tetsuduki/shako/kei/12301.html) |
| [届出済みの軽の車庫を変える](https://muratataturo.github.io/japan-law-as-code/#case/garagekei-changed) | 変更の日から15日以内に届け出る | 同法7条、施行規則3条 |
| [本拠から2,001m](https://muratataturo.github.io/japan-law-as-code/#case/garagefit-above) | 直線で上限を1m超過。道路外、通行可能な道路からの出入り、車全体の収容、使用権原も確認 | 同法3条、施行令1条、[警視庁の要件](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/hokan/syako_syousai/youken.html)、[直線距離の説明](https://www.police.pref.osaka.lg.jp/tetsuduki/shako/futsu/3776.html) |

使用の本拠と車庫の所在地を分けます。証明・届出の適用地域は使用の本拠で決まります。法附則2項と施行令附則2項の基準は **2000年6月1日の区域** です。登録車は特別区・市・町と別表第一の村、軽は特別区と別表第二の市です。[合併前の区域の例](https://www.pref.hiroshima.lg.jp/site/police/055-05505-hokan.html)のような事情があります。現在の市名だけで当時の区域を仮定しません。

[判定コード](../src/rules/garage.ts)の対象は自家用の登録車・四輪の軽自動車です。個別の権原書類の審査、測量、事業用、登録自体の要否や交付日、休日を織り込んだ最終日は扱いません。不明点は警察署や運輸支局等に確認してください。

## 検査で見つけた見逃し

軽四輪の新規使用で、届出が必要という正しい答えに誤って「15日」を付ける改変を試しました。指定項目しか照合しない検査はこの誤りを見逃しました。そこで[公開事例](../src/examples/garage.ts)のうち21件に `absent` で「出さない項目」を明記しました。[改変検査](../scripts/mutations.ts)は `garagekei-start` で「出力なし」と「15日」の差を検出します。判定の詳細から保存できるログでも、附則の項、法令の版、計算ステップ、事例の期待値を照合できます。

- [手続と聞き返しの開発用質問](../test/garage.test.ts)には既知の質問を含みます。「車庫は何キロまで」と最高速度、車庫の出入口と駐車禁止、走行距離と直線距離を区別します。車庫の相談として扱わない50問も照合します。
- [入力の組合せ](../checks/garage.ts)と共通の入力検査で、車庫の3判定は計4,940件。公開事例38件のうち11件は公的資料を基に作成した設例です。
- [Lean](../proofs/JapanLaw.lean)では距離・条件の単調性、登録車の証明、軽の手続、変更期限を7定理で検査します。[照合用出力](../proofs/Compare.lean)のうち175行をTypeScriptと照合します。事実認定、自然文の読み取り、法解釈の正しさは証明に含みません。

## 初見と開発中の再検査

[第8回の別資料の初回結果](eighth-confirm-results.md)を固定しました。その時点で対象外とした車庫の3問に、今回の開発版は2問で案内、1問で案内と追加確認を返します。元の基準を保持するため、再検査ではこれらも「対象外への応答」に数えます。対象65問は32問一致、対象外94問のうち応答5問、判定開始1問、複合19組は4組一致です。既知の問題での結果です。車の長さを超える積載物はこの版の車庫判定の対象外です。

```sh
node --test test/garage.test.ts
npm run mutations
npm run prove
npm run external:eighth:practice -- --confirm
npm run e2e -- e2e/garage.spec.ts
```
