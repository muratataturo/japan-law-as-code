import {
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  Calculator,
  BriefcaseBusiness,
  HandHeart,
  Timer,
  Scale,
  ArrowLeftRight,
  BookOpen,
  Banknote,
  Bike,
  CarFront,
  ChevronDown,
  Clock3,
  Landmark,
  Gift,
  PackageOpen,
  ListFilter,
  LockKeyhole,
  Wallet,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { rules } from '../../src/registry.ts'
import { ConversationArt } from './art.tsx'

const samples = [
  { title: '年収と税金の内訳', text: '年収5,000万円。税金をそれぞれ教えて', icon: Calculator, tone: 'teal' },
  {
    title: '時給・休憩・有給',
    text: '時給と休憩、有給をまとめて確認したい',
    icon: BriefcaseBusiness,
    tone: 'clay',
  },
  { title: '休憩時間', text: '実働8時間1分。休憩は足りる？', icon: Clock3, tone: 'pine' },

  {
    title: 'クーリング・オフ',
    text: '訪問販売でクーリングオフできる？',
    icon: CalendarDays,
    tone: 'berry',
  },
]
const moreSamples = [
  { title: '民法の条文を比べる', text: '民法第709条と第710条の条文を見せて', icon: BookOpen, tone: 'pine' },
  { title: '道路交通法の条文', text: '道路交通法第71条の3第3項を読みたい', icon: CarFront, tone: 'teal' },
  {
    title: '育休と給付の最終日',
    text: '2026年4月1日生まれです。育休の最終日と育児休業給付の対象最終日を教えて',
    icon: CalendarDays,
    tone: 'pine',
  },
  {
    title: '産後パパ育休の給付',
    text: '産後パパ育休の給付と上乗せはいくら？賃金日額1万円です',
    icon: HandHeart,
    tone: 'berry',
  },
  {
    title: '就学と看護休暇',
    text: '2017年4月2日生まれ。小学校の入学年度と子の看護休暇がいつまで使えるか知りたい',
    icon: CalendarDays,
    tone: 'pine',
  },
  {
    title: '育児と残業・夜勤',
    text: '育児の残業免除と時間外労働の上限、それに深夜業の制限も教えて',
    icon: Clock3,
    tone: 'berry',
  },
  {
    title: '死亡保険金と退職金',
    text: '父が他界。法定相続人は3人、死亡保険金は2000万円、死亡退職金は3000万円。非課税の枠をそれぞれ教えて',
    icon: Wallet,
    tone: 'teal',
  },
  {
    title: '相続と手続きの期限',
    text: '父が亡くなりました。何をいつまでにする？',
    icon: Scale,
    tone: 'pine',
  },
  {
    title: '引っ越しと登記',
    text: '市外へ引っ越し。転出届、転入届、住所変更登記の期限は？',
    icon: CalendarDays,
    tone: 'teal',
  },
  {
    title: '出生届と児童手当',
    text: '子どもが生まれました。出生届と児童手当の申請期限を教えて',
    icon: CalendarDays,
    tone: 'berry',
  },
  {
    title: '出産の一時金と手当金',
    text: '出産育児一時金と出産手当金の違いとそれぞれの金額を知りたい',
    icon: HandHeart,
    tone: 'pine',
  },
  {
    title: '退職後の医療保険',
    text: '退職後に任意継続する期限と国保へ切り替える期限の違いは？',
    icon: ArrowLeftRight,
    tone: 'teal',
  },
  {
    title: '児童手当ときょうだい',
    text: '児童手当は何歳までもらえる？第3子の加算と月額は？',
    icon: Wallet,
    tone: 'clay',
  },
  {
    title: '残業時間と割増率',
    text: '時間外労働の上限、休日労働込みの上限、深夜の割増率を比べたい',
    icon: Timer,
    tone: 'teal',
  },
  {
    title: '介護休暇と介護休業',
    text: '介護休暇と介護休業はどう違う？',
    icon: HandHeart,
    tone: 'berry',
  },
  {
    title: '国民年金の月額と期限',
    text: '2026年11月分の国民年金の保険料と納付期限を教えて',
    icon: Wallet,
    tone: 'teal',
  },
  {
    title: '失業手当の条件と日数',
    text: '失業手当の受給条件と待期期間と給付日数は？',
    icon: BriefcaseBusiness,
    tone: 'clay',
  },
  {
    title: '自転車のルール',
    text: '自転車の歩道通行とヘルメット、青切符は何歳から？',
    icon: Bike,
    tone: 'teal',
  },
  {
    title: '駐車と停車の違い',
    text: '交差点と消火栓の近くは何mまで駐車禁止？駐車と停車の違いは？',
    icon: CarFront,
    tone: 'clay',
  },
  {
    title: '年収による税金の違い',
    text: '年収500万円と700万円で税金はいくら変わる？',
    icon: ArrowLeftRight,
    tone: 'legal',
  },
  { title: '贈与税と相続税の違い', text: '贈与税と相続税はどう違う？', icon: Gift, tone: 'gift' },
  {
    title: '通販の返品',
    text: 'クーリングオフと返品はどう違う？通販でも使える？',
    icon: PackageOpen,
    tone: 'returns',
  },
  {
    title: '相続分・基礎控除・相続税',
    text: '遺産の分け方と基礎控除、相続税の総額は？',
    icon: Scale,
    tone: 'inherit',
  },
  {
    title: '利息と遅延損害金',
    text: '元本50万円、年利18%、遅延損害金は年26%。上限は？',
    icon: Banknote,
    tone: 'loan',
  },
  {
    title: '審査請求と取消訴訟',
    text: '審査請求と取消訴訟の期限を比べたい',
    icon: ArrowLeftRight,
    tone: 'legal',
  },
  {
    title: '有給と年5日の取得義務',
    text: '有給の付与日数と年5日取得の義務は？',
    icon: CalendarDays,
    tone: 'paid',
  },
  { title: '最低賃金', text: '東京で時給1,200円。最低賃金を満たす？', icon: Wallet, tone: 'umber' },
  { title: '所得税', text: '課税所得が500万円。所得税はいくら？', icon: Landmark, tone: 'blue' },
]
export function Welcome({
  question,
  edit,
  submit,
  pick,
}: {
  question: string
  edit: (s: string) => void
  submit: (s: string) => void
  pick: () => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [error, setError] = useState(false)
  const [more, setMore] = useState(false)
  const ready = question.trim().length > 0 && question.length <= 300
  function send() {
    if (!ready) {
      setError(true)
      ref.current?.focus()
      return
    }
    submit(question.trim())
  }
  return (
    <div className="ask-home">
      <ConversationArt />
      <h1>
        どんなことが<span>気になりますか？</span>
      </h1>
      <p className="ask-welcome">
        いくつかのことをまとめて聞けます。<span>足りない条件は一つずつお聞きします。</span>
      </p>
      <form
        className="ask-compose"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <textarea
          id="consult-input"
          rows={2}
          ref={ref}
          value={question}
          autoComplete="off"
          spellCheck={false}
          aria-label="相談したいこと"
          aria-invalid={error || undefined}
          aria-describedby="ask-privacy"
          placeholder="例　年収5,000万円の所得税と住民税は？"
          onChange={(e) => {
            setError(false)
            edit(e.target.value)
          }}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing &&
              e.nativeEvent.keyCode !== 229
            ) {
              e.preventDefault()
              send()
            }
          }}
        />
        <div className="ask-compose-bottom">
          {error ? (
            <span id="ask-privacy" role="alert" className="ask-warning">
              {question.length > 300 ? '質問は300文字以内にしてください。' : '質問を入力してください。'}
            </span>
          ) : (
            <span id="ask-privacy">
              <LockKeyhole size={14} />
              個人情報は入力しないでください
            </span>
          )}
          <div>
            {question.length >= 240 && <small>{question.length}/300</small>}
            <button className="button primary" type="submit">
              質問する
              <ArrowUp size={17} />
            </button>
          </div>
        </div>
      </form>
      <div className="ask-sample-title">
        <h2>質問例から試す</h2>
        <button
          type="button"
          className="plain"
          onClick={() => {
            if (question.length > 300) send()
            else pick()
          }}
        >
          <ListFilter size={16} />
          {rules.length + 1}のテーマから選ぶ
        </button>
      </div>
      <div className="ask-samples" id="ask-samples">
        {(more ? [...samples, ...moreSamples] : samples).map(({ icon: Icon, title, text, tone }) => (
          <button key={title} onClick={() => submit(text)} className={'sample-' + tone}>
            <i>
              <Icon size={19} />
            </i>
            <span>
              <b>{title}</b>
              {text}
            </span>
            <ArrowUpRight size={17} />
          </button>
        ))}
      </div>
      <button
        className="plain more-samples"
        aria-controls="ask-samples"
        aria-expanded={more}
        type="button"
        onClick={() => setMore(!more)}
      >
        {more ? '質問例を折りたたむ' : 'ほかの質問例を見る'}
        <ChevronDown size={15} />
      </button>
      {more && (
        <a href="#results/compound" className="all-consult-examples text-link">
          質問例を分野別に探す
          <ArrowUpRight size={15} />
        </a>
      )}
      <p className="ask-local">
        入力はこのブラウザで処理します。相談文は保存されません。{' '}
        <a className="text-link" href="#laws/find">
          質問から条文を探す
          <ArrowUpRight size={14} />
        </a>{' '}
        <a className="text-link" href="#results/consult">
          相談の検査記録
          <ArrowUpRight size={14} />
        </a>{' '}
        <a className="text-link" href="#results/unknown/eighth-confirm">
          初見の質問での評価
          <ArrowUpRight size={14} />
        </a>
      </p>
    </div>
  )
}
