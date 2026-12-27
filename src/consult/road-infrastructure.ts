import type { Guidance } from './guides.ts'

// The screen reveals one route at a time. The receipt contains all of them,
// including the fallback. No street address or location lookup is needed.
export const roadOffices = [
  {
    label: '分からない',
    detail:
      '道路の種類や管理区間が分からないときは、現地の市区町村に道路名や目印を伝え、担当を確認してください。',
  },
  {
    label: '国道',
    detail:
      '国道の指定区間は国が管理し、国道事務所が窓口です。それ以外の区間は原則、都道府県か政令指定都市の土木事務所などに相談できます。',
  },
  {
    label: '都道府県道',
    detail:
      '都道府県道は原則、都道府県の土木事務所などへ。政令指定都市の区域内では、原則としてその市の担当窓口に相談できます。',
  },
  { label: '市町村道', detail: '市町村道は原則、その市町村の道路担当課や土木事務所に相談できます。' },
]
export function initialOffice(text: string): number {
  const q = text.normalize('NFKC').replace(/\s+/g, '')
  if (/高速|有料道路|私道|私有地|自動車専用|かどうか|か分から|かわから|か不明|ではな|じゃな|でなく/.test(q))
    return 0
  const matches = [
    /国道/.test(q),
    /都道府県道|都道(?:\d|の|を|に|は|と|で|が|$)|(?<![都])府道|県道|北海道道|(?<![国自])道道\d/.test(q),
    /市町村道|市道|町道|村道/.test(q),
  ]
  return matches.filter(Boolean).length === 1 ? matches.indexOf(true) + 1 : 0
}
export const officeNote = '場所を添えて道路管理者へ。'
export const managementRefs = ['roadlaw.13.1', 'roadlaw.15.1', 'roadlaw.16.1', 'roadlaw.17.1', 'roadlaw.42.1']

export const roadInfrastructure = {
  'road-circle': {
    title: '環状交差点は右回り。入る前に徐行します',
    answer:
      '標識などで右回りの通行が指定された環状の交差点です。進入時は徐行し、中を走る車両等の進行を妨げてはいけません。横断中の歩行者や進入する車両にも特に注意します。',
    limit:
      '車両はあらかじめできる限り左端に寄り、交差点の側端に沿って徐行します。通行部分の指定があれば従います。駅前のロータリーなど、形だけで判断しないでください。',
    refs: ['traffic.4.3', 'traffic.35_2', 'traffic.37_2'],
    sources: ['roadCircle', 'driversCircle'],
  },
  'road-school': {
    title: '通学路は合同点検で危険な箇所を確認します',
    answer:
      '通学路や未就学児の移動経路では、関係機関が連携して危険な箇所を点検し、安全対策とその見直しを進めています。個別の箇所の改善は、場所と危険な場面を道路管理者に伝えてください。',
    limit: '点検や整備の時期は地域ごとに異なります。信号機や交通規制は警察に相談してください。',
    refs: ['traffic.4.1'],
    sources: ['roadSchool', 'roadConsult', 'roadRules'],
  },
  'road-zone': {
    title: '生活道路では速度規制に加え、道路の形でも減速を促します',
    answer:
      '「ゾーン30プラス」は、時速30kmの区域規制と、路面を盛り上げるハンプや道幅を絞る狭さくなどを組み合わせる対策です。警察と道路管理者が連携します。',
    limit:
      '地域の安全対策の説明です。目の前の道路の最高速度は、標識や標示、道路の構造などを確認してください。',
    refs: ['traffic.4.1'],
    sources: ['roadZone'],
  },
  'road-quiet': {
    title: '道路の騒音には低騒音舗装や遮音壁などの対策があります',
    answer:
      '道路管理者は、自治体の騒音測定の結果などを踏まえ、沿道の状況に応じて舗装の改良や遮音壁、環境施設帯の整備を検討します。',
    limit: '設置は個別の検討が必要です。遮音壁では日当たりや車の出入りへの影響も考慮されます。',
    refs: [],
    sources: ['roadQuiet', 'roadNoise'],
  },
  'road-rural': {
    title: '公図の赤道は、譲与を受けた市町村が管理します',
    answer:
      '里道を示す赤道や青水路などの法定外公共物は、国から譲与された後は市町村が所有し、財産と機能の両方を管理します。まず現地の市町村に、該当する土地の譲与の有無を確認してください。',
    limit: '公図の色だけでは現在の所有者、境界や通行の権利は確定できません。',
    refs: [],
    sources: ['roadRural'],
  },
  'road-checks': {
    title: '道路の橋やトンネルは原則5年に1回の定期点検があります',
    answer:
      '道路管理者が、近くからの目視などで損傷や異常を調べ、健全性を診断します。トンネルでは打音なども使って補修の必要性を確かめます。',
    limit:
      '道路法42条は維持・修繕と点検基準の根拠です。点検の頻度や方法は国土交通省の資料を参照してください。個々の施設の安全を保証するものではありません。',
    refs: ['roadlaw.42'],
    sources: ['roadChecks', 'roadTunnel'],
  },
  'road-station': {
    title: '道の駅への要望は管理団体へ。出品は販売先の駅へ',
    answer:
      '設備や利用ルールの要望は、道の駅を管理する自治体などに伝えます。商品を販売したい場合は、希望する道の駅に直接問い合わせてください。',
    limit: '施設の利用条件は駅によって異なります。出店の可否や別途必要な許可はここでは確定できません。',
    refs: [],
    sources: ['roadStation', 'roadShop'],
  },
  'road-barrier': {
    title: '「開かずの踏切」はピークの1時間に40分以上遮断される踏切です',
    answer:
      '国土交通省が踏切対策で使っている目安です。最も混み合う時間帯の1時間に、遮断されている時間を合計してみます。',
    limit: '1回の遮断が40分間続くという意味ではありません。個々の踏切の最新の状況は取得していません。',
    refs: [],
    sources: ['roadBarrier'],
  },
  'road-special': {
    title: '重さ指定道路と高さ指定道路は、緩和される条件が違います',
    answer:
      '重さ指定道路では車両の軸距や長さなどに応じて総重量の一般的な制限値が最大25トンに、高さ指定道路では高さの制限値が4.1mになります。',
    limit:
      '車両や区間により条件が異なります。この数値だけで積載できる量や通行の可否、許可の要否は判断できません。',
    refs: [],
    sources: ['roadSpecial'],
  },
} satisfies Record<string, Guidance>

type InfoKey = keyof typeof roadInfrastructure
export function infrastructureAnswers(part: string, add: (id: InfoKey) => unknown) {
  if (/ラウンドアバウト|環状交差点/.test(part) && !/工事費|廃止|導入件数|賠償|信号[の機]故障|歌詞/.test(part))
    add('road-circle')
  if (
    /通学路|園児の移動経路|通園路|未就学児の移動経路/.test(part) &&
    /安全対策|合同点検|危険箇所|安全確保|点検の取組/.test(part)
  )
    add('road-school')
  if (
    /ゾーン30(?:プラス|\+)|(?:生活道路|住宅街|通学路).{0,35}(?:ハンプ|狭さく|狭窄|速度抑制|(?:速度|スピード).{0,9}(?:下げ|抑え|落とさせ|防止|対策))/.test(
      part,
    )
  )
    add('road-zone')
  if (
    /(?:道路|国道|県道|市道|車道|沿道|自動車).{0,22}(?:騒音対策|騒音.{0,14}(?:減ら|低減|防止|軽減|対策)|低騒音舗装|遮音壁)/.test(
      part,
    ) &&
    !/賠償|違法改造|工事の騒音/.test(part)
  )
    add('road-quiet')
  if (
    /法定外公共物|青水路|里道|(?:公図|土地|里道|道路).{0,12}赤道|赤道.{0,12}(?:里道|公図)/.test(part) &&
    /管理|譲与|所有者|相談|窓口|どこに/.test(part) &&
    !/私道|天体|赤道儀/.test(part)
  )
    add('road-rural')
  if (
    /(?:道路橋|トンネル|橋りょう|橋梁|橋の|橋は|橋や|橋と|橋を)/.test(part) &&
    /(?:定期)?点検|健全性診断/.test(part) &&
    !/鉄道|線路|地下鉄|水道管|配管|トンネル効果|工事中|資格試験/.test(part)
  )
    add('road-checks')
  if (
    /道の駅/.test(part) &&
    /出品|出店|出荷|販売した|売りた|要望|苦情|改善.{0,6}(?:希望|相談)|管理者|問い合わせ先|相談先/.test(
      part,
    ) &&
    !/鉄道の駅|事故|落とし物|消費税|免許|食品衛生/.test(part)
  )
    add('road-station')
  if (/開かずの踏切|あかずの踏切/.test(part) && /とは|何分|基準|定義|どういう|どんな|意味/.test(part))
    add('road-barrier')
  if (
    /(?:重さ|高さ)指定道路/.test(part) &&
    /とは|制限値|上限|違い|意味|何[トメ]|基準|どんな|一般的/.test(part)
  )
    add('road-special')
}
