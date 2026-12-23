# 2026年12月23日　手続案内の再照合

法令の基準日は12月18日のままです。案内資料の初回の取得で差が出た11件について、同じURLから3回ずつ取得しました。次の表は[照合記録](guide-links.lock.json)の変更前と、再取得した1回目のファイルのバイト数とSHA-256です。保存済みの原文そのものやフォームの値は含めません。

| 資料 | 変更前 | 再取得例 | 確認内容 |
|---|---|---|---|
| [moving](https://www.digital.go.jp/policies/moving_onestop_service/faq-01) | 60871 `4cc6b3ae514a2d4f8e10d0fb760842a77e53c812395b3e023f161f3061aab9fd` | 60871 `749f410c517a33ee2fcac66de98a75bfdef00386f6dcde66cc64eddbee11f374` | デジタル庁の引越し案内で、指定スクリプトの参照先の6文字を復元。保存した長さと指紋に一致。 |
| [licPIN](https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/menkyo_annai/ic.html) | 18457 `d6bddccd3ddd74ed8a9403d5b6bab914dd6cac64411da47066d9cb7159a6ff6d` | 18416 `600c2065f7ba86ed561d947c161cce12ed1396cffa76e0ee052b622605fc2aab` | 暗証番号の照会・解除。関連リンクを復元し全体が一致。 |
| [bikeTokyo](https://www.keishicho.metro.tokyo.lg.jp/kotsu/jikoboshi/bicycle/rule.html) | 52015 `21e3b3795b9d9d9584da2514d24ef0107e86ca4dedb52473f5c8aa9e5d81aedb` | 52071 `576a42bbedfc631b1b48e297a1c41a7c880ca2380ce340ccceede7db9fef750a` | 都内の幼児同乗。関連リンクを復元し全体が一致。 |
| [roadEvent](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/road_permission.html) | 27099 `cf07c966606197fc466aab58633c35c3065c0ed33ac203b9c233335cdbe8002e` | 27102 `735f160f433f2dfec0ee3a3ef4c788a326a48ec0b184b1bf422fbc8211e2f587` | 道路使用許可の対象。関連リンクを復元し全体が一致。 |
| [cycleBellTottori](https://www.pref.tottori.lg.jp/item/259702.htm) | 26971 `cf8e4391189dd6c7d14cfbcdf89b01499e3b9c0f0855f5f2a63ef1af6cd88691` | 26971 `277fcb0f19d13a0d2135925f341f8f42068e2ff460ccf79c05709f6c886dcd73` | 自転車の警音器。再取得で所定の非表示欄2個をマスクした既存の比較用指紋に一致。最初の差分を同じ原因と断定できない。 |
| [incidentOffice](https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx) | 123651 `b3a2c1c68d07d8e446f76859da7787aa620db1c4b595fc999fe253caa5cc827d` | 122591 `fcf852fd58448c166e33c6780669dd0b47737793a3bfebe5e076c19c78e317c9` | 自動車安全運転センターの申請方法、交付手数料1,000円、ネット申請の別途143円と7日以内の支払、人身5年・物件3年の取扱いを再確認。 |
| [pensionSlip](https://www.nenkin.go.jp/service/jukyu/tetsuduki/rourei/jukyu/20140421-29.html) | 32884 `2cb7e1b8fb3ae8c7ec5423f0deb6225c6ebeac01ab8a72b23828d93eda1dff82` | 34365 `a8651161fc312415717e2d3526f0e9fc3b07ea156c865563bf8dbf5a8e8ab303` | 日本年金機構の12月23日更新分。ねんきんネットの過去5年分の再交付、死亡時の準確定申告用の取扱いを再確認。 |
| [residentJobless](https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028125/1028126/1003134.html) | 46359 `e401e35568df4680c970891b83e33451662472acf9fb0d616f79ecaac18be420` | 46359 `8e2986f5b11ee898563901cbbbeffa4a33a61b4be9e21a75ba5bb8ad218cc762` | 広島市の住民税と前年中の所得の関係を再確認。末尾タグに関する比較を開始。 |
| [workHarassment](https://www.no-harassment.mhlw.go.jp/inquiry-counter/) | 414505 `06ae4a25cb3e6ded90338d56e13e80e7bbdc4752427529f481bbf9490b0688e7` | 414505 `10bf3c79b634a092b82c3fe160db5030ca5167de00d83e8aa2df33276716b33b` | 厚生労働省のハラスメント相談先を再確認。フォントの並べ替えによる比較を開始。 |
| [workMemo](https://www.no-harassment.mhlw.go.jp/worry/) | 472453 `d63f123690b23ab9967a95137b535cee8c28446bb4165e42786b5d9e622ed863` | 472453 `894cd15d185da9a3940f87eab5f2a0d578b37a3615b0aa198ea0d78f35633074` | 相談のための日時や状況の記録を再確認。同じフォント検査を開始。 |
| [taxByCity](https://faq.city.kobe.lg.jp/faq/show/3498) | 30289 `9cfaec150e959ad021052102b3e57c83750f3ff5e2c2ac87968a1bd9a174dd5f` | 30289 `e287b173149ece3564cb781540a55cae74e1a33c2017cb039d874b24e8ab1c32` | 神戸市の市町村間の個人住民税の違いの説明を再確認。配信時の値3個を区別して比較を開始。 |

## 分かることと限界

- 上から4件は[スクリプトの参照先](../scripts/city-guides.ts)または[警視庁の関連リンク3件](../scripts/police-links.ts)だけを元に戻すと旧版と全バイトが一致しました。鳥取県のページでは既存の比較用指紋で照合できました。この5件の基準は維持しています。
- 残る6件には比較できる旧HTMLが手元にありません。旧版からの変更箇所の全容は不明です。案内に使う内容を読み直して基準を更新しました。3回の再取得で、事故証明と年金のページは生のファイル、ほか4件は次の処理後の指紋と配信時の長さが一致しました。
- [広島市・神戸市](../scripts/city-guides.ts)は、広島市では指定の末尾タグ、神戸市では位置・文字種・長さが決まった3か所だけを区別します。[厚生労働省](../scripts/download-diff.ts)は484個の異なるフォント定義が連続する場合に限って、定義全体を並べ替えて比較します。定義の内容は照合対象です。[検査](../test/download-diff.test.ts)で本文の変更や形式の不一致を区別します。
- `npm run guides:verify` で335件を再照合しました。掲載位置等を確認する5件はこの件数に含めていません。`npm run guides:verify -- --strict` は配信時の変化も含め、全バイトを比較します。上の再取得例は同じ日に取得しても変わる場合があります。
