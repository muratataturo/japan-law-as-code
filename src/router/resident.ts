// An annual assessment, a yearly salary and an instalment are distinct amounts.
// Identify a calculation only when the question requests a supported outcome.
import { localTaxName as local, moveEvent as move, moveInquiry, leavingPayroll } from './resident-notice.ts'
import { collectionIds, collectionRequests } from './collection.ts'
import { comparePension } from './resident-context.ts'
export const residentIds = new Set([
  'resplace',
  'resbill',
  'respay',
  'respension',
  'resexit',
  ...collectionIds,
])
const owner =
  /納付先|課税(?:先|地|する(?:のは|市|自治体))|納税地|(?:どこ|どちら|どっち|どの|前の市|旧住所|転居前|引っ?越し前|今の市|元の市|転居先).{0,14}(?:支払|払|納め|納付|課税)|(?:払う|納める|支払う|納付(?:先|する)|課税される|かかる).{0,6}(?:どこ|どちら|どっち|どの市|前の市|転居先)/
const ordinary = /普通徴収|自分で納(?:め|付)|本人納付|納付書|[4四](?:回|期)(?:に分|で|分割)|第[1一]期/
const payroll = /給与|給料|会社の天引き|毎月の?天引き|12(?:か月|回)(?:に分|で|分割)/
const pension = /公的年金|年金から|年金の|年金[分天]|年金で|年金特別徴収/
const retire = /退職(?:時|後|月|日|者|を|し|で|する|の場合|のとき|に|、|なら|$)|辞め|やめた|離職|退社|退職と/
const grouped =
  /(?:各期|各月|毎回|毎月|月々|月ごと|月に|ひと月|1回(?:当たり|あたり|分|ごと)|1期(?:当たり|あたり|分)|[1-4]期(?:目)?|1[02]月|[67]月).{0,14}(?:いくら|何円|金額|税額|高い|違う|安い|天引き額)|(?:各期|普通徴収|特別徴収)(?:分|時)?(?:の|ごとの)金額|各期額|月割り?額|月額|分割額|初回(?:だけ|は).{0,6}(?:高|いくら)|(?:端数|月割り?).{0,10}(?:計算|分け|割り|どう|処理)|(?:計算|比較|比べ|内訳).{0,8}(?:各期|月ごと|毎月|月別)|(?:何円|いくら).{0,6}(?:ずつ|づつ)/
const split =
  /(?:[4四]期|[4四]回|12回|12か月|3回).{0,18}(?:いくら|何円|内訳|計算|分割|分け|比較|比べ|振り分け)|(?:年税額|年額).{0,10}[\d万][\d万,千百]*円?.{0,25}(?:分け|計算|何円|いくら|内訳|比較|比べ)/
const lump =
  /一括(?:徴収|で|に|払|納|か|する|され|[？?]|$)|まとめて.{0,5}(?:引|払|天引|徴収|納め)|残(?:額|り).{0,8}(?:天引き|給与から引|徴収)/
const unrelated = /法人(?:住民税|の|市民税)|事業所税|固定資産税|軽自動車税|国外転出時課税|納付相談|納付猶予/
const paperwork =
  /申告先|証明書|申告書|書き方|再発行|発行日|提出先|入手|異動届|問い合わせ|電話番号|用紙|送付先|申請先/
// A bare "what happens to the local tax?" needs a concrete event. We
// confirm a single domestic move or a final payroll before determining it.
const generalChange =
  /(?:どう(?:な|変わ|す)|どうしたら|どうやって(?:納め|払)|納め方|支払(?:い)?方|[都道府県市区町村住]民税(?:について|って|は|を教えて|の扱い)?$)/
const specificGoal =
  /年収|年俸|月給|給与収入|額面|いつ(?:まで|から|届)|なぜ|いくら|税率|税額|何円|計算|控除|減免|督促|払え|未納|通知書|[2二]通|所得|かかる|免除|申告|年金|非課税|給付|扶養|源泉|猶予|納期限|届出|取り消|払った|払済|納付済|支払済|特例|不要|いらな|無関係|関係な|ではな|じゃな|以外|除[いく]|死亡|亡く|相続|給料日/
function overview(line: string, event: RegExp) {
  return (
    event.test(line) &&
    local.test(line) &&
    generalChange.test(line) &&
    !specificGoal.test(line) &&
    !/別件|転勤|単身赴任|家屋敷|退職金|退職所得|退職手当|外国|海外|国外|出国|入国|納税管理人|一時帰国|昨年|去年|一昨年|前年|翌年|来年|今年も/.test(
      line,
    )
  )
}
export function residentRequests(question: string) {
  const hits = new Map<string, string>()
  const input = question.normalize('NFKC').replace(/\s/g, '')
  // A move date or the notice amount often precedes the actual question.
  // Join a neighbouring sentence only for the same subject and a concrete
  // goal. A separate request about a different tax or person stays isolated.
  const lines = input.split(/[。!?\n;]|(?:別件|それから|ところで)(?:で)?/)
  const read = new Set(lines)
  const relocation = moveInquiry(input)
  if (relocation?.kind === 'location') hits.set('resplace', relocation.cue)
  if (leavingPayroll(input)) hits.set('resexit', input.match(retire)?.[0] ?? '退職')
  for (const [i, line] of lines.entries()) {
    const next = lines[i + 1]
    if (!line || !next || !local.test(line + next) || (local.test(line) && local.test(next))) continue
    if (
      /別件|ほかに|ところで|別の人|妻の|夫の|私の親|贈与|相続|所得税|保険料|ローン|固定資産税|自動車税|子ども/.test(
        line + next,
      )
    )
      continue
    if (!input.includes(line + '。' + next) && !input.includes(line + '?' + next)) continue
    const context = local.test(line) ? line : next,
      detail = local.test(line) ? next : line
    if (
      (move.test(detail) && (owner.test(context) || (line === detail && overview(detail + context, move)))) ||
      (retire.test(detail) &&
        (lump.test(context) || (line === detail && overview(detail + '、' + context, retire)))) ||
      (/年税額|普通徴収|特別徴収|天引き|仮徴収|年金から/.test(context) &&
        (grouped.test(detail) || split.test(detail) || /本徴収(?:額|はいくら)/.test(detail))) ||
      (/年税額|普通徴収|特別徴収|天引き|仮徴収/.test(detail) &&
        (grouped.test(context) || split.test(context)))
    )
      read.add(line + '、' + next)
  }
  // A short follow-up can be separated from the subject by its amount.
  const bridge =
    /(?:^|[。!?])((?:個人)?住民税(?:の通知書|について|です)?[。!?](?:通知書の)?年税額(?:は|が|:)?[\d,万千億]+円(?:です)?[。!?])([^。!?;]{1,45})/g
  for (const m of input.matchAll(bridge)) {
    if (/給与|天引き|普通徴収|仮徴収|納付書/.test(m[2])) read.add(m[1] + m[2])
  }
  for (const line of read) {
    if (!local.test(line) || unrelated.test(line) || paperwork.test(line)) continue
    const add = (id: string, link: RegExp) => {
      const hit = line.match(link)?.[0]
      if (!hit || hits.has(id)) return
      const right = line.slice(line.indexOf(hit) + hit.length)
      if (/^(?:は|を|に)?(?:不要|いらな|除[くい]|ではなく|じゃなく|以外|を除|の話ではな)/.test(right)) return
      hits.set(id, hit)
    }
    if (
      move.test(line) &&
      (owner.test(line) || overview(line, move)) &&
      !/二重|両方から|申告(?:する|の|は)|海外|外国|国外|出国|入国|住所不定|単身赴任|家屋敷|納税管理人/.test(
        line,
      )
    )
      add('resplace', move)
    if (
      retire.test(line) &&
      (lump.test(line) || (overview(line, retire) && !move.test(line))) &&
      !/退職(?:金|手当|所得)に(?:かかる|係る)|退職所得の住民税|退職金の住民税/.test(line)
    )
      add('resexit', lump.test(line) ? lump : retire)
    if (
      /できない|できません|督促|差押|引かれない|引かれていない|引かれません|支払えない|納められない|ではなく|じゃなく|天引きされない|保育料|給付金|家賃|返済額|月額の?手取り/.test(
        line,
      )
    )
      continue
    const amount = grouped.test(line) || split.test(line)
    const ordinaryGoal = ordinary.test(line)
    const payrollGoal = payroll.test(line)
    const pensionGoal = pension.test(line)
    if (
      amount &&
      ordinaryGoal &&
      (!/滞納|延滞|分納|払えない|払えません|困難|期限|納期限/.test(line) || /各期額|第1期の金額/.test(line))
    )
      add('resbill', ordinary)
    if (
      payrollGoal &&
      (amount || /6月(?:分)?(?:の|が|は|だけ|に).{0,10}高/.test(line)) &&
      (!ordinaryGoal ||
        /給与(?:天引き|特別徴収|から|で|の特別)|給料(?:から|の天引き)|12回|特別徴収|月割り?額/.test(line)) &&
      (!pensionGoal || /給与(?:から|の)?(?:天引き|特別徴収)|12回/.test(line)) &&
      (!lump.test(line) || /12回|月割り?額|7月以降|(?:天引き|特別徴収).{0,7}月額/.test(line)) &&
      !/賞与|年末調整|源泉徴収税額|手取り月額/.test(line)
    )
      add('respay', payroll)
    if (
      pensionGoal &&
      /仮徴収|本徴収|10月|12月|翌2月|後半3回/.test(line) &&
      (amount ||
        comparePension(line) ||
        /本徴収(?:の?額|.{0,9}(?:いくら|何円|計算|金額))|仮徴収.{0,12}(?:引|除|残額)/.test(line)) &&
      !/介護保険料|国民健康保険料|年金分割|中止|停止/.test(line)
    )
      add('respension', pension)
  }
  if (relocation?.kind === 'duplicates') hits.delete('resplace')
  collectionRequests(input, hits)
  return hits
}

// Preserve independent requests about the annual estimate even when the same
// question also asks where to pay, or how to divide a notification.
export function onlyResidentProcedure(text: string) {
  if (!residentRequests(text).size) return false
  if (/年収|年俸|額面|給与収入/.test(text) && /住民税(?:の)?年額|年額(?:と|や|・|、)毎月/.test(text))
    return false
  return !/(?:年収|年俸|給与収入|額面).{0,23}(?:税金|税額の内訳|手取り|各税|税負担|所得税|税の合計|住民税(?:は|が|を)?(?:いくら|計算|試算|何円))|(?:年収|年俸|給与収入)(?:が|は|の|で)?[\d,万億円]+(?:の場合|なら|の)?(?:それぞれの|各種の)?税|所得税(?:と|や|、)住民税|(?:税金|所得税|手取り).{0,18}年収|(?:住民税|所得税)(?:の年額)?(?:は|が|を)?(?:いくら|計算|試算|何円)(?:ですか|したい|して)?[。!?]/.test(
    text,
  )
}
