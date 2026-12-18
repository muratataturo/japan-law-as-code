import { example as e } from './types.ts'
import type { Source } from './types.ts'

const houses = {
  title: '衆議院｜国会の構成・衆議院と参議院の議員定数等の比較',
  url: 'https://www.shugiin.go.jp/internet/itdb_annai.nsf/html/statics/kokkai/kokkai_kousei.htm',
  note: '公表定数の衆議院465人、参議院248人をそれぞれ総議員数と仮定。出席・賛成は境界を確かめる架空の人数です。',
}
const formerHouse = {
  title: '衆議院調査局｜論究 第13号・総定数の推移',
  url: 'https://www.shugiin.go.jp/internet/itdb_rchome.nsf/html/rchome/Shiryo/2016ron13.pdf/%24File/2016ron13.pdf#page=241',
  note: '2000年の改正後の定数480人を総議員数に採用。出席159人は定足数に1人届かない場合を調べる仮定です。当時の個別の会議の出席実績を示すものではありません。',
}
function vote(title: string, ballots: number, yes: number, threshold: number): Source {
  return {
    title: '衆議院｜第171回国会 本会議 第41号（2009年6月19日）・' + title,
    url: 'https://www.shugiin.go.jp/internet/itdb_kaigirokua.nsf/html/kaigirokua/000117120090619041.htm',
    note:
      '議長発表の投票総数' +
      ballots +
      '票を採決時の出席数として扱い、白票' +
      yes +
      '票を賛成に採用。必要数' +
      threshold +
      '票を発表と比較します。定足数の計算は当時の定数480人を仮定し、欠員・棄権の扱いや手続は検証しません。',
  }
}
const company = {
  title: '裁判所｜平成19年（ヨ）第20081号・株主総会の投票状況（PDF 14頁）',
  url: 'https://www.courts.go.jp/assets/hanrei/hanrei-pdf-34882.pdf#page=14',
}
const changedCompany = {
  ...company,
  note: '第6号議案の行使可能18,533個と出席17,430個を採用。実際には約88.7%が賛成しました。ここでは特則なしの特別決議で、賛成数だけを境界付近の架空の値に置き換えます。',
}
const list = {
  title: '岡山地方法務局｜株主リストの記載例（PDF 2頁）',
  url: 'https://houmukyoku.moj.go.jp/okayama/content/001199749.pdf#page=2',
  note: '総議決権1,200個、記載された上位10名の合計742個を使用。この10名だけが出席し、うち上位2名（300個と200個）だけが賛成と仮定します。決議と議案は仮想で、定款の特則はないものとします。',
}
export const recordExamples = [
  e(
    'quorum',
    'upper-seat',
    '参院の定数で出席83人を試す',
    'table',
    { seats: 248, present: 83 },
    'met',
    { needed: 83, met: 1 },
    houses,
  ),
  e(
    'quorum',
    'former-house',
    '旧定数480人で159人が出席したら',
    'table',
    { seats: 480, present: 159 },
    'unmet',
    { needed: 160, met: 0 },
    formerHouse,
  ),
  e(
    'repass',
    'piracy',
    '海賊対処法案の再可決・467票中335票',
    'case',
    { seats: 480, present: 467, yes: 335 },
    'met',
    { minimum: 160, needed: 312, met: 1 },
    vote('海賊行為の処罰及び海賊行為への対処に関する法律案', 467, 335, 312),
  ),
  e(
    'repass',
    'tax',
    '租税特別措置法改正案の再可決・466票中334票',
    'case',
    { seats: 480, present: 466, yes: 334 },
    'met',
    { minimum: 160, needed: 311, met: 1 },
    vote('租税特別措置法の一部を改正する法律案', 466, 334, 311),
  ),
  e(
    'repass',
    'pension',
    '国民年金法等に関する再可決・464票中333票',
    'case',
    { seats: 480, present: 464, yes: 333 },
    'met',
    { minimum: 160, needed: 310, met: 1 },
    vote('国民年金法等の一部を改正する法律等の一部を改正する法律案', 464, 333, 310),
  ),
  e(
    'amendment',
    'lower-short',
    '衆院309人、参院248人が賛成したら',
    'table',
    { lower: 465, lowerYes: 309, upper: 248, upperYes: 248 },
    'unmet',
    { lowerMin: 310, upperMin: 166, met: 0 },
    houses,
  ),
  e(
    'amendment',
    'lower-pass',
    '衆院310人、参院248人が賛成したら',
    'table',
    { lower: 465, lowerYes: 310, upper: 248, upperYes: 248 },
    'met',
    { lowerMin: 310, upperMin: 166, met: 1 },
    houses,
  ),
  e(
    'stock',
    'reported',
    '賛成は約88.7%と記載、正確な個数は不明',
    'case',
    { kind: 'special', total: 18533, attending: 17430, applicability: 'standard' },
    'missing',
    {},
    {
      ...company,
      note: '定款変更議案の総議決権と出席分を使用。決定文には約88.7%の賛成で可決とあります。原則の個数計算だけを試し、概数から賛成の正確な個数を作らず空欄にしています。',
    },
  ),
  e(
    'stock',
    'close',
    '出席17,430個で賛成を11,619個と仮定',
    'case',
    { kind: 'special', total: 18533, attending: 17430, votes: 11619, applicability: 'standard' },
    'unmet',
    { minimum: 9267, needed: 11620, met: 0 },
    changedCompany,
  ),
  e(
    'stock',
    'close-pass',
    '出席17,430個で賛成を11,620個と仮定',
    'case',
    { kind: 'special', total: 18533, attending: 17430, votes: 11620, applicability: 'standard' },
    'met',
    { minimum: 9267, needed: 11620, met: 1 },
    changedCompany,
  ),
  e(
    'stock',
    'listed',
    '株主リスト上位10名が出席、上位2名だけが賛成',
    'table',
    { kind: 'special', total: 1200, attending: 742, votes: 500, applicability: 'standard' },
    'met',
    { minimum: 601, needed: 495, met: 1 },
    list,
  ),
]
