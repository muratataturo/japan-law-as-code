# 公的資料の更新と、回答への影響を調べる

2026年12月24日の確認記録です。基準日は2026年12月18日のままです。[案内の記録](../data/guide-links.lock.json)と[判定や事例の記録](../data/references.lock.json)には、取得したファイル全体の長さと SHA-256 を残します。配信のたびに一部だけが変わる資料は、比較用の値も区別して保持します。資料の照合は、個々の回答が正しいことを証明するものではありません。

## 駐車監視員資格者証の写真枚数

[群馬県警のQ&A](https://www.police.pref.gunma.jp/28638.html)の再交付の説明は写真1枚、[同県警の手続案内](https://www.police.pref.gunma.jp/28641.html)は2枚です。[規則13条3項と併せて表示する例](warden.md)で違いを確認できます。今回比較したQ&Aの3配信分では、ページ末尾の配信用タグを分けると全バイトが一致しました。Q&Aと手続案内の食い違いは残っています。

- 取得したQ&Aの3版は各33,278バイトで、全体の SHA-256 の先頭は `0c067bd4185e`、`0f578f9d905e`、`e28e5f4729c0` でした。タグを除いた比較用の値は `f3c3475ee9019a23367b0192f92180c0d321294363130d942e50fd1232c62550` です。
- 過去の照合記録には比較用の値がなかったため、再読してから取得し直した版を両方の台帳に記録しました。以前の生データ全体の値は[更新前の案内台帳](https://github.com/muratataturo/japan-law-as-code/blob/7018e86b5568bfcb3af313d135f3eef9bf98b8b1/data/guide-links.lock.json)と[判定用台帳](https://github.com/muratataturo/japan-law-as-code/blob/7018e86b5568bfcb3af313d135f3eef9bf98b8b1/data/references.lock.json)にも残っています。
- [厚生労働省の未払賃金の立替払制度](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/faq_miharaichingin.html)は端末用のコメント11箇所を以前の表記に戻すと、59,937バイトの保存版と一致しました。確認対象はその形のコメントに限ります。

## 手続の案内529件を確認したところ

上記の変更を適用して再取得すると35件に差が出ました。サイト共通の告知も含めて個別に確認しました。以下はこの時点の差分で、将来の変更を一律に許容するものではありません。

| 件数 | 確認したこと |
| ---: | --- |
| 10 | 裁判所の調達関連情報へのメニューに入札公告等の表記が追加されました。リンクのタイトルと表示文字だけを元に戻すと10件とも以前のハッシュに一致しました。新版を記録しました。 |
| 2 | 名古屋市の道路ページに転出入届の緊急メンテナンス告知が入りました。指定2ページの決まった位置にある同一の告知1行を分けると、以前の長さとハッシュに一致しました。 |
| 5 | 厚生労働省の手続に、端末別のコメントと空白文字の表記が異なる版があります。再取得で元に戻ったページを含みます。 |
| 1 | [横浜市の特別徴収通知](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/jigyosya/shizei/choshu/20120330144100.html)は旧版と1バイトの差があり、原因は特定できませんでした。2回の再取得が一致し、節2・問1の令和8年5月18日の発送案内と勤務先経由の扱いを再確認し、新版を記録しました。 |
| 1 | 広島市の給与の案内で末尾タグがない配信を確認しました。既存の連絡先2属性に対する処理と合わせ、指定ページだけで保存時の長さ・比較用ハッシュと照合します。連絡先の内容は未検証です。 |
| 11 | 指定したページで末尾の配信タグを分け、2回の取得で比較用ハッシュが一致しました。タグのない配信を含みます。旧版はファイル全体の値のみだったため、再確認した資料を基に比較用ハッシュを追加しました。 |
| 5 | 協会けんぽの資料は2件の配信値を除いた比較用ハッシュとファイル全体の長さが2回の取得で一致しました。原資料のハッシュと比較用の値を併記します。 |

<details>
<summary>35件の対象URLと確認区分</summary>

| 資料 | 確認区分 |
| --- | --- |
| [名古屋市　道路上の立看板等の設置禁止](https://www.city.nagoya.jp/kurashi/douro/1014724/1014725.html) | 市共通の一時的な告知 |
| [名古屋市　歩道への乗り入れ施設と看板の取扱い](https://www.city.nagoya.jp/kurashi/douro/1015622/1015646/1015648.html) | 市共通の一時的な告知 |
| [厚生労働省「労働者派遣事業のしくみ」](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/roudoushahakennjigyou.html) | 端末向けコメント等 |
| [厚生労働省「就業規則の記載事項と減給の制限」](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/joken_kankyou_rule.html) | 端末向けコメント等 |
| [裁判所　養育費請求調停](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_07/index.html) | メニューの表記を更新 |
| [裁判所　家事事件Q&A](https://www.courts.go.jp/saiban/qa/qa_kazi/index.html) | メニューの表記を更新 |
| [裁判所　相続の放棄の申述](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_13/index.html) | メニューの表記を更新 |
| [裁判所　相続の限定承認の申述](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_14/index.html) | メニューの表記を更新 |
| [裁判所　遺産分割調停](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_12/index.html) | メニューの表記を更新 |
| [裁判所　失踪宣告](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_06/index.html) | メニューの表記を更新 |
| [裁判所　養子縁組許可](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_08/index.html) | メニューの表記を更新 |
| [裁判所　嫡出否認調停](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_15/index.html) | メニューの表記を更新 |
| [裁判所　親子関係不存在確認調停](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_16/index.html) | メニューの表記を更新 |
| [裁判所　認知調停](https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_07_18/index.html) | メニューの表記を更新 |
| [横浜市　個人住民税の特別徴収、令和8年度の発送日](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/jigyosya/shizei/choshu/20120330144100.html) | 案内を再読、差分原因は未特定 |
| [広島市　給与からの特別徴収](https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028115/1028118/1006250.html) | 連絡先と末尾の配信タグ |
| [兵庫県「自動車税について」Q10　納税義務者が死亡した場合](https://web.pref.hyogo.lg.jp/kk22/qa10.html) | 末尾の配信タグ |
| [協会けんぽ　退職後の3つの健康保険と申請先](https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/001/) | 協会けんぽの配信値 |
| [静岡市　職場の健康保険や家族の扶養から外れたときの手続](https://www.city.shizuoka.lg.jp/s8435/s000658.html) | 末尾の配信タグ |
| [八街市　職場の健康保険に加入したときの国保の脱退](https://www.city.yachimata.lg.jp/soshiki/10/51365.html) | 末尾の配信タグ |
| [明石市　新居に住み始める前の転入届・転居届](https://www.city.akashi.lg.jp/shimin_kenkou/shimin_ka/faq/kurashi/jumin/023.html) | 末尾の配信タグ |
| [協会けんぽ　立替払いと治療用装具の療養費](https://www.kyoukaikenpo.or.jp/faq/benefit/005/) | 協会けんぽの配信値 |
| [協会けんぽ　療養費支給申請書と必要書類](https://www.kyoukaikenpo.or.jp/application_form/benefit/002/index.html) | 協会けんぽの配信値 |
| [協会けんぽ　任意継続の満了・再就職と資格喪失](https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/009/) | 協会けんぽの配信値 |
| [協会けんぽ石川支部　退職時の資格確認書の返却](https://www.kyoukaikenpo.or.jp/shibu/ishikawa/public_relations/010/index.html) | 協会けんぽの配信値 |
| [坂出市「地籍調査の用語解説」筆界と所有権界](https://www.city.sakaide.lg.jp/soshiki/nourinsuisan/chiseki-yougo.html) | 末尾の配信タグ |
| [厚生労働省「雇用保険の加入手続はきちんとなされていますか！」](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000147331.html) | 端末向けコメント等 |
| [姫路市　市道の側溝にふたを設置するときの承認](https://www.city.himeji.lg.jp/sangyo/0000027585.html) | 末尾の配信タグ |
| [姫路市　生活道路の新設・拡幅と自治会からの要望](https://www.city.himeji.lg.jp/sangyo/0000001423.html) | 末尾の配信タグ |
| [鹿児島市　道路照明灯の不点灯や昼間点灯の連絡先](https://www.city.kagoshima.lg.jp/faq-kankyomachizukuri/dourokanri/q8.html) | 末尾の配信タグ |
| [厚生労働省　一般健康診断・特殊健康診断を受ける間の賃金](https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/2.html) | 端末向けコメント等 |
| [厚生労働省　健康診断結果報告の提出先と対象区分](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/newpage_50800.html) | 端末向けコメント等 |
| [群馬県警　免許の変更・更新・再交付・返納に関するQ&A](https://www.police.pref.gunma.jp/28667.html) | 末尾の配信タグ |
| [香美市　個人住民税の呼称、年金と退職、申告](https://www.city.kami.lg.jp/soshiki/13-1/minzei.html) | 末尾の配信タグ |
| [木更津市　年金から天引きする範囲と医療費控除](https://www.city.kisarazu.lg.jp/kurashi/zeikin/shiminkemminzei/6035.html) | 末尾の配信タグ |

</details>

URLと掲載箇所だけを確認する5件は、529件の照合には含めません。判定・事例と手続の間に重複するURLがあり、件数を単純に足すことはできません。

## 追試する

```sh
node --test test/download-diff.test.ts
npm run references:verify -- --content
npm run guides:verify
```

[比較処理](../scripts/download-diff.ts)、[自治体資料の扱い](../scripts/city-guides.ts)、[反例](../test/download-diff.test.ts)から、対象のURL・形式や検出する改変を確認できます。写真枚数、リンク、配信タグの位置・属性、別の告知、本文の1文字の差も検査します。配信値まで含む完全一致を確認する場合は `npm run references:verify -- --strict` と `npm run guides:verify -- --strict` が使えます。配信値だけが異なる場合もこのモードでは不一致になります。
