# 2026年12月23日　保険と児童手当の資料を追加したときの出典の点検

[収録資料](references.lock.json)のうち、判定と公開事例に使う312件（HTML 256件、PDF 56件）を再取得しました。法令の基準日は2026年12月18日です。保険・児童手当の11資料は[事例と出典の対応](../docs/households.md)にまとめています。

## 参照先を変えた資料

[交通事故証明書のネット申請受付](https://www.shinsei.jsdc.or.jp/)は2回の取得でHTTP 504となりました。[自動車安全運転センターのFAQ](https://www.jsdc.or.jp/library/research/tabid/126/Default.aspx)で公開されている申請の条件を照合し、入口のリンクをこの説明に変更しました。[申込み方法](https://www.jsdc.or.jp/accident/tabid/119/Default.aspx)も併記しています。申請は行っていません。

## 同じURLで差が出た資料

- 裁判所7件はナビゲーション内の「調達関連情報」の後ろに「(入札公告等)」が各2か所追加されていました。各34バイトを戻すと旧版と一致しました。
- 富津市1件は末尾の配信タグ133バイトがなくなっていました。旧版の同じタグを除いた全バイトと新版が一致しました。
- 以上8件は新しい取得内容を採用しました。以下はファイル全体の長さとSHA-256です。

| 資料 | 変更前 | 再取得 |
| --- | --- | --- |
| [公的年金等からの市・県民税の特別徴収 ｜ 富津市](https://www.city.futtsu.lg.jp/0000000170.html) | 49197 `406e07d88af3135eb1a60ebb2dffdf2c51f5144e4282b0d95d7c4f7f640d1329` | 49064 `f9a8b1ec19c62090c0d1cea11f1c2e9e803886382d60d8fbeefd3adc5b4cd800` |
| [裁判手続 家事事件Q&amp;A ｜ 裁判所](https://www.courts.go.jp/saiban/qa/qa_kazi/index.html) | 343223 `74089525e3f35bb93588dd38640cf61190f41b27048ef14f156a8befee509e12` | 343257 `8d475596b7d023f8466798e84f30646e4e3fc326bb82e2d1f6129b9a5d81cc67` |
| [相続の放棄の申述 ｜ 裁判所](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_13/index.html) | 70198 `d714bfdb2b4bc66532a646bef947c2166cc2b141550d68fb90969c0491260116` | 70232 `f0cba2508ca9cbc2af6043997cf9e446de80ad44dbea1b484be3913e80cd2693` |
| [相続の承認又は放棄の期間の伸長 ｜ 裁判所](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_25/index.html) | 62391 `70661584d65b81fc73c9c3cf0dee23cf4077c359b85df2ebbec917ab1ccbc679` | 62425 `4d1ba18fb84acba0b600e194114bce90d2a2f04abd76ededd635e32386ab9c68` |
| [財産分与請求調停 ｜ 裁判所](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_04/index.html) | 58987 `f9e000154f656e548859ac05eaab9318ff418c8816dea5b34da4640d06384bac` | 59021 `6fc9eed3f41272dc3909e9398501bbf81152bc65bfae08d9cdb3995d1c380a3c` |
| [養育費請求調停 ｜ 裁判所](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_07/index.html) | 62836 `1b7c382ba0ec0d434e69d76ade94f89920d488fa3651be1ed91b51c1e638e6df` | 62870 `a722eee2126fbd6c45c3525f7a6dd4128995e5a1adfd0913bf8d7322d73f8322` |
| [遺留分侵害額の請求調停 ｜ 裁判所](https://www.courts.go.jp/saiban/syurui/syurui_kazi/lkazi_07_26/index.html) | 65706 `2d93a79d4c482ad283ce9939f963eabf5e0c020ff41e25ae89c72b09a70eead4` | 65740 `f395a723ddc0989959b7cf98571892310e9565d7711f0cba40fcbb6b3358dfed` |
| [養育費に基づく差押え ｜ 裁判所](https://www.courts.go.jp/saiban/syurui/syurui_minzi/minzi_25_09/minzi_26_01/index.html) | 89280 `7c229ede54109f4f7d3e9eb21cc84793ee4e0e0f87fcc769a95f8c278e644ff0` | 89314 `9e1f834771da8aae9bb81cd8279c8405f0ed59939b4433215ed788186047fe0e` |

## 再取得ごとに変わる部分

[検査コード](../scripts/download-diff.ts)で、センターのFAQは非表示のフォーム値1個、[静岡市の案内](https://www.city.shizuoka.lg.jp/s2873/s009123.html)は末尾の配信タグ1個だけを別に比較します。URL、属性、形式、値の長さなどを限定し、共通部分と生の応答を別々に記録します。フォームの値は保存しません。項目の重複、許可していない形式、残りの本文の変化を[テスト](../test/download-diff.test.ts)で検出します。`node scripts/references.ts --online --strict` は配信上の差も失敗扱いにします。

[厚生労働省の未払賃金のFAQ](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/faq_miharaichingin.html)では初回の一括照合でファイル全体のSHA-256が `de07f57da39c20bd34fd6decbf81470cd6324fd674057fdb8c82aa3e4d7b5f40` になりました。2回目の一括照合と個別の7回は保存済みの `a2ed40874f9ad492d4c24fd000a6678a500ffda5eab6924f26ffbc2af6ef723e` と一致しました。差が出た応答の本文は未確認です。元の記録を維持し、許容する差に加えていません。
