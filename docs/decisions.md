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
- `steps` は評価順の説明と項への参照、`citations` は整形した項本文・版・出典です。`scope` に適用範囲を残します。入力の順序や時計はハッシュに影響しません。
- `verify` は保存時の SHA-256 を確認し、同じ入力を現在のコードで実行して判定・出典を含めて比較します。不一致は終了コード 1。コードまたは法源の版が違う場合は保存時の Git コミットで検証します。ソース本文の指紋は `scripts/engine-id.ts` で生成します。
- ハッシュは改変の検知を補助します。電子署名でも第三者による事実の認証でもありません。入力を書き換えて再計算すれば新しい記録が作れます。

## 事例の出所

`official` は公的資料中の具体例、`table` は公表表・解説を基にした入力、`case` は実際の争点を検査用に再構成したものです。出典と補った前提は個別の `source` に記載します。`ordinary`、`edge`、`exception`、`invalid` は自作です。例外時に判定を保留するテストは裁判結果の予測精度を示しません。
