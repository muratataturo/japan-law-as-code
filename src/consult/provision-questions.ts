// A provision number can be a reference to read or the subject of a question.
// Do not use the presence of "違反" or a family relationship alone to decide.
export const workloadArticle =
  /(?:労働基準法|労基法)の?(?:第?(?:36|三十六)条第?[1-5一二三四五]項(?:(?!法|令|規則|条例|[。!?;]).){0,36}(?:及び|並びに|[とや、,・])(?:そして)?同法の?)?第?(?:36|三十六)条第?(?:6|六)項(?!第?[1一]号)/
export const workloadGoal =
  /違反(?:に(?:な|当た|あた)|とな|する|の?例|の?事例|ですか|かどうか|[?。]|$)|(?:どんな|どのような|どの|どういう|いつ|何時間).{0,15}違反|超え(?:る|た)|上限(?:の?時間|は|を)|何時間|100時間|80時間|複数月平均|(?:適用|計算)(?:例|の例|して)/
export const taxPeople = /相続税(?:法)?|遺産に係る基礎控除/
export const shares = /(?:法定)?相続人の?(?:数|人数|カウント|数え方|数える)|何人(?:と|で|に|を)/
export const shareGoal =
  /(?:法定)?相続分(?:は|も|を|が|って|の計算|の割合|の求め方)|(?:法定)?相続分.{0,18}(?:何割|どの|いくら|教え|どう|計算|割合|を知)/
export const taxConflict = /海外在住|外国人|準拠法|国際相続|国外居住|外国法|外国籍|国籍|本国法/
export const differentAdditions =
  /取得費加算|延滞税|加算税|贈与財産の加算|贈与.{0,32}(?:何年前|持ち戻|さかのぼ)|相続税額の加算(?:の対象)?(?:となる)?(?:贈与|期間|は何年)/
export const increaseTax =
  /(?:2割|二割|20%|20パーセント)(?:の)?(?:加算(?!税)|増)|相続税額の?加算(?!税|金|期間|の?対象期間)|相続税法(?:の)?第?(?:18|十八)条(?:の|にある)(?:2割)?加算|(?:甥|姪|孫|代襲|兄弟姉妹|養子).{0,16}相続税の加算(?!税|期間)/
export function includesCalculation(q: string) {
  return (
    (!/全文|条文|原文|見せ|表示|引用/.test(q) &&
      /(?:労働基準法|労基法)の?第?(?:12|十二|25|二十五)条(?![の]?\d+[項号])/.test(q) &&
      /(?:平均賃金|非常時払(?:い)?)(?:って何|とは|の計算|を計算|を請求|の条件)|何[かヶカ]月分の賃金|平均賃金.{0,12}(?:含め|計算|いくら|何日)|いつから.{0,10}賃金/.test(
        q,
      )) ||
    (workloadArticle.test(q) && workloadGoal.test(q)) ||
    (taxPeople.test(q) &&
      shares.test(q) &&
      shareGoal.test(q) &&
      /どう|どの|どんな|何[人割]|教え|知りたい|計算/.test(q)) ||
    (increaseTax.test(q) &&
      !differentAdditions.test(q) &&
      (/該当|対象|加算され|かかる/.test(q) ||
        (/一親等|直系卑属|甥|姪|代襲|配偶者|養子|孫/.test(q) &&
          /適用(?:され|が|は|の?有無)|当てはま|扱い|適用しな/.test(q))))
  )
}
