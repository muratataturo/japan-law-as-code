# 判定を再現する

Node.js 24 以上を使います。CLI はネットワークに接続しません。表示されるログには入力が入ります。個人名・事業所名などは不要です。

```sh
node scripts/law.ts list
node scripts/law.ts show break
node scripts/law.ts examples break
node scripts/law.ts example break-overtime > /tmp/jp-break.json
node scripts/law.ts verify /tmp/jp-break.json
echo '{"work":480,"rest":45,"applicability":"standard"}' | node scripts/law.ts break
```

`break-overtime` は実労働481分、休憩45分の合成例です。[労働基準法第34条第1項](https://laws.e-gov.go.jp/law/322AC0000000049/20260717_508AC0000000060) の8時間超の区分になり、必要な60分に対して15分不足します。実労働を480分にすると必要な時間が45分になります。管理監督者該当性や休憩中の待機に疑問があれば `applicability` を `review` にしてください。

## 判定と記録の読み方

- `met` と `unmet` は表示中の条件だけの充足・未達、`calculated` は数値等の計算結果です。法令全体への適合を表しません。
- `review` では例外や事実評価が残ります。`missing` は入力不足、`invalid` は型・値・整合性の誤りです。情報不足・不正入力時の CLI 終了コードは 2 です。
- `fieldsToCheck` は不足や矛盾のある入力に関連する欄の ID です。画面では「確認する項目」か「未入力の項目」から、該当欄に直接移動できます。該当する欄を特定できない未知のキーや形式不正では省きます。例として [出席数を超える賛成](https://muratataturo.github.io/japan-law-as-code/#case/repass-malformed) と [賛成数が未集計](https://muratataturo.github.io/japan-law-as-code/#case/repass-unspecified) を比較できます。
- 入力の段階で止めたときは、論点に関連する参考条文を示します。取引や議決の種類によって根拠が変わるときは、検査を通過した欄だけで候補を絞ります。例えば [決議の種類が未指定](https://muratataturo.github.io/japan-law-as-code/#rule/stock) なら第309条第1項・第2項、[特別決議と分かっている例](https://muratataturo.github.io/japan-law-as-code/#logs/public/stock-reported) なら同条第2項です。ここでは賛否の判定はしていません。
- 個別確認の理由には実装の期間制限や資料の収録範囲も含みます。情報不足・入力エラー・個別確認は、要件を満たさないという判定とは区別します。
- `steps` は評価順の説明と項への参照、`citations` は整形した項本文・版・出典です。`scope` に適用範囲を残します。入力の順序や時計はハッシュに影響しません。
- `verify` は保存時の SHA-256 を確認し、同じ入力を現在のコードで実行して判定・出典を含めて比較します。不一致は終了コード 1。コードまたは法源の版が違う場合は保存時の Git コミットで検証します。ソース本文の指紋は `scripts/engine-id.ts` で生成します。
- ハッシュは改変の検知を補助します。電子署名でも第三者による事実の認証でもありません。入力を書き換えて再計算すれば新しい記録が作れます。

## 事例の出所

`official` は公的資料中の具体例、`table` は公表表・解説を基にした入力、`case` は実際の争点を検査用に再構成したものです。出典と補った前提は個別の `source` に記載します。`ordinary`、`edge`、`exception`、`invalid` は自作です。例外時に判定を保留するテストは裁判結果の予測精度を示しません。

## 入力が揃わない場合

[法定養育費と先取特権](divorce.md)は、施行前の離婚や施行前の各期分など、事実だけで制度の適用外が確定する場合に限り `excludeCoverage` で終了します。回答された全欄を検査してから、`unmet`、理由、根拠、`covers: 0` を記録します。金額は計算せず、子の人数や月額をゼロと推定しません。残る項目を埋めても同じ結果になることを[検査](../test/familyChange.test.ts)します。

入力の型や範囲に誤りがあれば `invalid` を返します。有効な入力で、判定に必要な値が不足したときは通常 `missing` です。ただし、判明した事実だけで数値判定を止める理由があるときは、各ルールが `incompleteReview` でその理由と条項を示せます。ここから返せるのは個別確認だけです。結果の数値を埋めず、未入力の項目名は `issues` に残します。

例として、通常の通信販売と分かれば、訪問販売等の期間計算を止めるために仮の契約日を入力する必要はありません。訪問販売でも書面の不備などが分かっていれば、通常の起算日を仮定せずに止めます。この動作は [公表事例からの設例](../src/examples/published.ts) と [入力テスト](../test/engine.test.ts) で確認できます。

## 元の設例と編集後の記録

公開設例から作成したログの `record.example` には設例 ID、種類、元の入力、期待する状態と値、出典がある場合は URL と補った前提を含めます。元の入力のままなら、同じ判定となる別々の設例も出典ごとに区別できます。編集した条件ではこの項目を付けません。照合時には現在の設例から根拠ごと組み立て直します。

`node scripts/law.ts verify` はレビュー付き JSON も照合できます。レビュー、保存日時、保存時の Git コミットを判定の一部として検証することはありません。旧版の記録を残す場合は、同じ版で再実行できるよう保存時のコミットも残してください。

## 以前の判定ログと現在の結果を比較する

全件を比較する手順と、収録期間が延びて判定が変わった実例は[12月18日版への更新](../data/refresh-2026-12-18.md)にまとめました。

[履歴](https://muratataturo.github.io/japan-law-as-code/#logs) の「旧版のログで試す」で事例を選びます。過去の版と現在の版の判定、数値、理由、引用が同じ画面に出ます。追加された項を選ぶと、本文を確認できます。

- [地域別最低賃金](https://muratataturo.github.io/japan-law-as-code/#logs/compare/wage) では、勤務日が収録期間に入り、保留だった時給を比較できるようになりました。画面下部から保存時と再計算後の JSON を別々にダウンロードできます。
- [貸付の遅延損害金](https://muratataturo.github.io/japan-law-as-code/#logs/compare/damages) では、個別確認という結論を維持しつつ照合先を補っています。

自分のファイルは「JSON を選ぶ」で開けます。以前の版のログを選び「現在の版と比較」を押してください。端末に保存したログも詳細画面で同じ操作ができます。

貸付の例は [7b38469 のコード](https://github.com/muratataturo/japan-law-as-code/tree/7b384695116cd0c48fb28dd430886bb82e289cce) で実行した `damages-old` です。貸付当時の法令などを個別に確認するという判定は同じで、[後の改訂](https://github.com/muratataturo/japan-law-as-code/pull/34) で説明と参照条文を補いました。ステップを開くと、どの規定を追加したかが分かります。

```sh
node scripts/law.ts verify checks/archive/damages-7b38469.json  # version で終了コード 1
node scripts/law.ts compare checks/archive/damages-7b38469.json
```

`compare` は旧記録のハッシュが内容と整合し、判定コードか条文台帳の版が違う場合に使えます。ルール ID と項目名が対応する入力だけを現在の版に渡します。出力値の追加・削除・変更を列挙し、判定区分、説明や手順、適用範囲、法令基準日、引用情報全体の差を個別に示します。基準日だけが動いた場合は「適用範囲」を「同じ」と表示します。旧版の外部リンクは実行しません。新しいログへの事例 ID やレビューの引継ぎ、自動保存は行いません。組合せ検査の行は生成方法と期待値にも依存するため、判定ログの版比較から除きます。

比較結果は `version` のままです。元の判定を検証するには保存時の版が必要です。ハッシュから作成者や出所を確認することはできません。キーが同じでも単位や意味が変更された場合は、比較前に当時の定義を確認してください。出典資料やレビュー本文は差分の対象外です。

元の版で設例を再現する場合は Git の履歴を取得してから次の手順を使えます。作業中のファイルは書き換えません。

```sh
old=$(mktemp -d)
git archive 7b384695116cd0c48fb28dd430886bb82e289cce | tar -x -C "$old"
(cd "$old" && node scripts/law.ts example damages-old) | cmp - checks/archive/damages-7b38469.json
(cd "$old" && node scripts/law.ts verify -) < checks/archive/damages-7b38469.json
```
