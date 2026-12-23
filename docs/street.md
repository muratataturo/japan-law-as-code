# 駐車違反と道路の手続を Ask で調べる

[Ask を開く](https://muratataturo.github.io/japan-law-as-code/#ask) · [案内の本文と法令の位置](../src/consult/street-guides.ts) · [操作を再現するテスト](../e2e/street.spec.ts)

[金額・標章の30日目・使用制限の回数・返還条件の計算](parking.md)では、車種や納付の段階が分からないときの選択肢と、政令の別表を確認できます。

## 同じ「払う」でも書類で分ける

> 駐禁を切られました。どこで払えばいい？

車に付いた標章、運転者への青切符・通告書、車の使用者への弁明通知書または納付命令書、分からない、の5つから選べます。表題だけでも十分です。住所、車両番号や通知番号は入力しないでください。

<img src="screenshots/street-paper.png" width="245" alt="どの書類か選ぶ。分からない選択肢も用意"> <img src="screenshots/street-many.png" width="245" alt="納付方法、滞納、違反点数の3つの要点"> <img src="screenshots/street-late.png" width="245" alt="放置違反金を選んでから督促と車検を確認">

| 書類・質問 | 確かめること | 条文と公的資料 |
| --- | --- | --- |
| 車に標章が貼られた | 違法な駐車状態を解消します。誰が取り外せるか、連絡先、運転者と使用者の関係を確認します。 | 道路交通法51条の4第1・2項と[石川県警のQ&A](https://www.pref.ishikawa.lg.jp/kenkei/p026/kotsu/ihochusha/trafficsafety11.html) |
| 反則告知書・通告書 | 運転者の告知後の仮納付と通告後の納付を分けます。手元の書面の期限を確認します。 | 同法126〜130条と[警視庁の案内](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/hansoku.html) |
| 弁明書で免除される？ | 提出だけで結論は決まりません。事情・証拠・提出先・指定期限を確認します。 | 同法51条の4第6項と[大阪府警の例](https://www.police.pref.osaka.lg.jp/tetsuduki/hochiihan/karinofu/5003.html) |
| 放置違反金の仮納付 | 弁明書の提出期限まで。分割はできません。利用できる窓口は通知元で異なります。 | 同条9・11項、施行令17条の4と[大阪府警の仮納付例](https://www.police.pref.osaka.lg.jp/tetsuduki/hochiihan/karinofu/9734.html) |
| 納付命令書・督促状 | 命令書にある期限と、督促で指定される期限を区別。車検の前に完納を示す書類の要否も確認します。 | 同法51条の4第5・13・14項、51条の7と[神奈川県警の説明](https://www.police.pref.kanagawa.jp/kotsu/ihochusha/mesf2024.html) |
| 反則金と放置違反金を両方納めた | 同じ事案か照合し、仮納付の返還、納付命令後の取消しと還付を分けます。 | 同法51条の4第12・16・17項と[警視庁の説明](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/hansoku.html) |

**標章の翌日から30日**は、同じ事件での反則金の納付・公訴の提起・家裁審判に関する納付命令の例外をみる期間です。納付期限や出頭を待てる期間としては使えません。[51条の4第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.4)

## 話題を混ぜたとき

- 「放置違反金の納付方法と、払わなかったらどうなるか教えて。免許の点数は？」には質問順に3つの要点が出ます。「すべて開く」で詳細と根拠を確認し、案内ごとに記録を保存できます。
- 「このまま納めなかったら？」には支払対象を聞き返します。放置違反金、交通反則金、個人住民税などを選んで比べてください。「前提を選び直す」で別の書類に切り替わります。
- 「年収5000万のそれぞれの税金と、放置違反金を滞納した場合の車検と点数を教えて」では給与の試算に必要な確認と道路の案内が両方残ります。給与額を違反金の計算には使いません。
- ここから個人の違反履歴や納付状況の照会、弁明書の送付はできません。

## 道路・土地・免許の違い

<img src="screenshots/street-boundary.png" width="251" alt="公道の境界図を調べる例"> <img src="screenshots/street-renew.png" width="251" alt="経由申請で免許証を1枚だけにする手続の比較">

- 「ブロック塀を作る前に境界を調べたい」では隣家の土地、公道、水路などを選びます。道路・水路なら[横浜市の境界調査](https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/doro/tetsuzuki/kyoukai.html)、隣地なら不動産登記法123条・131条と[筆界・所有権界の解説](https://www.city.sakaide.lg.jp/soshiki/nourinsuisan/chiseki-yougo.html)を示します。工事の可否は判定していません。
- 「市道か私道か調べたい」では道路法8条・9条・28条を使い、[認定路線図の例](https://www.city.yokohama.lg.jp/faq/kukyoku/doro/doro-chosa/20211014144003932.html)を示します。市道としての認定、土地の所有、建築基準法上の接道は別々に確認します。
- 「私道の舗装をお願いしたい」では[横浜市の事業](https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/doro/iji/shidouseibi.html)を一例として示します。助成の有無や助成率は自治体ごとに調べてください。
- 住所地以外で更新する場合、1枚から2枚へ増やすときと、2枚からどちらかを残すときで扱いが変わります。条件を固定した[早見表](myna.md)と[警察庁のQ&A](https://www.npa.go.jp/bureau/traffic/FAQ08.pdf#page=1)で確認できます。

## 検証と限界

`node --test test/street.test.ts test/subject-details.test.ts test/guides.test.ts` で [対象48文・複合12文・類似40文](../test/street.test.ts) を各3表記で検査します。選択肢の切り替え20通り、主語が不足したままの相談、別の税目、否定、標章と駐輪違反の区別も含みます。書き下ろした開発事例で、未見質問の精度の推定には使いません。

[第8回の初回](eighth-results.md)で使った既知の質問を、この版（`87d4444`）でも再検査しました。道路の対象40問のうち、元の判定・案内の組み合わせとの完全一致は36問、入力条件まで一致は35問でした。対象外86問で計算を始めた例は0問。説明などを返した45問の内容がすべて正しいという意味ではありません。

- 4問の食い違いは、免許の住所連携の開始手順・改姓時の見直し・受講後の窓口など、より具体的な案内を加えたためです。
- もう1問では、旧採点表は持ち方の変更方向を未定としました。1枚から2枚への変更は、今持っている1枚がどちらでも新たにもう一方を取得する手続のため、警察庁の資料に沿ってその選択肢を示します。旧採点表との不一致を残しています。
- この確認は法解釈の監査、または弁護士による個別の判断ではありません。
