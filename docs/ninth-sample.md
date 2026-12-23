# 第9回　採録した公的機関の相談

[採録前の方針](https://github.com/muratataturo/japan-law-as-code/blob/0fa601b71bd057eef0a590c3df466ea3b31bf5e8/docs/ninth-policy.md)に従い、質問だけを再構築した。[抽出規則](../checks/external/ninth.ts)と[発行元](../checks/external/ninth-sources.json)と[全候補の指紋](../checks/external/ninth.json)を期待値と応答の照合の前に確定する。

| 組 | 道路・交通 | 仕事・社会保険 | 税 | 家族や公的手続 | 消費者・取引 | 計 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 初回 | 58 | 43 | 41 | 46 | 22 | 210 |
| 確認 | 48 | 50 | 39 | 50 | 25 | 212 |

- 856問から、長さ3問、過去の相談との重複138問、コードや例との重複1問、今回の重複5問、ページごとの上限287問を除いた。重複判定には過去の候補28,300件、実装の例2,143件、コードの文言46,796件、資料の参照先774件を利用。沖縄県警察と羽咋市は採録0問になった。両方ともURLだけでは分からない重複があった。最初の30ページの抽出確認後、採点前に東京都、群馬県警察（運転免許）、徳島県、筑西市、広島市を追加した。
- 章の分類は資料を探したときの区分。たとえば保険料の課税に関わる相談などは区分をまたぐ。FAQの利用頻度は取得していない。発行された当時の制度、各自治体で違う窓口、文脈の省略にも注意する。
- 位置は質問として復元できた順であり、見出し番号とは限らない。空白は連続分を空白1字にする。冒頭の質問番号、文末の資料へのリンクを外す。質問中の時刻・金額・年齢は保存する。三重県の同一欄に例が並ぶものは例ごとに扱う。質問本文や生HTMLをリポジトリに保存しない。
- 同一ページで過去に使った文や数字のみの変更も先に除外。残る各候補を出典一覧順に照合した後、各ページで `SHA-256(seed + "/order/" + 質問のSHA-256)` の昇順に18問まで選ぶ。照合状態は `status` に記録した。

| 用途 | 分野 | 資料 | ID | 採録 / 候補 |
| --- | --- | --- | --- | ---: |
| 初回 | 道路 | [山口県警察・車庫の手続き](https://www.pref.yamaguchi.lg.jp/site/police/11175.html) | ygarage | 10 / 11 |
| 初回 | 道路 | [沖縄県警察・免許の各種手続き](https://cms.police.pref.okinawa.jp/docs/2025120300036/) | oki | 0 / 24 |
| 初回 | 道路 | [群馬県警察・放置駐車の制度](https://www.police.pref.gunma.jp/28638.html) | gpark | 18 / 20 |
| 初回 | 道路 | [東京都・自転車の青切符](https://www.tomin-anzen.metro.tokyo.lg.jp/kotsu/topics-k/blue_ticket_system) | blue | 12 / 12 |
| 初回 | 道路 | [群馬県警察・運転免許関係](https://www.police.pref.gunma.jp/28667.html) | gunma | 18 / 70 |
| 確認 | 道路 | [静岡県警察・駐車違反の取締り](https://www.pref.shizuoka.jp/police/anzen/jiko/ihochusha/qa.html) | sizu | 6 / 7 |
| 確認 | 道路 | [秋田県警察・運転免許センター](https://www.police.pref.akita.lg.jp/menkyo/other/p3085) | alic | 18 / 48 |
| 確認 | 道路 | [北海道警察・放置違反金](https://www.police.pref.hokkaido.lg.jp/info/koutuu/illegally_parking_violation/08/08.html) | hpark | 10 / 10 |
| 確認 | 道路 | [徳島県・道路の占用手続](https://www.pref.tokushima.lg.jp/jigyoshanokata/kendozukuri/doro/7220452/) | toku | 14 / 14 |
| 初回 | 仕事 | [和歌山労働局・働いているとき](https://jsite.mhlw.go.jp/wakayama-roudoukyoku/yokuaru_goshitsumon/shurouchu.html) | wak | 18 / 36 |
| 初回 | 仕事 | [厚生労働省・雇用保険の給付](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000139508.html) | wage | 18 / 48 |
| 初回 | 仕事 | [奈良市・国民健康保険料](https://www.city.nara.lg.jp/soshiki/37/174325.html) | nara | 7 / 7 |
| 確認 | 仕事 | [高知県・労務管理](https://www.pref.kochi.lg.jp/doc/2018122500153/) | kochi | 18 / 73 |
| 確認 | 仕事 | [士別市・国民年金](https://www.city.shibetsu.lg.jp/soshikikarasagasu/shiminka/iryounenkinkakari/670.html) | shibe | 18 / 28 |
| 確認 | 仕事 | [東広島市・国保の資格と保険証](https://www.city.higashihiroshima.lg.jp/soshiki/kenkofukushi/4/3/3177.html) | higashi | 14 / 14 |
| 初回 | 税 | [東京都北区・個人住民税](https://www.city.kita.lg.jp/living/tax/1001899/1001900/1019706.html) | kita | 18 / 35 |
| 初回 | 税 | [木更津市・市民税と県民税](https://www.city.kisarazu.lg.jp/kurashi/zeikin/shiminkemminzei/6035.html) | kisa | 10 / 10 |
| 初回 | 税 | [香美市・市県民税](https://www.city.kami.lg.jp/soshiki/13-1/minzei.html) | kami | 13 / 13 |
| 確認 | 税 | [赤穂市・住民税](https://www.city.ako.lg.jp/faq/juminzei.html) | ako | 6 / 6 |
| 確認 | 税 | [岩出市・個人市県民税](https://www.city.iwade.lg.jp/soshiki/5/2922.html) | iwade | 18 / 40 |
| 確認 | 税 | [角田市・住民税の課税](https://www.city.kakuda.lg.jp/soshiki/6/19514.html) | kaku | 15 / 15 |
| 初回 | 暮らし | [品川区・住民登録](https://www.city.shinagawa.tokyo.jp/kurashi/juminkoseki/1009353/1001601.html) | shina | 13 / 13 |
| 初回 | 暮らし | [山口市・児童手当](https://www.city.yamaguchi.lg.jp/site/kodomo/116311.html) | yama | 15 / 15 |
| 初回 | 暮らし | [下野市・戸籍の届け出](https://www.city.shimotsuke.lg.jp/0822/info-0000002959-3.html) | shimo | 18 / 33 |
| 確認 | 暮らし | [真岡市・児童手当の手続き](https://www.city.moka.lg.jp/kakuka/kodomo_katei/gyomu/kosodate/kodomo_teate/jidouteate/24858.html) | moka | 14 / 14 |
| 確認 | 暮らし | [有田町・児童手当の制度改正](https://www.town.arita.lg.jp/kosodate/kiji0032654/index.html) | arita | 18 / 26 |
| 確認 | 暮らし | [和光市・戸籍の届出](https://www.city.wako.lg.jp/kurashi/todokede/1001908/1001923.html) | wako | 18 / 33 |
| 初回 | 取引 | [三重県・消費生活の相談](https://www.pref.mie.lg.jp/SHOUHI/HP/81769046346.htm) | mie | 18 / 42 |
| 初回 | 取引 | [羽咋市・消費者の事例](https://www.city.hakui.lg.jp/kurashi_tetsuduki/syouhiseikatsu/13878.html) | hakui | 0 / 21 |
| 初回 | 取引 | [那珂市・クーリング・オフ](https://www.city.naka.lg.jp/kurashi-tetsuduki/soudan-madoguchi/shouhi/page008263.html) | naka | 3 / 7 |
| 初回 | 取引 | [筑西市・取引の相談事例](https://www.city.chikusei.lg.jp/kurashi-tetsuzuki/shouhi-seikatsu/page012917.html) | chiku | 1 / 2 |
| 確認 | 取引 | [消費者庁・電話勧誘販売](https://www.no-trouble.caa.go.jp/qa/telemarketing.html) | tele | 3 / 5 |
| 確認 | 取引 | [消費者庁・適用除外](https://www.no-trouble.caa.go.jp/qa/exclusion.html) | excl | 3 / 3 |
| 確認 | 取引 | [消費者庁・通販の広告](https://www.no-trouble.caa.go.jp/qa/advertising.html) | advert | 18 / 21 |
| 確認 | 取引 | [広島市・住宅の購入・契約等](https://www.city.hiroshima.lg.jp/living/sumai/1021342/1006279.html) | hiro | 1 / 80 |

## 再現

全履歴付きのクローンで `npm ci` 後に `npm run external:ninth -- download` で不足した資料だけを取得する。既存ファイルは変更しない。`npm run external:ninth` はローカルの全候補と位置・長さ・指紋を照合する。公開ページが更新されていれば、質問を別のものに置換せずに止まる。取得先の利用条件に従う。

[第8回の準備](eighth-replay.md)までの取得資料がある環境では `npm run external:ninth -- history` で比較対象も作り直し、除外を再現できる。通常のテストはネットワーク不要。`node --test test/ninth-sample.test.ts` で採録方法と集計の整合性を検証する。
