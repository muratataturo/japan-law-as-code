// Distinguish the age ceiling, annual allowance and purpose. Keep triggers in the order asked.
export function nursingPurposes(text: string) {
  const active = /看護等?休暇/.test(text)
  const tail = text
    .split(/看護等?休暇/)
    .slice(1)
    .map((s) => s.split(/[。?]|(?:児童手当|介護休暇|介護休業|育児休業|育休|有給休暇|年休)/)[0].slice(0, 38))
    .join('。')
  const count =
    tail.match(/日数|何日|残り|残日|あと何日|日取|日使/)?.[0] ||
    text.match(/(?:何日|残り|日数).{0,5}看護等?休暇/)?.[0]
  const age =
    tail.match(/何歳|何年生|年齢|対象学年|いつまで/)?.[0] ||
    text.match(/(?:何歳|何年生|何学年).{0,9}看護等?休暇/)?.[0] ||
    (!count ? text.match(/(?:小学|小学校|小)[1-6一二三四五六]年生.{0,12}看護等?休暇/)?.[0] : undefined)
  const direct = tail.match(/理由|事由|休めるか|取れるか|対象か|対象の行事|認められるか|行けるか/)?.[0]
  const event = text.match(
    /学級閉鎖|学校閉鎖|臨時休校|休校|出席停止|予防接種|ワクチン|健康診断|健診|入学式|入園式|卒園式|運動会|授業参観|けが|怪我|病気|発熱/,
  )?.[0]
  const reason = direct || (!count && !age) ? (event ?? direct) : undefined
  return { active, age, count, reason }
}
