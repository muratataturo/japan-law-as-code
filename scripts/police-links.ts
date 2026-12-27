import { createHash } from 'node:crypto'
import type { Fingerprint } from './download-diff.ts'

// Tokyo police only. The three related links immediately before the end
// of the recommendation block rotate. Replace only those three lines,
// retaining all surrounding bytes, before comparing the full saved hash.
const host = 'https://www.keishicho.metro.tokyo.lg.jp'
const original: Record<string, [string, string][]> = {
  '/menkyo/menkyo/kokugai/kokugai01.html': [
    ['/menkyo/menkyo/kokugai/kokugai04.html', 'ジュネーブ条約締約国等に関する情報'],
    ['/menkyo/shikenjo/shikenjo/shinjuku.html', '新宿運転免許更新センター'],
    ['/menkyo/shikenjo/shikenjo/kanda.html', '神田運転免許更新センター'],
  ],
  '/menkyo/menkyo/menkyo_annai/ic.html': [
    ['/menkyo/shikenjo/shikenjo/koto.html', '江東運転免許試験場'],
    ['/menkyo/shikenjo/shikenjo/fuchu.html', '府中運転免許試験場'],
    ['/menkyo/koshin/kisai00.html', '記載事項変更（住所、氏名、本籍（国籍等）の変更の方）'],
  ],
  '/kotsu/jikoboshi/bicycle/rule.html': [
    ['/kotsu/jikoboshi/bicycle/cycle_kaisei.html', '自転車の交通反則通告制度（青切符）の導入'],
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
    ['/kotsu/jikoboshi/bicycle/menu/helmet.html', '自転車用ヘルメットの着用'],
  ],
  '/tetsuzuki/kotsu/road_permission.html': [
    ['/tetsuzuki/kotsu/application/shiyo_kyoka.html', '道路使用許可'],
    ['/tetsuzuki/kotsu/saigaisharyo.html', '災害時における緊急通行車両等の手続きについて '],
    ['/tetsuzuki/kotsu/tsuko_jogai.html', '通行禁止除外標章の申請手続き'],
  ],
  '/faq/koutuanzen/mynumber.html': [
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
    ['/menkyo/oshirase/individual_number.html', 'マイナンバーカードと運転免許証の一体化について'],
    ['/menkyo/oshirase/update.html', 'マイナンバーカード更新関連'],
  ],
  '/jiken_jiko/110/110_110.html': [
    ['/jiken_jiko/110/110jb.html', '110番通報から警察官が現場に到着するまで'],
    ['/jiken_jiko/110/110_9110.html', '警察相談ダイヤル#9110'],
    ['/jiken_jiko/110/110kj.html', '110番の今昔'],
  ],
  '/menkyo/korei/henno_keireki.html': [
    [
      '/menkyo/koshin/jisyu_hennou/henno_kofu.html',
      '運転免許証等の自主返納と同時に運転経歴証明書等の交付申請をする方',
    ],
    [
      '/kotsu/jikoboshi/koreisha/shomeisho/support.html',
      '高齢者運転免許自主返納サポート協議会加盟企業・団体の特典一覧',
    ],
    [
      '/menkyo/koshin/jisyu_hennou/shikko_kohu.html',
      '運転免許証等を5年以内に失効していて、運転経歴証明書等の交付申請をする方',
    ],
  ],
  '/menkyo/koshin/kisai00.html': [
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
    ['/menkyo/shikenjo/shikenjo/koto.html', '江東運転免許試験場'],
    ['/menkyo/shikenjo/shikenjo/samezu.html', '鮫洲運転免許試験場'],
  ],
  '/menkyo/koshin/koshin/koshin06.html': [
    ['/menkyo/koshin/koshin/kousin00.html', '更新手続一覧'],
    ['/menkyo/koshin/koshin/koshin09.html', '住所地以外の都道府県公安委員会を経由した更新の申請手続'],
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
  ],
  '/menkyo/koshin/koshin/koshin09.html': [
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
    ['/menkyo/koshin/kisai00.html', '記載事項変更（住所、氏名、本籍（国籍等）の変更の方）'],
    ['/menkyo/koshin/koshin/koushin03_2.html', '新宿運転免許更新センターでの更新手続'],
  ],
  '/menkyo/koshin/koshin/saikofu02.html': [
    ['/menkyo/koshin/saikofu01.html', '遺失、盗難、汚損、破損、表示内容の変更による再交付・再記録手続'],
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
    ['/menkyo/koshin/shikko/shikko01.html', 'やむを得ない理由がなく、失効後6か月以内の手続'],
  ],
  '/menkyo/koshin/saikofu01.html': [
    ['/menkyo/shikenjo/shikenjo/fuchu.html', '府中運転免許試験場'],
    ['/menkyo/oshirase/fee.html', 'マイナ免許証に伴う手数料改定'],
    ['/menkyo/shikenjo/shikenjo/koto.html', '江東運転免許試験場'],
  ],
  '/menkyo/koshin/shikko/shikko01.html': [
    ['/menkyo/koshin/shikko/shikko02.html', 'やむを得ない理由があり、失効後6か月以内の手続'],
    ['/menkyo/shikenjo/shikenjo/fuchu.html', '府中運転免許試験場'],
    ['/menkyo/koshin/shikko/shikko03.html', 'やむを得ない理由がなく、失効後6か月を超えて1年以内の手続'],
  ],
  '/menkyo/koshin/shikko/shikko03.html': [
    ['/menkyo/koshin/shikko/shikko01.html', 'やむを得ない理由がなく、失効後6か月以内の手続'],
    ['/menkyo/koshin/shikko/shikko05.html', 'やむを得ない理由があり、失効後6か月を超えて3年以内の手続'],
    [
      '/menkyo/koshin/shikko/shikko04.html',
      '平成13年6月19日以前にやむを得ない理由が発生し、失効後3年を超えた方の手続',
    ],
  ],
  '/menkyo/oshirase/exam_age.html': [
    ['/menkyo/oshirase/fee.html', 'マイナ免許証に伴う手数料改定'],
    ['/menkyo/oshirase/individual_number.html', 'マイナンバーカードと運転免許証の一体化について'],
    ['/menkyo/menkyo/web.html', '学科試験の完全予約制について'],
  ],
  '/menkyo/koshin/jisyu_hennou/shikko_kohu.html': [
    ['/menkyo/koshin/koshin/koshin02_2.html', '申請用写真及び持参写真のご案内'],
    ['/menkyo/koshin/koshin/disaster.html', '令和2年7月豪雨により被災された方へ'],
    ['/menkyo/koshin/koshin/koshin02.html', '運転免許試験場での更新手続'],
  ],
  '/menkyo/koshin/shikko/shikko05.html': [
    ['/menkyo/koshin/shikko/shikko02.html', 'やむを得ない理由があり、失効後6か月以内の手続'],
    ['/menkyo/koshin/shikko/shikko03.html', 'やむを得ない理由がなく、失効後6か月を超えて1年以内の手続'],
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
  ],
  '/menkyo/koshu/koshu/online.html': [
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
    ['/menkyo/koshu/kyoshujo/kyoshu00.html', '自動車教習所'],
    ['/menkyo/oshirase/individual_number.html', 'マイナンバーカードと運転免許証の一体化について'],
  ],
  '/menkyo/oshirase/fee.html': [
    ['/menkyo/koshin/web.html', '運転免許更新手続の完全予約制について'],
    ['/menkyo/oshirase/individual_number.html', 'マイナンバーカードと運転免許証の一体化について'],
    ['/menkyo/koshin/koshin/koshin02_2.html', '申請用写真及び持参写真のご案内'],
  ],
  '/kotsu/jikoboshi/bicycle/menu/bicycle_quiz.html': [
    ['/kotsu/jikoboshi/bicycle/menu/leaflet.html', '自転車交通安全教育用リーフレット'],
    ['/kotsu/jikoboshi/bicycle/menu/helmet.html', '自転車用ヘルメットの着用'],
    ['/kotsu/jikoboshi/bicycle/menu/nav_route.html', '自転車ナビルート'],
  ],
  '/kotsu/jikoboshi/electric_mobility/pedal.html': [
    [
      '/kotsu/jikoboshi/electric_mobility/electric_kickboard.html',
      '特定小型原動機付自転車に関する交通ルール等について',
    ],
    ['/sodan/madoguchi/sogo.html', '相談ホットラインのご案内'],
    ['/kotsu/jikoboshi/bicycle/cycle_kaisei.html', '自転車の交通反則通告制度（青切符）の導入'],
  ],
  '/kotsu/torishimari/ihan/nagare.html': [
    ['/kotsu/torishimari/ihan/nofu.html', '放置違反金の納付先'],
    ['/kotsu/torishimari/ihan/shaken.html', '車検拒否制度'],
    ['/kotsu/torishimari/ihan/hochi.html', '東京都内全域で駐車監視員が活動中！！'],
  ],
  '/kotsu/torishimari/ihan/hansoku.html': [
    ['/kotsu/torishimari/ihan/nofu.html', '放置違反金の納付先'],
    ['/kotsu/torishimari/ihan/hochi.html', '東京都内全域で駐車監視員が活動中！！'],
    ['/kotsu/torishimari/ihan/nagare.html', '放置駐車違反に対する責任追及の流れ'],
  ],
  '/tetsuzuki/kotsu/seigengai/seigengai_sekisai.html': [
    ['/sodan/nettrouble/jirei/cryptocurrency_fraud.html', '暗号資産（仮想通貨）の投資詐欺に注意'],
    ['/tetsuzuki/kotsu/shinsei_jikosyomei.html', '交通事故証明書及び運転経歴に係る証明書の申請手続について'],
    ['/tetsuzuki/kotsu/stroller_jimu.html', '原動機を用いる乳母車に係る確認申請手続'],
  ],
  '/tetsuzuki/kotsu/chusha_kanshiin/shikaku.html': [
    ['/tetsuzuki/kotsu/daiko_menu/daiko_gaiyo.html', '概要'],
    ['/tetsuzuki/kotsu/daiko_menu/fail.html', '欠格要件'],
    ['/tetsuzuki/kotsu/daiko_menu/junshu.html', '遵守事項'],
  ],
  '/kotsu/torishimari/ihan/hochi.html': [
    ['/kotsu/torishimari/ihan/nagare.html', '放置駐車違反に対する責任追及の流れ'],
    ['/kotsu/torishimari/ihan/nofu.html', '放置違反金の納付先'],
    ['/kotsu/torishimari/ihan/shaken.html', '車検拒否制度'],
  ],
  '/kotsu/torishimari/tetsuzuki/tsukoku.html': [
    ['/menkyo/torishimari/tetsuzuki/hansoku.html', '反則行為の種別及び反則金一覧表'],
    ['/menkyo/torishimari/tetsuzuki/shoritetsuzuki.html', '交通違反で取締りを受けた後の手続き'],
    ['/menkyo/torishimari/tetsuzuki/nofu.html', '反則金の納付'],
  ],
  '/kotsu/hairyo/korei_chusha.html': [
    ['/kotsu/hairyo/pollution.html', '交通公害低減システムの試験的運用について'],
    ['/kotsu/jikoboshi/bicycle/menu/navimark.html', '自転車ナビマーク・自転車ナビライン'],
    ['/kotsu/iken_yobo/notice.html', 'お知らせ'],
  ],
  '/menkyo/torishimari/tetsuzuki/nofu.html': [
    ['/menkyo/torishimari/tetsuzuki/shoritetsuzuki.html', '交通違反で取締りを受けた後の手続き'],
    ['/menkyo/torishimari/tetsuzuki/sumida_b.html', '墨田分室'],
    ['/menkyo/torishimari/tetsuzuki/tachikawa_c.html', '立川通告センター案内図'],
  ],
}
const header =
  '<div class="lorecommend lobgbox">\n<h2><span class="lobox_img">このページを見ている人はこんなページも見ています</span></h2>\n<ul>\n'
const footer = '</ul>\n</div>'
const item = /^<li class="pagelinkin"><a href="\/(?!\/)[a-zA-Z_0-9\/-]+\.html"> [^<>\r\n]{1,180}<\/a><\/li>$/
export function restorePoliceLinks(url: string, bytes: Buffer): Fingerprint | undefined {
  if (!url.startsWith(host + '/')) return
  const path = url.slice(host.length)
  if (!Object.hasOwn(original, path)) return
  const html = bytes.toString('utf8')
  if (!Buffer.from(html).equals(bytes)) return
  const prefix = html.indexOf(header)
  if (prefix < 0 || prefix !== html.lastIndexOf(header)) return
  const start = prefix + header.length,
    end = html.indexOf(footer, start)
  if (end < 0) return
  const lines = html.slice(start, end).split('\n')
  if (lines.pop() !== '' || lines.length !== 3 || !lines.every((s) => item.test(s))) return
  const saved = original[path]
    .map(([p, label]) => '<li class="pagelinkin"><a href="' + p + '"> ' + label + '</a></li>\n')
    .join('')
  const restored = Buffer.from(html.slice(0, start) + saved + html.slice(end))
  if (restored.equals(bytes)) return
  return { bytes: restored.length, sha256: createHash('sha256').update(restored).digest('hex') }
}
