// Public navigation only. Do not put the question, inferred facts or a search term in the URL.
import { medicalGuides as g } from '../rules/medical.ts'
const sources = [
  {
    id: 'child',
    owner: 'こども家庭庁',
    title: '児童手当のよくある質問',
    url: g.childFAQ.url,
    match: /児童手当/,
  },
  {
    id: 'injury',
    owner: '協会けんぽ',
    title: '傷病手当金の条件と手続き',
    url: g.sick.url,
    match: /(?<!雇用保険の)傷病手当金/,
  },
  {
    id: 'maternity',
    owner: '協会けんぽ',
    title: '出産手当金の条件と手続き',
    url: g.maternity.url,
    match: /出産手当金|産休手当/,
  },
  {
    id: 'birth',
    owner: '協会けんぽ',
    title: '出産育児一時金と受け取り方',
    url: g.birth.url,
    match: /出産(?:育児)?一時金/,
  },
  { id: 'extend', owner: '協会けんぽ', title: '退職後の任意継続', url: g.extend.url, match: /任意継続/ },
  {
    id: 'nhi',
    owner: '厚生労働省',
    title: '国民健康保険の加入・脱退手続き',
    url: g.nhi.url,
    match: /国民健康保険|国保/,
  },
  {
    id: 'marriage',
    owner: '日本年金機構',
    title: '年金に加入している方が結婚したときの手続き',
    url: 'https://www.nenkin.go.jp/service/kokunen/kanyu/20120325.html',
    match: /(?=.*(?:結婚|婚姻))(?=.*(?:年金|第3号|第３号))/,
  },
  {
    id: 'pension',
    owner: '日本年金機構',
    title: '年金に加入するときの案内',
    url: 'https://www.nenkin.go.jp/service/mokutekibetsu/kojin/kanyu/index.html',
    match: /(?:国民|厚生)年金.{0,8}(?:加入|転職|退職|手続|免除)|年金保険料/,
  },
  {
    id: 'labor',
    owner: '厚生労働省',
    title: '総合労働相談コーナー',
    url: 'https://www.mhlw.go.jp/general/seido/chihou/kaiketu/soudan.html',
    match:
      /労働|賃金|有給|年休|失業|休憩|解雇|雇止|雇い止|雇用|パワハラ|セクハラ|残業|退職|休業|解雇予告|産休|育休/,
  },
  {
    id: 'tax',
    owner: '国税庁',
    title: 'タックスアンサーで税の質問を探す',
    url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/index2.htm',
    match:
      /贈与税|所得税|相続税|給与所得|源泉徴収|消費税|年末調整|法人税|確定申告|印紙税|譲渡所得|住宅ローン控除/,
  },
  {
    id: 'registration',
    owner: '法務局',
    title: '登記申請のよくある質問',
    url: 'https://houmukyoku.moj.go.jp/homu/page_000001_00057.html',
    match: /不動産登記|相続登記|所有権移転|登記申請|登記簿|登記事項/,
  },
  {
    id: 'consumer',
    owner: '消費者庁',
    title: '消費者ホットライン',
    url: 'https://www.caa.go.jp/policies/policy/local_cooperation/local_consumer_administration/hotline/',
    match:
      /消費者|クーリング|契約解除|悪質商法|解約|キャンセル|訪問販売|通販|通信販売|定期購入|返品|買い物|請求トラブル/,
  },
  {
    id: 'bicycle',
    owner: '警察庁',
    title: '自転車の交通ルール',
    url: 'https://www.npa.go.jp/bureau/traffic/bicycle/portal/rule.html',
    match: /自転車|サイクリング|自転車道|チャリ/,
  },
]
export function directoryFor(text: string) {
  if (!text.trim() || text.length > 300) return []
  const plain = text.normalize('NFKC').replace(/\s/g, '')
  const owners = new Set<string>()
  return sources
    .filter((row) => {
      if (owners.has(row.owner) || !row.match.test(plain)) return false
      owners.add(row.owner)
      return true
    })
    .slice(0, 2)
    .map(({ id, owner, title, url }) => ({ id, owner, title, url }))
}
