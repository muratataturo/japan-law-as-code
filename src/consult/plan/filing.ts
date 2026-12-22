import { taxList } from '../../router/tax-list.ts'
import { filingIds } from '../../router/filing.ts'

export function filingChoices(question: string) {
  const q = question.normalize('NFKC').replace(/[\s。、?!]/g, '')
  if (
    question.length > 300 ||
    !/^(?:(?:今年|2026年|令和8年)(?:分|の|分の)?)?(?:所得税(?:の)?)?(?:確定)?申告(?:は|を|が|って|ってどういう人に)?(?:必要(?:なの|でしょう|です|だろう)?|しなくて(?:も)?(いい|大丈夫)|しないと(?:いけない|だめ)|しなきゃ(?:だめ)?|すべき|しないでいい|不要(?:です)?|いる|要る|いります|いらない)(?:の|か|かな|か教えて(?:ください)?|か知りたい)?$/.test(
      q,
    )
  )
    return
  return {
    kind: 'choose' as const,
    question,
    matches: (/確定|所得税/.test(q)
      ? ['payfile', 'pensionfile']
      : ['payfile', 'pensionfile', 'townfile']
    ).map((id) => ({ id, score: 0, direct: false, terms: [] })),
    notices: [
      'どの収入の申告ですか？ 給与と公的年金では申告を省ける条件が違います。事業所得などは個別に確認してください。',
    ],
  }
}

export function filingScope(s: string, topics: Map<string, string>, withheld: string[], notices: string[]) {
  const drop = (id: string) => {
    if (topics.delete(id)) withheld.push(id)
  }
  const list = taxList(s)
  // A clause of its own may have lost the salary in an earlier sentence.
  if (list?.nationalOnly) drop('townfile')
  const picked = [...topics.keys()].filter((id) => filingIds.has(id))
  // Tax names used to identify a return are not an amount request.
  const amount =
    /各税|諸税|手取|課税所得|税(?:金|額|率|負担|引き?後|の内訳|の計算)|負担率|何税|何が引かれ|税.{0,8}(?:いくら|何円|内訳|試算|計算して|どのくらい|どれくらい)|(?:所得税|住民税|復興税|森林環境税)(?:[とや、・])(?:所得税|住民税|復興税|森林環境税)(?!の?(?:確定)?申告|を申告|の届出)/.test(
      s,
    )
  if (!picked.length && !/確定申告|所得税の?申告|年末調整/.test(s)) return
  if (!amount && !list) {
    drop('salary')
    drop('income')
  }
  if (!picked.length) return
  const different =
    /(?:19\d\d|20(?!26)\d\d)年(?:分|中|の|度|に|は|で|が|[。、?]|$)|令和(?!0?8年|八年)(?:[元0-9一二三四五六七八九十]+)年|平成\d+年|(?:来年|去年|昨年|一昨年)(?:分|の|は|に|中)|過年度/.test(
      s,
    )
  if (different && picked.some((id) => id !== 'fileday')) {
    for (const id of picked) if (id !== 'fileday') drop(id)
    notices.push(
      '給与・公的年金の申告不要制度、住民税申告、年末調整、寄附の特例、副業の所得は2026年中の収入や寄附を対象にしています。別の年の条件は確認できません。',
    )
  }
  if (
    topics.has('fileday') &&
    /(?:19\d\d|20(?!2[2-6])\d\d)年分|令和(?!0?[4-8]年|[四五六七八]年)(?:[元0-9一二三四五六七八九十]+)年分|平成\d+年分/.test(
      s,
    )
  ) {
    drop('fileday')
    notices.push('所得税の通常の申告期間を確認できるのは2022〜2026年分です。')
  }
}
