import Std

/-!
  Executable arithmetic specifications. Each theorem quantifies over natural numbers.
  These specifications assume that scope and units have already been established.
  They make no assertion about evidence, interpretation or the JavaScript compiler.
-/
namespace JapanLaw
set_option autoImplicit false

-- 労働基準法34条1項。単位は分。
def breakMinutes (m : Nat) : Nat :=
  if m > 480 then 60 else if m > 360 then 45 else 0

theorem break_exact (m : Nat) :
    (breakMinutes m = 0 ↔ m ≤ 360) ∧
    (breakMinutes m = 45 ↔ 360 < m ∧ m ≤ 480) ∧
    (breakMinutes m = 60 ↔ 480 < m) := by
  unfold breakMinutes
  split <;> try split
  all_goals omega

theorem break_monotone (a b : Nat) (h : a ≤ b) : breakMinutes a ≤ breakMinutes b := by
  have ha := break_exact a
  have hb := break_exact b
  omega

def shortfall (required actual : Nat) := required - actual

theorem shortfall_minimal (required actual extra : Nat) :
    shortfall required actual ≤ extra ↔ required ≤ actual + extra := by
  unfold shortfall
  omega

-- 労働基準法20条。予告と手当の日数。自然数の減算は0で止まる。
def notice (days : Nat) := 30 - days

theorem notice_exact (days paid : Nat) :
    notice days ≤ paid ↔ 30 ≤ days + paid := by
  unfold notice
  omega

-- 労働基準法39条。全労働日が正であることは入力側で検査する。
def attendance (days attended : Nat) : Bool := decide (attended * 5 ≥ days * 4)

theorem attendance_exact (days attended : Nat) (h : attended ≤ days) :
    attendance days attended = true ↔ days - attended ≤ days / 5 := by
  simp only [attendance, decide_eq_true_eq]
  omega

def annualBand (minutes days : Nat) : Nat :=
  if 1800 ≤ minutes ∨ 217 ≤ days then 5
  else if 169 ≤ days then 4 else if 121 ≤ days then 3
  else if 73 ≤ days then 2 else if 48 ≤ days then 1 else 0

theorem full_time (minutes days : Nat) :
    annualBand minutes days = 5 ↔ 1800 ≤ minutes ∨ 217 ≤ days := by
  unfold annualBand
  repeat' split
  all_goals omega

def designate (grant used : Nat) : Nat := if grant < 10 then 0 else 5 - used

theorem designate_exact (grant used extra : Nat) :
    designate grant used ≤ extra ↔ grant < 10 ∨ 5 ≤ used + extra := by
  unfold designate
  split <;> omega

-- 労働契約法18条。通算可能な満月と契約数に限定。
def convertible (months count : Nat) : Bool := decide (2 ≤ count ∧ months > 60)

theorem conversion_boundary (months count : Nat) :
    convertible months count = true ↔ 1 < count ∧ 61 ≤ months := by
  simp only [convertible, decide_eq_true_eq]
  omega

-- 労働基準法65条2項。出産の翌日を1とする。請求と医師の判断が確定した場合。
def restricted (day : Nat) (asked cleared : Bool) : Bool :=
  decide (day ≤ 56 ∧ ¬(day > 42 ∧ asked = true ∧ cleared = true))

theorem protected_six_weeks (day : Nat) (asked cleared : Bool) (h : day ≤ 42) :
    restricted day asked cleared = true := by
  simp [restricted, show day ≤ 56 by omega, show ¬day > 42 by omega]

-- 利息制限法1条・4条・7条。1単位 = 0.01パーセントポイント。
def cap (principal : Nat) : Nat :=
  if principal < 100000 then 2000 else if principal < 1000000 then 1800 else 1500

theorem cap_exact (p : Nat) :
    (cap p = 2000 ↔ p < 100000) ∧
    (cap p = 1800 ↔ 100000 ≤ p ∧ p < 1000000) ∧
    (cap p = 1500 ↔ 1000000 ≤ p) := by
  unfold cap
  repeat' split
  all_goals omega

theorem cap_nonincreasing (a b : Nat) (h : a ≤ b) : cap b ≤ cap a := by
  have ha := cap_exact a
  have hb := cap_exact b
  omega

def defaultRate (principal : Nat) (commercial : Bool) : Nat :=
  if commercial then 2000 else cap principal * 146 / 100

theorem no_rate_rounding (p : Nat) :
    defaultRate p false * 100 = cap p * 146 := by
  simp only [defaultRate, Bool.false_eq_true, ite_false]
  unfold cap
  repeat' split
  all_goals decide

-- 日本国憲法56条、59条、96条・会社法309条。切り上げと過半数は異なる。
def third (n : Nat) := (n + 2) / 3
def twoThirds (n : Nat) := (2*n + 2) / 3
def majority (n : Nat) := n / 2 + 1

theorem quorum_exact (n k : Nat) : third n ≤ k ↔ n ≤ 3*k := by
  unfold third
  omega

theorem two_thirds_exact (n k : Nat) : twoThirds n ≤ k ↔ 2*n ≤ 3*k := by
  unfold twoThirds
  omega

theorem majority_exact (n k : Nat) : majority n ≤ k ↔ n < 2*k := by
  unfold majority
  omega

theorem supermajority_implies_majority (n : Nat) (h : n > 0) : majority n ≤ twoThirds n := by
  unfold majority twoThirds
  omega

def stock (total present votes : Nat) (special : Bool) : Bool :=
  decide (majority total ≤ present ∧ (if special then twoThirds present else majority present) ≤ votes)

theorem stock_special (n a v : Nat) :
    stock n a v true = true ↔ n < 2*a ∧ 2*a ≤ 3*v := by
  simp [stock, majority_exact, two_thirds_exact]

def amendment (lower lYes upper uYes : Nat) : Bool :=
  decide (twoThirds lower ≤ lYes ∧ twoThirds upper ≤ uYes)

theorem amendment_both (l a u b : Nat) :
    amendment l a u b = true ↔ 2*l ≤ 3*a ∧ 2*u ≤ 3*b := by
  simp [amendment, two_thirds_exact]

-- 民法900条4号の相対ウェイトと901条の代襲。分母を払って保存則を示す。
theorem sibling_pool (full half : Nat) :
    full * 2 + half * 1 = 2 * full + half := by omega

theorem represented_branch (living grandchildren : Nat) :
    living * grandchildren + grandchildren = (living + 1) * grandchildren := by
  simp [Nat.add_mul]

-- 相続税法15条
def allowance (n : Nat) := 30000000 + 6000000*n

theorem allowance_increment (n : Nat) : allowance (n+1) = allowance n + 6000000 := by
  unfold allowance
  omega

-- 国税通則法118条
def rounded (yen : Nat) := yen / 1000 * 1000

theorem rounded_bounds (n : Nat) : rounded n ≤ n ∧ n < rounded n + 1000 := by
  unfold rounded
  omega

theorem rounded_idempotent (n : Nat) : rounded (rounded n) = rounded n := by
  unfold rounded
  omega


-- 所得税法89条。入力 k は千円単位、出力は円。国税庁No.2260の速算表と同値。
def income (k : Nat) : Nat :=
  min k 1950 * 50 + (min k 3300 - 1950) * 100 + (min k 6950 - 3300) * 200 +
  (min k 9000 - 6950) * 230 + (min k 18000 - 9000) * 330 +
  (min k 40000 - 18000) * 400 + (k - 40000) * 450

def quickIncome (k : Nat) : Nat :=
  if k < 1950 then k * 50
  else if k < 3300 then k * 100 - 97500
  else if k < 6950 then k * 200 - 427500
  else if k < 9000 then k * 230 - 636000
  else if k < 18000 then k * 330 - 1536000
  else if k < 40000 then k * 400 - 2796000
  else k * 450 - 4796000

theorem income_equals_quick (k : Nat) : income k = quickIncome k := by
  unfold quickIncome income
  repeat' split
  all_goals omega

theorem income_monotone (a b : Nat) (h : a ≤ b) : income a ≤ income b := by
  rw [income_equals_quick, income_equals_quick]
  unfold quickIncome
  repeat' split
  all_goals omega

-- 2026年分。税額控除がなく、源泉徴収額や予定納税額の精算を行う前。
def recovery (k : Nat) : Nat := income k * 21 / 1000
def nationalBeforeSettlement (k : Nat) : Nat := income k + recovery k

theorem combined_matches_quick (k : Nat) :
    nationalBeforeSettlement k = quickIncome k * 1021 / 1000 := by
  unfold nationalBeforeSettlement recovery
  rw [income_equals_quick]
  omega

theorem combined_monotone (a b : Nat) (h : a ≤ b) :
    nationalBeforeSettlement a ≤ nationalBeforeSettlement b := by
  have := income_monotone a b h
  unfold nationalBeforeSettlement recovery
  omega

theorem recovery_product_in_range (k : Nat) (h : k ≤ 330000) :
    income k * 21 < 9007199254740992 ∧ nationalBeforeSettlement k < 9007199254740992 := by
  have top : income 330000 = 143704000 := by decide
  have := income_monotone k 330000 h
  unfold nationalBeforeSettlement recovery
  omega

-- 贈与税（一般）の累進計算。相続税法21条の7。控除後の千円単位。
def generalGift (k : Nat) : Nat :=
  min k 2000 * 100 + (min k 3000 - 2000) * 150 + (min k 4000 - 3000) * 200 +
  (min k 6000 - 4000) * 300 + (min k 10000 - 6000) * 400 +
  (min k 15000 - 10000) * 450 + (min k 30000 - 15000) * 500 + (k - 30000) * 550

def quickGeneral (k : Nat) : Nat :=
  if k ≤ 2000 then k * 100
  else if k ≤ 3000 then k * 150 - 100000
  else if k ≤ 4000 then k * 200 - 250000
  else if k ≤ 6000 then k * 300 - 650000
  else if k ≤ 10000 then k * 400 - 1250000
  else if k ≤ 15000 then k * 450 - 1750000
  else if k ≤ 30000 then k * 500 - 2500000
  else k * 550 - 4000000

theorem general_equals_quick (k : Nat) : generalGift k = quickGeneral k := by
  unfold generalGift quickGeneral
  repeat' split
  all_goals omega

-- 贈与税（特例）。租税特別措置法70条の2の5第1項。
def specialGift (k : Nat) : Nat :=
  min k 2000 * 100 + (min k 4000 - 2000) * 150 + (min k 6000 - 4000) * 200 +
  (min k 10000 - 6000) * 300 + (min k 15000 - 10000) * 400 +
  (min k 30000 - 15000) * 450 + (min k 45000 - 30000) * 500 + (k - 45000) * 550

def quickSpecial (k : Nat) : Nat :=
  if k ≤ 2000 then k * 100
  else if k ≤ 4000 then k * 150 - 100000
  else if k ≤ 6000 then k * 200 - 300000
  else if k ≤ 10000 then k * 300 - 900000
  else if k ≤ 15000 then k * 400 - 1900000
  else if k ≤ 30000 then k * 450 - 2650000
  else if k ≤ 45000 then k * 500 - 4150000
  else k * 550 - 6400000

theorem special_equals_quick (k : Nat) : specialGift k = quickSpecial k := by
  unfold specialGift quickSpecial
  repeat' split
  all_goals omega

-- 相続税法16条。法定相続分に応ずる取得金額1人分を千円単位で扱う。
def estateTax (k : Nat) : Nat :=
  min k 10000 * 100 + (min k 30000 - 10000) * 150 + (min k 50000 - 30000) * 200 +
  (min k 100000 - 50000) * 300 + (min k 200000 - 100000) * 400 +
  (min k 300000 - 200000) * 450 + (min k 600000 - 300000) * 500 + (k - 600000) * 550

def quickEstate (k : Nat) : Nat :=
  if k ≤ 10000 then k * 100
  else if k ≤ 30000 then k * 150 - 500000
  else if k ≤ 50000 then k * 200 - 2000000
  else if k ≤ 100000 then k * 300 - 7000000
  else if k ≤ 200000 then k * 400 - 17000000
  else if k ≤ 300000 then k * 450 - 27000000
  else if k ≤ 600000 then k * 500 - 42000000
  else k * 550 - 72000000

theorem estate_equals_quick (k : Nat) : estateTax k = quickEstate k := by
  unfold estateTax quickEstate
  repeat' split
  all_goals omega

-- 借地借家法3条・4条。最低期間と合意された長い期間の双方を守る最小の値。
def landTerm (minimum agreed : Nat) := max minimum agreed

theorem land_least (minimum agreed years : Nat) :
    landTerm minimum agreed ≤ years ↔ minimum ≤ years ∧ agreed ≤ years := by
  unfold landTerm
  omega

-- 民法731条。両当事者の年齢のうち小さい方を用いる。
theorem marriage_condition (a b : Nat) : 18 ≤ min a b ↔ 18 ≤ a ∧ 18 ≤ b := by
  omega

-- 初日を含めて数える日数。暦日を連続する通し番号にした後の関係のみ。
def inclusiveEnd (start days : Nat) := start + days - 1

theorem inclusive_window (start days current : Nat) (hp : 0 < days) (hs : start ≤ current) :
    current ≤ inclusiveEnd start days ↔ current - start < days := by
  unfold inclusiveEnd
  omega

-- 最低賃金法4条・14条。発効日を同じ基準からの通し番号で表し、新しい日付から調べる。
def newest (day : Nat) : List Nat → Option Nat
  | [] => none
  | start :: tail => if start ≤ day then some start else newest day tail

theorem newest_none (day : Nat) (dates : List Nat) :
    newest day dates = none ↔ ∀ d ∈ dates, day < d := by
  induction dates with
  | nil => simp [newest]
  | cons start rest ih =>
    by_cases h : start ≤ day
    · simp [newest, h, Nat.not_lt_of_le h]
    · simp [newest, h, ih, Nat.lt_of_not_ge h]

theorem newest_maximum (day start : Nat) (dates : List Nat)
    (ordered : dates.Pairwise (· ≥ ·)) (found : newest day dates = some start) :
    start ∈ dates ∧ start ≤ day ∧ ∀ d ∈ dates, d ≤ day → d ≤ start := by
  induction dates with
  | nil => simp [newest] at found
  | cons first rest ih =>
    obtain ⟨bound, sorted⟩ := List.pairwise_cons.mp ordered
    by_cases h : first ≤ day
    · simp [newest, h] at found
      subst start
      refine ⟨by simp, h, ?_⟩
      intro d member _
      rcases List.mem_cons.mp member with eq | tail
      · exact Nat.le_of_eq eq
      · exact bound d tail
    · simp [newest, h] at found
      obtain ⟨member, valid, latest⟩ := ih sorted found
      refine ⟨List.mem_cons.mpr (Or.inr member), valid, ?_⟩
      intro d included le
      rcases List.mem_cons.mp included with eq | tail
      · exact (h (eq ▸ le)).elim
      · exact latest d tail le

theorem wage_revision_gap (paid old revised : Nat) (increase : old ≤ revised) :
    shortfall revised paid - shortfall old paid = min (revised - old) (revised - paid) := by
  unfold shortfall
  omega

-- 施行規則2条。比較額は整数、時間換算額は非負の分子と正の分母の組。
def meetsRate (num den rate : Nat) := decide (rate * den ≤ num)

theorem rate_without_rounding (num den rate : Nat) (positive : 0 < den) :
    meetsRate num den rate = true ↔ rate ≤ num / den := by
  simp only [meetsRate, decide_eq_true_eq]
  exact (Nat.le_div_iff_mul_le positive).symm

theorem rate_rescale (num den rate factor : Nat) (hf : 0 < factor) :
    meetsRate (num * factor) (den * factor) rate = meetsRate num den rate := by
  unfold meetsRate
  rw [← Nat.mul_assoc]
  have same : rate * den * factor ≤ num * factor ↔ rate * den ≤ num :=
    ⟨fun h => Nat.le_of_mul_le_mul_right h hf, fun h => Nat.mul_le_mul_right _ h⟩
  simp only [same]

def fixedAndDaily (daily monthly days minutes rate : Nat) :=
  meetsRate ((daily * days + monthly * 12) * 60) (days * minutes) rate

theorem monthly_threshold (daily monthly days minutes rate : Nat) :
    fixedAndDaily daily monthly days minutes rate = true ↔
    rate * (days * minutes) - daily * days * 60 ≤ monthly * 720 := by
  simp only [fixedAndDaily, meetsRate, decide_eq_true_eq, Nat.add_mul]
  rw [Nat.mul_assoc monthly 12 60]
  omega

def mixedPay (fixed variablePay scheduled actual rate : Nat) :=
  meetsRate ((fixed * actual + variablePay * scheduled) * 60) (scheduled * actual) rate

theorem commission_threshold (fixed variablePay scheduled actual rate : Nat) :
    mixedPay fixed variablePay scheduled actual rate = true ↔
    rate * (scheduled * actual) - fixed * actual * 60 ≤ variablePay * scheduled * 60 := by
  simp only [mixedPay, meetsRate, decide_eq_true_eq, Nat.add_mul]
  omega

theorem pure_commission (variablePay scheduled actual rate : Nat) (hs : 0 < scheduled) :
    mixedPay 0 variablePay scheduled actual rate = meetsRate (variablePay * 60) actual rate := by
  simp only [mixedPay, Nat.zero_mul, Nat.zero_add]
  rw [Nat.mul_right_comm variablePay scheduled 60, Nat.mul_comm scheduled actual]
  exact rate_rescale _ _ _ _ hs

theorem same_hours (fixed variablePay hours rate : Nat) (hh : 0 < hours) :
    mixedPay fixed variablePay hours hours rate =
    meetsRate ((fixed + variablePay) * 60) hours rate := by
  unfold mixedPay
  rw [← Nat.add_mul, Nat.mul_right_comm (fixed + variablePay) hours 60]
  exact rate_rescale _ _ _ _ hh

-- 民法140〜143条。base は応当月1日の通し番号、length はその月の日数。
def monthEnd (base length startDay : Nat) :=
  base + min (startDay - 1) length - 1

theorem monthEnd_exists (base length startDay : Nat) (hb : 0 < base)
    (hd : 0 < startDay) (existsDay : startDay ≤ length) :
    monthEnd base length startDay + 1 = base + startDay - 1 := by
  unfold monthEnd
  omega

theorem monthEnd_missing (base length startDay : Nat) (missing : length < startDay) :
    monthEnd base length startDay = base + length - 1 := by
  unfold monthEnd
  omega

def timeEnd (event count : Nat) (midnight : Bool) :=
  (if midnight then event else event + 1) + count - 1

theorem midnight_boundary (event count : Nat) (positive : 0 < count) :
    timeEnd event count true + 1 = timeEnd event count false ∧
    timeEnd event count false = event + count := by
  simp only [timeEnd, ite_false, ite_true, Bool.false_eq_true]
  omega

-- 満年齢到達日の終了とその翌日の開始を区別する。
def atStart (last check : Nat) := decide (last + 1 ≤ check)
def duringDay (last check : Nat) := decide (last ≤ check)

theorem age_difference (last check : Nat) :
    atStart last check ≠ duringDay last check ↔ check = last := by
  by_cases h : last + 1 ≤ check
  · have h₂ : last ≤ check := by omega
    simp [atStart, duringDay, h, h₂, show check ≠ last by omega]
  · by_cases h₂ : last ≤ check
    · simp [atStart, duringDay, show check = last by omega]
    · simp [atStart, duringDay, h, h₂, show check ≠ last by omega]

-- 審査請求・出訴の両期間。休日・例外の調整前に限る。
def earlier (notice action : Nat) := min notice action

theorem both_windows (notice action submitted : Nat) :
    submitted ≤ earlier notice action ↔ submitted ≤ notice ∧ submitted ≤ action := by
  unfold earlier
  omega

theorem late_notice (notice action learned : Nat) (ha : action < learned) :
    earlier notice action < learned := by
  unfold earlier
  omega

-- 第1日から順に該当する日を飛ばす。範囲を使い切ったときは日付を推測しない。
def firstOpen (closed : Nat → Bool) (start : Nat) : Nat → Option Nat
  | 0 => none
  | fuel + 1 => if closed start then firstOpen closed (start + 1) fuel else some start

theorem firstOpen_minimal (closed : Nat → Bool) (start fuel answer : Nat)
    (found : firstOpen closed start fuel = some answer) :
    start ≤ answer ∧ answer < start + fuel ∧ closed answer = false ∧
    ∀ d, start ≤ d → d < answer → closed d = true := by
  induction fuel generalizing start with
  | zero => simp [firstOpen] at found
  | succ n ih =>
    cases h : closed start with
    | false =>
      simp [firstOpen, h] at found
      subst answer
      exact ⟨by omega, by omega, h, by intro d lo hi; omega⟩
    | true =>
      simp [firstOpen, h] at found
      obtain ⟨lo, hi, ok, prior⟩ := ih (start + 1) found
      refine ⟨by omega, by omega, ok, ?_⟩
      intro d le lt
      by_cases eq : d = start
      · exact eq ▸ h
      · exact prior d (by omega) lt

theorem firstOpen_exhausted (closed : Nat → Bool) (start fuel : Nat) :
    firstOpen closed start fuel = none ↔
      ∀ d, start ≤ d → d < start + fuel → closed d = true := by
  induction fuel generalizing start with
  | zero =>
    simp only [firstOpen, true_iff]
    intro d lo hi
    omega
  | succ n ih =>
    cases h : closed start with
    | false =>
      simp only [firstOpen, h, Bool.false_eq_true, ite_false, reduceCtorEq, false_iff]
      intro allClosed
      have := allClosed start (by omega) (by omega)
      simp [h] at this
    | true =>
      simp only [firstOpen, h, ite_true, ih]
      constructor
      · intro prior d lo hi
        by_cases eq : d = start
        · exact eq ▸ h
        · exact prior d (by omega) (by omega)
      · intro allClosed d lo hi
        exact allClosed d (by omega) (by omega)

-- 国民の祝日に挟まれた日。両隣は振替休日等を含めない。
def bridgeDay (prev today following : Bool) := prev && !today && following

theorem bridge_exact (prev today following : Bool) :
    bridgeDay prev today following = true ↔
      prev = true ∧ today = false ∧ following = true := by
  simp [bridgeDay, and_assoc]

-- 消費者契約法9条の比較。適用要件を確認した後の額または合算単利年率のみ。
def overLimit (charged bound : Nat) := charged - bound

theorem excess_split (charged bound : Nat) :
    min charged bound + overLimit charged bound = charged ∧
    (overLimit charged bound = 0 ↔ charged ≤ bound) := by
  unfold overLimit
  omega

def consumerRate (rate : Nat) (confirmed : Bool) : Option Nat :=
  if confirmed then some (overLimit rate 1460) else none

theorem consumer_below (rate : Nat) (confirmed : Bool) :
    consumerRate rate confirmed = some 0 ↔ confirmed = true ∧ rate ≤ 1460 := by
  cases confirmed <;> simp [consumerRate, overLimit]
  omega

theorem consumer_hold (rate : Nat) (confirmed : Bool) :
    consumerRate rate confirmed = none ↔ confirmed = false := by
  cases confirmed <;> simp [consumerRate]

-- 民法5条・6条。先に入力事実を分類済みとし、争いがあれば同意の要否を返さない。
inductive MinorAction where
  | purchase | benefit | allowed | business | disputed

def consent : MinorAction → Option Bool
  | .purchase => some true
  | .disputed => none
  | _ => some false

theorem consent_partition (act : MinorAction) :
    (consent act = none ↔ act = .disputed) ∧
    (consent act = some true ↔ act = .purchase) ∧
    (consent act = some false ↔ act = .benefit ∨ act = .allowed ∨ act = .business) := by
  cases act <;> simp [consent]

-- 借地借家法29条・38条。ordinary=true は普通借家、false は定期借家、none は未確認。
def noFixedTerm (months : Nat) (ordinary : Option Bool) :=
  ordinary.map fun b => b && decide (months < 12)

theorem short_lease (months : Nat) (ordinary : Option Bool) :
    (noFixedTerm months ordinary = some true ↔ ordinary = some true ∧ months ≤ 11) ∧
    (noFixedTerm months ordinary = none ↔ ordinary = none) := by
  cases ordinary with
  | none => simp [noFixedTerm]
  | some b =>
    cases b <;> simp [noFixedTerm]
    omega

-- 異なる母数を持つ定足数と賛成数の要件。
def repeatVote (seats present yes : Nat) :=
  decide ((seats + 2) / 3 ≤ present ∧ (present * 2 + 2) / 3 ≤ yes)

theorem repeat_two_bases (seats present yes : Nat) :
    repeatVote seats present yes = true ↔ seats ≤ 3 * present ∧ 2 * present ≤ 3 * yes := by
  simp only [repeatVote, decide_eq_true_eq]
  omega

-- 代襲が1系統あるとき、共通分母で配偶者・子・孫の合計が遺産全体になる。
theorem represented_all (living grandchildren : Nat) :
    ((living + 1) * grandchildren) + living * grandchildren + grandchildren =
      2 * (living + 1) * grandchildren := by
  simp only [Nat.add_mul, Nat.one_mul, Nat.mul_assoc]
  omega

-- 全血2・半血1の重み。配偶者の3/4を含めた共通分母で合計を確認する。
theorem siblings_all (full half : Nat) :
    3 * (full * 2 + half) + full * 2 + half = 4 * (full * 2 + half) := by omega

-- 交通・年齢。該当する車種や乗車形態、例外の成立は入力で確認済みとする。
def seatDuty (years : Nat) (exempt : Bool) : Bool :=
  decide (years < 6) && !exempt

theorem seat_duty_exact (years : Nat) (exempt : Bool) :
    seatDuty years exempt = true ↔ years ≤ 5 ∧ exempt = false := by
  cases exempt <;> simp [seatDuty] <;> omega

def sidewalkOk (years : Nat) (other blocked : Bool) : Bool :=
  !blocked && (decide (years < 13) || decide (70 ≤ years) || other)

theorem sidewalk_limits (years : Nat) :
    sidewalkOk years false false = false ↔ 13 ≤ years ∧ years < 70 := by
  simp [sidewalkOk] <;> omega

theorem sidewalk_override (years : Nat) (other : Bool) :
    sidewalkOk years other true = false ∧ sidewalkOk years true false = true := by
  simp [sidewalkOk]

-- 1 運転者本人、2 同乗者への着用、3 児童・幼児の保護責任者。
def helmetDuties (role : Nat) : List Nat :=
  if role = 1 then [1] else if role = 2 then [2, 1] else if role = 3 then [3] else []

theorem helmet_roles (r : Nat) (lo : 1 ≤ r) (hi : r ≤ 3) :
    r ∈ helmetDuties r ∧ (1 ∈ helmetDuties r ↔ r ≠ 3) := by
  have h : r = 1 ∨ r = 2 ∨ r = 3 := by omega
  rcases h with h | h | h <;> subst r <;> decide

def oldEnough (years minimum : Nat) : Bool := decide (minimum ≤ years)

theorem ticket_penal_ages (y : Nat) :
    (oldEnough y 16 = false ∧ oldEnough y 14 = true) ↔ y = 14 ∨ y = 15 := by
  simp [oldEnough] <;> omega

theorem adult_twenty_gap (y : Nat) :
    oldEnough y 18 = true ∧ oldEnough y 20 = false ↔ y = 18 ∨ y = 19 := by
  simp [oldEnough] <;> omega

def examAge (y m : Nat) : Bool := decide (17 * 12 + 6 ≤ y * 12 + m)
def issueAge (y m : Nat) : Bool := decide (18 * 12 ≤ y * 12 + m)

theorem licence_exam_gap (y m : Nat) (h : m < 12) :
    (examAge y m = true ∧ issueAge y m = false) ↔ y = 17 ∧ 6 ≤ m := by
  simp [examAge, issueAge] <;> omega

theorem licence_issue_implies_exam (y m : Nat) :
    issueAge y m = true → examAge y m = true := by
  simp [examAge, issueAge] <;> omega

-- 客待ち等で継続、荷物を積み下ろし、乗降の3状況を比較。時間単位は秒。
def parking (waiting loading : Bool) (seconds : Nat) (away : Bool) : Bool :=
  away || waiting || (loading && decide (5 * 60 < seconds))

theorem loading_time (s : Nat) :
    parking false true s false = false ↔ s ≤ 300 := by
  simp [parking] <;> omega

theorem away_counts (wait load : Bool) (s : Nat) :
    parking wait load s true = true ∧ parking true load s false = true := by
  simp [parking]

def inZone (cm metres : Nat) : Bool := decide (cm ≤ metres * 100)

theorem distance_inclusive (cm metres : Nat) :
    inZone cm metres = true ↔ (cm + 99) / 100 ≤ metres := by
  simp [inZone] <;> omega

def clearanceGap (cm : Nat) : Nat := 350 - cm

theorem clearance_minimum (cm added : Nat) :
    350 ≤ cm + added ↔ clearanceGap cm ≤ added := by
  unfold clearanceGap
  omega

-- 労働。期間・人数・金額が対象に含まれることは別に確認する。
def rulesNeeded (workers : Nat) : Bool := decide (10 ≤ workers)

theorem regulations_monotone (n extra : Nat) (h : rulesNeeded n = true) :
    rulesNeeded (n + extra) = true := by
  simp [rulesNeeded] at *
  omega

def dismissalBar (days : Nat) : Bool := decide (days < 31)

theorem protection_end (d : Nat) :
    dismissalBar d = true ↔ d = 0 ∨ 1 ≤ d ∧ d ≤ 30 := by
  simp [dismissalBar] <;> omega

def normalExcess (day week : Nat) : Nat × Nat := (day - 480, week - 2400)

theorem normal_hours_both (d w : Nat) :
    normalExcess d w = (0,0) ↔ d ≤ 8*60 ∧ w ≤ 40*60 := by
  have spec (a b : Nat) : (d - a, w - b) = (0,0) ↔ d ≤ a ∧ w ≤ b := by
    simp only [Prod.mk.injEq, Nat.sub_eq_zero_iff_le]
  exact spec 480 2400

def restGap (four : Bool) (n : Nat) : Nat := (if four then 4 else 1) - n

theorem rest_day_gap (four : Bool) (n more : Nat) :
    restGap four n ≤ more ↔ (if four then 4 else 1) ≤ n + more := by
  cases four <;> simp [restGap] <;> omega

-- 年間比較か、対象期間3か月超の1年単位の変形制か。
def extensionMinutes (year varied : Bool) : Nat :=
  60 * (if year then (if varied then 320 else 360) else (if varied then 42 else 45))

theorem extension_limit (year varied : Bool) (m : Nat) :
    m ≤ extensionMinutes year varied ↔
      (m + 59) / 60 ≤ (if year then (if varied then 320 else 360) else (if varied then 42 else 45)) := by
  cases year <;> cases varied <;> simp [extensionMinutes] <;> omega

theorem extension_stricter (year : Bool) (m : Nat) (h : m ≤ extensionMinutes year true) :
    m ≤ extensionMinutes year false := by
  cases year <;> simp [extensionMinutes] at * <;> omega

def combinedLimit (months m : Nat) : Bool :=
  if months = 1 then decide (m < 6000) else decide (m ≤ months * 4800)

theorem combined_strict (months : Nat) (h : 2 ≤ months) :
    combinedLimit 1 5999 = true ∧ combinedLimit 1 6000 = false ∧
    combinedLimit months (months * 4800) = true ∧
    combinedLimit months (months * 4800 + 1) = false := by
  have hn : months ≠ 1 := by omega
  simp [combinedLimit, hn]

-- 0 法定内、1 法定時間外の月60時間以下、2 その超過分、3 法定休日。
def premiumPercent (kind : Nat) (night : Bool) : Nat :=
  (if kind = 0 then 0 else if kind = 1 then 25 else if kind = 2 then 50 else 35)
    + if night then 25 else 0

theorem night_increment (kind : Nat) :
    premiumPercent kind true = premiumPercent kind false + 25 := by
  simp [premiumPercent]

theorem night_rate_bounds (kind : Nat) (night : Bool) :
    0 ≤ premiumPercent kind night ∧ premiumPercent kind night ≤ 75 := by
  unfold premiumPercent
  repeat' split
  all_goals omega

def minimumPaid (average : Nat) : Nat := (average * 3 + 4) / 5

theorem pay_ratio (average paid : Nat) :
    minimumPaid average ≤ paid ↔ average * 60 ≤ paid * 100 := by
  unfold minimumPaid
  omega

def requestGap (d : Nat) : Nat := d - 7

theorem requested_wages_gap (d : Nat) :
    requestGap d = 0 ↔ d < 8 := by
  unfold requestGap
  omega

def prenatalWeeks (multiple : Bool) : Nat := if multiple then 14 else 6

theorem prenatal_difference :
    prenatalWeeks true * 7 = prenatalWeeks false * 7 + 56 := by decide

def feedingPeriods (months : Nat) : Nat := if months < 12 then 2 else 0

theorem infant_time_age (m : Nat) :
    (feedingPeriods m = 2 ↔ m / 12 = 0) ∧ (feedingPeriods m = 0 ↔ 1 ≤ m / 12) := by
  unfold feedingPeriods
  split <;> omega

def retirementFloor (age : Nat) : Bool := decide (60 ≤ age)
def retention (age : Nat) : Bool := decide (age < 65)

theorem retirement_interval (age : Nat) :
    retirementFloor age = true ∧ retention age = true ↔ 60 ≤ age ∧ age ≤ 64 := by
  simp [retirementFloor, retention] <;> omega

-- 子の看護等休暇・介護休暇。人数は1以上、時間単位の端数なし。
def familyDays (n : Nat) : Nat := min 2 n * 5

theorem annual_leave_limit (n : Nat) (h : 2 ≤ n) :
    familyDays 1 = 5 ∧ familyDays n = 10 := by
  simp [familyDays, Nat.min_eq_left h]

theorem annual_leave_balance (n used : Nat) (h : used ≤ familyDays n) :
    familyDays n - used + used = familyDays n := by
  omega

-- 同じ子・同じ対象家族の分割回数と期間合計。true が出生時育児休業。
def daysCap (birth : Bool) : Nat := if birth then 28 else 93
def timesCap (birth : Bool) : Nat := if birth then 2 else 3
def withinPeriod (birth : Bool) (d n : Nat) : Bool :=
  decide (d ≤ daysCap birth ∧ n ≤ timesCap birth)

theorem period_caps (birth : Bool) (days times : Nat) :
    withinPeriod birth days times = false ↔ daysCap birth < days ∨ timesCap birth < times := by
  simp [withinPeriod] <;> omega

theorem split_last_day (b : Bool) :
    withinPeriod b (daysCap b) (timesCap b) = true ∧
    withinPeriod b (daysCap b + 1) (timesCap b) = false ∧
    withinPeriod b (daysCap b) (timesCap b + 1) = false := by
  simp [withinPeriod]

-- 年金・雇用保険。被保険者区分、各期間の算入、資格の認定は前提。
def domesticClass (years : Nat) (spouse : Bool) : Nat :=
  if years < 20 ∨ 60 ≤ years then 0 else if spouse then 3 else 1

theorem domestic_window (y : Nat) (s : Bool) :
    domesticClass y s ≠ 0 ↔ 20 ≤ y ∧ y < 60 := by
  cases s <;> simp [domesticClass] <;> omega

def staffMember (years : Nat) : Bool := decide (years < 70)

theorem staff_member_limit (y : Nat) :
    staffMember y = false ↔ 70 ≤ y := by
  simp [staffMember]

def basePension (y m : Nat) : Bool := decide (65 ≤ y ∧ 10 * 12 ≤ m)
def staffPension (y m w : Nat) : Bool := basePension y m && decide (0 < w)

theorem pension_shortfalls (y m : Nat) :
    basePension y m = true ↔ 65 - y + (120 - m) = 0 := by
  simp [basePension]
  omega

theorem staff_period (y m w : Nat) :
    staffPension y m w = true ↔ basePension y m = true ∧ 1 ≤ w := by
  simp [staffPension]
  omega

-- Month indices count from January of year 0, using 0-based months.
def firstBenefitMonth (birthMonth day : Nat) :=
  birthMonth + 65 * 12 + (if day = 1 then 0 else 1)

theorem first_benefit_date (m d : Nat) (_hd : 1 ≤ d) :
    firstBenefitMonth m d = m + 780 ↔ d = 1 := by
  unfold firstBenefitMonth
  split <;> omega

def paymentMonth (m : Nat) := 2 * ((m + 1) / 2) + 1

theorem payment_month_pair (m : Nat) :
    m < paymentMonth m ∧ paymentMonth m ≤ m + 2 ∧ (paymentMonth m + 1) % 2 = 0 := by
  unfold paymentMonth
  omega

def contributionEnd (firstAfterNext : Nat) := firstAfterNext - 1

theorem contribution_end_last (f d : Nat) (hf : 0 < f) :
    d ≤ contributionEnd f ↔ d < f := by
  unfold contributionEnd
  omega

def roundYenTen (n : Nat) := (n + 5) / 10 * 10
def pensionContribution (next extra : Bool) :=
  roundYenTen (17 * (if next then 1076 else 1054)) + (if extra then 400 else 0)

theorem premium_rounding (n : Nat) :
    roundYenTen n % 10 = 0 ∧ roundYenTen n ≤ n + 5 ∧ n < roundYenTen n + 5 := by
  unfold roundYenTen
  omega

theorem contribution_years (f : Bool) :
    pensionContribution f true = pensionContribution f false + 400 ∧
    pensionContribution f false = (if f then 18290 else 17920) := by
  cases f <;> decide

def employmentEntry (minutes days : Nat) : Bool := decide (20 * 60 ≤ minutes ∧ 31 ≤ days)

theorem employment_entry_both (m d : Nat) :
    employmentEntry m d = false ↔ m < 1200 ∨ d ≤ 30 := by
  simp [employmentEntry]
  omega

def monthCredit (basis minutes : Nat) (retry : Bool) : Bool :=
  decide (11 ≤ basis) || (retry && decide (80 * 60 ≤ minutes))

theorem month_credit_extra (d m : Nat) :
    (monthCredit d m false = false ∧ monthCredit d m true = true) ↔ d < 11 ∧ 4800 ≤ m := by
  simp [monthCredit]
  omega

def insuredDuration (two one : Nat) (special : Bool) : Bool :=
  decide (12 ≤ two) || (special && decide (6 ≤ one))

theorem duration_exception (two one : Nat) :
    (insuredDuration two one false = false ∧ insuredDuration two one true = true) ↔
    two < 12 ∧ 6 ≤ one := by
  simp [insuredDuration]
  omega

def waitRemaining (days : Nat) := 7 - days

theorem wait_exact (d more : Nat) :
    waitRemaining d ≤ more ↔ 7 ≤ d + more := by
  unfold waitRemaining
  omega

def ordinaryDays (years : Nat) := if 20 ≤ years then 150 else if 10 ≤ years then 120 else 90
def difficultDays (age years : Nat) :=
  if years = 0 then 150 else if 45 ≤ age then 360 else 300

-- A transposed table, with seniority as the outer branch.
def specialDays (a y : Nat) :=
  if y = 0 then 90
  else if y < 5 then
    if a < 30 then 90 else if a < 35 then 120 else if a < 45 ∨ 60 ≤ a then 150 else 180
  else if y < 10 then
    if a < 30 then 120 else if 45 ≤ a ∧ a < 60 then 240 else 180
  else if y < 20 then
    if a < 30 then 180 else if a < 35 ∨ 60 ≤ a then 210 else if a < 45 then 240 else 270
  else
    if a < 30 then 180 else if a < 35 ∨ 60 ≤ a then 240 else if a < 45 then 270 else 330

theorem ordinary_days_monotone (a b : Nat) (h : a ≤ b) :
    ordinaryDays a ≤ ordinaryDays b := by
  unfold ordinaryDays
  repeat' split
  all_goals omega

theorem jobdays_limits (age years : Nat) :
    90 ≤ specialDays age years ∧ specialDays age years ≤ 330 ∧
    150 ≤ difficultDays age years ∧ difficultDays age years ≤ 360 := by
  constructor
  · unfold specialDays
    repeat' split
    all_goals omega
  constructor
  · unfold specialDays
    repeat' split
    all_goals omega
  · unfold difficultDays
    repeat' split
    all_goals omega

def seniorBenefit (months daysLeft : Nat) := min daysLeft (if 12 ≤ months then 50 else 30)

theorem senior_cap (m left k : Nat) :
    k ≤ seniorBenefit m left ↔ k ≤ left ∧ (k ≤ 30 ∨ 12 ≤ m ∧ k ≤ 50) := by
  unfold seniorBenefit
  split <;> omega

-- Health insurance and childcare. All month indices are zero-based.
def healthGrade : List Nat → Nat → Nat
  | [], _ => 1
  | first :: rest, pay => if pay < first then 1 else 1 + healthGrade rest pay

theorem health_grade_order (bounds : List Nat) (x y : Nat) (h : x ≤ y) :
    healthGrade bounds x ≤ healthGrade bounds y := by
  induction bounds with
  | nil => simp [healthGrade]
  | cons a t ih =>
    simp only [healthGrade]
    repeat' split
    all_goals omega

def allowanceBase (avg : Nat) := ((avg + 150) / 300) * 10
def allowanceDaily (avg : Nat) := (2 * allowanceBase avg + 1) / 3
def absenceDays (count : Nat) := count - 3

theorem allowance_half_up (a : Nat) :
    allowanceBase a % 10 = 0 ∧
    30 * allowanceBase a ≤ a + 150 ∧ a < 30 * allowanceBase a + 150 ∧
    3 * allowanceDaily a ≤ 2 * allowanceBase a + 1 ∧
    2 * allowanceBase a ≤ 3 * allowanceDaily a + 1 := by
  unfold allowanceDaily allowanceBase
  omega

theorem paid_absence (n : Nat) :
    absenceDays n + min n 3 = n ∧ (absenceDays n = 0 ↔ n ≤ 3) := by
  unfold absenceDays
  omega

def preBirth (many : Bool) := if many then 98 else 42
def maternityStart (due actual : Nat) (many : Bool) :=
    min due actual + 1 - preBirth many
def maternityDays (due actual : Nat) (many : Bool) :=
    preBirth many + (actual - due) + 56

theorem maternity_interval (due actual : Nat) (many : Bool)
    (hd : 98 ≤ due) (ha : 98 ≤ actual) :
    maternityDays due actual many + maternityStart due actual many = actual + 56 + 1 ∧
    maternityDays due actual true = maternityDays due actual false + 56 := by
  simp only [maternityDays, maternityStart, preBirth, ite_true, Bool.false_eq_true, ite_false]
  split <;> omega

def birthGrant (n : Nat) (covered : Bool) := n * (if covered then 500000 else 488000)

theorem birth_supplement (n : Nat) :
    birthGrant n true = birthGrant n false + n * 12000 := by
  simp [birthGrant]
  omega

def claimStart (day finalDay : Nat) (monthly : Bool) :=
    (if monthly then finalDay else day) + 1

theorem reimbursement_difference (day last : Nat) (h : day ≤ last) :
    claimStart day last true = claimStart day last false + (last - day) := by
  simp [claimStart]
  omega

def afterRetirement (retired span : Nat) := retired + span

theorem alternatives_after_exit (d : Nat) :
    afterRetirement d 20 = afterRetirement d 14 + 6 ∧
    afterRetirement d 14 - (d + 1) + 1 = 14 ∧
    afterRetirement d 20 - (d + 1) + 1 = 20 := by
  unfold afterRetirement
  omega

def coPercent (lastSchool older visit : Nat) (active : Bool) :=
    if visit ≤ lastSchool then 20 else if older ≤ visit ∧ active = false then 20 else 30

theorem copay_income_group (lastSchool older visit : Nat) (h : lastSchool < older) :
    coPercent lastSchool older visit false < coPercent lastSchool older visit true ↔
    older ≤ visit := by
  simp [coPercent]
  repeat' split
  all_goals omega

def seniorInsurance (age : Nat) (recognized : Bool) : Bool :=
    decide (age ≥ 75 ∨ (65 ≤ age ∧ recognized = true))

theorem recognized_only (a : Nat) :
    seniorInsurance a false ≠ seniorInsurance a true ↔ 65 ≤ a ∧ a < 75 := by
  simp [seniorInsurance]

def elderShare (group : Nat) := if group = 0 then 10 else if group = 1 then 20 else 30

theorem elder_share_order (g h : Nat) (less : g < h) (within : h ≤ 2) :
    elderShare g < elderShare h := by
  unfold elderShare
  repeat' split
  all_goals omega

def careClass (age : Nat) (covered : Bool) :=
    if age < 40 then 0 else if age < 65 then (if covered then 2 else 0) else 1

theorem care_band (a : Nat) (b : Bool) :
    (careClass a b = 2 ↔ 40 ≤ a ∧ a < 65 ∧ b = true) ∧
    (careClass a b = 1 ↔ a ≥ 65) := by
  cases b
  all_goals simp [careClass]
  all_goals repeat' split
  all_goals omega

def olderRegular (prior older : Nat) := min older (2 - prior)
def youngRegular (prior older young : Nat) := min young (2 - (prior + older))
def laterChildren (prior older young : Nat) :=
    older + young - olderRegular prior older - youngRegular prior older young
def childTotal (prior older young : Nat) :=
    olderRegular prior older * 10000 + youngRegular prior older young * 15000 +
      laterChildren prior older young * 30000

theorem counted_once (p a b : Nat) :
    olderRegular p a + youngRegular p a b + laterChildren p a b = a + b ∧
    laterChildren p a b = min (a + b) (a + b + p - 2) := by
  unfold laterChildren olderRegular youngRegular
  omega

theorem child_amount_increment (p a b : Nat) :
    childTotal p a (b + 1) = childTotal p a b + (if p + a + b < 2 then 15000 else 30000) := by
  unfold childTotal laterChildren olderRegular youngRegular
  split <;> omega

def schoolYear (y m d : Nat) := y + (if m * 100 + d ≤ 401 then 0 else 1)

theorem april_first_special (y : Nat) :
    schoolYear y 4 1 = schoolYear y 3 31 ∧
    schoolYear y 4 2 = schoolYear y 4 1 + 1 := by
  simp [schoolYear]

def lateFiling (d received : Nat) (crossed : Bool) : Bool :=
    crossed && decide (received ≤ d + 15)

theorem filing_last_day (d n : Nat) (h : d ≤ n) :
    lateFiling d n true = true ↔ n - d ≤ 15 := by
  simp [lateFiling]
  omega

theorem child_payment_adjacent (m : Nat) (hm : 0 < m) :
    paymentMonth (2 * m) = paymentMonth (2 * m - 1) ∧ paymentMonth (2 * m) = 2 * m + 1 := by
  unfold paymentMonth
  omega

-- 民法915・1048条、所得税法124・125条、相続税法27・28条など。
-- 暦上の期間、期限の繰延べ、請求権自体の有無を区別する。
def followingMonthIndex (index day length : Nat) :=
  if day = length then index + 1 else index

theorem successive_windows (m d n : Nat) :
    let first := followingMonthIndex m d n
    m ≤ first ∧ first ≤ m + 1 ∧ first + 3 < first + 4 ∧ first + 4 < first + 10 := by
  dsimp [followingMonthIndex]
  split <;> omega

def firstClaimLimit (learnedEnd absoluteEnd : Nat) := min learnedEnd absoluteEnd

theorem both_claim_limits (a b t : Nat) :
    t ≤ firstClaimLimit a b ↔ t ≤ a ∧ t ≤ b := by
  unfold firstClaimLimit
  omega

theorem fixed_claim_ceiling (a b c : Nat) (h : b ≤ a) :
    firstClaimLimit (a + c) b = b := by
  unfold firstClaimLimit
  omega

def taxWindowStart (y : Nat) := (y + 1) * 12 + 1
def taxWindowLastMonth (y : Nat) := (y + 1) * 12 + 2

theorem gift_window (y : Nat) :
    taxWindowStart y / 12 = y + 1 ∧ taxWindowStart y % 12 = 1 ∧
    taxWindowLastMonth y = taxWindowStart y + 1 ∧ taxWindowLastMonth y % 12 = 2 := by
  unfold taxWindowStart taxWindowLastMonth
  omega

-- 施行より前の変更は施行時、当日以後の日中の変更はその翌日に起算。
def registrationFirst (enforced event : Nat) := max enforced (event + 1)
def propertyFirst (enforced inherited acquired : Nat) :=
  registrationFirst enforced (max inherited acquired)

theorem registration_transition (e d : Nat) :
    (registrationFirst e d = e ↔ d < e) ∧ (e ≤ d → registrationFirst e d = d + 1) := by
  unfold registrationFirst
  omega

theorem registration_monotone (e d d' : Nat) (h : d ≤ d') :
    registrationFirst e d ≤ registrationFirst e d' := by
  unfold registrationFirst
  omega

theorem both_dates_required (e a b t : Nat) :
    propertyFirst e a b ≤ t ↔ e ≤ t ∧ a < t ∧ b < t := by
  unfold propertyFirst registrationFirst
  omega

theorem registration_knowledge_order (e a b : Nat) :
    propertyFirst e a b = propertyFirst e b a := by
  unfold propertyFirst registrationFirst
  omega

def residenceWindow (event : Nat) := inclusiveEnd (event + 1) 14

theorem residence_days (event d : Nat) :
    event < d ∧ d ≤ residenceWindow event ↔ 1 ≤ d - event ∧ d - event ≤ 14 := by
  unfold residenceWindow inclusiveEnd
  omega

def earlierNotice (move filed : Nat) :=
  if filed < move then 1 else if filed = move then 2 else 0

theorem same_day_is_open (m f : Nat) :
    (earlierNotice m f = 1 ↔ f < m) ∧ (earlierNotice m f = 2 ↔ f = m) ∧
    (earlierNotice m f = 0 ↔ m < f) := by
  unfold earlierNotice
  repeat' split
  all_goals omega

-- Inheritance: financial values are yen. For the spouse test, both inputs are
-- whole thousands of yen, after rounding each acquisition and before deduction.
def estateResidue (net n : Nat) := net - allowance n

theorem estate_conservation (net n : Nat) :
    estateResidue net n + min net (allowance n) = net ∧
    (estateResidue net n = 0 ↔ net ≤ allowance n) := by
  unfold estateResidue
  omega

def deathLimit (n : Nat) (heir : Bool) := if heir then n * 5000000 else 0
def deathIncluded (a n : Nat) (heir : Bool) := a - deathLimit n heir

theorem death_partition (a n : Nat) (h : Bool) :
    deathIncluded a n h + min (deathLimit n h) a = a ∧
    (deathIncluded a n h = 0 ↔ a ≤ deathLimit n h) := by
  unfold deathIncluded
  omega

theorem non_heir_no_exemption (a n : Nat) : deathIncluded a n false = a := by
  simp [deathIncluded, deathLimit]

-- Two distinct caps. Pooling amounts could never make a *larger* amount taxable.
theorem cannot_pool_benefits (life severance n : Nat) :
    life + severance - 2 * deathLimit n true ≤
      deathIncluded life n true + deathIncluded severance n true := by
  unfold deathIncluded
  omega

def underageLimit (age : Nat) := (18 - age) * 100000
def disabilityLimit (age : Nat) (special : Bool) :=
  if special then (85 - age) * 200000 else (85 - age) * 100000

theorem underage_months (a m : Nat) (h : m < 12) :
    underageLimit a = ((216 - (12*a + m) + 11) / 12) * 100000 := by
  unfold underageLimit
  omega

theorem disability_months (a m : Nat) (h : m < 12) :
    disabilityLimit a false = ((1020 - (12*a + m) + 11) / 12) * 100000 ∧
    disabilityLimit a true = 2 * disabilityLimit a false := by
  simp only [disabilityLimit, Bool.false_eq_true, ↓reduceIte]
  omega

def spouseAllowance (kind total : Nat) :=
  max 160000 (if kind = 0 then total / 2 else if kind = 1 then (2 * total) / 3
    else if kind = 2 then (3 * total) / 4 else total)

theorem spouse_exact_bounds (kind total part : Nat) :
    part ≤ spouseAllowance kind total ↔ part ≤ 160000 ∨
    (if kind = 0 then 2*part ≤ total else if kind = 1 then 3*part ≤ 2*total
     else if kind = 2 then 4*part ≤ 3*total else part ≤ total) := by
  unfold spouseAllowance
  repeat' split
  all_goals omega

-- 0 spouse, 1 first-degree, 2 representative lineal descendant,
-- 3 adopted lineal descendant without representation, 4..6 other recipients.
def taxIncrease (relative : Nat) := if relative ≤ 2 then 0 else 20

theorem representation_matters :
    taxIncrease 2 = 0 ∧ taxIncrease 3 = 20 ∧ taxIncrease 1 = 0 := by decide

def validExpense (category : Nat) := if category < 4 then 1 else 0
def worshipExempt (use : Nat) := if use = 0 then 1 else 0

theorem funeral_exclusions (category : Nat) (h : category ≤ 6) :
    validExpense category = 0 ↔ category = 4 ∨ category = 5 ∨ category = 6 := by
  unfold validExpense
  split <;> omega

theorem ritual_purpose (use : Nat) (h : use ≤ 2) :
    worshipExempt use = 0 ↔ use = 1 ∨ use = 2 := by
  unfold worshipExempt
  split <;> omega

-- Dates represented by positive, order-preserving YYYYMMDD on ordinary civil days.
-- Validity and the missing anniversary of 29 February are checked separately.
def lookbackStart (stamp : Nat) :=
  if stamp < 20270101 then stamp - 30000 else max 20240101 (stamp - 70000)

theorem gift_transition (d : Nat) (h : 20270101 ≤ d) (k : d < 20310101) :
    lookbackStart d = 20240101 := by
  unfold lookbackStart
  split <;> omega

theorem gift_bounds (d : Nat) (h : 20240101 ≤ d) :
    d - 70000 ≤ lookbackStart d ∧ lookbackStart d ≤ d - 30000 ∧
    (20310101 ≤ d → lookbackStart d = d - 70000) := by
  unfold lookbackStart
  split <;> omega

def giftIncluded (recent earlier : Nat) := recent + (earlier - 1000000)

theorem only_earlier_discounted (recent earlier : Nat) :
    recent ≤ giftIncluded recent earlier ∧
    (giftIncluded recent earlier = recent ↔ earlier ≤ 1000000) ∧
    giftIncluded recent earlier + min earlier 1000000 = recent + earlier := by
  unfold giftIncluded
  omega

theorem once_for_all_years (recent a b : Nat) :
    giftIncluded recent a + giftIncluded 0 b ≤ giftIncluded recent (a+b) := by
  unfold giftIncluded
  omega

-- Model school intake as the year containing 1 April of the birth cohort.
-- Civil ordinals and the March cut-off are connected to the engine by Compare.
def schoolTerms (base : Nat) := (base+6,base+12,base+15)
theorem school_terms_span (base : Nat) :
    (schoolTerms base).2.1 = (schoolTerms base).1 + 6 ∧
    (schoolTerms base).2.2 = (schoolTerms base).1 + 9 := by
  unfold schoolTerms
  simp

def nurseYear (year month day : Nat) := schoolYear year month day + 9
theorem school_nurse_cutoff (year month day : Nat) :
    nurseYear year month day = (schoolTerms (schoolYear year month day)).1 + 3 ∧
    nurseYear year 4 2 = nurseYear year 4 1 + 1 := by
  simp [nurseYear, schoolYear, schoolTerms]

-- 0 illness/injury, 1 vaccination, 2 checkup, 3 closure, 4 attendance stop,
-- 5 ceremony, 6 sports/observation only, 7 weather alone, 8 needs review.
def nurseResult (r : Nat) := if r ≥ 8 then 2 else if r ≤ 5 then 1 else 0
theorem nursing_events (r : Nat) :
    (nurseResult r = 1 ↔ r < 6) ∧ (nurseResult r = 0 ↔ r = 6 ∨ r = 7) ∧
    (nurseResult r = 2 ↔ 8 ≤ r) := by
  unfold nurseResult
  repeat' split
  all_goals omega

def workEntry (ending excluded : Bool) := !(ending || excluded)
theorem parent_contract_terms (ending excluded : Bool) :
    workEntry ending excluded = true ↔ ending = false ∧ excluded = false := by
  cases ending <;> cases excluded <;> decide

def partBalance (n : Nat) := 2 - n
theorem split_balance (n : Nat) : partBalance n + n = 2 ↔ n ≤ 2 := by
  unfold partBalance
  omega

def parentalMonths (stage : Nat) := 12 + min stage 2 * 6
theorem parental_age_stages (s : Nat) :
    12 ≤ parentalMonths s ∧ parentalMonths s ≤ 24 ∧
    (parentalMonths s = 24 ↔ 2 ≤ s) ∧
    (s < 2 → parentalMonths (s+1) = parentalMonths s + 6) := by
  unfold parentalMonths
  omega

def plusDates (one partner planned : Nat) :=
  decide (partner ≤ one ∧ partner ≤ planned ∧ planned ≤ one+1)
theorem plus_start_boundary (one partner : Nat) :
    (plusDates one partner (one + 1) = true ↔ partner ≤ one) ∧
    plusDates one partner (one + 2) = false := by
  simp [plusDates]
  omega

def plusCap (ageEnd planned available used : Nat) :=
  min ageEnd (planned + (available - used) - 1)
theorem plus_exact_limits (ageEnd planned available used last : Nat)
    (h : used < available) (h₁ : planned ≤ last) :
    last ≤ plusCap ageEnd planned available used ↔
      last ≤ ageEnd ∧ (last - planned + 1) + used ≤ available := by
  unfold plusCap
  omega

theorem plus_used_shortens (ageEnd planned available a b : Nat) (h : a ≤ b) :
    plusCap ageEnd planned available b ≤ plusCap ageEnd planned available a := by
  unfold plusCap
  omega

def applicationWindow (kind monthLength : Nat) :=
  if kind = 0 then monthLength else if kind = 1 then 14 else 7
theorem application_ranges (m : Nat) (h : 28 ≤ m) :
    applicationWindow 2 m < applicationWindow 1 m ∧
    applicationWindow 1 m < applicationWindow 0 m := by
  simp [applicationWindow]
  omega

def shorter (minutes : Nat) := minutes - 6 * 60
theorem short_hours (minutes : Nat) :
    (shorter minutes = 0 ↔ minutes ≤ 360) ∧
    (0 < shorter minutes ↔ 361 ≤ minutes) := by
  unfold shorter
  omega

def choiceShortfall (n : Nat) := 2 - n
theorem two_choices (n more : Nat) :
    choiceShortfall n ≤ more ↔ 2 ≤ n + more := by
  unfold choiceShortfall
  omega

def flexibleGap (days : Nat) := 10 - days
theorem flex_days_minimum (days extra : Nat) :
    flexibleGap days ≤ extra ↔ 10 ≤ days + extra := by
  unfold flexibleGap
  omega

def allowedSpan (night : Bool) (months : Nat) :=
  decide (0 < months ∧ months ≤ if night then 6 else 12)
theorem night_stricter (n : Nat) :
    (allowedSpan true n = true → allowedSpan false n = true) ∧
    (allowedSpan true n = false ∧ allowedSpan false n = true ↔ 7 ≤ n ∧ n ≤ 12) := by
  simp [allowedSpan]
  omega

def careExtra (yearly : Bool) (minutes : Nat) :=
  minutes - (if yearly then 150 else 24) * 60
theorem care_over_exact (yearly : Bool) (minutes : Nat) :
    careExtra yearly minutes = 0 ↔ minutes ≤ if yearly then 9000 else 1440 := by
  cases yearly <;> simp [careExtra] <;> omega

theorem monthly_not_annual :
    careExtra false 1440 = 0 ∧ careExtra true (12 * 1440) > 0 := by decide

def mustDisclose (employees : Nat) := decide (300 < employees)
theorem disclosure_cutoff (n : Nat) :
    mustDisclose n = true ↔ 301 ≤ n := by
  simp [mustDisclose]
  omega

def careAccess (months times : Nat) := decide (months ≥ 3 * 12 ∧ 2 ≤ times)
theorem care_access_requirements (months times : Nat) :
    careAccess months times = false ↔ months < 36 ∨ times < 2 := by
  simp [careAccess]
  omega

-- The first month of the employer year containing an age-attainment month.
def employerStart (month yearStart : Nat) :=
  ((month - yearStart) / 12) * 12 + yearStart
theorem employer_period_contains (month yearStart : Nat) (h : yearStart ≤ month) :
    employerStart month yearStart ≤ month ∧
    month < employerStart month yearStart + 12 ∧
    (employerStart month yearStart - yearStart) % 12 = 0 := by
  unfold employerStart
  omega

-- Family-leave benefits. Calendar proofs take the already determined anniversary
-- and administrative closing dates as inputs. All yen are nonnegative integers.
def insuredGap (n : Nat) := 12 - n
theorem insured_gap_exact (n : Nat) :
    (insuredGap n = 0 ↔ 12 ≤ n) ∧ (n < 12 → n + insuredGap n = 12) := by
  unfold insuredGap
  omega

def childBenefitEnd (reached : Nat) := reached - 1
theorem last_payment_day (reached : Nat) (h : 0 < reached) :
    childBenefitEnd reached + 1 = reached ∧ childBenefitEnd reached < reached := by
  unfold childBenefitEnd
  omega

def unitDays (finalPeriod : Bool) (actual : Nat) := if finalPeriod then actual else 30
theorem final_units (actual : Nat) :
    unitDays true actual = actual ∧ unitDays false actual = 30 ∧
    (unitDays true actual = unitDays false actual ↔ actual = 30) := by
  simp [unitDays]

def withinWork (days minutes : Nat) := decide (days ≤ 10 ∨ minutes ≤ 4800)
theorem work_fails_both (d m : Nat) :
    withinWork d m = false ↔ 10 < d ∧ 4800 < m := by
  simp [withinWork]

def birthLimit (n : Nat) := (10 * n + 27) / 28
def birthAllowed (n d m : Nat) :=
  decide (d ≤ birthLimit n ∨ (m / 60) * 28 ≤ 80 * n)
theorem birth_limit_ceil (n : Nat) :
    10 * n ≤ birthLimit n * 28 ∧ birthLimit n * 28 < 10 * n + 28 := by
  unfold birthLimit
  omega
theorem birth_minute_cutoff (n d m : Nat) (h : birthLimit n < d) :
    birthAllowed n d m = true ↔ m < 60 * (80 * n / 28 + 1) := by
  simp [birthAllowed]
  omega

def careAllowed (n d : Nat) := decide (d ≤ 10 ∧ 1 ≤ n - d)
theorem care_needs_rest (n d : Nat) :
    careAllowed n d = true ↔ d < n ∧ d ≤ 10 := by
  simp [careAllowed]
  omega

def highDays (used days : Nat) := min days (180 - used)
theorem rate_day_partition (used days : Nat) :
    highDays used days + (days - highDays used days) = days ∧
    (highDays used days = days ↔ used + days ≤ 180 ∨ days = 0) ∧
    (highDays used days = 0 ↔ 180 ≤ used ∨ days = 0) := by
  unfold highDays
  omega

def wageWithLimits (care : Bool) (w : Nat) := max 3203 (min w (if care then 18220 else 16540))
def netBenefit (base cap wage : Nat) := min base (cap - wage)
def leaveBenefit (daily days high pay : Nat) :=
  netBenefit ((daily * high * 67 + daily * (days - high) * 50) / 100)
    (daily * days * 4 / 5) pay
theorem payment_ceiling (base cap wage : Nat) :
    netBenefit base cap wage ≤ base ∧
    (wage ≤ cap → netBenefit base cap wage + wage ≤ cap) ∧
    (netBenefit base cap wage = 0 ↔ base = 0 ∨ cap ≤ wage) := by
  unfold netBenefit
  omega
theorem adjusted_nonincreasing (base cap a b : Nat) (h : a ≤ b) :
    netBenefit base cap b ≤ netBenefit base cap a := by
  unfold netBenefit
  omega
theorem care_wage_cap (w : Nat) :
    3203 ≤ wageWithLimits false w ∧
    wageWithLimits false w ≤ wageWithLimits true w ∧
    wageWithLimits false w ≤ 16540 ∧ wageWithLimits true w ≤ 18220 := by
  simp [wageWithLimits]
  omega

def supportedDays (partner : Bool) (n : Nat) :=
  if partner ∧ 14 ≤ n then min 28 n else 0
theorem support_day_range (partner : Bool) (n : Nat) :
    (0 < supportedDays partner n ↔ partner ∧ 14 ≤ n) ∧
    supportedDays partner n ≤ 28 ∧ supportedDays partner n ≤ n := by
  cases partner
  · simp [supportedDays]
  · simp [supportedDays]
    split <;> omega

def halfUp (n d : Nat) := (2 * n + d) / (2 * d)
def shortRate (w base : Nat) :=
  let pct := halfUp (w * 10000) base
  if w ≥ base then 0 else if w * 10 ≤ base * 9 then 1000
  else halfUp 90000000 pct - 9000
def shortDue (raw w : Nat) :=
  let due := netBenefit raw 484121 w
  if 2562 < due then due else 0
theorem short_amount_bounds (raw w : Nat) :
    (0 < shortDue raw w ↔ 2562 < raw ∧ w + 2562 < 484121) ∧
    (0 < shortDue raw w → shortDue raw w + w ≤ 484121) := by
  unfold shortDue netBenefit
  dsimp only
  split <;> omega
theorem short_worked_examples :
    shortRate 280000 300000 = 643 ∧
    shortDue (280000 * shortRate 280000 300000 / 10000) 280000 = 18004 ∧
    shortDue (450000 * shortRate 450000 496200 / 10000) 450000 = 34121 ∧
    shortDue 45000 450000 ≠ 31121 := by decide

def taxWithoutBenefit (earned benefit : Nat) := earned + benefit - benefit
theorem benefit_income_excluded (earned a b : Nat) :
    taxWithoutBenefit earned a = earned ∧
    taxWithoutBenefit earned a = taxWithoutBenefit earned b := by
  unfold taxWithoutBenefit
  omega

def filingMonth (startMonth day duration : Nat) :=
  startMonth + duration - (if day = 1 then 1 else 0)
theorem filing_first_day (m d n : Nat) (hn : n > 0) (hd : 1 < d) :
    filingMonth m 1 n + 1 = filingMonth m d n ∧ filingMonth m d n = m + n := by
  simp [filingMonth, Nat.ne_of_gt hd]
  omega

def premiumMonths (mother : Bool) (ends days : Nat) :=
  if ends = 0 ∧ mother = false ∧ 14 ≤ days then 1 else ends
theorem premium_exception (ends days : Nat) :
    premiumMonths true ends days = ends ∧
    (premiumMonths true ends days < premiumMonths false ends days ↔ ends = 0 ∧ 14 ≤ days) := by
  simp [premiumMonths]
  split <;> omega

def bonusExempt (first last oneMonth bonusEnd : Nat) :=
  decide (first ≤ bonusEnd ∧ bonusEnd ≤ last ∧ oneMonth < last)
theorem bonus_exact_month (first last oneMonth b : Nat) (h : last ≤ oneMonth) :
    bonusExempt first last oneMonth b = false := by
  simp [bonusExempt]
  omega
def pensionBack (start stop applied : Nat) :=
  min stop applied - max start (applied - 24)
theorem pension_month_cap (start stop applied : Nat) :
    pensionBack start stop applied ≤ 24 ∧
    pensionBack start stop applied ≤ stop - start ∧
    (stop + 24 ≤ applied → pensionBack start stop applied = 0) := by
  unfold pensionBack
  omega

-- Road traffic. Each Boolean is a fact within the rule's stated scope.
-- The differential runner enumerates the realizable combinations separately.
def walkSide (separated unavoidable : Bool) : Bool × Bool × Bool :=
  (separated && !unavoidable, !separated && !unavoidable, !separated && unavoidable)

theorem walk_side_exclusive : ∀ s u : Bool,
    let x := walkSide s u
    (x.2.1 = true ∨ x.2.2 = true ↔ s = false) ∧
    ¬ (x.2.1 = true ∧ x.2.2 = true) ∧
    (x.1 = true → x.2.1 = false ∧ x.2.2 = false) := by decide

def footProhibited (badPlace badAngle close onCrossing obeySignal : Bool) : Bool :=
  badPlace || badAngle || (close && !(onCrossing || obeySignal))

theorem foot_exceptions : ∀ p a on sig : Bool,
    (on = true ∨ sig = true) →
    (footProhibited p a true on sig = false ↔ p = false ∧ a = false) := by decide

def stripOk (left signedClosed obstruct : Bool) := left && !(signedClosed || obstruct)

theorem strip_requires_all : ∀ l b o : Bool,
    stripOk l b o = true ↔ l = true ∧ b = false ∧ o = false := by decide

def cycleSidewalk (marked present impede : Bool) : Bool × Bool :=
  (!(marked && !present), impede)

theorem cycle_sidewalk_empty : ∀ m p : Bool,
    ((cycleSidewalk m p false).1 = false ↔ m = true ∧ p = false) ∧
    (cycleSidewalk m true true = (true, true)) := by decide

def passCycle (overtaking sufficient : Bool) : Bool × Bool :=
  (!(overtaking || sufficient), overtaking)

theorem cycle_pass_disjoint : ∀ o g : Bool,
    let x := passCycle o g
    ¬ (x.1 = true ∧ x.2 = true) ∧
    (x.1 = false ∧ x.2 = false ↔ g = true ∧ o = false) := by decide

def yieldCrossing (crossing intent obscured : Bool) : Bool × Bool :=
  (obscured || crossing || intent, crossing || intent)

theorem crossing_stages : ∀ c i h : Bool,
    let x := yieldCrossing c i h
    (x.2 = true → x.1 = true) ∧
    (x = (true, false) ↔ h = true ∧ c = false ∧ i = false) := by decide

def passStopped (onOrBefore inFront barred : Bool) :=
  onOrBefore && inFront && !barred

theorem stopped_signal : ∀ atLine pass : Bool,
    passStopped atLine pass true = false ∧
    (passStopped atLine pass false = true ↔ atLine = true ∧ pass = true) := by decide

-- The 30 m interval starts at the near edge. Both endpoints are included.
def passMoving (cm : Nat) (overtaking barred : Bool) : Bool :=
  decide (cm ≤ 30 * 100) && (overtaking || !barred)

theorem moving_limit (n : Nat) (o b : Bool) :
    passMoving n o b = true ↔ n < 3001 ∧ (o = true ∨ b = false) := by
  cases o <;> cases b <;> simp [passMoving] <;> omega

theorem moving_signal_exception (n : Nat) :
    passMoving n true true = passMoving n true false ∧
    passMoving n false true = false ∧
    passMoving n false false = passMoving n true false := by simp [passMoving]

def unmarkedDuty (nearby crossing : Bool) := nearby && crossing

theorem unmarked_needs_crossing : ∀ n c : Bool,
    unmarkedDuty n c = false ↔ n = false ∨ c = false := by decide

def signedStop (controlled designated line : Bool) : Bool × Bool :=
  (!controlled && designated, !controlled && designated && line)

theorem stop_location : ∀ c d : Bool,
    (signedStop c d true).1 = (signedStop c d false).1 ∧
    (signedStop c d false).2 = false ∧
    (signedStop c d true).2 = (signedStop c d true).1 := by decide

def slowAt (sign bendOrSlope blind controlled priority : Bool) :=
  sign || bendOrSlope || (blind && !(controlled || priority))

theorem slow_priority_limited : ∀ s b x c p : Bool,
    (c = true ∨ p = true) →
    (slowAt s b x c p = true ↔ s = true ∨ b = true) := by decide

def railDuty (blocked go halt : Bool) : Bool × Bool :=
  (blocked || halt, blocked || halt || !go)

theorem rail_override : ∀ b g h : Bool,
    let x := railDuty b g h
    (x.1 = true → x.2 = true) ∧
    (x.2 = false ↔ b = false ∧ h = false ∧ g = true) := by decide

def makeWay (junction oneWay obstructs : Bool) : Bool × Bool :=
  (oneWay && obstructs, junction)

theorem emergency_stop_independent : ∀ j w o : Bool,
    (makeWay j w o).2 = (makeWay j false false).2 ∧
    ((makeWay j w o).1 = true ↔ w = true ∧ o = true) := by decide

def hornDuty (designated otherDuty necessary : Bool) : Bool × Bool :=
  (designated || otherDuty, !(designated || otherDuty || necessary))

theorem horn_disjoint : ∀ d o n : Bool,
    let x := hornDuty d o n
    ¬ (x.1 = true ∧ x.2 = true) ∧
    (x = (false, false) ↔ n = true ∧ d = false ∧ o = false) := by decide

def blockedEntry (controlled wouldStop hinder protectedStopRisk : Bool) :=
  (controlled && wouldStop && hinder) || protectedStopRisk

theorem blocked_locations : ∀ c s h : Bool,
    blockedEntry c s h true = true ∧
    (blockedEntry c s h false = true ↔ c = true ∧ s = true ∧ h = true) := by decide

def busDuty (marked pickup flashing : Bool) := marked && pickup && flashing

theorem bus_requires_pickup : ∀ m p f : Bool,
    busDuty m p f = false ↔ m = false ∨ p = false ∨ f = false := by decide

def junctionDuty (ours theirs wider left : Bool) : Bool × Bool :=
  let slow := !ours && (theirs || wider)
  (slow, slow || (!ours && left))

theorem junction_left : ∀ a b w l : Bool,
    let x := junctionDuty a b w l
    (x.1 = true → x.2 = true) ∧
    (x = (false, true) ↔ a = false ∧ b = false ∧ w = false ∧ l = true) := by decide

-- 民法766条の3・308条の2、令和6年法律第33号附則3条、
-- 令和7年法務省令第56号。年月日は YYYYMMDD、金額は円。
-- 監護の継続、支払の例外がないこと、各期分の成立などは前提。
def legalSupport (divorced : Nat) (settled : Bool) (children : Nat) : Option Nat :=
  if divorced ≥ 20260401 ∧ settled = false then some (20000 * children) else none

theorem statutory_support (d : Nat) (s : Bool) (n v : Nat) :
    legalSupport d s n = some v ↔ 20260401 ≤ d ∧ s = false ∧ 20000 * n = v := by
  unfold legalSupport
  split <;> simp_all <;> omega

theorem support_by_child (d n : Nat) (h : 20260401 ≤ d) :
    legalSupport d false (n+1) = some (20000 * n + 20000) := by
  simp [legalSupport, h, Nat.mul_succ]

def securePortion (due children : Nat) := min due (80000 * children)
def priorityAmount (_divorce _agreement accrued due children : Nat) : Option Nat :=
  if accrued < 20260401 then none else some (securePortion due children)

theorem priority_by_instalment (d a d' a' accrued due n : Nat) :
    priorityAmount d a accrued due n = priorityAmount d' a' accrued due n ∧
    (priorityAmount d a accrued due n = none ↔ accrued < 20260401) := by
  unfold priorityAmount
  split <;> simp <;> omega

theorem security_cap (p n : Nat) :
    securePortion p n ≤ p ∧ securePortion p n ≤ 80000 * n ∧
    (securePortion p n = p ↔ p ≤ 80000 * n) ∧
    (securePortion p n = 80000 * n ↔ 80000 * n ≤ p) := by
  unfold securePortion
  omega

-- 民法768条、厚生年金保険法78条の2・施行規則78条の17。
-- 例外・休日調整を含まない、離婚日の翌日からの期間。
def divorceYears (d : Nat) := if d ≥ 20260401 then 5 else 2

theorem old_divorce_period (d : Nat) :
    (divorceYears d = 2 ↔ d < 20260401) ∧
    (divorceYears d = 5 ↔ 20260401 ≤ d) := by
  unfold divorceYears
  split <;> omega

def divorceEndDay (day last targetLast : Nat) :=
  if day = last then targetLast else min day targetLast

theorem divorce_month_end (last targetLast : Nat) :
    divorceEndDay last last targetLast = targetLast := by
  simp [divorceEndDay]

-- 親権者双方、監護者等の別段の定めがない場合の民法824条の2。
def oneParent (daily urgent unavailable : Bool) := daily || urgent || unavailable

theorem joint_act_conditions : ∀ d u x : Bool,
    (oneParent d u x = false ↔ d = false ∧ u = false ∧ x = false) ∧
    (oneParent d u x = true ↔ d = true ∨ u = true ∨ x = true) := by decide

-- 個人住民税。年月日は YYYYMMDD の自然数で与え、課税年度の元日と比較する。
def newMunicipality (year moved : Nat) : Bool := decide (moved ≤ year * 10000 + 101)

theorem january_first_address (y d : Nat) :
    (newMunicipality y d = true ↔ d ≤ y * 10000 + 101) ∧
    newMunicipality y (y * 10000 + 101) = true ∧
    newMunicipality y (y * 10000 + 102) = false := by
  simp [newMunicipality] <;> omega

-- 地方税法20条の4の2。後続の各期額をひと組として取り分け、残りを初回に足す。
def assessedParts (total periods unit : Nat) : Nat × Nat :=
  let share := total / (periods * unit) * unit
  (share + total % (periods * unit), share)

theorem ordinary_four_parts (a : Nat) :
    let p := assessedParts a 4 1000
    p.1 + 3 * p.2 = a ∧ p.2 % 1000 = 0 ∧ p.2 ≤ p.1 ∧ p.1 < p.2 + 4000 := by
  simp [assessedParts] <;> omega

theorem wage_twelve_parts (a : Nat) :
    let p := assessedParts a 12 100
    p.1 + 11 * p.2 = a ∧ p.2 % 100 = 0 ∧ p.2 ≤ p.1 ∧ p.1 < p.2 + 1200 := by
  simp [assessedParts] <;> omega

def pensionParts (a paid : Nat) : Option (Nat × Nat) :=
  if paid ≤ a then some (assessedParts (a - paid) 3 100) else none

theorem pension_three_parts (a paid : Nat) (h : paid ≤ a) :
    let p := assessedParts (a - paid) 3 100
    pensionParts a paid = some p ∧ paid + p.1 + 2 * p.2 = a ∧
    p.2 % 100 = 0 ∧ p.2 ≤ p.1 ∧ p.1 < p.2 + 300 := by
  simp [pensionParts,h,assessedParts] <;> omega

theorem pension_overpayment (a paid : Nat) :
    pensionParts a paid = none ↔ a < paid := by
  unfold pensionParts
  split <;> simp_all <;> omega

-- 通常の退職時の一括徴収義務。1〜4月、又は6〜12月の申出ありに限る。
def lumpWindow (month : Nat) (asked : Bool) : Bool :=
  decide ((1 ≤ month ∧ month ≤ 4) ∨ (6 ≤ month ∧ month ≤ 12 ∧ asked = true))
def lumpOwed (month : Nat) (asked : Bool) (balance pay : Nat) : Bool :=
  lumpWindow month asked && decide (balance < pay)

theorem lump_strict (m balance pay : Nat) (asked : Bool) :
    (lumpOwed m asked balance pay = true ↔ lumpWindow m asked = true ∧ balance < pay) ∧
    lumpOwed m asked balance balance = false := by
  simp [lumpOwed]

theorem lump_months (m : Nat) (hm : 1 ≤ m) (hy : m ≤ 12) (asked : Bool) :
    (lumpWindow m false = true ↔ m ≤ 4) ∧
    (lumpWindow m true = true ↔ m ≠ 5) ∧ lumpWindow 5 asked = false := by
  simp [lumpWindow] <;> omega

-- 道路交通。選択肢の番号は Compare.lean と scripts/proofs.ts の接続部で検査する。
-- 0 は保留。信号は 1 通過、2 進行禁止、3 一時停止、4 注意して進む。
-- 通行者は普通車、自転車、歩行者、横断歩道の普通自転車、要確認の順。
def straightLight (who lamp : Nat) : Nat :=
  if who ≥ 4 ∨ lamp ≥ 10 then 0
  else if lamp ≥ 7 then
    if who < 2 then 0 else if lamp = 9 then 1 else 2
  else if who = 3 then 0
  else if lamp = 1 then if who = 2 then 4 else 3
  else if lamp = 4 then 4
  else if lamp = 0 ∨ lamp = 2 then 2
  else if who = 2 ∧ lamp ≠ 5 then 0
  else 1

theorem blink_red_vehicle : ∀ w : Fin 5, ∀ l : Fin 11,
    straightLight w.val l.val = 3 ↔ (w.val < 2 ∧ l.val = 1) := by decide

theorem flash_distinctions :
    straightLight 2 1 = 4 ∧ straightLight 2 8 = 2 ∧ straightLight 3 8 = 2 ∧
    ∀ w : Fin 3, straightLight w.val 4 = 4 := by decide

theorem amber_exception : ∀ w : Fin 2,
    straightLight w.val 2 = 2 ∧ straightLight w.val 3 = 1 ∧
    straightLight w.val 0 = 2 ∧ straightLight w.val 6 = 1 := by decide

-- 速度の指定を 0 なし・1～11 は時速20～120、12 不明に符号化。
-- 普通乗用車。他の車両区分 (7) と道路区分だけ不明 (6) を区別。
def roadCeiling (zone sign : Nat) : Nat :=
  if zone ≥ 7 ∨ sign ≥ 12 then 0
  else if sign > 0 then 10 * (sign + 1)
  else if zone = 6 then 0
  else if zone = 4 then 100
  else if zone = 0 then 30
  else 60

theorem speed_sign_first (zone sign : Nat) (car : zone < 7) (pos : 1 ≤ sign) (known : sign ≤ 11) :
    roadCeiling zone sign = 10 * (sign + 1) := by
  simp [roadCeiling, Nat.not_le.mpr car, show ¬ (12 ≤ sign) by omega, show sign > 0 by omega]

theorem speed_default_roads : ∀ z : Fin 8,
    (roadCeiling z.val 0 = 30 ↔ z.val = 0) ∧
    (roadCeiling z.val 0 = 100 ↔ z.val = 4) ∧
    (roadCeiling z.val 0 = 60 ↔ z.val ∈ [1,2,3,5]) ∧ roadCeiling z.val 12 = 0 := by decide

-- 以下では 1 は義務・禁止なし、2 はあり。
def buckle (seat reason : Nat) : Nat :=
  if seat ≥ 3 ∨ reason ≥ 5 then 0
  else if reason = 2 ∨ reason = 3 ∨ (seat = 0 ∧ reason = 1) then 1 else 2

theorem belt_backing : ∀ s : Fin 3,
    (buckle s.val 1 = 1 ↔ s.val = 0) ∧ buckle s.val 4 = buckle s.val 0 ∧
    buckle s.val 4 = 2 ∧ buckle s.val 3 = 1 := by decide

theorem belt_passenger : ∀ x : Fin 6, buckle 1 x.val = buckle 2 x.val := by decide

def mobileUse (vehicle action : Nat) : Nat :=
  if vehicle ≥ 4 ∨ action ≥ 4 then 0
  else if vehicle = 3 then 1
  else if action = 0 ∨ action = 1 then 2 else 1

theorem phone_scope : ∀ v : Fin 5, ∀ a : Fin 5,
    mobileUse v.val a.val = 2 ↔ (v.val < 3 ∧ a.val < 2) := by decide

theorem phone_rescue : ∀ v : Fin 3, mobileUse v.val 2 = 1 ∧ mobileUse v.val 1 = 2 := by decide

-- 道交法65条。該当項の番号を返す。残酒不明から運転可を出さない。
def alcoholParagraph (act : Nat) : Nat :=
  if act < 2 then 1 else if act < 5 then act else 0

theorem alcohol_roles : ∀ a : Fin 7,
    (alcoholParagraph a.val = 1 ↔ a.val < 2) ∧
    (alcoholParagraph a.val = 0 ↔ a.val ≥ 5) ∧
    (2 ≤ a.val ∧ a.val < 5 → alcoholParagraph a.val = a.val) := by decide

def suddenBrake (kind reason : Nat) : Nat :=
  if kind = 2 then 1
  else if kind ≥ 3 ∨ reason ≥ 2 then 0
  else if reason = 1 then 2 else 1

theorem brake_necessity : ∀ k : Fin 4, ∀ r : Fin 3,
    (suddenBrake k.val r.val = 2 ↔ k.val < 2 ∧ r.val = 1) ∧
    (suddenBrake k.val r.val = 1 ↔ k.val = 2 ∨ (k.val < 2 ∧ r.val = 0)) := by decide

-- 0 普通2台、1 3台以上、2 普通以外を含む、3 種類不明の2台、4 不明。
def parallelRiding (group sign : Nat) : Nat :=
  if group ≥ 4 then 0
  else if group = 0 ∧ sign = 0 then 1
  else if group = 1 ∨ group = 2 ∨ sign = 1 then 2 else 0

theorem parallel_only_pair : ∀ g : Fin 5, ∀ s : Fin 3,
    parallelRiding g.val s.val = 1 ↔ g.val = 0 ∧ s.val = 0 := by decide

theorem parallel_exclusion : ∀ s : Fin 3,
    parallelRiding 1 s.val = 2 ∧ parallelRiding 2 s.val = 2 ∧
    (parallelRiding 3 s.val = 2 ↔ s.val = 1) := by decide

-- 自転車の選択式の判定。0 は確認が必要な入力を示す。
-- 適合・義務の有無は 1 が該当しない、2 が該当する。後方・横断・右左折は下記の区分。
-- 寸法の単位は cm。構造等は 0 全条件を満たす、1 構造不適合、2 けん引、3 未確認。
def cycleSize (len width kind : Nat) : Nat :=
  if len > 190 ∨ width > 60 then 1
  else if kind = 0 then 2 else if kind < 3 then 1 else 0

theorem cycle_size_exact (l w k : Nat) :
    cycleSize l w k = 2 ↔ l ≤ 190 ∧ w ≤ 60 ∧ k = 0 := by
  unfold cycleSize
  split
  · omega
  split
  · omega
  split <;> omega

theorem cycle_size_outside (l w k : Nat) (h : 190 < l ∨ 60 < w) :
    cycleSize l w k = 1 := by
  simp [cycleSize, h]

theorem cycle_size_boundary :
    cycleSize 190 60 0 = 2 ∧ cycleSize 191 60 0 = 1 ∧ cycleSize 190 61 0 = 1 := by decide

-- 車輪は前後、前のみ、後のみ、制動なし、未確認。性能は適合、距離超過、不円滑、未確認。
def cycleStopping (wheel test : Nat) : Nat :=
  if wheel = 0 ∧ test = 0 then 2
  else if 0 < wheel ∧ wheel < 4 ∨ 0 < test ∧ test < 3 then 1 else 0

theorem cycle_stop_both : ∀ w : Fin 5, ∀ t : Fin 4,
    cycleStopping w.val t.val = 2 ↔ w.val = 0 ∧ t.val = 0 := by decide

theorem cycle_stop_failure : ∀ w : Fin 5, ∀ t : Fin 4,
    cycleStopping w.val t.val = 1 ↔ (w.val = 1 ∨ w.val = 2 ∨ w.val = 3 ∨ t.val = 1 ∨ t.val = 2) := by decide

-- 場面は通常、暗く視界50m以下、照明条件を満たすトンネル、ほかの明瞭なトンネル、不明。
def cycleLighting (time site : Nat) : Nat :=
  if site = 1 then 2 else if site = 2 then 1
  else if time = 2 ∨ site = 4 then 0 else if time = 0 then 2 else 1

theorem cycle_light_dark : ∀ t : Fin 3,
    cycleLighting t.val 1 = 2 ∧ cycleLighting t.val 2 = 1 := by decide

theorem cycle_light_night : ∀ t : Fin 3, ∀ p : Fin 5,
    cycleLighting t.val p.val = 2 ↔ p.val = 1 ∨ (t.val = 0 ∧ (p.val = 0 ∨ p.val = 3)) := by decide

-- 後方は 1 例外・適用外、2 基準に合う反射器材、3 装備不適合。
def cycleRear (lamp mirror : Nat) : Nat :=
  if lamp = 0 ∨ lamp = 2 then 1
  else if lamp = 3 ∨ mirror = 5 then 0 else if mirror ≤ 1 then 2 else 3

theorem cycle_rear_exception : ∀ l : Fin 4, ∀ r : Fin 6,
    cycleRear l.val r.val = 1 ↔ l.val = 0 ∨ l.val = 2 := by decide

theorem cycle_rear_ban : ∀ l : Fin 4, ∀ r : Fin 6,
    cycleRear l.val r.val = 3 ↔ l.val = 1 ∧ 2 ≤ r.val ∧ r.val ≤ 4 := by decide

def cycleWay (way cause : Nat) : Nat :=
  if way = 1 ∨ way = 2 then 1
  else if way = 3 ∨ cause = 3 then 0 else if cause = 0 then 2 else 1

theorem cycle_way_only : ∀ p : Fin 4, ∀ c : Fin 4,
    cycleWay p.val c.val = 2 ↔ p.val = 0 ∧ c.val = 0 := by decide

theorem cycle_way_lane : ∀ c : Fin 4, cycleWay 2 c.val = 1 := by decide

-- 横断帯を使う義務なら偶数。妨害のおそれは 3 と 4。
def cycleCrossing (place risk : Nat) : Nat :=
  if place = 3 ∨ risk = 3 then 0
  else if place = 2 then (if risk = 2 then 1 else 3)
  else if risk = 2 then 2 else 4

theorem cycle_cross_block : ∀ p : Fin 4, ∀ r : Fin 4,
    cycleCrossing p.val r.val ≥ 3 ↔ p.val < 3 ∧ r.val ≤ 1 := by decide

theorem cycle_cross_route : ∀ p : Fin 4, ∀ r : Fin 4,
    (cycleCrossing p.val r.val = 2 ∨ cycleCrossing p.val r.val = 4) ↔
      p.val < 2 ∧ r.val < 3 := by decide

-- 1 左折、2 無信号の二段階右折、3 信号ありの二段階右折、4 自転車横断帯。
def cycleCorner (dir site : Nat) : Nat :=
  if dir = 2 ∨ site = 3 then 0 else if site = 2 then 4
  else if dir = 1 then 1 else site + 2

theorem cycle_corner_route : ∀ d : Fin 3, ∀ s : Fin 4,
    cycleCorner d.val s.val = 4 ↔ d.val < 2 ∧ s.val = 2 := by decide

theorem cycle_corner_signal : ∀ d : Fin 3, ∀ s : Fin 4,
    cycleCorner d.val s.val = 3 ↔ d.val = 0 ∧ s.val = 1 := by decide

-- 電動アシストの法定上限。補助力/人力の14倍を自然数で表す。
-- 0=通常、1=対象リヤカー、2=車種未確認。最後は24km/h未満で保留。
def assist14 (v k : Nat) : Option Nat :=
  if v ≥ 24 then some 0
  else if k = 0 then some (28 - 2 * (v - 10))
  else if k = 1 then some (42 - 3 * (v - 10))
  else none

-- 0=保留、1=超過、2=上限以内。実測値 p は人力に対する整数%。
def assistVerdict (v k p : Nat) : Nat :=
  match assist14 v k with
  | none => 0
  | some c => if 14 * p ≤ 100 * c then 2 else 1

theorem assist_cutoff (v k : Nat) (h : 24 ≤ v) :
    assist14 v k = some 0 := by simp [assist14, h]

theorem assist_ordinary_full (v : Nat) :
    assist14 v 0 = some (2 * min 14 (24 - v)) := by
  unfold assist14
  split
  · congr 1; omega
  · simp only [ite_true]; congr 1; omega

theorem assist_trailer_full (v : Nat) :
    assist14 v 1 = some (3 * min 14 (24 - v)) := by
  unfold assist14
  split
  · congr 1; omega
  · simp only [ite_true, ite_false, Nat.reduceEqDiff]; congr 1; omega

theorem assist_decreases (v w k a b : Nat) (h : v ≤ w)
    (hv : assist14 v k = some a) (hw : assist14 w k = some b) : b ≤ a := by
  unfold assist14 at hv hw
  split at hv <;> split at hw <;> simp_all <;> try omega
  split at hv <;> split at hw <;> simp_all <;> try omega

theorem assist_measure_whole (v k p c : Nat) (h : assist14 v k = some c) :
    assistVerdict v k p = 2 ↔ 14 * p ≤ 100 * c := by
  simp [assistVerdict, h]

theorem assist_exact_ordinary (v p : Nat) (lo : 10 ≤ v) (hi : v ≤ 24) :
    assistVerdict v 0 p = 2 ↔ 7 * p + 100 * v ≤ 2400 := by
  rw [assist_measure_whole v 0 p _ (assist_ordinary_full v)]
  omega

theorem assist_exact_trailer (v p : Nat) (lo : 10 ≤ v) (hi : v ≤ 24) :
    assistVerdict v 1 p = 2 ↔ 14 * p + 300 * v ≤ 7200 := by
  rw [assist_measure_whole v 1 p _ (assist_trailer_full v)]
  omega

theorem assist_no_rounding :
    assistVerdict 11 0 185 = 2 ∧ assistVerdict 11 0 186 = 1 := by decide

theorem assist_hold_kind (v p : Nat) (h : v < 24) :
    assistVerdict v 2 p = 0 := by
  simp [assistVerdict, assist14, Nat.not_le.mpr h]

-- 特定小型の車体。長さ・幅はcm、定格はW、最高速度はkm/h。
-- g=0で機構適合、1～3で不適合、4で機構不明。0保留、1不適合、2適合。
def smallStructure (l w r v g : Nat) : Nat :=
  if l > 190 ∨ w > 60 ∨ r > 600 ∨ v > 20 then 1
  else if g = 4 then 0 else if g = 0 then 2 else 1

theorem small_structure_iff (l w r v g : Nat) :
    smallStructure l w r v g = 2 ↔
      l ≤ 190 ∧ w ≤ 60 ∧ r ≤ 600 ∧ v ≤ 20 ∧ g = 0 := by
  unfold smallStructure
  split
  · omega
  split
  · omega
  split <;> omega

theorem small_structure_hold (l w r v g : Nat) :
    smallStructure l w r v g = 0 ↔
      l ≤ 190 ∧ w ≤ 60 ∧ r ≤ 600 ∧ v ≤ 20 ∧ g = 4 := by
  unfold smallStructure
  split
  · omega
  split
  · omega
  split <;> omega

theorem small_structure_excess (l w r v g : Nat)
    (h : 190 < l ∨ 60 < w ∨ 600 < r ∨ 20 < v) :
    smallStructure l w r v g = 1 := by simp [smallStructure, h]

def smallRider (k a : Nat) : Nat :=
  if k = 0 then if a < 16 then 1 else 2 else 0

theorem small_rider_age (k a : Nat) :
    smallRider k a = 2 ↔ k = 0 ∧ 16 ≤ a := by
  unfold smallRider
  split
  · split <;> omega
  · omega

theorem small_rider_class (k a : Nat) :
    smallRider k a = 0 ↔ k ≠ 0 := by
  unfold smallRider
  split
  · split <;> omega
  · omega

-- 表示・速度、車体、標識と指示はそれぞれ0が適合、末尾が未確認。
def smallSide (s b p : Nat) : Nat :=
  if s + b + p = 0 then 2
  else if (s = 0 ∨ s = 3) ∧ (b = 0 ∨ b = 4) ∧ (p = 0 ∨ p = 3) then 0
  else 1

theorem small_walk_only (s b p : Nat) :
    smallSide s b p = 2 ↔ s = 0 ∧ b = 0 ∧ p = 0 := by
  unfold smallSide
  split
  · omega
  split <;> omega

theorem small_walk_ban (s b p : Nat)
    (h : s = 1 ∨ s = 2 ∨ b = 1 ∨ b = 2 ∨ b = 3 ∨ p = 1 ∨ p = 2) :
    smallSide s b p = 1 := by
  unfold smallSide
  split
  · omega
  split <;> omega

theorem small_walk_unknown : ∀ s : Fin 4, ∀ b : Fin 5, ∀ p : Fin 4,
    smallSide s.val b.val p.val = 0 ↔
    (s.val = 3 ∨ b.val = 4 ∨ p.val = 3) ∧ (s.val = 0 ∨ s.val = 3) ∧
    (b.val = 0 ∨ b.val = 4) ∧ (p.val = 0 ∨ p.val = 3) := by decide

-- ペダル使用、動力、惰性、押し歩き、不明。区分0=一般原付等、1=特定小型、2=不明。
-- 運転かつ免許が必要なとき2、運転だが不要なとき1、保留0。
def pedalDuty (k m : Nat) : Nat :=
  if m < 3 ∧ k < 2 then 2 - k else 0

theorem pedal_human (k : Nat) :
    pedalDuty k 0 = pedalDuty k 1 ∧ pedalDuty k 0 = pedalDuty k 2 := by
  simp [pedalDuty]

theorem pedal_license (k m : Nat) :
    pedalDuty k m = 2 ↔ k = 0 ∧ m < 3 := by
  unfold pedalDuty
  split <;> omega

theorem pedal_special (k m : Nat) :
    pedalDuty k m = 1 ↔ k = 1 ∧ m < 3 := by
  unfold pedalDuty
  split <;> omega

theorem pedal_hold (k m : Nat) :
    pedalDuty k m = 0 ↔ k ≥ 2 ∨ m ≥ 3 := by
  unfold pedalDuty
  split <;> omega

-- Labor Standards Act 16, 22, 24 and 91. Enumerations are checked against the
-- actual choice order in the comparator. Code 0 is referral, 1 no, 2 yes,
-- 3 inconsistent. Pay date codes separately retain both independent conditions.
def sanctionCode (scope daily gross one total : Nat) : Nat :=
  if scope ≠ 0 then 0
  else if total < one ∨ (one = 0 ∧ total ≠ 0) then 3
  else if one ≤ daily / 2 ∧ total ≤ gross / 10 then 2 else 1

theorem sanction_whole_yen (d g a b : Nat) :
    (a ≤ d / 2 ∧ b ≤ g / 10) ↔ 2 * a ≤ d ∧ 10 * b ≤ g := by omega

theorem sanction_valid_iff (s d g a b : Nat) :
    sanctionCode s d g a b = 2 ↔
    s = 0 ∧ a ≤ b ∧ (a ≠ 0 ∨ b = 0) ∧ 2 * a ≤ d ∧ 10 * b ≤ g := by
  unfold sanctionCode
  repeat' first | omega | split

theorem sanction_over_iff (d g a b : Nat) (h : a ≤ b) (h' : a ≠ 0 ∨ b = 0) :
    sanctionCode 0 d g a b = 1 ↔ 0 < (a - d / 2) + (b - g / 10) := by
  unfold sanctionCode
  repeat' first | omega | split

theorem sanction_impossible_iff (d g a b : Nat) :
    sanctionCode 0 d g a b = 3 ↔ b < a ∨ (a = 0 ∧ 0 < b) := by
  unfold sanctionCode
  repeat' first | omega | split

theorem sanction_next_yen (d g : Nat) :
    d < 2 * (d / 2 + 1) ∧ g < 10 * (g / 10 + 1) := by omega

def penaltyTerm (k m : Nat) : Nat :=
  if k = 0 ∧ m < 3 then (if m = 2 then 1 else 2) else 0

theorem penalty_ban (k m : Nat) :
    penaltyTerm k m = 2 ↔ k = 0 ∧ (m = 0 ∨ m = 1) := by
  unfold penaltyTerm
  repeat' first | omega | split

theorem penalty_actual (k m : Nat) :
    penaltyTerm k m = 1 ↔ k = 0 ∧ m = 2 := by
  unfold penaltyTerm
  repeat' first | omega | split

def payException (k b : Nat) : Nat :=
  if k ≠ 0 ∨ 5 ≤ b then 0 else if b ≤ 2 then 2 else 1

theorem deduction_basis (k b : Nat) :
    payException k b = 2 ↔ k = 0 ∧ (b = 0 ∨ b = 1 ∨ b = 2) := by
  unfold payException
  repeat' first | omega | split

theorem deduction_outside (k b : Nat) :
    payException k b = 1 ↔ k = 0 ∧ (b = 3 ∨ b = 4) := by
  unfold payException
  repeat' first | omega | split

-- 0 referral, 3 exempt, 4 neither, 5 fixed only, 6 monthly only, 7 both.
def payDays (k p : Nat) : Nat :=
  if k > 2 then 0
  else if k ≥ 1 then 3
  else if p = 0 then 7
  else if p = 1 then 5
  else if p < 4 then 6
  else if p = 4 then 4 else 0

theorem pay_dates_both (k p : Nat) : payDays k p = 7 ↔ k = 0 ∧ p = 0 := by
  unfold payDays
  repeat' first | omega | split

theorem pay_dates_exempt (k p : Nat) : payDays k p = 3 ↔ k = 1 ∨ k = 2 := by
  unfold payDays
  repeat' first | omega | split

theorem pay_dates_monthly (k p : Nat) :
    6 ≤ payDays k p ↔ k = 0 ∧ (p = 0 ∨ p = 2 ∨ p = 3) := by
  unfold payDays
  repeat' first | omega | split

theorem pay_dates_fixed (k p : Nat) :
    (payDays k p = 5 ∨ payDays k p = 7) ↔ k = 0 ∧ p ≤ 1 := by
  unfold payDays
  repeat' first | omega | split

def exitItem (k req : Nat) : Nat :=
  if 6 ≤ k then 0 else if req = 1 then 1 else if k < 5 ∧ req = 0 then 2 else 0

theorem exit_must_certify (k req : Nat) :
    exitItem k req = 2 ↔ k < 5 ∧ req = 0 := by
  unfold exitItem
  repeat' first | omega | split

theorem exit_no_extra (k req : Nat) :
    exitItem k req = 1 ↔ k < 6 ∧ req = 1 := by
  unfold exitItem
  repeat' first | omega | split

def reasonRequest (timing outcome : Nat) : Nat :=
  if timing = 1 ∧ outcome = 0 then 3
  else if timing ≠ 0 ∨ outcome ≥ 3 then 0
  else if outcome = 2 then 1 else 2

theorem reason_due (t x : Nat) :
    reasonRequest t x = 2 ↔ t = 0 ∧ (x = 0 ∨ x = 1) := by
  unfold reasonRequest
  repeat' first | omega | split

theorem reason_other_departure (t x : Nat) :
    reasonRequest t x = 1 ↔ t = 0 ∧ x = 2 := by
  unfold reasonRequest
  repeat' first | omega | split

theorem reason_timing_conflict (t x : Nat) :
    reasonRequest t x = 3 ↔ t = 1 ∧ x = 0 := by
  unfold reasonRequest
  repeat' first | omega | split

-- Shorter hours at work, equality, workplace conduct and union activity.
-- Zero always means that the scope or facts must be checked by a person.
def appointmentWeeks (advice w : Nat) : Nat :=
  if advice ≠ 0 then 0 else if w < 24 then 4 else if w < 36 then 2 else 1

def maternityRule (stage proof : Nat) : Nat :=
  if 3 ≤ stage ∨ 3 ≤ proof then 0 else if stage < 2 ∧ proof < 2 then 2 else 1

def sexArticle (phase ground : Nat) : Nat :=
  if ground ≠ 0 ∨ 4 ≤ phase then 0 else if phase = 0 then 5 else 6

-- Codes for each element are yes, no, unknown. A positive result is one
-- plus the number established. No unknown answer is interpreted as "no".
def environmentCount (rel scope harm : Nat) : Nat :=
  if rel < 2 ∧ scope < 2 ∧ harm < 2 then 4 - (rel + scope + harm) else 0

def reportedHarm (kind act link : Nat) : Nat :=
  if link = 0 ∧ kind < 5 ∧ act ≤ 1 ∧ (act = 1 ∨ kind ≠ 3) then 1 else 0

def equalPart (part duties changes : Nat) : Nat :=
  if 3 ≤ part ∨ 2 ≤ duties ∨ 2 ≤ changes then 0
  else if duties + changes = 0 then 2 else 1

def explanationLaw (part moment : Nat) : Nat :=
  if part < 3 ∧ moment < 3 then moment + 1 else 0

def unionLoss (activity reason : Nat) : Nat :=
  if reason ≠ 0 ∨ 4 ≤ activity then 0 else if activity < 3 then 1 else 4

def bargainLoss (party reason : Nat) : Nat :=
  if party = 0 ∧ reason < 2 then 2 - reason else 0

def strikeNeed (voters : Nat) : Nat := (voters + 2) / 2

def strikeMajority (method voters yes : Nat) : Nat :=
  if method ≥ 2 then 0 else if voters < yes then 3
  else if voters < 2 * yes then 2 else 1

theorem appointment_four (a w : Nat) :
    appointmentWeeks a w = 4 ↔ a = 0 ∧ w ≤ 23 := by
  unfold appointmentWeeks
  repeat' first | omega | split

theorem appointment_two (a w : Nat) :
    appointmentWeeks a w = 2 ↔ a = 0 ∧ 24 ≤ w ∧ w ≤ 35 := by
  unfold appointmentWeeks
  repeat' first | omega | split

theorem appointment_one (a w : Nat) :
    appointmentWeeks a w = 1 ↔ a = 0 ∧ 36 ≤ w := by
  unfold appointmentWeeks
  repeat' first | omega | split

theorem appointment_hold (a w : Nat) :
    appointmentWeeks a w = 0 ↔ a ≠ 0 := by
  unfold appointmentWeeks
  repeat' first | omega | split

theorem maternity_void (t p : Nat) :
    maternityRule t p = 2 ↔ (t = 0 ∨ t = 1) ∧ (p = 0 ∨ p = 1) := by
  unfold maternityRule
  repeat' first | omega | split

theorem maternity_other (t p : Nat) :
    maternityRule t p = 1 ↔ (t = 2 ∧ p ≤ 2) ∨ (p = 2 ∧ t ≤ 2) := by
  unfold maternityRule
  repeat' first | omega | split

theorem sex_hiring (p g : Nat) :
    sexArticle p g = 5 ↔ p = 0 ∧ g = 0 := by
  unfold sexArticle
  repeat' first | omega | split

theorem sex_treatment (p g : Nat) :
    sexArticle p g = 6 ↔ (p = 1 ∨ p = 2 ∨ p = 3) ∧ g = 0 := by
  unfold sexArticle
  repeat' first | omega | split

theorem environment_complete (a b c : Nat) :
    environmentCount a b c = 4 ↔ a = 0 ∧ b = 0 ∧ c = 0 := by
  unfold environmentCount
  repeat' first | omega | split

theorem environment_hold (a b c : Nat) :
    environmentCount a b c = 0 ↔ a ≥ 2 ∨ b ≥ 2 ∨ c ≥ 2 := by
  unfold environmentCount
  repeat' first | omega | split

theorem report_ban (k a r : Nat) :
    reportedHarm k a r = 1 ↔ k ≤ 4 ∧ r = 0 ∧ ((a = 0 ∧ k ≠ 3) ∨ a = 1) := by
  unfold reportedHarm
  repeat' first | omega | split

theorem report_job (a r : Nat) :
    reportedHarm 3 a r = 1 ↔ a = 1 ∧ r = 0 := by
  unfold reportedHarm
  repeat' first | omega | split

theorem part_equivalent (p d c : Nat) :
    equalPart p d c = 2 ↔ p ≤ 2 ∧ d = 0 ∧ c = 0 := by
  unfold equalPart
  repeat' first | omega | split

theorem part_check (p d c : Nat) :
    equalPart p d c = 0 ↔ 3 ≤ p ∨ d ≥ 2 ∨ c ≥ 2 := by
  unfold equalPart
  repeat' first | omega | split

theorem part_explain (p m : Nat) :
    explanationLaw p m = 2 ↔ p ≤ 2 ∧ m = 1 := by
  unfold explanationLaw
  repeat' first | omega | split

theorem part_no_penalty (p m : Nat) :
    explanationLaw p m = 3 ↔ p ≤ 2 ∧ m = 2 := by
  unfold explanationLaw
  repeat' first | omega | split

theorem union_membership (a r : Nat) :
    unionLoss a r = 1 ↔ a ≤ 2 ∧ r = 0 := by
  unfold unionLoss
  repeat' first | omega | split

theorem union_petition (a r : Nat) :
    unionLoss a r = 4 ↔ a = 3 ∧ r = 0 := by
  unfold unionLoss
  repeat' first | omega | split

theorem bargain_ban (p r : Nat) :
    bargainLoss p r = 2 ↔ p = 0 ∧ r = 0 := by
  unfold bargainLoss
  repeat' first | omega | split

theorem bargain_hold (p r : Nat) :
    bargainLoss p r = 0 ↔ p ≠ 0 ∨ 2 ≤ r := by
  unfold bargainLoss
  repeat' first | omega | split

theorem strike_majority_iff (m n a : Nat) :
    strikeMajority m n a = 2 ↔ m ≤ 1 ∧ a ≤ n ∧ strikeNeed n ≤ a := by
  unfold strikeMajority strikeNeed
  repeat' first | omega | split

theorem strike_conflict (m n a : Nat) :
    strikeMajority m n a = 3 ↔ m ≤ 1 ∧ n < a := by
  unfold strikeMajority
  repeat' first | omega | split

theorem strike_even (n : Nat) :
    strikeNeed (2 * n) = n + 1 := by
  unfold strikeNeed
  repeat' first | omega | split

theorem strike_odd (n : Nat) :
    strikeNeed (2 * n + 1) = n + 1 := by
  unfold strikeNeed
  repeat' first | omega | split

theorem strike_deficit (n a : Nat) :
    strikeNeed n - a = 0 ↔ n < 2 * a := by
  unfold strikeNeed
  repeat' first | omega | split


-- Income-tax filing exceptions. Amounts are whole yen. A code of 0/1
-- denotes the outcome of a specific statutory test, not total tax liability.
-- Codes 2 and 3 are referral and incompatible facts, respectively.
def payExemption (p m o s d : Nat) : Nat :=
  if s > p ∨ (m = 0 ∧ s > 0) then 3
  else if p > 20000000 then 0
  else if m > 1 then 2
  else if o > 200000 then 0
  else if m = 0 ∨ s + o ≤ 200000 ∨ p ≤ 1500000 + d then 1 else 0

def publicExemption (k p o : Nat) : Nat :=
  if k ≥ 2 then 2 else if k = 0 ∧ p ≤ 4000000 ∧ o ≤ 200000 then 1 else 0

def separateLocal (r i : Nat) : Nat :=
  if r = 0 then 0 else if r ≥ 2 ∨ i ≥ 4 then 2
  else if i ≥ 2 then 1 else 0

def decemberAdjust (p j f : Nat) : Nat :=
  if p > 20000000 ∨ j = 2 then 0 else if j ≥ 3 ∨ f ≥ 2 then 2
  else if f = 0 then 1 else 0

def donationRoute (r n a : Nat) : Nat :=
  if r ≥ 4 then 2 else if r ≠ 0 ∨ n > 5 then 0
  else if a = 0 then 1 else 2

def miscBalance (s c : Nat) : Int := (s : Int) - (c : Int)

def marchEnd (year : Nat) : Nat :=
  if year = 2024 then 17 else if year = 2025 then 16 else 15

theorem pay_one_limit (p o d : Nat) :
    payExemption p 0 o 0 d = 1 ↔ p ≤ 20000000 ∧ o ≤ 200000 := by
  unfold payExemption
  repeat' first | omega | split

theorem pay_several_limits (p o s d : Nat) :
    payExemption p 1 o s d = 1 ↔ s ≤ p ∧ p ≤ 20000000 ∧ o ≤ 200000 ∧ (s + o ≤ 200000 ∨ p - d ≤ 1500000) := by
  unfold payExemption
  repeat' first | omega | split

theorem pay_over_limit (p o s d m : Nat) :
    payExemption p m o s d = 1 → p ≤ 20000000 := by
  unfold payExemption
  repeat' first | omega | split

theorem pay_no_extra (p o s d : Nat) :
    payExemption p 1 o s d = 1 → o ≤ 200000 := by
  unfold payExemption
  repeat' first | omega | split

theorem pay_conflict (p o s d m : Nat) :
    payExemption p m o s d = 3 ↔ p < s ∨ (m = 0 ∧ s > 0) := by
  unfold payExemption
  repeat' first | omega | split

theorem pay_small (p o s d : Nat) :
    payExemption p 1 o s d = 1 ∨ o > 200000 ∨ p > 1500000 ∨ s > p := by
  unfold payExemption
  repeat' first | omega | split

theorem public_limits (k p o : Nat) :
    publicExemption k p o = 1 ↔ k = 0 ∧ p ≤ 4000000 ∧ o ≤ 200000 := by
  unfold publicExemption
  repeat' first | omega | split

theorem public_without_source (p o : Nat) :
    publicExemption 1 p o = 0 := by
  unfold publicExemption
  repeat' first | omega | split

theorem local_deemed (i : Nat) :
    separateLocal 0 i = 0 := by
  unfold separateLocal
  repeat' first | omega | split

theorem local_other (r i : Nat) :
    separateLocal r i = 1 ↔ r = 1 ∧ (i = 2 ∨ i = 3) := by
  unfold separateLocal
  repeat' first | omega | split

theorem local_unknown (i : Nat) :
    separateLocal 1 i = 2 ↔ 4 ≤ i := by
  unfold separateLocal
  repeat' first | omega | split

theorem december_limits (p j f : Nat) :
    decemberAdjust p j f = 1 ↔ p ≤ 20000000 ∧ j ≤ 1 ∧ f = 0 := by
  unfold decemberAdjust
  repeat' first | omega | split

theorem december_secondary (p f : Nat) :
    decemberAdjust p 2 f = 0 := by
  unfold decemberAdjust
  repeat' first | omega | split

theorem donation_five (r n a : Nat) :
    donationRoute r n a = 1 ↔ r = 0 ∧ n ≤ 5 ∧ a = 0 := by
  unfold donationRoute
  repeat' first | omega | split

theorem donation_after_return (r n a : Nat) :
    donationRoute r n a = 0 ∨ r = 0 ∨ r ≥ 4 := by
  unfold donationRoute
  repeat' first | omega | split

theorem donation_unsure (n a : Nat) :
    donationRoute 0 n a = 2 ↔ n ≤ 5 ∧ 0 < a := by
  unfold donationRoute
  repeat' first | omega | split

theorem misc_negative (s c : Nat) :
    miscBalance s c < 0 ↔ s < c := by
  unfold miscBalance
  repeat' first | omega | split

theorem misc_boundary (s c : Nat) :
    miscBalance s c ≤ 200000 ↔ s ≤ c + 200000 := by
  unfold miscBalance
  repeat' first | omega | split

theorem misc_recover (s c : Nat) :
    miscBalance s c + (c : Int) = (s : Int) := by
  unfold miscBalance
  repeat' first | omega | split

theorem march_adjust (year : Nat) :
    marchEnd year = 15 ↔ year ≠ 2024 ∧ year ≠ 2025 := by
  unfold marchEnd
  repeat' first | omega | split

theorem march_weekends (year : Nat) :
    marchEnd year = 17 ↔ year = 2024 := by
  unfold marchEnd
  repeat' first | omega | split

-- A holding code of 2 refers fact-sensitive cases to a human.
-- These are conditions on explicit inputs, not proofs of real-world causation.
def workCause (w c : Nat) : Nat :=
  if w >= 2 ∨ c >= 3 then 2 else if c < 2 then 1 else 0

def journeyPoint (j s : Nat) : Nat :=
  if j >= 3 then 2 else if j ≠ 0 then 0 else
    if s >= 5 then 2 else if s ≤ 2 then 1 else 0

def treatmentPaper (j s : Nat) : Nat :=
  if j >= 2 ∨ s >= 2 then 2 else if j = 0 then 5 + 2 * s else 163 + 2 * s

def lostWork (i a : Nat) : Nat := if i ≥ 2 ∨ a ≠ 0 then 2 else 1
def waitPart (n : Nat) : Nat := min 3 n
def insurancePart (n : Nat) : Nat := n - 3
def companyPart (i n : Nat) : Nat := if i = 0 then waitPart n else 0
def replacement (b : Nat) : Nat := 3 * b / 5
def lossBonus (b : Nat) : Nat := b / 5
def combinedLoss (b : Nat) : Nat := replacement b + lossBonus b
def dayBasis (d : Nat) : Nat := if d = 0 then 1 else if d = 1 then 0 else 2

def summerDays (m : Nat) : Nat := if m < 12 then 92 else 91
def ceilingWage (m p : Nat) : Nat :=
  if m < 12 then (p+91) / 92 else (p+90) / 91
def protectedWage (m p : Nat) : Nat := max 4350 (ceilingWage m p)

def chargePlan (r h : Nat) : Nat :=
  if r ≥ 4 then 2 else if r > 0 then 0 else if h ≥ 2 then 2 else 1
def oneCharge (h c : Nat) : Nat := min c (if h = 1 then 100 else 200)

def insuranceYears (k : Nat) : Nat :=
  if k ≥ 6 then 0 else if k = 2 ∨ k = 3 then 5 else 2
def companyHelp (k : Nat) : Nat := if k ≥ 4 then 2 else if k = 3 then 1 else 0
-- 0 = no injury report, 1 = without delay, 2 = review, 3 = quarterly.
def injuryWhen (k n : Nat) : Nat :=
  if k ≥ 2 then 2 else if k = 0 ∨ n ≥ 4 then 1 else if n = 0 then 0 else 3
def injuryMonthEnd (m : Nat) : Nat := 3 * ((m+2) / 3) + 1

theorem job_sites (w c : Nat) :
    workCause w c = 1 ↔ w ≤ 1 ∧ c ≤ 1 := by
  unfold workCause
  repeat' first | omega | split

theorem job_private (w c : Nat) :
    workCause w c = 0 ↔ w < 2 ∧ c = 2 := by
  unfold workCause
  repeat' first | omega | split

theorem journey_kept (j s : Nat) :
    journeyPoint j s = 1 ↔ j = 0 ∧ s ≤ 2 := by
  unfold journeyPoint
  repeat' first | omega | split

theorem journey_return (s : Nat) :
    journeyPoint 0 s = 0 ↔ s = 3 ∨ s = 4 := by
  unfold journeyPoint
  repeat' first | omega | split

theorem paper_outside (j s : Nat) :
    treatmentPaper j s = 2 ↔ j ≥ 2 ∨ s ≥ 2 := by
  unfold treatmentPaper
  repeat' first | omega | split

theorem paper_distinct (j s : Nat) :
    treatmentPaper j s = 165 ↔ j = 1 ∧ s = 1 := by
  unfold treatmentPaper
  repeat' first | omega | split

theorem loss_holds (i a : Nat) :
    lostWork i a = 1 ↔ i < 2 ∧ a = 0 := by
  unfold lostWork
  repeat' first | omega | split

theorem waiting_partition (n : Nat) :
    waitPart n + insurancePart n = n := by
  unfold waitPart insurancePart
  repeat' first | omega | split

theorem loss_starts (n : Nat) :
    insurancePart n > 0 ↔ n ≥ 4 := by
  unfold insurancePart
  repeat' first | omega | split

theorem employer_wait (i n : Nat) :
    companyPart i n > 0 ↔ i = 0 ∧ n > 0 := by
  unfold companyPart waitPart
  repeat' first | omega | split

theorem loss_one_day (d : Nat) :
    dayBasis d = 1 ↔ d = 0 := by
  unfold dayBasis
  repeat' first | omega | split

theorem loss_scale (b : Nat) :
    combinedLoss (b+5) = combinedLoss b + 4 := by
  unfold combinedLoss replacement lossBonus
  rw [Nat.mul_add, Nat.add_mul_div_right (3*b) 3 (by decide : 0 < 5),
    Nat.add_div_right b (by decide : 0 < 5)]
  omega

theorem loss_floor (b : Nat) :
    combinedLoss b ≤ b * 4 / 5 ∧ b * 4 / 5 ≤ combinedLoss b + 1 := by
  unfold combinedLoss replacement lossBonus
  repeat' first | omega | split

theorem base_days (m : Nat) :
    summerDays m = 91 ↔ m ≥ 12 := by
  unfold summerDays
  repeat' first | omega | split

theorem base_ceiling_summer (p : Nat) :
    ceilingWage 8 p * 92 ≥ p ∧ ceilingWage 8 p * 92 < p + 92 := by
  unfold ceilingWage
  repeat' first | omega | split

theorem base_ceiling_winter (p : Nat) :
    ceilingWage 12 p * 91 ≥ p ∧ ceilingWage 12 p * 91 < p + 91 := by
  unfold ceilingWage
  repeat' first | omega | split

theorem base_floor (m p : Nat) :
    protectedWage m p = 4350 ↔ p ≤ 4350 * summerDays m := by
  unfold protectedWage ceilingWage summerDays
  repeat' first | omega | split

theorem charge_exempt (r h : Nat) :
    chargePlan r h = 0 ↔ 1 ≤ r ∧ r ≤ 3 := by
  unfold chargePlan
  repeat' first | omega | split

theorem charge_minimum (h c : Nat) :
    oneCharge h c ≤ c ∧ oneCharge h c ≤ 200 := by
  unfold oneCharge
  repeat' first | omega | split

theorem charge_day_worker (c : Nat) :
    oneCharge 1 c = 100 ↔ 100 ≤ c := by
  unfold oneCharge
  repeat' first | omega | split

theorem claim_longer (k : Nat) :
    insuranceYears k = 5 ↔ k = 2 ∨ k = 3 := by
  unfold insuranceYears
  repeat' first | omega | split

theorem procedural_help (k : Nat) :
    companyHelp k = 0 ↔ k < 3 := by
  unfold companyHelp
  repeat' first | omega | split

theorem injury_quarter (k n : Nat) :
    injuryWhen k n = 3 ↔ k = 1 ∧ 1 ≤ n ∧ n ≤ 3 := by
  unfold injuryWhen
  repeat' first | omega | split

theorem injury_urgent (k n : Nat) :
    injuryWhen k n = 1 ↔ k = 0 ∨ (k = 1 ∧ n ≥ 4) := by
  unfold injuryWhen
  repeat' first | omega | split

theorem injury_month (m : Nat) :
    injuryMonthEnd m > m ∧ injuryMonthEnd m ≤ m + 3 := by
  unfold injuryMonthEnd
  repeat' first | omega | split

theorem injury_next_year (m : Nat) :
    injuryMonthEnd m > 12 ↔ m ≥ 10 := by
  unfold injuryMonthEnd
  repeat' first | omega | split

-- Codes 0 and 1 distinguish the two outcomes of a test. A 2 keeps
-- the case for review. Fee code 3 marks contradictory amounts.
-- Period classes 0,1,2 mean at most one month, over one through two,
-- and over two. No duration is derived from payment instalments.
def qualifiesTerm (s p t u : Nat) : Nat :=
  if s ≥ 7 ∨ p ≥ 3 ∨ u ≥ 2 then 2 else
    if u = 0 ∧ t > 50000 ∧ (p = 2 ∨ p = 1 ∧ s < 2) then 1 else 0

def continuingExit (s w a : Nat) : Nat :=
  if s > 1 ∨ w > 1 ∨ a ≠ 0 then 2 else if w = 0 then 1 else 0

def exitCheck (s p total used a : Nat) : Nat :=
  if s ≥ 7 ∨ p ≥ 2 ∨ a ≠ 0 then 2 else
    if p = 1 ∧ s ≠ 3 ∧ s ≠ 4 ∧ total < used then 3 else 1

def earlyExitCap (s : Nat) : Nat :=
  if s = 4 then 11000 else if s = 2 ∨ s = 5 then 15000 else
    if s = 6 then 30000 else 20000

-- Work in tenths of a yen. These are statutory maxima before late
-- interest. The function never rounds a settlement or calculates a refund.
def lateExitCap (s remaining monthly : Nat) : Nat :=
  if s = 0 then min 200000 remaining else
    if s = 3 then min 500000 (10 * monthly) else
    if s = 4 then min 200000 (10 * monthly) else
    if s = 6 then min 200000 (2 * remaining) else min 500000 (2 * remaining)

def lateExitTotal (s total used monthly : Nat) : Nat :=
  10 * used + lateExitCap s (total - used) monthly

def relatedExit (w t u : Nat) : Nat :=
  if w > 2 then 2 else if w = 2 ∨ t = 1 then 0 else
    if t > 1 then 2 else if w = 1 then 1 else
      if u ≥ 4 then 2 else if u = 2 then 0 else 1

def visitContract (p o i : Nat) : Nat :=
  if p ≥ 3 ∨ o ≥ 3 then 2 else if o = 2 then 0 else
    if p < 2 then 1 else if i > 1 then 2 else i

def lowExchange (k e amount : Nat) : Nat :=
  if k ≥ 2 ∨ e ≥ 3 then 2 else if e = 0 ∧ amount < 3000 then 1 else 0

def sentWithdrawal (k c a : Nat) : Nat :=
  if k ≥ 3 ∨ c ≥ 4 ∨ a ≠ 0 then 2 else if c ≤ 1 then 1 else 0

-- 0 is no return cost, 1 is no service charge on effective withdrawal.
def costOfWithdrawal (k item a : Nat) : Nat :=
  if k ≥ 3 ∨ item ≥ 4 ∨ a ≠ 0 ∨ k = 2 ∧ item = 0 ∨ k < 2 ∧ item = 3 then 2 else
  if item = 1 then 1 else 0

def oneSidedOffer (r p d : Nat) : Nat :=
  if r ≥ 3 ∨ d ≠ 0 then 2 else if r = 2 then 1 else
    if p ≥ 2 then 2 else if p = 0 then 1 else 0

theorem continuous_exact (s p t u : Nat) :
    qualifiesTerm s p t u = 1 ↔ s < 7 ∧ (p = 2 ∨ p = 1 ∧ s < 2) ∧ t > 50000 ∧ u = 0 := by
  unfold qualifiesTerm
  repeat' first | omega | split

theorem continuous_threshold (s p t u : Nat) :
    qualifiesTerm s p t u = 1 → 50000 < t ∧ 0 < p := by
  unfold qualifiesTerm
  repeat' first | omega | split

theorem unknown_term (s t u : Nat) :
    qualifiesTerm s 3 t u = 2 := by
  unfold qualifiesTerm
  repeat' first | omega | split

theorem ongoing_contract (s w a : Nat) :
    continuingExit s w a = 1 ↔ s ≤ 1 ∧ w = 0 ∧ a = 0 := by
  unfold continuingExit
  repeat' first | omega | split

theorem unclear_term_end (s w a : Nat) :
    continuingExit s w a = 2 ↔ s ≥ 2 ∨ w ≥ 2 ∨ a ≥ 1 := by
  unfold continuingExit
  repeat' first | omega | split

theorem early_exit_bounds (s : Nat) :
    earlyExitCap s ≥ 11000 ∧ earlyExitCap s ≤ 30000 := by
  unfold earlyExitCap
  repeat' first | omega | split

theorem late_exit_esthetic (r m : Nat) :
    lateExitCap 0 r m = min r 200000 := by
  unfold lateExitCap
  repeat' first | omega | split

theorem late_exit_tutor (r m : Nat) :
    lateExitCap 3 r m = 10 * min m 50000 := by
  unfold lateExitCap
  repeat' first | omega | split

theorem late_exit_school (r m : Nat) :
    lateExitCap 4 r m = 10 * min m 20000 := by
  unfold lateExitCap
  repeat' first | omega | split

theorem late_exit_match (r m : Nat) :
    lateExitCap 6 r m = min (2 * r) 200000 := by
  unfold lateExitCap
  repeat' first | omega | split

theorem late_exit_fifth (s r m : Nat) :
    lateExitCap s r m = min (2 * r) 500000 ∨ (s = 0 ∨ s = 3 ∨ s = 4 ∨ s = 6) := by
  unfold lateExitCap
  repeat' first | omega | split

theorem late_exit_bound (s t u m : Nat) :
    lateExitTotal s t u m ≥ 10 * u ∧ lateExitTotal s t u m ≤ 10 * u + 500000 := by
  unfold lateExitTotal lateExitCap
  repeat' first | omega | split

theorem inconsistent_fees (s p t u a : Nat) :
    exitCheck s p t u a = 3 ↔ s < 7 ∧ s ≠ 3 ∧ s ≠ 4 ∧ p = 1 ∧ a = 0 ∧ u > t := by
  unfold exitCheck
  repeat' first | omega | split

theorem related_midterm (u : Nat) :
    relatedExit 1 0 u = 1 := by
  unfold relatedExit
  repeat' first | omega | split

theorem provider_directed (u : Nat) :
    relatedExit 0 0 u = 0 ↔ u = 2 := by
  unfold relatedExit
  repeat' first | omega | split

theorem underlying_required (w t u : Nat) :
    relatedExit w t u = 1 → w < 2 ∧ t = 0 := by
  unfold relatedExit
  repeat' first | omega | split

theorem agreed_venue (p o i : Nat) :
    visitContract p o i = 1 ↔ o < 2 ∧ (p < 2 ∨ p = 2 ∧ i = 1) := by
  unfold visitContract
  repeat' first | omega | split

theorem negotiation_alone (p i : Nat) :
    visitContract p 2 i ≠ 1 := by
  unfold visitContract
  repeat' first | omega | split

theorem small_exchange_iff (k e t : Nat) :
    lowExchange k e t = 1 ↔ k < 2 ∧ e = 0 ∧ t ≤ 2999 := by
  unfold lowExchange
  repeat' first | omega | split

theorem at_least_three_thousand (k e n : Nat) :
    lowExchange k e (3000+n) ≠ 1 := by
  unfold lowExchange
  repeat' first | omega | split

theorem dispatch_takes_effect (k c a : Nat) :
    sentWithdrawal k c a = 1 ↔ k ≤ 2 ∧ (c = 0 ∨ c = 1) ∧ a = 0 := by
  unfold sentWithdrawal
  repeat' first | omega | split

theorem no_service_charge (k i a : Nat) :
    costOfWithdrawal k i a = 1 ↔ k < 3 ∧ i = 1 ∧ a = 0 := by
  unfold costOfWithdrawal
  repeat' first | omega | split

theorem return_costs (k i a : Nat) :
    costOfWithdrawal k i a = 0 ↔ k < 3 ∧ a = 0 ∧ (i = 2 ∨ i = 0 ∧ k < 2 ∨ i = 3 ∧ k = 2) := by
  unfold costOfWithdrawal
  repeat' first | omega | split

theorem false_contract (p : Nat) :
    oneSidedOffer 2 p 0 = 1 := by
  unfold oneSidedOffer
  repeat' first | omega | split

theorem sale_offer_exclusion (r p d : Nat) :
    oneSidedOffer r p d = 0 ↔ r < 2 ∧ p = 1 ∧ d = 0 := by
  unfold oneSidedOffer
  repeat' first | omega | split

theorem misdelivery_review (r p d : Nat) :
    oneSidedOffer r p d ≤ 1 → d = 0 ∧ r < 3 := by
  unfold oneSidedOffer
  repeat' first | omega | split

def roadDamage (t l c : Nat) : Nat :=
  if t ≥ 2 ∨ l ≥ 4 then 2 else if t = 1 ∨ l = 3 then 0 else if c ≥ 2 then 2 else 1

def roadHelp (r s v : Nat) : Nat :=
  if r ≥ 4 then 2 else if r ≥ 2 then 0 else if s = 0 ∧ v ≤ 2 then 1 else 2

def roadReport (o p : Nat) : Nat :=
  if o ≥ 2 ∨ p ≥ 2 then 2 else 3 * o + p

def roadDirection (o p : Nat) : Nat :=
  if o ≥ 2 ∨ p ≥ 3 then 2 else if p = 0 ∨ (o = 1 ∧ p = 1) then 1 else 0

def roadContinue (d e s : Nat) : Nat :=
  if d ≥ 5 then 2 else if d = 4 ∨ e = 1 then 0 else if e ≥ 2 ∨ s ≥ 4 then 2 else if s ≤ 1 then 1 else 0

def stopPassenger (r o : Nat) : Nat :=
  if r ≥ 3 ∨ o ≥ 3 then 2 else if r = 0 ∧ o < 2 then 1 else 0

def incidentApplication (a d f : Nat) : Nat :=
  if a ≥ 4 then 2 else if a = 3 then 0 else if d ≥ 3 then 2 else if d = 2 then 0 else if f ≥ 2 then 2 else if f = 0 then 1 else 0

def incidentTime (a t : Nat) : Nat :=
  if a ≥ 2 ∨ t ≥ 3 then 2 else if t = 0 ∨ (a = 0 ∧ t = 1) then 1 else 0

def incidentOnline (r f d : Nat) : Nat :=
  if r ≥ 3 then 2 else if r > 0 then 0 else if f ≥ 2 then 2 else if f = 1 then 0 else if d ≥ 2 then 2 else if d = 0 then 1 else 0

theorem damage_requires_cause (t l c : Nat) :
    roadDamage t l c = 1 ↔ t = 0 ∧ l < 3 ∧ c ≤ 1 := by
  unfold roadDamage
  repeat' first | omega | split

theorem damage_uncertain_cause (l c : Nat) :
    roadDamage 0 l (c + 2) = 2 ↔ l ≠ 3 := by
  unfold roadDamage
  repeat' first | omega | split

theorem road_help_by_crew (r s v : Nat) :
    roadHelp r s v = 1 ↔ r < 2 ∧ s = 0 ∧ v ≤ 2 := by
  unfold roadHelp
  repeat' first | omega | split

theorem road_report_by_driver (o p : Nat) :
    roadReport o p ≤ 1 ↔ o = 0 ∧ p < 2 := by
  unfold roadReport
  repeat' first | omega | split

theorem road_report_by_crew (o p : Nat) :
    roadReport o p ≥ 3 ↔ o = 1 ∧ p < 2 := by
  unfold roadReport
  repeat' first | omega | split

theorem road_wait_for_order (o p : Nat) :
    roadDirection o p = 1 ↔ (p = 0 ∧ o < 2) ∨ (p = 1 ∧ o = 1) := by
  unfold roadDirection
  repeat' first | omega | split

theorem road_continuation_needs_crew (d e s : Nat) :
    roadContinue d e s = 1 ↔ d < 4 ∧ e = 0 ∧ s ≤ 1 := by
  unfold roadContinue
  repeat' first | omega | split

theorem passenger_cannot_obstruct (r o : Nat) :
    stopPassenger r o = 1 ↔ r = 0 ∧ o ≤ 1 := by
  unfold stopPassenger
  repeat' first | omega | split

theorem incident_requires_filing (a d f : Nat) :
    incidentApplication a d f = 1 ↔ a < 3 ∧ d < 2 ∧ f = 0 := by
  unfold incidentApplication
  repeat' first | omega | split

theorem incident_different_periods (t : Nat) :
    incidentTime 0 t = 1 ∧ incidentTime 1 t = 0 ↔ t = 1 := by
  unfold incidentTime
  repeat' first | omega | split

theorem incident_reserve_at_boundary (a : Nat) :
    incidentTime a 3 = 2 := by
  unfold incidentTime
  repeat' first | omega | split

theorem online_incident_party (r f d : Nat) :
    incidentOnline r f d = 1 ↔ r = 0 ∧ f = 0 ∧ d = 0 := by
  unfold incidentOnline
  repeat' first | omega | split

-- Driver licence renewal. Day 0 is an unavailable result in the post-2021 calendar.
def renewalEnd (channel birthday adjusted : Nat) : Nat :=
  if adjusted = 0 ∨ channel ≥ 3 then 0
  else if channel = 1 then birthday else adjusted

-- Except for years, codes 0/1/2 denote false/true/review.
def licenceYears (group procedure age : Nat) : Nat :=
  if procedure ≠ 0 ∨ group ≥ 3 then 2
  else if group = 2 then 3
  else if age = 0 then 5 else if age = 1 then 4 else if age = 2 then 3 else 2

def licenceCourse (age exc : Nat) : Nat :=
  if age = 0 then 0 else if age ≥ 3 ∨ exc ≥ 2 then 2 else if exc = 1 then 0 else 1

def licenceMind (age exc : Nat) : Nat :=
  if age < 2 then 0 else if age ≠ 2 ∨ exc ≥ 2 then 2 else if exc = 1 then 0 else 1

def licenceSkill (age vehicle history : Nat) : Nat :=
  if age ≥ 3 then 2 else if age ≤ 1 ∨ vehicle = 1 then 0
  else if vehicle ≠ 0 ∨ history ≥ 2 then 2 else if history = 0 then 1 else 0

def licenceAway (notice restriction op : Nat) : Nat :=
  if notice ≥ 3 then 2 else if notice = 2 ∨ restriction = 1 then 0
  else if restriction ≠ 0 ∨ op = 3 ∨ op = 4 ∨ op > 8 then 2
  else if op = 0 ∨ op = 5 then 1 else 0

def licenceEarly (reason difficulty : Nat) : Nat :=
  if reason = 5 then 0 else if reason > 5 ∨ difficulty ≥ 2 then 2
  else if difficulty = 0 then 1 else 0

def licenceBoth (request timing : Nat) : Nat :=
  if request ≥ 3 then 2 else if request ≥ 1 ∨ timing = 0 then 1
  else if timing = 1 then 0 else 2

def licenceLapsed (held done : Nat) : Nat :=
  if held ≥ 3 ∨ done ≥ 4 then 2
  else if done = 0 then 1 else if held = 2 ∨ done = held + 1 then 0 else 2

theorem renewal_closed_limit (b d : Nat) :
    renewalEnd 1 b (d + 1) = b := by
  unfold renewalEnd
  repeat' first | omega | split

theorem renewal_myna_period (b d : Nat) :
    renewalEnd 2 b d = d := by
  unfold renewalEnd
  repeat' first | omega | split

theorem renewal_no_calendar (c b : Nat) :
    renewalEnd c b 0 = 0 := by
  unfold renewalEnd
  repeat' first | omega | split

theorem renewal_term_long (g p a : Nat) :
    licenceYears g p a = 5 ↔ g < 2 ∧ p = 0 ∧ a = 0 := by
  unfold licenceYears
  repeat' first | omega | split

theorem renewal_term_four (g p a : Nat) :
    licenceYears g p a = 4 ↔ g < 2 ∧ p = 0 ∧ a = 1 := by
  unfold licenceYears
  repeat' first | omega | split

theorem renewal_term_three (g p a : Nat) :
    licenceYears g p a = 3 ↔ p = 0 ∧ (g = 2 ∨ g < 2 ∧ a = 2) := by
  unfold licenceYears
  repeat' first | omega | split

theorem renewal_course_trigger (a x : Nat) :
    licenceCourse a x = 1 ↔ (a = 1 ∨ a = 2) ∧ x = 0 := by
  unfold licenceCourse
  repeat' first | omega | split

theorem renewal_check_mind (a x : Nat) :
    licenceMind a x = 1 ↔ a = 2 ∧ x = 0 := by
  unfold licenceMind
  repeat' first | omega | split

theorem renewal_practical_trigger (a v h : Nat) :
    licenceSkill a v h = 1 ↔ a = 2 ∧ v = 0 ∧ h = 0 := by
  unfold licenceSkill
  repeat' first | omega | split

theorem renewal_practical_unknown (h : Nat) :
    licenceSkill 2 0 (h + 2) = 2 := by
  unfold licenceSkill
  repeat' first | omega | split

theorem renewal_nonlocal (n r o : Nat) :
    licenceAway n r o = 1 ↔ n ≤ 1 ∧ r = 0 ∧ (o = 0 ∨ o = 5) := by
  unfold licenceAway
  repeat' first | omega | split

theorem renewal_absent_notice (r o : Nat) :
    licenceAway 3 r o = 2 := by
  unfold licenceAway
  repeat' first | omega | split

theorem renewal_prior (r d : Nat) :
    licenceEarly r d = 1 ↔ r < 5 ∧ d = 0 := by
  unfold licenceEarly
  repeat' first | omega | split

theorem renewal_at_once (t : Nat) :
    licenceBoth 0 t = 1 ↔ t = 0 := by
  unfold licenceBoth
  repeat' first | omega | split

theorem renewal_expired (h d : Nat) :
    licenceLapsed h d = 1 ↔ h < 3 ∧ d = 0 := by
  unfold licenceLapsed
  repeat' first | omega | split

theorem renewal_any_of_two (d : Nat) :
    licenceLapsed 2 d = 0 ↔ 1 ≤ d ∧ d ≤ 3 := by
  unfold licenceLapsed
  repeat' first | omega | split

-- Only an applicable physical licence (ordinary or integrated) counts.
-- A result of 3 means no driving-licence requirement for this vehicle class.
def licenceCarry (vehicle document : Nat) : Nat :=
  if vehicle ≥ 3 then 2 else if vehicle ≠ 0 then 3
  else if document ≥ 6 then 2 else if document < 3 then 1 else 0

def licenceShow (vehicle request need : Nat) : Nat :=
  if vehicle ≥ 3 then 2 else if vehicle ≠ 0 then 0
  else if request = 0 ∨ request = 1 ∧ need = 0 then 1
  else if request = 2 ∨ request = 3 then 0 else 2

def licenceReissue (form reason : Nat) : Nat :=
  if form < 2 ∧ reason < 7 then 1 else 2

def licenceFound (reason : Nat) : Nat :=
  if reason = 1 then 0 else if reason < 5 then 1 else 2

def licenceNotify (change form link : Nat) : Nat :=
  if change ≥ 3 ∨ form ≥ 3 then 2 else if form ≤ 1 ∨ link = 2 then 1
  else if (change < 2 ∧ link = 0) ∨ (change = 2 ∧ link = 1) then 0 else 2

def licenceQuit (state bar : Nat) : Nat :=
  if state ≥ 4 then 2 else if state > 0 then 0
  else if bar = 0 then 1 else if bar ≤ 3 then 0 else 2

-- The order of each axis is fixed independently in Compare.lean's reader.
-- Columns 5 and 6 are small special vehicles and mopeds respectively.
def licenceExchange (src dst : Nat) : Nat :=
  if src > 12 then 2 else if src = 12 then 0 else if dst ≥ 12 then 2
  else if src = 11 then (if dst = 10 then 1 else 0)
  else if dst = 5 ∨ dst = 6 then 1
  else if (src ≤ 2 ∧ src < dst ∧ dst ≤ 3) ∨ (src = 5 ∧ dst = 7) then 1
  else if src = 7 ∧ (dst ≤ 3 ∨ dst = 8 ∨ dst = 9) then 1
  else if src = 8 ∧ ((1 ≤ dst ∧ dst ≤ 3) ∨ dst = 9) then 1
  else if (src = 9 ∧ dst = 3) ∨ (src = 10 ∧ dst = 4) then 1 else 0

def licenceHistory (kind period held barred : Nat) : Nat :=
  if kind ≥ 4 then 2 else if kind ≥ 2 then 0
  else if period > 1 then 2 else if period = 1 then 0
  else if held > 1 then 2 else if held = 1 then 0
  else if kind = 0 ∨ barred = 0 then 1 else if barred = 1 then 0 else 2

def licenceAgain (elapsed cause bar training : Nat) : Nat :=
  if elapsed ≥ 4 ∨ (elapsed ≠ 0 ∧ cause ≥ 3) then 2
  else if elapsed = 3 ∨ (elapsed ≠ 0 ∧ cause ≠ 0) then 0
  else if bar ≥ 2 then 2 else if bar ≠ 0 then 0
  else if training ≥ 2 then 2 else if training = 0 then 1 else 0

def licenceTemporary (elapsed category bar : Nat) : Nat :=
  if elapsed ≥ 3 then 2 else if elapsed ≠ 1 then 0
  else if category ≥ 5 then 2 else if category = 4 then 0
  else if bar ≥ 2 then 2 else if bar = 0 then 1 else 0

def licenceErase (event kept : Nat) : Nat :=
  if event ≥ 5 then 2 else if event = 4 then 0
  else if kept ≥ 2 then 2 else if kept = 0 then 1 else 0

theorem carry_needs_physical_card (v d : Nat) :
    licenceCarry v d = 1 ↔ v = 0 ∧ d < 3 := by
  unfold licenceCarry
  repeat' first | omega | split

theorem carry_no_document_trigger (v d : Nat) :
    licenceCarry v d = 3 ↔ v = 1 ∨ v = 2 := by
  unfold licenceCarry
  repeat' first | omega | split

theorem present_lawful_request (v r n : Nat) :
    licenceShow v r n = 1 ↔ v = 0 ∧ (r = 0 ∨ r = 1 ∧ n = 0) := by
  unfold licenceShow
  repeat' first | omega | split

theorem present_not_private (v n : Nat) :
    licenceShow v 2 n ≠ 1 := by
  unfold licenceShow
  repeat' first | omega | split

theorem reissue_traditional (m r : Nat) :
    licenceReissue m r = 1 ↔ m ≤ 1 ∧ r < 7 := by
  unfold licenceReissue
  repeat' first | omega | split

theorem found_before_application (r : Nat) :
    licenceFound r = 0 ↔ r = 1 := by
  unfold licenceFound
  repeat' first | omega | split

theorem change_integrated_only (c f l : Nat) :
    licenceNotify c f l = 0 ↔ f = 2 ∧ (c < 2 ∧ l = 0 ∨ c = 2 ∧ l = 1) := by
  unfold licenceNotify
  repeat' first | omega | split

theorem change_two_cards (c l : Nat) :
    licenceNotify c 1 l = 1 ↔ c < 3 := by
  unfold licenceNotify
  repeat' first | omega | split

theorem return_current_only (s b : Nat) :
    licenceQuit s b = 1 ↔ s = 0 ∧ b = 0 := by
  unfold licenceQuit
  repeat' first | omega | split

theorem exchange_ordinary (d : Nat) :
    licenceExchange 3 d = 1 ↔ d = 5 ∨ d = 6 := by
  unfold licenceExchange
  repeat' first | omega | split

theorem exchange_towing (d : Nat) :
    licenceExchange 11 d = 1 ↔ d = 10 := by
  unfold licenceExchange
  repeat' first | omega | split

theorem exchange_moped (s : Nat) :
    licenceExchange s 6 = 1 ↔ s ≤ 10 := by
  unfold licenceExchange
  repeat' first | omega | split

theorem proof_after_expiry (k p h b : Nat) :
    licenceHistory k p h b = 1 ↔ (k = 0 ∨ k = 1 ∧ b = 0) ∧ p = 0 ∧ h = 0 := by
  unfold licenceHistory
  repeat' first | omega | split

theorem proof_partial_refused (p h b : Nat) :
    licenceHistory 2 p h b = 0 := by
  unfold licenceHistory
  repeat' first | omega | split

theorem recover_condition (m c b t : Nat) :
    licenceAgain m c b t = 1 ↔ (m = 0 ∨ (m = 1 ∨ m = 2) ∧ c = 0) ∧ b = 0 ∧ t = 0 := by
  unfold licenceAgain
  repeat' first | omega | split

theorem recover_special_pending (m b t : Nat) :
    licenceAgain (m + 1) 3 b t = 2 := by
  unfold licenceAgain
  repeat' first | omega | split

theorem temporary_window (p k b : Nat) :
    licenceTemporary p k b = 1 ↔ p = 1 ∧ k ≤ 3 ∧ b = 0 := by
  unfold licenceTemporary
  repeat' first | omega | split

theorem erase_unless_returned (e k : Nat) :
    licenceErase e k = 1 ↔ e ≤ 3 ∧ k = 0 := by
  unfold licenceErase
  repeat' first | omega | split

-- The group supplied by the renewal notice is an input. "Ready" only
-- describes the preparatory checks, not successful licence renewal.
-- Results: 0 = unmet, 1 = met, 2 = review.
def courseOnline (g t r l : Nat) : Nat :=
  if g ≥ 5 then 2 else if g > 1 then 0 else
  if t ≥ 5 then 2 else if t > 0 then 0 else
  if r ≥ 3 then 2 else if r > 0 then 0 else
  if l ≥ 3 then 2 else if l = 2 then 0 else 1

-- For the ordinary course. Zero is a sentinel for a separate review.
def courseMinutes (g : Nat) : Nat :=
  if g ≥ 4 then 0 else if g ≥ 2 then 120 else if g = 1 then 60 else 30

def courseCompletion (p m : Nat) : Nat :=
  if p = 0 ∧ m ≤ 1 then 1 else if p = 1 ∨ p = 3 then 0 else 2

-- s: six months up to ordinary expiry. a: six months up to application.
def courseWaiver (k s a : Nat) : Nat :=
  if k > 3 then 2 else if k = 3 then 0 else
    let term := if k = 0 then s else a
    if term = 0 then 1 else if term = 1 then 0 else 2

-- Tokyo ordinary renewal fees (yen). 0 means "no such line item".
def courseDesk (g : Nat) : Nat :=
  if g = 0 then 500 else if g = 1 then 800 else 1400
def courseRenew (h : Nat) : Nat :=
  if h = 0 then 2850 else if h = 1 then 2100 else if h = 2 then 2950 else 0
def coursePrice (p g m h : Nat) : Nat :=
  if p ≠ 0 ∨ g ≥ 4 ∨ m ≥ 3 ∨ h ≥ 4 then 0
  else if m = 1 then (if g ≤ 1 then 200 else 0) else courseDesk g
def courseSum (p g m h : Nat) : Nat :=
  let c := coursePrice p g m h
  if c > 0 ∧ h < 3 then courseRenew h + c else 0
def courseAlt (p g m h : Nat) : Nat :=
  if m = 2 then coursePrice p g 1 h else 0

theorem course_eligible_iff (g t r l : Nat) :
    courseOnline g t r l = 1 ↔ g ≤ 1 ∧ t = 0 ∧ r = 0 ∧ l ≤ 1 := by
  unfold courseOnline
  repeat' first | omega | split

theorem course_signing_only (g t r : Nat) :
    courseOnline g t r 0 = courseOnline g t r 1 := by
  simp [courseOnline]

theorem course_ineligible_ends (g t r l : Nat) (lo : 2 ≤ g) (hi : g ≤ 4) :
    courseOnline g t r l = 0 := by
  unfold courseOnline
  repeat' first | omega | split

theorem course_regular_table :
    [courseMinutes 0, courseMinutes 1, courseMinutes 2, courseMinutes 3] = [30,60,120,120] := by decide

theorem course_ordinary_only (g : Nat) : courseMinutes g > 0 ↔ g < 4 := by
  unfold courseMinutes
  repeat' first | omega | split

theorem course_complete_iff (p m : Nat) :
    courseCompletion p m = 1 ↔ p = 0 ∧ m ≤ 1 := by
  unfold courseCompletion
  repeat' first | omega | split

theorem course_move_keeps_result (p : Nat) :
    courseCompletion p 0 = courseCompletion p 1 := by
  simp [courseCompletion]

theorem course_waiver_iff (k s a : Nat) :
    courseWaiver k s a = 1 ↔ (k = 0 ∧ s = 0) ∨ (1 ≤ k ∧ k ≤ 2 ∧ a = 0) := by
  simp only [courseWaiver]
  repeat' first | omega | split

theorem course_senior_reference (s a b : Nat) :
    courseWaiver 0 s a = courseWaiver 0 s b := by rfl

theorem course_non_senior_reference (k s t a : Nat) :
    courseWaiver (k + 1) s a = courseWaiver (k + 1) t a := by
  simp [courseWaiver]

theorem course_local_only (p g m h : Nat) (other : p ≠ 0) : coursePrice p g m h = 0 := by
  simp [coursePrice, other]

theorem course_comparison_condition (p g m h : Nat) :
    courseAlt p g m h = 200 ↔ p = 0 ∧ g ≤ 1 ∧ m = 2 ∧ h < 4 := by
  unfold courseAlt coursePrice
  repeat' first | omega | split

theorem course_fee_only (p g m : Nat) : courseSum p g m 3 = 0 := by
  simp [courseSum]

theorem course_equal_renewal (g h : Nat) (ok : g ≤ 1) (hasCard : h < 3) :
    courseSum 0 g 2 h = courseSum 0 g 1 h + (if g = 0 then 300 else 600) := by
  have h4 : h < 4 := by omega
  have cases : g = 0 ∨ g = 1 := by omega
  rcases cases with rfl | rfl <;> simp [courseSum, coursePrice, courseDesk, hasCard, Nat.not_le.mpr h4] <;> omega

theorem course_tokyo_examples :
    courseSum 0 0 1 1 = 2300 ∧ courseSum 0 1 0 2 = 3750 := by decide

theorem renewal_nonlocal_directions (n : Nat) (h : n ≤ 1) :
    licenceAway n 0 5 = 1 ∧ licenceAway n 0 6 = 0 := by
  unfold licenceAway
  repeat' first | omega | split

theorem renewal_nonlocal_no_registration (n r o : Nat) (lower : 6 ≤ o) (upper : o ≤ 8) :
    licenceAway n r o ≠ 1 := by
  intro yes
  have := (renewal_nonlocal n r o).mp yes
  omega

-- Labour Standards Act 12: the most recent strictly preceding close.
-- Month indices are zero-based, day numbers start at 1. A cutoff of 0 means month end.
def payCut (m d c : Nat) := if c = 0 ∨ d ≤ c then m - 1 else m

theorem pay_cut_before_or_equal (m d c : Nat) (h : d ≤ c) : payCut m d c = m - 1 := by
  simp [payCut,h]

theorem pay_cut_after (m d c : Nat) (hp : 0 < c) (h : c < d) : payCut m d c = m := by
  simp [payCut, Nat.not_le.mpr h, Nat.ne_of_gt hp]

theorem pay_cut_month_end (m d : Nat) : payCut m d 0 = m - 1 := by
  simp [payCut]

-- Tags 0..2 are regular wages (including a regular quarterly payment),
-- 3..4 are excluded payments, 5..9 are excluded periods. 10+ require review.
def wageClass (k : Nat) := if k < 3 then 0 else if k < 5 then 1 else if k < 10 then 2 else 3

theorem wage_quarter_boundary : wageClass 2 = 0 ∧ wageClass 3 = 1 := by decide

theorem wage_skip_both (k : Nat) : wageClass k = 2 ↔ 5 ≤ k ∧ k < 10 := by
  unfold wageClass
  repeat' first | omega | split

theorem wage_review (k : Nat) : wageClass k = 3 ↔ 10 ≤ k := by
  unfold wageClass
  repeat' first | omega | split

def cashOrdinary (f v s : Nat) := (f + v) * 100 / s
def cashMinimum (f v s d : Nat) := (100 * f * d + 60 * v * s) / (s * d)
def cashDaily (f v s d : Nat) := max (cashOrdinary f v s) (cashMinimum f v s d)

theorem daily_at_least_both (f v s d : Nat) :
    cashOrdinary f v s ≤ cashDaily f v s d ∧ cashMinimum f v s d ≤ cashDaily f v s d := by
  exact ⟨Nat.le_max_left _ _,Nat.le_max_right _ _⟩

theorem daily_least_common_bound (f v s d t : Nat)
    (a : cashOrdinary f v s ≤ t) (b : cashMinimum f v s d ≤ t) :
    cashDaily f v s d ≤ t := by
  unfold cashDaily
  omega

theorem daily_fixed (f s : Nat) : cashDaily f 0 s 0 = f * 100 / s := by
  simp [cashDaily,cashOrdinary,cashMinimum]

theorem daily_truncation (f v s : Nat) (h : 0 < s) :
    (f + v) * 100 = s * cashOrdinary f v s + (f + v) * 100 % s ∧
    (f + v) * 100 % s < s := by
  exact ⟨(Nat.div_add_mod _ _).symm,Nat.mod_lt _ h⟩

theorem daily_public_examples :
    cashDaily 843990 0 92 0 = 917380 ∧ cashDaily 21000 393600 91 41 = 599076 ∧
    cashDaily 896320 0 90 0 = 995911 := by decide

-- Half-up rounding is applied just once per payment.
def fullStopPay (sen days : Nat) := (sen * days * 60 + 5000) / 10000
def shortPay (sen prior : Nat) := (sen * notice prior + 50) / 100

theorem full_stop_rounding (sen days yen : Nat) :
    fullStopPay sen days = yen ↔
      10000 * yen ≤ sen * days * 60 + 5000 ∧ sen * days * 60 < 10000 * yen + 5000 := by
  unfold fullStopPay
  omega

theorem short_rounding (sen n yen : Nat) :
    shortPay sen n = yen ↔ 100 * yen ≤ sen * notice n + 50 ∧ sen * notice n < 100 * yen + 50 := by
  unfold shortPay
  omega

theorem short_paid_by_time (sen n : Nat) (h : 30 ≤ n) : shortPay sen n = 0 := by
  simp [shortPay,notice,Nat.sub_eq_zero_of_le h]

theorem wage_public_payments :
    fullStopPay (cashDaily 843990 0 92 0) 1 = 5504 ∧
    fullStopPay (cashDaily 21000 393600 91 41) 2 = 7189 ∧
    shortPay (cashDaily 896320 0 90 0) 11 = 189223 := by decide

theorem once_per_payment : fullStopPay 599076 2 ≠ 2 * fullStopPay 599076 1 := by decide

-- 0 no, 1 yes, 2 review. Eligibility only, never a determination of a beneficiary at death.
def wageEarly (w r who n : Nat) :=
  if w = 1 then 0 else if w ≠ 0 then 2 else if r = 6 then 0 else if 7 ≤ r then 2 else
  if who = 2 then 0 else if 3 ≤ who ∨ (r = 4 ∧ who = 0) then 2 else
  if r = 5 ∧ n < 7 then 0 else 1

theorem no_future_wage (r p n : Nat) : wageEarly 1 r p n = 0 := by
  simp [wageEarly]

theorem wage_return_week (p n : Nat) (h : p ≤ 1) : wageEarly 0 5 p n = 1 ↔ 7 ≤ n := by
  simp [wageEarly,show p ≠ 2 by omega,show ¬3 ≤ p by omega]

theorem wage_early_needs_request_kind (w r p n : Nat) (h : wageEarly w r p n = 1) :
    w = 0 ∧ r < 6 ∧ p ≤ 1 := by
  unfold wageEarly at h
  repeat' first | omega | split at h

-- Wage security. Codes use 0 unmet, 1 met, 2 review. These lemmas take
-- the identity of the worker, the dates and the insolvency order as inputs.
def wageGate (w b f : Nat) :=
  if w ≥ 3 then 2 else if w ≠ 0 then 0 else if b ≥ 3 then 2 else if b ≠ 0 then 0
  else if f < 2 then 1 else if f = 3 then 0 else 2

theorem fund_gate (w b f : Nat) :
    wageGate w b f = 1 ↔ w = 0 ∧ b = 0 ∧ f < 2 := by
  unfold wageGate
  repeat' first | omega | split

theorem fund_pending : wageGate 0 0 2 = 2 ∧ wageGate 0 0 3 = 0 := by decide

def wageStaff (sector : Nat) := if sector = 0 then 300 else if sector = 3 then 50 else 100
def wageCapital (sector : Nat) := if sector = 0 then 300000000 else if sector = 1 then 100000000 else 50000000

def wageSize (s form staff capital : Nat) :=
  if staff ≤ wageStaff s then 1 else if form ≥ 2 then 2
  else if form = 0 ∧ capital ≤ wageCapital s then 1 else 0

theorem wage_corporate_either (s n c : Nat) :
    wageSize s 0 n c = 1 ↔ n ≤ wageStaff s ∨ c ≤ wageCapital s := by
  unfold wageSize
  repeat' first | omega | split

theorem wage_owner_staff_only (s n c : Nat) :
    wageSize s 1 n c = 1 ↔ n ≤ wageStaff s := by
  unfold wageSize
  repeat' first | omega | split

theorem wage_size_both_over (s n c : Nat) :
    wageSize s 0 n c = 0 ↔ wageStaff s < n ∧ wageCapital s < c := by
  unfold wageSize
  repeat' first | omega | split

-- Days are represented by a midnight index, using an inclusive last day
-- for the employment window and an exclusive claim date for payment dates.
def wageLeft (first last actual : Nat) := decide (first ≤ actual ∧ actual ≤ last)
def wageDue (first claim actual : Nat) := decide (first ≤ actual ∧ actual < claim)
def wageMonths (filing : Nat) := if filing = 0 then 6 else 24

theorem wage_retirement_ends (a b : Nat) (h : a ≤ b) :
    wageLeft a b a = true ∧ wageLeft a b b = true ∧ wageLeft a b (b+1) = false := by
  simp [wageLeft,h]

theorem wage_due_before_claim (a c d : Nat) (h : wageDue a c d = true) : d < c := by
  simp [wageDue] at h
  exact h.2

theorem wage_due_final (a c : Nat) (h : a < c) :
    wageDue a c (c-1) = true ∧ wageDue a c c = false := by
  simp [wageDue]
  omega

theorem wage_filing_clock (k : Nat) (h : k ≠ 0) :
    wageMonths k = 4 * wageMonths 0 := by simp [wageMonths,h]

theorem wage_filing_end (base length d : Nat) (b : 0 < base) (m : 0 < length) : monthEnd base length d < base + length := by
  unfold monthEnd
  omega

-- The cap applies to the total before multiplication. Compute once in yen.
def wageCeiling (age : Nat) :=
  if age < 30 then 1100000 else if age < 45 then 2200000 else 3700000
def guarantee (age total : Nat) :=
  if total < 20000 then 0 else min total (wageCeiling age) * 4 / 5

theorem wage_caps_monotone (a b : Nat) (h : a ≤ b) : wageCeiling a ≤ wageCeiling b := by
  unfold wageCeiling
  repeat' first | omega | split

theorem wage_advance_monotone (a b x y : Nat) (ha : a ≤ b) (hp : x ≤ y) :
    guarantee a x ≤ guarantee b y := by
  have h := wage_caps_monotone a b ha
  unfold guarantee
  repeat' first | omega | split

theorem wage_payable (a x : Nat) : guarantee a x = 0 ↔ x < 20000 := by
  have h : 1100000 ≤ wageCeiling a := by
    unfold wageCeiling
    repeat' first | omega | split
  unfold guarantee
  split <;> omega

theorem wage_advance_max (a x : Nat) :
    guarantee a x ≤ 2960000 ∧ guarantee a x ≤ x := by
  have h : wageCeiling a ≤ 3700000 := by
    unfold wageCeiling
    repeat' first | omega | split
  unfold guarantee
  split <;> omega

theorem wage_advance_floor (a x : Nat) (h : 20000 ≤ x) :
    5 * guarantee a x ≤ 4 * min x (wageCeiling a) ∧
    4 * min x (wageCeiling a) < 5 * (guarantee a x + 1) := by
  unfold guarantee
  split <;> omega

theorem wage_reference_totals :
    guarantee 32 (500000 + 1200000) = 1360000 ∧ guarantee 48 (1500000 + 3200000) = 2960000 ∧
    guarantee 35 2000000 = 1600000 ∧ guarantee 35 3000000 = 1760000 := by decide

theorem wage_round_once :
    guarantee 30 (10001+9999) = 16000 ∧ guarantee 30 (10001+9999) ≠ (10001*4/5 + 9999*4/5 : Nat) := by decide

def lateWageDays (left due paid : Nat) := paid - max left due
def wageDailyUnits (principal days : Nat) := principal * days * 4
theorem late_wage_trigger (left due paid : Nat) :
    0 < lateWageDays left due paid ↔ left < paid ∧ due < paid := by
  unfold lateWageDays
  omega

theorem late_wage_365 (p d : Nat) : 365 * wageDailyUnits p d = 1460 * (p*d) := by
  unfold wageDailyUnits
  omega

def retirementWithheld (payment : Nat) := payment * 2042 / 10000
theorem retirement_withheld_floor (p : Nat) :
    10000 * retirementWithheld p ≤ 2042 * p ∧ 2042 * p < 10000 * (retirementWithheld p + 1) := by
  unfold retirementWithheld
  omega

theorem retirement_withheld_monotone (x y : Nat) (h : x ≤ y) :
    retirementWithheld x ≤ retirementWithheld y ∧ retirementWithheld x ≤ x := by
  unfold retirementWithheld
  omega

theorem retirement_national_example : retirementWithheld 8000000 = 1633600 := by decide

-- 年金特別徴収の検算。金額は円、徴収区分・年齢・徴収月・通知額の確認は前提。
def taxNoticeTotal (pay ann own : Nat) := pay + ann + own

theorem tax_notice_difference (y a b c : Nat) :
    let t := taxNoticeTotal a b c
    t + (y - t) = y + (t - y) ∧ (t - y = 0 ↔ t ≤ y) := by
  unfold taxNoticeTotal
  omega

theorem tax_notice_reconcile (a b c : Nat) :
    taxNoticeTotal a b c = taxNoticeTotal c a b ∧
    taxNoticeTotal a b c - taxNoticeTotal a b 0 = c := by
  unfold taxNoticeTotal
  omega

theorem tax_notice_example : taxNoticeTotal 150000 30000 70000 = 250000 := by decide

def annuityHalf (y : Nat) := max 100 (y / 200 * 100)
def ownAug (n : Nat) := n / 2000 * 1000
def pensionRegular (n : Nat) := n / 300 * 100
def pensionFirst (n : Nat) := n - 2 * pensionRegular n

theorem pension_half_floor (y : Nat) (h : 200 ≤ y) :
    2 * annuityHalf y ≤ y ∧ y < 2 * (annuityHalf y + 100) ∧ annuityHalf y % 100 = 0 := by
  unfold annuityHalf
  omega

theorem pension_half_minimum (y : Nat) (h : y < 200) : annuityHalf y = 100 := by
  unfold annuityHalf
  omega

theorem pension_half_remainder (y : Nat) (h : 100 ≤ y) :
    y - annuityHalf y + annuityHalf y = y := by
  unfold annuityHalf
  omega

theorem pension_three_payments (n : Nat) :
    pensionFirst n + pensionRegular n + pensionRegular n = n ∧
    pensionRegular n ≤ pensionFirst n ∧ pensionFirst n < pensionRegular n + 300 := by
  unfold pensionFirst pensionRegular
  omega

theorem pension_ordinary_first (n : Nat) :
    n - ownAug n + ownAug n = n ∧ ownAug n ≤ n - ownAug n ∧
    n - ownAug n < ownAug n + 2000 ∧ ownAug n % 1000 = 0 := by
  unfold ownAug
  omega

theorem pension_five_conserved (y : Nat) (h : y ≥ 100) :
    let a := annuityHalf y
    let s := y - a
    s - ownAug s + ownAug s + pensionFirst a + pensionRegular a + pensionRegular a = y := by
  have one := pension_ordinary_first (y - annuityHalf y)
  have two := pension_three_payments (annuityHalf y)
  have three := pension_half_remainder y h
  omega

theorem pension_provisional_odd (q : Nat) (h : 1 ≤ q) :
    annuityHalf (200 * q + 100) = 100 * q := by
  unfold annuityHalf
  omega

theorem pension_civic_example :
    annuityHalf 50000 = 25000 ∧ ownAug 25000 = 12000 ∧
    pensionFirst 25000 = 8400 ∧ pensionRegular 25000 = 8300 := by decide

theorem pension_spring_example :
    annuityHalf 90400 = 45200 ∧ pensionFirst 45200 = 15200 ∧ pensionRegular 45200 = 15000 := by decide

-- 0: 対象外、1: 主な条件を満たす、2: 未確定。支給、介護保険、その他の条件の順。
def pensionQual (age receipt amount care situation : Nat) : Nat :=
  if age < 65 then 0 else if receipt ≠ 0 then (if receipt = 1 then 0 else 2)
  else if amount < 180000 then 0 else if care ≠ 0 then (if care = 1 then 0 else 2)
  else if situation = 0 then 1 else if situation = 3 then 2 else 0

theorem pension_qual_necessary (a r b c s : Nat) :
    pensionQual a r b c s = 1 ↔ a ≥ 65 ∧ r = 0 ∧ b ≥ 180000 ∧ c = 0 ∧ s = 0 := by
  unfold pensionQual
  repeat' first | omega | split

theorem pension_qual_boundary :
    pensionQual 65 0 180000 0 0 = 1 ∧ pensionQual 64 0 180000 0 0 = 0 ∧
    pensionQual 65 0 179999 0 0 = 0 ∧ pensionQual 65 0 180000 2 0 = 2 := by decide

def pensionAtMove (municipality : Nat) : Nat :=
  if municipality = 0 then 1 else if municipality = 1 then 0 else 2

theorem pension_move_april (k : Nat) :
    (pensionAtMove k = 1 ↔ k = 0) ∧ (pensionAtMove k = 0 ↔ k = 1) ∧
    (pensionAtMove k = 2 ↔ 1 < k) := by
  unfold pensionAtMove
  repeat' first | omega | split

-- 税額変更日を4月1日からの経過日数で表す。10月10日は192、12月10日は253。
def pensionChanges (d : Nat) := if d < 193 then 2 else if d < 254 then 1 else 0
def febAdjusted (r : Nat) := r / 200 * 100
def decAdjusted (r : Nat) := r - febAdjusted r

theorem pension_change_windows (d : Nat) :
    (pensionChanges d = 2 ↔ d ≤ 192) ∧
    (pensionChanges d = 1 ↔ 193 ≤ d ∧ d ≤ 253) ∧
    (pensionChanges d = 0 ↔ 254 ≤ d) := by
  unfold pensionChanges
  repeat' first | omega | split

theorem pension_adjust_both (updated october : Nat) :
    let r := updated - october
    october + decAdjusted r + febAdjusted r = updated + (october - updated) ∧
    febAdjusted r ≤ decAdjusted r ∧ decAdjusted r < febAdjusted r + 200 := by
  unfold decAdjusted febAdjusted
  omega

theorem pension_adjust_last (updated oct dec : Nat) :
    oct + dec + (updated - (oct + dec)) = updated + (oct + dec - updated) := by omega

theorem pension_adjust_fixed (updated oct dec feb : Nat) :
    let unchanged := oct + dec + feb
    unchanged + (updated - unchanged) = updated + (unchanged - updated) ∧
    (updated - unchanged = 0 ∨ unchanged - updated = 0) := by omega

-- Indices start at January = 12*y.  Dates and receipt of applications are
-- facts, not conclusions of these theorems. Each implication is scoped
-- to ordinary recipients and a single confirmed reason for a change.
def careMonth (bornIndex d : Nat) : Nat :=
  bornIndex + 65 * 12 - (if d = 1 then 1 else 0)

def careMonthsLeft (m : Nat) := 12 - ((m + 9) % 12)

theorem care_on_first (m : Nat) :
    careMonth m 1 + 1 = careMonth m 2 := by
  simp [careMonth]

theorem care_other_days (m d : Nat) (h : 1 < d) :
    careMonth m d = m + 780 := by
  simp [careMonth, show d ≠ 1 by omega]

theorem care_year_bound (m : Nat) :
    1 ≤ careMonthsLeft m ∧ careMonthsLeft m ≤ 12 ∧
    (m + careMonthsLeft m) % 12 = 3 := by
  unfold careMonthsLeft
  omega

theorem care_april_cut (y : Nat) :
    careMonthsLeft (careMonth (y*12+3) 1) = 1 ∧
    careMonthsLeft (careMonth (y*12+3) 2) = 12 := by
  simp [careMonth, careMonthsLeft] <;> omega

theorem nhi_start_inclusive (lost : Nat) :
    inclusiveEnd lost 14 = lost + 13 ∧ inclusiveEnd lost 14 + 1 - lost = 14 := by
  unfold inclusiveEnd
  omega

theorem nhi_bridge_retirement (retired : Nat) :
    inclusiveEnd (retired+1) 14 = afterRetirement retired 14 := by
  unfold inclusiveEnd afterRetirement
  omega

def finalNhiUse (joined : Nat) := joined - 1
def statutoryNhiLoss (joined : Nat) := joined + 1

theorem nhi_two_dates (joined : Nat) (h : 0 < joined) :
    finalNhiUse joined + 1 = joined ∧ statutoryNhiLoss joined = finalNhiUse joined + 2 := by
  unfold finalNhiUse statutoryNhiLoss
  omega

theorem no_double_service_day (joined atDay : Nat) (h : 0 < joined) :
    atDay ≤ finalNhiUse joined ↔ atDay < joined := by
  unfold finalNhiUse
  omega

def voluntaryLoss (kind full lastOfRequest joined : Nat) :=
  if kind = 0 then full + 1 else if kind = 1 then lastOfRequest + 1 else joined

theorem voluntary_end_reasons (f r j : Nat) :
    voluntaryLoss 0 f r j = f + 1 ∧ voluntaryLoss 1 f r j = r + 1 ∧
    voluntaryLoss 2 f r j = j := by
  simp [voluntaryLoss]

theorem voluntary_no_gap (k f r j : Nat) (h : 0 < j) :
    let lost := voluntaryLoss k f r j
    lost - 1 + 1 = lost ∧ inclusiveEnd lost 14 = lost - 1 + 14 := by
  simp only [voluntaryLoss, inclusiveEnd]
  split <;> simp_all <;> split <;> omega

theorem voluntary_two_years (base n d : Nat) (hb : 0 < base) (hd : 0 < d) :
    voluntaryLoss 0 (monthEnd base n d) 0 0 = base + min (d-1) n := by
  simp [voluntaryLoss,monthEnd]
  omega

def raisedFrom (bornMonth filedMonth sentAfter : Nat) : Nat :=
  if bornMonth < filedMonth ∧ sentAfter ≤ 15 then bornMonth + 1 else filedMonth + 1

theorem raise_same_month (m n : Nat) :
    raisedFrom m m n = m + 1 := by
  simp [raisedFrom]

theorem raise_month_boundary (m : Nat) :
    raisedFrom m (m+1) 15 = m + 1 ∧ raisedFrom m (m+1) 16 = m + 2 := by
  simp [raisedFrom]

theorem raise_delayed (m f n : Nat) (h : 15 < n) :
    raisedFrom m f n = f + 1 := by
  unfold raisedFrom
  split <;> omega

theorem raise_bounds (m f n : Nat) (h : m ≤ f) :
    m < raisedFrom m f n ∧ raisedFrom m f n ≤ f + 1 := by
  unfold raisedFrom
  split <;> omega

-- 0 = outside, 1 = recipient child, 2 = counted for birth order only.
def siblingBand (t last cap : Nat) (care living : Bool) :=
  if t ≤ last then 1 else if t ≤ cap ∧ care = true ∧ living = true then 2 else 0

theorem sibling_count_only (t last cap : Nat) (care living : Bool) :
    siblingBand t last cap care living = 2 ↔
      last < t ∧ t ≤ cap ∧ care = true ∧ living = true := by
  unfold siblingBand
  split <;> simp_all <;> omega

theorem sibling_child_limit (t last cap : Nat) (care living : Bool) :
    siblingBand t last cap care living = 1 ↔ t ≤ last := by
  unfold siblingBand
  split <;> simp_all <;> split <;> omega

theorem sibling_at_cap (last cap : Nat) (h : last < cap) :
    siblingBand cap last cap true true = 2 ∧ siblingBand (cap+1) last cap true true = 0 := by
  simp [siblingBand, show ¬ cap ≤ last by omega,show ¬ cap+1 ≤ last by omega]

theorem sibling_before_april (y : Nat) :
    schoolYear y 4 1 + 22 = schoolYear y 4 2 + 21 := by
  simp [schoolYear]

theorem sibling_changes_total (p a b : Nat) :
    childTotal p a b ≤ childTotal (p+1) a b ∧
    childTotal (p+1) a b ≤ childTotal p a b + 20000 := by
  unfold childTotal laterChildren olderRegular youngRegular
  omega

def reducedFrom (changedMonth : Nat) := changedMonth + 1

theorem drop_after_change (m : Nat) :
    reducedFrom m = raisedFrom m m 0 ∧ m < reducedFrom m := by
  simp [raisedFrom, reducedFrom]

theorem drop_year_end (y : Nat) : reducedFrom (12*y+11) = 12*(y+1) := by
  unfold reducedFrom
  omega

-- Art. 51-4. The row and vehicle class have to be confirmed externally.
-- 0 motorcycle, 1 ordinary, 2 large. Row 4 is a separate timed-parking fee.
def parkedFee (row vehicle : Nat) : Nat :=
  let timed := if vehicle = 0 then 6000 else if vehicle = 1 then 10000 else 12000
  let ordinary := if vehicle = 0 then 9000 else if vehicle = 1 then 15000 else 21000
  let stop := if vehicle = 0 then 10000 else if vehicle = 1 then 18000 else 25000
  if row = 4 then timed
  else (if row < 2 then stop else ordinary) + (if row = 0 ∨ row = 2 then 2000 else 0)

theorem parked_extra (v : Nat) :
    parkedFee 0 v = parkedFee 1 v + 2000 ∧
    parkedFee 2 v = parkedFee 3 v + 2000 := by
  simp [parkedFee]

theorem parked_order (v : Nat) :
    parkedFee 4 v < parkedFee 3 v ∧ parkedFee 3 v < parkedFee 1 v ∧
    parkedFee 2 v < parkedFee 0 v := by
  by_cases ha : v = 0 <;> by_cases hb : v = 1 <;> simp [parkedFee, ha, hb]

def markEnd (t : Nat) := inclusiveEnd (t+1) 30

theorem parked_interval (t d : Nat) :
    (t+1 ≤ d ∧ d ≤ markEnd t) ↔ (t < d ∧ d - t ≤ 30) := by
  unfold markEnd inclusiveEnd
  omega

theorem parked_last (t : Nat) :
    markEnd t = t+30 ∧ markEnd t - (t+1) = 29 := by
  unfold markEnd inclusiveEnd
  omega

-- Count qualifying earlier orders only. History counts past restrictions.
def useThreshold (past : Nat) := 3 - min past 2
def useCeiling (vehicle : Nat) := 1 + min vehicle 2

theorem past_orders_criterion (past prior : Nat) :
    useThreshold past ≤ prior ↔ 3 ≤ prior + min past 2 := by
  unfold useThreshold
  omega

theorem more_restrictions (h k : Nat) (hk : h ≤ k) :
    1 ≤ useThreshold k ∧ useThreshold k ≤ useThreshold h ∧ useThreshold h ≤ 3 := by
  unfold useThreshold
  omega

theorem use_first_ever (k : Nat) :
    0 < useThreshold k ∧ useThreshold 0 = 3 ∧ (2 ≤ k → useThreshold k = 1) := by
  unfold useThreshold
  omega

theorem use_period_ceiling (v : Nat) :
    1 ≤ useCeiling v ∧ useCeiling v ≤ 3 ∧ (v ≤ 2 → useCeiling v = v+1) := by
  unfold useCeiling
  omega

-- States: 0 pending, 1 written refusal after provisional payment,
-- 2 ordered but unpaid, 3 ordered and collected. Events 1..3 qualify.
def parkingRelief (state event : Nat) : Nat :=
  if state = 1 then 1
  else if 1 ≤ event ∧ event ≤ 3 ∧ (state = 2 ∨ state = 3) then state
  else 0

theorem relief_unconfirmed (s : Nat) (h : s ≠ 1) :
    parkingRelief s 0 = 0 ∧ parkingRelief 0 s = 0 := by
  simp [parkingRelief,h]

theorem relief_stages (e : Nat) (ha : 1 ≤ e) (hb : e ≤ 3) :
    parkingRelief 1 e = 1 ∧ parkingRelief 2 e = 2 ∧ parkingRelief 3 e = 3 := by
  simp [parkingRelief,ha,hb]

theorem relief_without_order (e : Nat) : parkingRelief 1 e = 1 := by
  simp [parkingRelief]

-- 保管場所法3条・同施行令1条。車全体の収容と出入りを別々に照合する。
def garageConditions (m : Nat) (outside access whole right : Bool) : Bool :=
  decide (m ≤ 2000) && outside && access && whole && right

theorem garage_distance (m : Nat) (o a w r : Bool) :
    garageConditions m o a w r = true ↔
    m ≤ 2000 ∧ o = true ∧ a = true ∧ w = true ∧ r = true := by
  simp [garageConditions, and_assoc]

theorem garage_upper_edge (m : Nat) :
    garageConditions (2000+m) true true true true = true ↔ m = 0 := by
  simp [garageConditions]
  omega

theorem garage_nearer (m k : Nat) (o a w r : Bool)
    (h : garageConditions m o a w r = true) (hk : k ≤ m) :
    garageConditions k o a w r = true := by
  rw [garage_distance] at h ⊢
  exact ⟨Nat.le_trans hk h.1, h.2⟩

-- 4・5・7条、附則。適用区域と変更事実は確認済みとする。
-- 0=どちらもなし、1=証明、2=新規の届出、3=変更の届出。
-- 登録車の事由は新規・本拠変更・本拠移転・車庫のみ・変更なしの順。
def regGarage (inside : Bool) (event : Nat) : Nat :=
  if inside then if event ≤ 2 then 1 else if event = 3 then 3 else 0 else 0

-- 軽四輪の事由は新規・届出済みの変更・適用地域内への転入と車庫変更。
def lightGarage (inside : Bool) (event : Nat) : Nat :=
  if inside then if event = 0 then 2 else 3 else 0

def garageSpan (act : Nat) : Nat := if act = 3 then 15 else 0

theorem registered_garage_certificate (i : Bool) (e : Nat) :
    regGarage i e = 1 ↔ i = true ∧ e ≤ 2 := by
  cases i <;> simp [regGarage] <;> split <;> simp_all

theorem registered_garage_period (i : Bool) (e : Nat) :
    garageSpan (regGarage i e) = 15 ↔ i = true ∧ e = 3 := by
  cases i <;> simp [garageSpan, regGarage] <;> split <;> simp_all <;> omega

theorem light_garage_no_certificate (i : Bool) (e : Nat) :
    lightGarage i e ≠ 1 := by
  cases i <;> simp [lightGarage] <;> split <;> decide

theorem light_garage_period (i : Bool) (e : Nat) :
    garageSpan (lightGarage i e) = 15 ↔ i = true ∧ 0 < e := by
  cases i <;> simp [garageSpan, lightGarage] <;> omega

-- 保管場所法附則2・3項、施行令附則2・3項。区域は平成12年6月1日時点。
-- 0=特別区、1=町、2=別表第一の村、3=その他の市、4=その他の村、5=別表第二の市。
def garageRegion (place : Nat) : Bool := decide (place < 6 ∧ place ≠ 4)
def lightRegion (place : Nat) : Bool := decide (place = 0 ∨ place = 5)
def streetRegion (place : Nat) : Bool := garageRegion place

theorem garage_both_areas (p : Nat) (h : lightRegion p = true) :
    garageRegion p = true ∧ streetRegion p = true := by
  simp [lightRegion, streetRegion, garageRegion] at h ⊢
  omega

theorem garage_only_areas (p : Nat) :
    (garageRegion p = true ∧ lightRegion p = false) ↔ 1 ≤ p ∧ p ≤ 3 := by
  simp [lightRegion, garageRegion]
  omega

theorem street_area_current (p : Nat) (h : p < 6) :
    streetRegion p = false ↔ p = 4 := by
  simp [streetRegion, garageRegion, h]

-- 11条。適用地域内、政令の例外なし。夜間は同じ一夜の連続時間。単位は分。
def longPark (m n : Nat) : Bool := decide (720 ≤ m ∨ 480 ≤ n)
def streetBan (storage : Bool) (m n : Nat) : Bool := storage || longPark m n

theorem street_storage_regardless (m n : Nat) : streetBan true m n = true := by
  simp [streetBan]

theorem street_below_limits (m n : Nat) :
    streetBan false m n = false ↔ m < 720 ∧ n < 480 := by
  simp [streetBan, longPark]

theorem street_short_night (m n : Nat) (part : n ≤ m) (h : m < 480) :
    longPark m n = false := by
  simp [longPark]
  omega

theorem street_night_needed (m : Nat) :
    (longPark m 0 = false ∧ ∃ n, n ≤ m ∧ longPark m n = true) ↔
      480 ≤ m ∧ m < 720 := by
  simp [longPark]
  constructor
  · rintro ⟨h, n, hn, hc⟩
    omega
  · rintro ⟨h, h'⟩
    exact ⟨h', 480, h, Or.inr (by omega)⟩

theorem street_continuous_limits :
    longPark 719 479 = false ∧ longPark 720 479 = true ∧ longPark 719 480 = true := by
  decide

-- Horizontal projections are along a single axis. All lengths are measured in millimetres.
def cargoSize (ordinary : Bool) (b : Nat) := if ordinary then b * 6 / 5 else b + 300
def cargoSide (ordinary wide : Bool) (b : Nat) :=
  if ordinary then b / 10 else if wide then 150 else 300
def cargoPass (ordinary wide : Bool) (b d a c : Nat) :=
  decide (d ≤ cargoSize ordinary b ∧ a ≤ cargoSide ordinary wide b ∧ c ≤ cargoSide ordinary wide b)
def cargoShape (b d a c : Nat) :=
  a + c ≤ d ∧ d ≤ b + a + c ∧ (0 < a → 0 < c → d = b + a + c)

theorem cargo_four_ratios (wide : Bool) (b d a c : Nat) :
    cargoPass true wide b d a c = true ↔ 5*d ≤ 6*b ∧ 10*a ≤ b ∧ 10*c ≤ b := by
  simp [cargoPass, cargoSize, cargoSide]
  omega

theorem cargo_tenth_floor (b : Nat) :
    10 * cargoSide true false b ≤ b ∧ b < 10 * (cargoSide true false b + 1) := by
  simp [cargoSide]
  omega

theorem cargo_offset (wide : Bool) (b d a c : Nat) (h : b < 10*a) :
    cargoPass true wide b d a c = false := by
  simp [cargoPass, cargoSize, cargoSide]
  omega

theorem cargo_two_limits (b d a c : Nat) :
    cargoPass false false b d a c = true ↔ d ≤ b + 300 ∧ a ≤ 300 ∧ c ≤ 300 := by
  simp [cargoPass, cargoSide, cargoSize]

theorem cargo_two_width (b d a c : Nat) :
    cargoPass false true b d a c = true ↔ d ≤ b + 300 ∧ a ≤ 150 ∧ c ≤ 150 := by
  simp [cargoPass, cargoSide, cargoSize]

theorem cargo_axis_symmetry (o w : Bool) (b d a c : Nat) :
    cargoPass o w b d a c = cargoPass o w b d c a := by
  simp [cargoPass, and_comm]

theorem cargo_projection (b d a c : Nat) (h : cargoShape b d a c)
    (x : 0 < a) (y : 0 < c) : d = b + a + c := h.2.2 x y

theorem cargo_four_size_of_sides (b d a c : Nat) (h : cargoShape b d a c)
    (x : 10*a ≤ b) (y : 10*c ≤ b) : 5*d ≤ 6*b := by
  unfold cargoShape at h
  omega

theorem cargo_device_total (b : Nat) :
    cargoPass false false b (b + 301) 150 151 = false := by
  simp [cargoPass, cargoSize, cargoSide]

def cargoHeight (kind designation : Nat) : Nat :=
  match kind with
  | 0 => 3800
  | 1 => 2500
  | 2 | 3 => 2000
  | _ => designation

theorem cargo_bed (limit h d : Nat) (valid : h ≤ limit) :
    d ≤ limit - h ↔ d + h ≤ limit := by omega

theorem cargo_bed_order (limit a b : Nat) (h : a ≤ b) : limit - b ≤ limit - a := by omega

theorem cargo_height_designation (n : Nat) :
    cargoHeight 0 n = 3800 ∧ cargoHeight 1 n = 2500 ∧ cargoHeight 2 n = 2000 ∧
    cargoHeight 3 n = 2000 ∧ cargoHeight 4 n = n := by simp [cargoHeight]

def cargoWeight (kind stated : Nat) : Nat :=
  match kind with
  | 0 => stated * 1000
  | 1 => 60000
  | 2 => 30000
  | 3 => 120000
  | 4 => 90000
  | _ => 700000

theorem cargo_weight_units (kg g : Nat) :
    g ≤ cargoWeight 0 kg ↔ (g + 999) / 1000 ≤ kg := by
  simp [cargoWeight]
  omega

theorem cargo_weight_excess (k m g : Nat) :
    g - cargoWeight k m = 0 ↔ g ≤ cargoWeight k m := by omega

theorem cargo_weight_one (k m : Nat) : cargoWeight k m + 1 - cargoWeight k m = 1 := by omega

-- Individual requests for resident documents. 0 refused, 1 personal, 2 agent,
-- 3 municipal assessment, 4 manual check, 5 inconsistent. No civil servant or
-- licensed professional powers are modelled by these constructors.
def copiesNeed (r c : Nat) : Bool :=
  decide (r < 3 ∧ (c = 3 ∨ (c = 1 ∧ r ≠ 0)))
def copiesRoute (r c p : Nat) : Nat :=
  if 3 ≤ r ∨ 4 ≤ c then 4
  else if r = 2 ∧ c = 0 then 5
  else if c = 2 then (if r = 2 then 4 else 2)
  else if copiesNeed r c then (if p < 3 then 3 else if p = 3 then 0 else 4)
  else 1

theorem copies_self (r p : Nat) (h : r ≤ 1) : copiesRoute r 0 p = 1 := by
  simp [copiesRoute,copiesNeed]
  repeat' first | omega | split
theorem copies_house_current (p : Nat) : copiesRoute 0 1 p = 1 := by
  simp [copiesRoute,copiesNeed]
theorem copies_house_previous (r p : Nat) (h : 1 ≤ r) (hr : r ≤ 2) :
    copiesRoute r 1 p = copiesRoute r 3 p := by
  simp [copiesRoute,copiesNeed]
  repeat' first | omega | split
theorem copies_search (r c : Nat) (h : copiesNeed r c = true) :
    copiesRoute r c 3 = 0 := by
  simp [copiesNeed] at h
  simp [copiesRoute,copiesNeed]
  repeat' first | omega | split
theorem copies_petition (r c p : Nat) (h : copiesNeed r c = true) (hp : p < 3) :
    copiesRoute r c p = 3 := by
  simp [copiesNeed] at h
  simp [copiesRoute,copiesNeed]
  repeat' first | omega | split
theorem copies_dead (p : Nat) :
    copiesRoute 2 0 p = 5 ∧ copiesRoute 2 2 p = 4 := by
  simp [copiesRoute]

-- 0 excluded, 1 requestable, 2 separate finding, 3 unknown channel.
def copiesMark (channel item : Nat) : Nat :=
  if 5 ≤ channel then 3
  else if 3 ≤ channel then (if 2 ≤ item then 0 else 2)
  else if channel = 1 ∧ item = 1 then 0 else 1

theorem copies_mark_hidden (channel item : Nat) (h : 3 ≤ channel)
    (h' : channel < 5) (n : 2 ≤ item) : copiesMark channel item = 0 := by
  unfold copiesMark
  repeat' first | omega | split
theorem copies_mark_finding (channel item : Nat) (h : 3 ≤ channel)
    (h' : channel < 5) (n : item < 2) : copiesMark channel item = 2 := by
  unfold copiesMark
  repeat' first | omega | split
theorem copies_domicile : copiesMark 0 1 = 1 ∧ copiesMark 1 1 = 0 := by decide
theorem copies_relation : copiesMark 0 0 = 1 ∧ copiesMark 1 0 = 1 := by decide

-- The family register and resident register have separate sets of eligible
-- records and claimants. Stop before asking for identification when excluded.
def copiesDesk (family : Bool) (paper who photo : Nat) : Nat :=
  if paper = (if family then 6 else 4) then 2
  else if (if family then 3 else 1) ≤ paper then 0
  else if who = (if family then 6 else 4) then 2
  else if (if family then 3 else 2) ≤ who then 0
  else if photo = 0 then 1 else if photo = 1 then 0 else 2
theorem copies_desk_resident (a b c : Nat) : copiesDesk false a b c = 1 ↔
    a = 0 ∧ b ≤ 1 ∧ c = 0 := by
  simp [copiesDesk]
  repeat' first | omega | split
theorem copies_desk_registry (a b c : Nat) : copiesDesk true a b c = 1 ↔
    a ≤ 2 ∧ b ≤ 2 ∧ c = 0 := by
  simp [copiesDesk]
  repeat' first | omega | split
theorem copies_desk_agent (c : Nat) :
    copiesDesk false 0 2 c = 0 ∧ copiesDesk true 0 4 c = 0 := by
  simp [copiesDesk]
theorem copies_desk_kind (b c : Nat) :
    copiesDesk false 1 b c = 0 ∧ copiesDesk true 4 b c = 0 := by
  simp [copiesDesk]
theorem copies_desk_proof (f : Bool) (a b : Nat) : copiesDesk f a b 1 ≠ 1 := by
  unfold copiesDesk
  cases f <;> simp
  all_goals repeat' first | omega | split

-- Day numbers denote Japanese civil dates. The availability of the right
-- base date, kind of filing and a verified calendar are inputs to the model.
def empTen (event : Nat) := event + 10
def empLoss (day : Nat) (resignation : Bool) :=
  if resignation then day + 1 else day
def empTenth (nextMonthFirst : Nat) := nextMonthFirst + 9
def empFive (event : Nat) (midnight : Bool) :=
  if midnight then event + 4 else event + 5
def empAttach (refused : Bool) (age : Nat) : Nat :=
  if refused then if age < 59 then 0 else 1 else 1
def empGive (filed : Bool) : Nat := if filed then 0 else 1

theorem emp_ten_inclusive (e : Nat) :
    empTen e + 1 - (e + 1) = 10 := by unfold empTen; omega
theorem emp_retirement_shift (e : Nat) :
    empTen (empLoss e true) = e + 11 := by simp [empLoss,empTen]
theorem emp_retirement_match (e : Nat) :
    empTen (empLoss e true) = empTen (empLoss (e+1) false) := by rfl
theorem emp_retirement_first (e : Nat) :
    empLoss e true + 1 = e + 2 := by rfl
theorem emp_tenth_days (base : Nat) :
    empTenth base + 1 - base = 10 := by unfold empTenth; omega
theorem emp_open (closed : Nat → Bool) (due bound d : Nat)
    (h : firstOpen closed due (bound-due) = some d) :
    due ≤ d ∧ d < bound ∧ closed d = false ∧ ∀ j, due ≤ j → j < d → closed j = true := by
  obtain ⟨lo, hi, op, before⟩ := firstOpen_minimal closed due (bound-due) d h
  exact ⟨lo, by omega, op, before⟩
theorem emp_calendar_end (closed : Nat → Bool) (due bound : Nat) (h : bound ≤ due) :
    firstOpen closed due (bound-due) = none := by
  rw [Nat.sub_eq_zero_of_le h]; rfl
theorem emp_from_known_loss (e : Nat) :
    empTen (empLoss e false) = e + 10 := by rfl
theorem emp_five_first (e : Nat) :
    empFive e true + 1 - e = 5 := by unfold empFive; simp <;> omega
theorem emp_five_next (e : Nat) :
    empFive e false - e = 5 := by simp [empFive]
theorem emp_five_compare (e : Nat) :
    empFive e true + 1 = empFive e false := by rfl
theorem emp_five_exit (e : Nat) :
    empFive (empLoss e true) true = empFive e false := by rfl
theorem emp_omit_iff (refused : Bool) (age : Nat) :
    empAttach refused age = 0 ↔ refused = true ∧ age < 59 := by
  cases refused <;> simp [empAttach]
theorem emp_required (age : Nat) (senior : 59 ≤ age) :
    empAttach true age = 1 := by simp [empAttach, Nat.not_lt.mpr senior]
theorem emp_58_59 :
    empAttach true 58 = 0 ∧ empAttach true 59 = 1 ∧ empAttach false 58 = 1 := by decide
theorem emp_later (filed : Bool) :
    empGive filed = 1 ↔ filed = false := by cases filed <;> decide

-- Employment check-ups and welfare facilities. Contract months here denote
-- a verified maximum of the term, renewals and completed service.
def occLimit (special : Bool) : Nat := if special then 6 else 12
def occFreq (special dental : Bool) : Nat := occLimit (special || dental)
def occItems (recent written someItem complete : Bool) : Bool × Bool :=
  (recent && written && someItem, !(recent && written && someItem && complete))
def occTenure (special unlimited : Bool) (months : Nat) : Bool :=
  unlimited || decide (occLimit special ≤ months)
def occWeek (normal : Nat) := (3 * normal + 3) / 4
def occPart (special unlimited : Bool) (m hours normal : Nat) : Bool :=
  occTenure special unlimited m && decide (occWeek normal ≤ hours)
def occFile (periodic oral : Bool) (n : Nat) := periodic && (oral || decide (50 ≤ n))
def occAdvice (voluntary : Bool) : Nat := if voluntary then 2 else 3
def occOutside (office harmful : Bool) := !office && harmful
def occBed (n w : Nat) : Bool := decide (50 ≤ n ∨ 30 ≤ w)
def occAsk (n : Nat) : Bool := decide (30 ≤ n ∧ n < 50)
def occSleep (night nap : Bool) := night || nap
def occChair (continuous canSit : Bool) := continuous && canSit

theorem occ_exam_intervals (s d : Bool) :
    occFreq s d = 6 ↔ s = true ∨ d = true := by
  cases s <;> cases d <;> decide
theorem occ_exam_general (s : Bool) :
    occFreq s false = 12 ↔ s = false := by cases s <;> decide
theorem occ_proof_needed (r w i c : Bool) :
    (occItems r w i c).2 = false ↔ r = true ∧ w = true ∧ i = true ∧ c = true := by
  simp [occItems, and_assoc]
theorem occ_partial (c : Bool) :
    occItems true true true c = (true, !c) := by cases c <;> decide
theorem occ_recent_only (r w i c : Bool) (h : r = false ∨ w = false) :
    occItems r w i c = (false, true) := by
  rcases h with h|h <;> simp [occItems,h]
theorem occ_week_iff (n h : Nat) :
    occWeek n ≤ h ↔ 3 * n ≤ 4 * h := by unfold occWeek; omega
theorem occ_week_minimal (n : Nat) (hn : 0 < n) :
    4*(occWeek n - 1) < 3*n ∧ 3*n ≤ 4*occWeek n := by unfold occWeek; omega
theorem occ_week_exact (n : Nat) :
    occWeek n = n - n / 4 := by unfold occWeek; omega
theorem occ_all_terms (s u : Bool) (m h n : Nat) :
    occPart s u m h n = true ↔
    (u = true ∨ occLimit s ≤ m) ∧ 3*n ≤ 4*h := by
  simp [occPart, occTenure, occ_week_iff]
theorem occ_six_window (m h n : Nat) (hm : 6 ≤ m) (hy : m < 12) (hw : 3*n ≤ 4*h) :
    occPart true false m h n = true ∧ occPart false false m h n = false := by
  simp [occPart, occTenure, occLimit, occ_week_iff, hm, Nat.not_le.mpr hy,hw]
theorem occ_periodic (n : Nat) :
    occFile true false n = false ↔ n < 50 := by simp [occFile]
theorem occ_hazard_dental (n : Nat) :
    occFile true true n = true ∧ occFile false true n = false := by simp [occFile]
theorem occ_two_periods : occAdvice true + 1 = occAdvice false := by decide
theorem occ_workplace (o h : Bool) :
    occOutside o h = true ↔ o = false ∧ h = true := by simp [occOutside]
theorem occ_bed_unneeded (n w : Nat) :
    occBed n w = false ↔ n < 50 ∧ w < 30 := by simp [occBed]
theorem occ_only_when_relevant (n : Nat) :
    occAsk n = true ↔ ∃ w ≤ n, occBed n w ≠ occBed n 0 := by
  constructor
  · intro hn
    have hn' : 30 ≤ n ∧ n < 50 := of_decide_eq_true hn
    exact ⟨30,hn'.1,by simp [occBed,Nat.not_le.mpr hn'.2]⟩
  · rintro ⟨w,hw,h⟩
    by_cases h50 : 50 ≤ n
    · simp [occBed,h50] at h
    · have h30 : 30 ≤ w := by
        apply Classical.byContradiction
        intro hn
        simp [occBed,h50,hn] at h
      unfold occAsk
      exact decide_eq_true (by omega)
theorem occ_no_prompt (n w : Nat) (hw : w ≤ n) (h : occAsk n = false) :
    occBed n w = occBed n 0 := by
  apply Classical.byContradiction
  intro bad
  have : occAsk n = true := (occ_only_when_relevant n).mpr ⟨w,hw,bad⟩
  simp [h] at this
theorem occ_bed_preserved (n w n' w' : Nat) (h : occBed n w = true)
    (hn : n ≤ n') (hw : w ≤ w') : occBed n' w' = true := by
  simp only [occBed,decide_eq_true_eq] at h ⊢
  omega
theorem occ_nap_alone (n : Bool) : occSleep n true = true := by cases n <;> decide
theorem occ_sleep_missing (n a : Bool) :
    occSleep n a = false ↔ n = false ∧ a = false := by simp [occSleep]
theorem occ_during_work (s c : Bool) :
    occChair s c = true ↔ s = true ∧ c = true := by simp [occChair]

-- 道路交通法125〜129条。0 不該当、1 該当、2 保留。
-- mode: 自転車、特定小型、他の軽車両、区分不明、国内・国際の有効資格、
--       85条の制限、無免許、停止中、資格未確認。
-- state: 該当なし、数値基準のみ、酒酔い、特定の薬物等、未確認。
-- cause: 事故なし、無関係、当該行為による事故、未確認。
-- act: 反則行為、対象外、未確認。個別違反を認定する関数ではない。
def ticketGround (m s : Nat) : Prop :=
  (6 ≤ m ∧ m ≤ 8) ∨ (2 ≤ s ∧ s ≤ 3) ∨ (s = 1 ∧ m ≠ 2 ∧ m ≠ 3)

instance ticketGroundDec (m s : Nat) : Decidable (ticketGround m s) := by
  unfold ticketGround
  infer_instance

def ticketPerson (age m s c a : Nat) : Nat :=
  if age < 16 ∨ a = 1 ∨ c = 2 ∨ ticketGround m s then 0
  else if m = 3 ∨ m = 9 ∨ s = 4 ∨ c = 3 ∨ a = 2 then 2 else 1

theorem ticket_person_full (y m s c a : Nat) :
    ticketPerson y m s c a = 1 ↔
    16 ≤ y ∧ a ≠ 1 ∧ c ≠ 2 ∧ ¬ticketGround m s ∧
    m ≠ 3 ∧ m ≠ 9 ∧ s ≠ 4 ∧ c ≠ 3 ∧ a ≠ 2 := by
  unfold ticketPerson
  split <;> (try split) <;> unfold ticketGround at * <;> omega
theorem ticket_young_dominates (y m s c a : Nat) (h : y < 16) :
    ticketPerson y m s c a = 0 := by simp [ticketPerson, h]
theorem ticket_at_sixteen : ticketPerson 15 0 0 0 0 = 0 ∧ ticketPerson 16 0 0 0 0 = 1 := by decide
theorem ticket_no_permit (y m s c a : Nat) (h : 6 ≤ m) (j : m ≤ 8) :
    ticketPerson y m s c a = 0 := by simp [ticketPerson, ticketGround, h, j]
theorem ticket_international (y s c a : Nat) :
    ticketPerson y 4 s c a = ticketPerson y 5 s c a := by simp [ticketPerson, ticketGround]
theorem ticket_light_exception (y : Nat) (h : 16 ≤ y) :
    ticketPerson y 2 1 0 0 = 1 ∧ ticketPerson y 0 1 0 0 = 0 := by
  simp [ticketPerson, ticketGround, Nat.not_lt.mpr h]
theorem ticket_drunk_drugs (y m s c a : Nat) (h : s = 2 ∨ s = 3) :
    ticketPerson y m s c a = 0 := by
  rcases h with rfl | rfl <;> simp [ticketPerson, ticketGround]
theorem ticket_cause (y m s a : Nat) :
    ticketPerson y m s 2 a = 0 ∧ ticketPerson y m s 0 a = ticketPerson y m s 1 a := by
  simp [ticketPerson]
theorem ticket_pending (y : Nat) (h : 16 ≤ y) :
    ticketPerson y 0 0 3 0 = 2 ∧ ticketPerson y 0 0 0 2 = 2 ∧
    ticketPerson y 9 0 0 0 = 2 ∧ ticketPerson y 3 1 0 0 = 2 := by
  simp [ticketPerson, ticketGround, Nat.not_lt.mpr h]

-- 本人確認0 明らか、1〜3 一方以上が不明、4 未確認。
-- 逃亡のおそれ0 なし、1 あり、2 未確認。
def ticketNotice (info risk : Nat) : Nat :=
  if (1 ≤ info ∧ info ≤ 3) ∨ risk = 1 then 0
  else if info = 0 ∧ risk = 0 then 1 else 2
theorem ticket_notice_only (i r : Nat) :
    ticketNotice i r = 1 ↔ i = 0 ∧ r = 0 := by unfold ticketNotice; split <;> simp_all <;> omega
theorem ticket_notice_one (i r : Nat) (h : 1 ≤ i ∧ i ≤ 3) :
    ticketNotice i r = 0 := by simp [ticketNotice, h.1, h.2]
theorem ticket_notice_escape (i : Nat) : ticketNotice i 1 = 0 := by simp [ticketNotice]

-- 通告0 同種、1 別種、2 通知のみ、3 不明。出頭・仮納付0 出頭、1 仮納付、2 いずれもなし、3 未確認。
def ticketPost (k p : Nat) : Nat :=
  if k = 1 ∨ k = 2 then 0 else if k ≠ 0 ∨ p = 3 then 2 else if p = 2 then 1 else 0
theorem ticket_post_only (k p : Nat) :
    ticketPost k p = 1 ↔ k = 0 ∧ p = 2 := by
  unfold ticketPost
  split <;> (try split) <;> (try split) <;> omega
theorem ticket_no_other_post (k p : Nat) (h : k = 1 ∨ k = 2) :
    ticketPost k p = 0 := by simp [ticketPost, h]
theorem ticket_post_exempt : ticketPost 0 0 = 0 ∧ ticketPost 0 1 = 0 ∧ ticketPost 0 3 = 2 := by decide

-- 仮納付後の有効な通告・通知だけを計算。項目の順は納付・返還・別の通告。
def ticketAfter (k : Nat) : Option (Nat × Nat × Nat) :=
  if k = 0 then some (1,0,0) else if k = 1 then some (0,1,1)
  else if k = 2 then some (0,1,0) else none
theorem ticket_refund_unique (k p r o : Nat) (h : ticketAfter k = some (p,r,o)) :
    p + r = 1 ∧ o ≤ r := by
  unfold ticketAfter at h
  split at h <;> (try split at h) <;> (try split at h) <;> simp_all <;> omega
theorem ticket_after_pending (k : Nat) :
    ticketAfter k = none ↔ 3 ≤ k := by
  unfold ticketAfter
  split <;> (try split) <;> (try split) <;> simp <;> omega
theorem ticket_after_changed :
    ticketAfter 1 = some (0,1,1) ∧ ticketAfter 2 = some (0,1,0) := by decide

-- Consecutive calendar days. The first pair of numbers is not a statement
-- about business hours, holidays, delivery evidence or recognition of hardship.
def payDate (stamp arrival : Nat) : Nat := max stamp arrival

def payRun (blue : Bool) (base : Nat) : Nat × Nat :=
  (base + 1, base + if blue then 7 else 10)

def payFrom (stamp arrival : Nat) (release : Option Nat) : Option Nat :=
  match release with
  | none => some (payDate stamp arrival)
  | some day => if day < payDate stamp arrival then none else some day

def payBlue (answer : Nat) : Nat := if answer = 0 then 1 else if answer = 1 then 0 else 2

theorem pay_reaches_both (s d : Nat) :
    s ≤ payDate s d ∧ d ≤ payDate s d := by unfold payDate; omega
theorem pay_early (s d : Nat) (h : d ≤ s) : payDate s d = s := by unfold payDate; omega
theorem pay_late (s d : Nat) (h : s < d) : payDate s d = d := by unfold payDate; omega
theorem pay_follows (s d d' : Nat) (h : d ≤ d') : payDate s d ≤ payDate s d' := by
  unfold payDate
  omega
theorem pay_interval (b : Bool) (d : Nat) : (payRun b d).1 > d ∧
    (payRun b d).2 + 1 - (payRun b d).1 = (if b then 7 else 10) := by
  cases b <;> simp [payRun] <;> omega
theorem pay_duration_gap (d : Nat) : (payRun false d).2 = (payRun true d).2 + 3 := by
  simp [payRun]
theorem pay_exception_date (s d n : Nat) :
    payFrom s d (some n) = some n ↔ s ≤ n ∧ d ≤ n := by
  simp only [payFrom]
  split <;> unfold payDate at * <;> simp <;> omega
theorem pay_reverse_blocked (s d n : Nat) (h : n < s ∨ n < d) :
    payFrom s d (some n) = none := by
  have h' : n < payDate s d := by unfold payDate; omega
  simp [payFrom,h']
theorem pay_blue_stop : payBlue 1 = 0 ∧ payBlue 2 = 2 := by decide

-- stage 0 preliminary, 1 regular, 2 unknown. Output 1 reissue,
-- 2 issue under the special provisions, 0 check with the authority.
def paySlip (stage why timing : Nat) : Nat :=
  if stage ≠ 1 then 0 else
  if why < 2 ∧ timing = 0 then 1 else
  if why = 2 ∨ why = 3 then 2 else 0

theorem pay_reissue_iff (k r t : Nat) :
    paySlip k r t = 1 ↔ k = 1 ∧ r < 2 ∧ t = 0 := by
  unfold paySlip
  repeat' first | omega | split
theorem pay_new_iff (k r t : Nat) :
    paySlip k r t = 2 ↔ k = 1 ∧ (r = 2 ∨ r = 3) := by
  unfold paySlip
  repeat' first | omega | split
theorem pay_preliminary_hold (r t : Nat) : paySlip 0 r t = 0 := by simp [paySlip]

def payOnce (k p : Nat) : Nat := if k ≥ 3 then 2 else if p = 0 then 1 else 0
theorem pay_only_whole (k p : Nat) : payOnce k p = 1 ↔ k < 3 ∧ p = 0 := by
  unfold payOnce
  repeat' first | omega | split
theorem pay_two_stages (p : Nat) : payOnce 0 p = payOnce 1 p := by simp [payOnce]
theorem pay_parts_excluded (k : Nat) (h : k < 3) :
    payOnce k 1 = 0 ∧ payOnce k 2 = 0 := by simp [payOnce, Nat.not_le.mpr h]

-- 0 no statutory bar here, 1 effect of valid payment, 2 waiting
-- period, 3 not decided. No prediction of case disposition.
def payBar (b state reason : Nat) : Nat :=
  if b ≠ 0 ∨ state ≥ 5 then 3 else
  if state ≤ 1 then 1 else
  if state = 2 then (if reason = 0 then 2 else if reason ≤ 3 then 0 else 3) else
  if state = 3 then 2 else 0

theorem pay_final_iff (b s r : Nat) :
    payBar b s r = 1 ↔ b = 0 ∧ (s = 0 ∨ s = 1) := by
  unfold payBar
  repeat' first | omega | split
theorem pay_temporal_iff (b s r : Nat) :
    payBar b s r = 2 ↔ b = 0 ∧ ((s = 2 ∧ r = 0) ∨ s = 3) := by
  unfold payBar
  repeat' first | omega | split
theorem pay_exception_iff (b s r : Nat) :
    payBar b s r = 0 ↔ b = 0 ∧ ((s = 2 ∧ 1 ≤ r ∧ r ≤ 3) ∨ s = 4) := by
  unfold payBar
  repeat' first | omega | split
theorem pay_bar_disputed (s r : Nat) : payBar 1 s r = 3 := by simp [payBar]
theorem pay_bar_unknown : payBar 0 2 4 = 3 := by decide

-- 0 excludes, 1 passes, 2 needs individual review. 3 is a second
-- qualifying route (recognition in lieu of the course, or another display).
def wardCheck (a b : Nat) : Nat :=
  if a = 0 ∨ b = 0 then 0 else if a = 1 ∧ b = 1 then 1 else 2

def wardOption (n : Nat) : Nat := if n = 3 then 1 else n

def wardCard (age train clear prior : Nat) : Nat :=
  if age < 18 then 0 else wardCheck (wardOption train) (wardCheck clear prior)

theorem ward_minor (age t c p : Nat) (h : age < 18) : wardCard age t c p = 0 := by
  simp [wardCard, h]
theorem ward_card_iff (age t c p : Nat) :
    wardCard age t c p = 1 ↔ 18 ≤ age ∧ (t = 1 ∨ t = 3) ∧ c = 1 ∧ p = 1 := by
  unfold wardCard wardCheck wardOption
  repeat' first | omega | split
theorem ward_recognition (age c p : Nat) :
    wardCard age 3 c p = wardCard age 1 c p := by simp [wardCard, wardOption]
theorem ward_return (age t c : Nat) : wardCard age t c 0 = 0 := by
  simp [wardCard, wardCheck]
theorem ward_no_upper_cap (a b t c p : Nat) (ha : 18 ≤ a) (hb : 18 ≤ b) :
    wardCard a t c p = wardCard b t c p := by
  simp [wardCard, Nat.not_lt.mpr ha, Nat.not_lt.mpr hb]

-- Only tests the duration of the one specified career; no inference of appointment.
def wardYears (job years : Nat) : Option (Nat × Nat) :=
  if job > 1 then none else
    let low := if job = 0 then 3 else 5
    some (if years < low then 0 else 1, low)
theorem ward_control (y : Nat) : wardYears 0 y = some (1,3) ↔ 3 ≤ y := by
  simp [wardYears]
theorem ward_supervise (y : Nat) : wardYears 1 y = some (1,5) ↔ 5 ≤ y := by
  simp [wardYears]
theorem ward_equivalence (y : Nat) : wardYears 2 y = none := by simp [wardYears]
theorem ward_different_roles (y : Nat) (h : 3 ≤ y) (l : y < 5) :
    wardYears 0 y = some (1,3) ∧ wardYears 1 y = some (0,5) := by
  simp [wardYears, Nat.not_lt.mpr h, l]

-- 0 = review, 1 = reissue card, 2 = rewrite, 3 = unchanged,
-- 4 = reissue completion certificate or recognition without specifying photo count.
def wardPaper (doc reason : Nat) : Nat :=
  if doc = 0 then (if reason ≤ 2 then reason + 1 else 0)
  else if doc ≤ 2 ∧ reason = 0 then 4 else 0
def wardPhotos (answer : Nat) : Option Nat :=
  if answer = 1 ∨ answer = 2 then some 2 else none
theorem ward_reissue (d r : Nat) :
    wardPaper d r = 1 ↔ d = 0 ∧ r = 0 := by
  unfold wardPaper
  repeat' first | omega | split
theorem ward_rewrite (d r : Nat) :
    wardPaper d r = 2 ↔ d = 0 ∧ r = 1 := by
  unfold wardPaper
  repeat' first | omega | split
theorem ward_certificate (d r : Nat) : wardPaper d r = 4 ↔ 1 ≤ d ∧ d ≤ 2 ∧ r = 0 := by
  unfold wardPaper
  repeat' first | omega | split
theorem ward_photos (d r : Nat) :
    wardPhotos (wardPaper d r) = some 2 ↔ d = 0 ∧ r ≤ 1 := by
  simp only [wardPhotos, ward_reissue, ward_rewrite]
  split <;> simp_all <;> omega

def wardField (valid assigned display badge carry : Nat) : Nat :=
  wardCheck (wardCheck valid assigned) (wardCheck (wardOption display) (wardCheck badge carry))
theorem ward_check_pass (a b : Nat) : wardCheck a b = 1 ↔ a = 1 ∧ b = 1 := by
  unfold wardCheck
  repeat' first | omega | split
theorem ward_field_iff (v a d b c : Nat) :
    wardField v a d b c = 1 ↔ v = 1 ∧ a = 1 ∧ (d = 1 ∨ d = 3) ∧ b = 1 ∧ c = 1 := by
  simp only [wardField, ward_check_pass, wardOption]
  split <;> omega
theorem ward_no_badge (v a d c : Nat) : wardField v a d 0 c = 0 := by
  simp [wardField, wardCheck]
theorem ward_other_display (v a b c : Nat) :
    wardField v a 3 b c = wardField v a 1 b c := by simp [wardField, wardOption]

def wardFirm (corp recent directors kit staff office : Nat) : Nat :=
  wardCheck (wardCheck corp recent)
    (wardCheck (wardCheck directors kit) (wardCheck staff office))
def wardCycle (answer : Nat) : Nat := if answer = 1 then 3 else 0
theorem ward_registration (a b c d e f : Nat) :
    wardFirm a b c d e f = 1 ↔ a = 1 ∧ b = 1 ∧ c = 1 ∧ d = 1 ∧ e = 1 ∧ f = 1 := by
  simp only [wardFirm, ward_check_pass, and_assoc]
theorem ward_no_office (a b c d e : Nat) : wardFirm a b c d e 0 = 0 := by
  simp [wardFirm, wardCheck]
theorem ward_no_director (a b d e f : Nat) : wardFirm a b 0 d e f = 0 := by
  simp [wardFirm, wardCheck]
theorem ward_cycle_iff (n : Nat) : wardCycle n = 3 ↔ n = 1 := by
  simp [wardCycle]

theorem ward_no_photo (f : Nat) : wardCheck f 0 = 0 := by simp [wardCheck]
theorem ward_unknown_photo : wardCheck 1 2 = 2 := by decide
theorem ward_application (a b : Nat) : wardCheck a b = 0 ↔ a = 0 ∨ b = 0 := by
  unfold wardCheck
  repeat' first | omega | split

-- Ordinary medical deduction in twentieths of a yen. Exact yen results
-- alone can be compared. Presentation and evidence remain outside the model.
def medExcess (paid income : Nat) : Nat :=
  min ((paid * 20) - min income 2000000) 40000000

def medExact (paid income : Nat) : Option Nat :=
  let n := medExcess paid income
  if n % 20 = 0 then some (n / 20) else none

theorem med_excess_floor (p i : Nat) :
    medExcess p i = 0 ↔ p * 20 ≤ i ∧ p ≤ 100000 := by
  unfold medExcess
  omega
theorem med_excess_cap (p i : Nat) :
    medExcess p i = 40000000 ↔ min i 2000000 + 40000000 ≤ p * 20 := by
  unfold medExcess
  omega
theorem med_excess_paid_mono (p q i : Nat) (h : p ≤ q) :
    medExcess p i ≤ medExcess q i := by
  unfold medExcess
  omega
theorem med_excess_income_anti (p i j : Nat) (h : i ≤ j) :
    medExcess p j ≤ medExcess p i := by
  unfold medExcess
  omega
theorem med_exact_iff (p i v : Nat) : medExact p i = some v ↔ medExcess p i = 20 * v := by
  simp only [medExact]
  split
  · simp only [Option.some.injEq]
    omega
  · simp only [reduceCtorEq, false_iff]
    omega
theorem med_exact_ceiling (p i v : Nat) (h : medExact p i = some v) :
    v ≤ 2000000 ∧ v ≤ p := by
  rw [med_exact_iff] at h
  unfold medExcess at h
  omega
theorem med_high_income (p i : Nat) (h : 2000000 ≤ i) :
    medExact p i = some (min (p - 100000) 2000000) := by
  rw [med_exact_iff]
  unfold medExcess
  omega
theorem med_low_income (p i : Nat) (h : i ≤ 100000) :
    medExact p (i * 20) = some (min (p - i) 2000000) := by
  rw [med_exact_iff]
  unfold medExcess
  omega

-- A benefit attaches to one group of related costs. Even when the
-- benefit exceeds those costs, it cannot erase other expenditure.
def medNet (cost benefit other : Nat) : Nat := other + (cost - benefit)
theorem med_net_conservation (c b u : Nat) :
    medNet c b u + min c b = c + u := by
  unfold medNet
  omega
theorem med_net_excess (c b u : Nat) (h : c ≤ b) :
    medNet c b u = u := by
  unfold medNet
  omega
theorem med_net_local (c b u v : Nat) :
    medNet c b (u + v) = medNet c b u + v := by
  unfold medNet
  omega
theorem med_net_bounds (c b u : Nat) :
    u ≤ medNet c b u ∧ medNet c b u ≤ c + u := by
  unfold medNet
  omega

def medOTC (p : Nat) : Nat := min p 100000 - 12000
def medAction (action cleared : Nat) : Nat :=
  if action = 1 ∨ action = 2 then 0 else if action = 0 ∧ cleared = 1 then 1 else 2
theorem med_otc_formula (p : Nat) : medOTC p = min (p - 12000) 88000 := by
  unfold medOTC
  omega
theorem med_otc_floor (p : Nat) : medOTC p = 0 ↔ p ≤ 12000 := by
  unfold medOTC
  omega
theorem med_otc_cap (p : Nat) : medOTC p = 88000 ↔ p ≥ 100000 := by
  unfold medOTC
  omega
theorem med_self_action (a r : Nat) :
    medAction a r = 1 ↔ a = 0 ∧ r = 1 := by
  unfold medAction
  (repeat' split) <;> omega
theorem med_no_family_substitute (r : Nat) : medAction 2 r = 0 := by
  simp [medAction]

-- The flags denote coverage by an attached notice and ordinary retention
-- years for the receipt-based portion. No date claim about a special extension.
def medPaper (k : Nat) : Option (Nat × Nat) :=
  if k ≥ 4 then none else some (if k = 1 ∨ k = 2 then 1 else 0, if k = 1 then 0 else 5)
theorem med_all_notice (k a : Nat) :
    medPaper k = some (a,0) ↔ k = 1 ∧ a = 1 := by
  unfold medPaper
  (repeat' split) <;> simp <;> omega
theorem med_other_receipts (k a n : Nat) (h : medPaper k = some (a,n)) :
    k ≠ 1 → n = 5 := by
  unfold medPaper at h
  (repeat' split at h) <;> simp at h <;> omega
theorem med_incomplete_notice (k : Nat) : medPaper k = none ↔ 4 ≤ k := by
  simp [medPaper]

-- Travel: 0 public, 1 taxi, 2 private car costs, 3 unknown.
-- Necessity: 0 patient, 1 necessary escort, 2 personal, 3 unknown.
-- Alternatives: 0 unavailable, 1 available, 2 unknown.
def medTravel (m n a : Nat) : Nat :=
  if m = 2 ∨ n = 2 ∨ (m = 1 ∧ a = 1) then 0
  else if n < 2 ∧ (m = 0 ∨ (m = 1 ∧ a = 0)) then 1 else 2
theorem med_travel_iff (m n a : Nat) :
    medTravel m n a = 1 ↔ n < 2 ∧ (m = 0 ∨ (m = 1 ∧ a = 0)) := by
  unfold medTravel
  (repeat' split) <;> omega
theorem med_car_excluded (n a : Nat) : medTravel 2 n a = 0 := by
  simp [medTravel]
theorem med_public_independent (n a b : Nat) : medTravel 0 n a = medTravel 0 n b := by
  simp [medTravel]
theorem med_taxi_missing (n : Nat) (h : n < 2) : medTravel 1 n 2 = 2 := by
  unfold medTravel
  (repeat' split) <;> omega

-- The classification of purpose is supplied by the user, not proved here.
def medKind (i purpose : Nat) : Nat :=
  if i < 5 ∧ purpose < 2 then purpose else 2
theorem med_item_positive (i p : Nat) : medKind i p = 1 ↔ i < 5 ∧ p = 1 := by
  unfold medKind
  (repeat' split) <;> omega
theorem med_item_uncertain (i : Nat) : medKind i 2 = 2 := by
  simp [medKind]

def medPaid (_listed actual other : Nat) : Nat := actual + other
theorem med_paid_independent (l k a u : Nat) : medPaid l a u = medPaid k a u := by
  rfl
theorem med_paid_diff (l a u : Nat) : medPaid l a u - a = u := by
  simp [medPaid]
theorem med_paid_sample : medPaid 176584 153300 13560 = 166860 := by decide

-- 月給制。確定した同一月の時間区分を分単位で受け取る。
-- payUnits counts percentage points × minutes. The split is before
-- multiplying by pay or dividing by the schedule; no rounding is needed.
def payFirst (t : Nat) := min t 3600
def payOver (t : Nat) := t - 3600
def payUnits (t h n : Nat) :=
  25 * payFirst t + 50 * payOver t + 35 * h + 25 * n
def payGross (t h n : Nat) := 100 * (t + h) + payUnits t h n
def payScale (annual : Bool) := if annual then 12 else 1
def payNumerator (b : Nat) (annual : Bool) (u : Nat) := b * payScale annual * u

theorem pay_split (t : Nat) : payFirst t + payOver t = t := by
  unfold payFirst payOver
  omega

theorem pay_boundary (t : Nat) : payOver t = 0 ↔ t ≤ 3600 := by
  unfold payOver
  omega

theorem pay_by_bands (t h n : Nat) :
    payGross t h n = 125 * payFirst t + 150 * payOver t + 135 * h + 25 * n := by
  have := pay_split t
  unfold payGross payUnits
  omega

theorem pay_before_hour60 (t h n : Nat) (a : t < 3600) :
    payGross (t+1) h n = payGross t h n + 125 := by
  unfold payGross payUnits payFirst payOver
  omega

theorem pay_after_hour60 (t h n : Nat) (a : t ≥ 3600) :
    payGross (t+1) h n = payGross t h n + 150 := by
  unfold payGross payUnits payFirst payOver
  omega

theorem pay_holiday_separate (t h n k : Nat) :
    payGross t (h+k) n = payGross t h n + 135*k := by
  unfold payGross payUnits
  omega

theorem pay_night_increment (t h n k : Nat) :
    payGross t h (n+k) = payGross t h n + 25*k := by
  unfold payGross payUnits
  omega

theorem pay_holiday_night (t h n k : Nat) :
    payGross t (h+k) (n+k) = payGross t h n + 160*k := by
  unfold payGross payUnits
  omega

theorem pay_late_night (t h n k : Nat) (a : 3600 ≤ t) :
    payGross (t+k) h (n+k) = payGross t h n + 175*k := by
  unfold payGross payUnits payFirst payOver
  omega

theorem pay_inside (n : Nat) : payUnits 0 0 n = 25*n := by
  unfold payUnits payFirst payOver
  omega

theorem pay_bounds (t h n : Nat) (a : n ≤ t + h) :
    125*(t+h) ≤ payGross t h n ∧ payGross t h n ≤ 175*(t+h) := by
  have := pay_split t
  unfold payGross payUnits
  omega

theorem pay_annual_equivalent (b m u : Nat) :
    payNumerator b true u * (100*m) = payNumerator b false u * (100*(12*m)) := by
  simp [payNumerator,payScale]
  <;> ac_rfl

theorem pay_no_intermediate_rounding (b m u : Nat) (annual : Bool) (a : 0 < m) :
    let v := payNumerator b annual u
    (100*m) * (v / (100*m)) + v % (100*m) = v ∧ v % (100*m) < 100*m := by
  exact ⟨Nat.div_add_mod _ _,Nat.mod_lt _ (by omega)⟩

theorem pay_safe_integer (b u : Nat) (annual : Bool)
    (a : b ≤ 50000000) (c : u ≤ 175*44640) :
    payNumerator b annual u < 9007199254740992 := by
  have k : payScale annual ≤ 12 := by cases annual <;> decide
  calc
    payNumerator b annual u ≤ 50000000 * 12 * (175*44640) :=
      Nat.mul_le_mul (Nat.mul_le_mul a k) c
    _ < 9007199254740992 := by decide

theorem pay_gifu_recompute :
    payNumerator 170000 false (payGross 600 0 0) / (100 * 10200) = 12500 := by decide
theorem pay_gifu_discrepancy :
    payNumerator 170000 false (payGross 600 0 0) ≠ 10000 * (100 * 10200) := by decide
theorem pay_gifu_night :
    payNumerator 170000 false (payUnits 0 0 600) / (100 * 10200) = 2500 := by decide
theorem pay_kawasaki :
    payNumerator 240000 true (payGross 60 0 60) / (100 * 115200) = 2250 := by decide

-- Counted shifts exclude the statutory holiday. The list need not be
-- sorted. Day and week limits are nonnegative deductions from successive
-- subtotals, with no minute charged twice.
def shiftDaily (xs : List Nat) := (xs.map (fun m => m - 480)).sum
def shiftCapped (xs : List Nat) := (xs.map (fun m => min m 480)).sum
def shiftWeekly (xs : List Nat) := shiftCapped xs - 2400
def shiftOrdinary (xs : List Nat) := min (shiftCapped xs) 2400
def shiftLegal (xs : List Nat) := shiftDaily xs + shiftWeekly xs

theorem shift_each (m : Nat) : min m 480 + (m - 480) = m := by omega
theorem shift_split (xs : List Nat) : shiftCapped xs + shiftDaily xs = xs.sum := by
  induction xs with
  | nil => rfl
  | cons x xs h =>
    simp only [shiftCapped, shiftDaily, List.map_cons, List.sum_cons] at *
    omega
theorem shift_net (xs : List Nat) : xs.sum - shiftDaily xs = shiftCapped xs := by
  have := shift_split xs
  omega
theorem shift_daily_bound (xs : List Nat) : shiftDaily xs ≤ xs.sum := by
  have := shift_split xs
  omega
theorem shift_weekly_exact (xs : List Nat) : shiftWeekly xs = xs.sum - shiftDaily xs - 2400 := by
  rw [shift_net]
  rfl
theorem shift_two_limits (xs : List Nat) :
    shiftLegal xs = max (shiftDaily xs) (xs.sum - 2400) := by
  have := shift_split xs
  unfold shiftLegal shiftWeekly
  omega
theorem shift_no_overlap (xs : List Nat) :
    shiftOrdinary xs + shiftDaily xs + shiftWeekly xs = xs.sum := by
  have := shift_split xs
  unfold shiftOrdinary shiftWeekly
  omega
theorem shift_holiday_partition (xs : List Nat) (holiday : Nat) :
    shiftOrdinary xs + shiftLegal xs + holiday = xs.sum + holiday := by
  have := shift_no_overlap xs
  unfold shiftLegal
  omega
theorem shift_holiday_separate (xs : List Nat) (holiday : Nat) :
    max (shiftDaily xs) (xs.sum + holiday - holiday - 2400) = shiftLegal xs := by
  rw [Nat.add_sub_cancel, shift_two_limits]
theorem shift_regular_cap (xs : List Nat) : shiftOrdinary xs ≤ 2400 := by
  unfold shiftOrdinary
  omega
theorem shift_bounded (xs : List Nat) : shiftLegal xs ≤ xs.sum := by
  have := shift_no_overlap xs
  unfold shiftLegal
  omega
theorem shift_zero (xs : List Nat) :
    shiftLegal xs = 0 ↔ shiftDaily xs = 0 ∧ xs.sum ≤ 2400 := by
  rw [shift_two_limits]
  omega
theorem shift_day_only (xs : List Nat) :
    shiftLegal xs = shiftDaily xs ↔ shiftCapped xs ≤ 2400 := by
  unfold shiftLegal shiftWeekly
  omega
theorem shift_week_only (xs : List Nat) (h : shiftDaily xs = 0) :
    shiftLegal xs = xs.sum - 2400 := by
  rw [shift_two_limits, h]
  omega
theorem shift_small_week (xs : List Nat) (h : xs.sum ≤ 2400) :
    shiftLegal xs = shiftDaily xs := by
  rw [shift_two_limits]
  omega
theorem shift_minute (xs : List Nat) (m : Nat) (h : 480 ≤ m) :
    shiftLegal ((m + 1) :: xs) = shiftLegal (m :: xs) + 1 := by
  have d : shiftDaily ((m+1)::xs) = shiftDaily (m::xs) + 1 := by
    change (m+1-480) + shiftDaily xs = (m-480 + shiftDaily xs) + 1
    omega
  have w : shiftCapped ((m+1)::xs) = shiftCapped (m::xs) := by
    change min (m+1) 480 + shiftCapped xs = min m 480 + shiftCapped xs
    omega
  unfold shiftLegal shiftWeekly
  rw [d, w]
  exact Nat.add_right_comm _ _ _
theorem shift_sample : shiftLegal [540,540,540,540,540,180] = 480 := by decide
theorem shift_six_days : shiftLegal [480,480,480,480,480,480] = 480 := by decide
theorem shift_scheduled : shiftLegal [540,0,0,0,0,0,0] = 60 := by decide
theorem shift_two_minutes : shiftLegal [481,480,480,480,480,1,0] = 2 := by decide

-- 雇用保険法56条の3。残日数以外の要件・対象時点は確認済みとする。
-- A zero rate marks an unmet condition. It is never a payable zero-yen award.
def reTier (total left : Nat) : Nat :=
  if 3*left < total then 0 else if 3*left < 2*total then 60 else 70
def reUsed (age daily : Nat) := min daily (if age < 60 then 6745 else 5454)
def reAmount (age daily total left : Nat) :=
  reUsed age daily * left * reTier total left / 100

theorem re_below (n d : Nat) : reTier n d = 0 ↔ 3*d < n := by
  unfold reTier
  split
  · omega
  · split <;> omega
theorem re_medium (n d : Nat) : reTier n d = 60 ↔ n ≤ 3*d ∧ 3*d < 2*n := by
  unfold reTier
  split
  · omega
  · split <;> omega
theorem re_upper (n d : Nat) : reTier n d = 70 ↔ 2*n ≤ 3*d := by
  unfold reTier
  split
  · omega
  · split <;> omega
theorem re_one_third (k : Nat) (h : 0 < k) : reTier (3*k) k = 60 := by
  rw [re_medium]
  omega
theorem re_two_thirds (k : Nat) : reTier (3*k) (2*k) = 70 := by
  rw [re_upper]
  omega
theorem re_one_short (k : Nat) (h : 0 < k) : reTier (3*k) (k-1) = 0 := by
  rw [re_below]
  omega
theorem re_high_short (k : Nat) (h : 0 < k) : reTier (3*k) (2*k-1) = 60 := by
  rw [re_medium]
  omega
theorem re_tier_mono (n a b : Nat) (h : a ≤ b) : reTier n a ≤ reTier n b := by
  unfold reTier
  repeat' first | omega | split
theorem re_under_cap (a w : Nat) : reUsed a w ≤ w ∧ reUsed a w ≤ 6745 := by
  unfold reUsed
  split <;> omega
theorem re_age_bracket (a w : Nat) (h : 60 ≤ a) : reUsed a w ≤ 5454 := by
  unfold reUsed
  split <;> omega
theorem re_age_free (a w : Nat) (h : w ≤ 5454) : reUsed a w = w := by
  unfold reUsed
  split <;> omega
theorem re_age_matters (w : Nat) (h : 5454 < w) : reUsed 60 w < reUsed 59 w := by
  change min w 5454 < min w 6745
  omega
theorem re_under_same (a b w n d : Nat) (h : w ≤ 5454) :
    reAmount a w n d = reAmount b w n d := by
  unfold reAmount
  rw [re_age_free _ _ h, re_age_free _ _ h]
theorem re_daily_mono (a x y : Nat) (h : x ≤ y) : reUsed a x ≤ reUsed a y := by
  unfold reUsed
  omega
theorem re_floor (a w n d : Nat) :
    let raw := reUsed a w * d * reTier n d
    100 * reAmount a w n d ≤ raw ∧ raw < 100 * (reAmount a w n d + 1) := by
  unfold reAmount
  dsimp
  omega
theorem re_mono (a w n x y : Nat) (h : x ≤ y) :
    reAmount a w n x ≤ reAmount a w n y := by
  exact Nat.div_le_div_right (Nat.mul_le_mul (Nat.mul_le_mul_left _ h) (re_tier_mono n x y h))
theorem re_yen_mono (a w z n d : Nat) (h : w ≤ z) :
    reAmount a w n d ≤ reAmount a z n d := by
  exact Nat.div_le_div_right (Nat.mul_le_mul_right _ (Nat.mul_le_mul_right _ (re_daily_mono a w z h)))
theorem re_nara_first (a : Nat) : reAmount a 4000 90 90 = 252000 := by
  unfold reAmount
  rw [re_age_free _ _ (by decide)]
  decide
theorem re_nara_second (a : Nat) : reAmount a 4000 270 228 = 638400 := by
  unfold reAmount
  rw [re_age_free _ _ (by decide)]
  decide
theorem re_nara_third (a : Nat) : reAmount a 4000 270 178 = 427200 := by
  unfold reAmount
  rw [re_age_free _ _ (by decide)]
  decide
theorem re_carry : reAmount 59 8000 90 61 = 288011 := by decide
theorem re_senior : reAmount 60 7830 90 60 = 229068 := by decide

-- Basic benefit. The wage in each band is a whole-yen amount after clamping.
-- Percentages are interpolated from the statutory endpoints, using naturals.
def ebCeil (a : Nat) : Nat :=
  if a < 30 then 14900 else if a < 45 then 16540 else if a < 60 then 18220
  else if a < 65 then 17400 else 14900
def ebWage (a w : Nat) := min (ebCeil a) (max 3203 w)
def ebNormal (w : Nat) := w * (8*(13490-w) + 5*(w-5480)) / 80100
def ebFirstNum (w : Nat) := w * (16*(12120-w) + 9*(w-5480))
def ebSecondNum (w : Nat) := (w + 96960)*6640
def ebSenior (w : Nat) := min (ebFirstNum w / 132800) (ebSecondNum w / 132800)
def ebRate (a w : Nat) : Nat :=
  if w < 5480 then w * 4 / 5
  else if 60 ≤ a ∧ a < 65 then
    if w ≤ 12120 then ebSenior w else w * 9 / 20
  else if w ≤ 13490 then ebNormal w else w / 2
def ebDaily (a w : Nat) := ebRate a (ebWage a w)
def ebCent (n d : Nat) := (200*n + d) / (2*d)
def ebFixed (six : Nat) := ebCent six 180 / 100
def ebGuarantee (fixed variablePay days : Nat) :=
  (ebCent fixed 180 + ebCent (7*variablePay) (10*days)) / 100
def ebMixed (fixed variablePay days : Nat) :=
  max (ebFixed (fixed+variablePay)) (ebGuarantee fixed variablePay days)

theorem eb_limit_age (a : Nat) : 14900 ≤ ebCeil a ∧ ebCeil a ≤ 18220 := by
  unfold ebCeil
  repeat' first | omega | split
theorem eb_no_below_min (a w : Nat) : 3203 ≤ ebWage a w := by
  have := eb_limit_age a
  unfold ebWage
  omega
theorem eb_no_above_max (a w : Nat) : ebWage a w ≤ ebCeil a := by
  exact Nat.min_le_left _ _
theorem eb_wage_mono (a x y : Nat) (h : x ≤ y) : ebWage a x ≤ ebWage a y := by
  unfold ebWage
  omega
theorem eb_stable (a w : Nat) : ebWage a (ebWage a w) = ebWage a w := by
  have := eb_limit_age a
  unfold ebWage
  omega
theorem eb_low (a w : Nat) (h : w ≤ 3203) : ebDaily a w = 2562 := by
  have lim := eb_limit_age a
  have v : ebWage a w = 3203 := by unfold ebWage; omega
  unfold ebDaily
  rw [v]
  rfl
theorem eb_ceiling (a w : Nat) (h : ebCeil a ≤ w) : ebDaily a w = ebDaily a (ebCeil a) := by
  have lim := eb_limit_age a
  have v : ebWage a w = ebWage a (ebCeil a) := by unfold ebWage; omega
  exact congrArg (ebRate a) v
theorem eb_normal_equation (w : Nat) (lo : 5480 ≤ w) (hi : w ≤ 13490) :
    ebNormal w = w * (8*8010 - 3*(w-5480)) / 80100 := by
  unfold ebNormal
  rw [show 8*(13490-w)+5*(w-5480) = 8*8010 - 3*(w-5480) by omega]
theorem eb_first_equation (w : Nat) (lo : 5480 ≤ w) (hi : w ≤ 12120) :
    ebFirstNum w = w * (16*6640 - 7*(w-5480)) := by
  unfold ebFirstNum
  rw [show 16*(12120-w) + 9*(w-5480) = 16*6640 - 7*(w-5480) by omega]
theorem eb_second_equation (w : Nat) : ebSecondNum w / 132800 = w / 20 + 4848 := by
  unfold ebSecondNum
  omega
theorem eb_round_later (w : Nat) :
    ebSenior w = min (ebFirstNum w) (ebSecondNum w) / 132800 := by
  unfold ebSenior
  omega
theorem eb_crossover_identity (w : Nat) (lo : 5480 ≤ w) (hi : w ≤ 12120) :
    (ebFirstNum w : Int) - ebSecondNum w =
      (12120 - (w : Int)) * (7*(w : Int) - 53120) := by
  unfold ebFirstNum ebSecondNum
  simp only [Int.natCast_mul, Int.natCast_add, Int.natCast_sub hi, Int.natCast_sub lo]
  grind
theorem eb_first_below (w : Nat) (lo : 5480 ≤ w) (hi : w ≤ 7588) :
    ebFirstNum w < ebSecondNum w := by
  have h := eb_crossover_identity w lo (by omega)
  have neg : (12120 - (w : Int)) * (7*(w : Int) - 53120) < 0 :=
    Int.mul_neg_of_pos_of_neg (by omega) (by omega)
  omega
theorem eb_second_below (w : Nat) (lo : 7589 ≤ w) (hi : w < 12120) :
    ebSecondNum w < ebFirstNum w := by
  have h := eb_crossover_identity w (by omega) (by omega)
  have pos : 0 < (12120 - (w : Int)) * (7*(w : Int) - 53120) :=
    Int.mul_pos (by omega) (by omega)
  omega
theorem eb_lower_start (a : Nat) : ebDaily a 5480 = 4384 := by
  have lim := eb_limit_age a
  have v : ebWage a 5480 = 5480 := by unfold ebWage; omega
  unfold ebDaily
  rw [v]
  unfold ebRate
  split <;> first | omega | (split <;> rfl)
theorem eb_upper_meet : ebFirstNum 12120 = ebSecondNum 12120 ∧ ebSenior 12120 = 5454 := by decide
theorem eb_normal_meet : ebNormal 13490 = 13490 / 2 ∧ ebNormal 13490 = 6745 := by decide
theorem eb_one_off (a w : Nat) (h : 65 ≤ a) : ebDaily a w = ebDaily 29 w := by
  have v : ebCeil a = ebCeil 29 := by unfold ebCeil; repeat' first | omega | split
  unfold ebDaily ebWage ebRate
  rw [v]
  simp [show ¬ a < 65 by omega]
theorem eb_six_floor (n : Nat) : ebFixed n = n / 180 := by
  unfold ebFixed ebCent
  omega
theorem eb_month_floor (n : Nat) : ebFixed (6*n) = n / 30 := by
  rw [eb_six_floor]
  omega
theorem eb_guarantee (x y d : Nat) :
    ebGuarantee x y d ≤ ebMixed x y d ∧ ebFixed (x+y) ≤ ebMixed x y d := by
  unfold ebMixed
  omega
theorem eb_proportion (n d : Nat) (positive : 0 < n) :
    (n * 180 * 7 ≤ n * d * 10) ↔ 126 ≤ d := by
  rw [Nat.mul_assoc, Nat.mul_assoc, Nat.mul_le_mul_left_iff positive]
  omega
theorem eb_yen_interval (x y : Nat) (h : 0 < y) :
    y * (x/y) ≤ x ∧ x < y * (x/y+1) := by
  exact ⟨Nat.mul_div_le x y, Nat.lt_mul_div_succ x h⟩
theorem eb_examples : ebDaily 29 6666 = 5036 ∧ ebDaily 59 10000 = 6307 ∧
    ebDaily 60 10000 = 5348 ∧ ebDaily 65 20000 = 7450 := by decide
theorem eb_hourly_example : ebMixed 600000 600000 100 = 7533 ∧ ebDaily 63 7533 = 5211 := by decide

-- A B C D E correspond to 1 2 4 8 16, respectively. Only a Japanese
-- licence that is in force is considered. The two legacy restrictions
-- designate passenger vehicles for the purpose of the Article 37-8 table.
inductive IDPDomestic where
  | passenger | heavy | eight | five | bike | excluded | special
  deriving DecidableEq

def idpMark (c : IDPDomestic) (active moto tow : Bool) : Nat :=
  if active then
    match c with
    | .excluded | .special => 0
    | .bike => 1
    | k => (if k = .heavy then 14 else 2) +
      (if moto then 1 else 0) + (if tow then 16 else 0)
  else 0

theorem idp_unavailable (c : IDPDomestic) (m t : Bool) :
    idpMark c false m t = 0 := by simp [idpMark]
theorem idp_excluded (a m t : Bool) :
    idpMark .excluded a m t = 0 ∧ idpMark .special a m t = 0 := by
  cases a <;> exact ⟨rfl,rfl⟩
theorem idp_bike (m t : Bool) : idpMark .bike true m t = 1 := by rfl
theorem idp_eight (a m t : Bool) :
    idpMark .eight a m t = idpMark .passenger a m t := by
  cases a <;> rfl
theorem idp_five (a m t : Bool) :
    idpMark .five a m t = idpMark .passenger a m t := by
  cases a <;> rfl
theorem idp_heavy (m t : Bool) :
    idpMark .heavy true m t = idpMark .passenger true m t + 12 := by
  cases m <;> cases t <;> decide
theorem idp_max (c : IDPDomestic) (a m t : Bool) : idpMark c a m t ≤ 31 := by
  cases c <;> cases a <;> cases m <;> cases t <;> decide
theorem idp_tow (c : IDPDomestic) (m : Bool) :
    16 ≤ idpMark c true m true ↔ 2 ≤ idpMark c true m false := by
  cases c <;> cases m <;> decide
theorem idp_no_tow (c : IDPDomestic) (m : Bool) : idpMark c true m false < 16 := by
  cases c <;> cases m <;> decide
theorem idp_moto (c : IDPDomestic) (t : Bool) :
    2 ≤ idpMark c true false t → idpMark c true true t = idpMark c true false t + 1 := by
  cases c <;> cases t <;> decide
theorem idp_cd (c : IDPDomestic) (m t : Bool) :
    idpMark c true m t / 4 % 2 = idpMark c true m t / 8 % 2 := by
  cases c <;> cases m <;> cases t <;> decide

-- First component: 0 hold, 1 surrender, 2 submit, 3 request return.
-- Second: 0 no fixed point, 1 expiry, 2 lapse, 3 return to Japan,
-- 4 suspension, 5 return during suspension.
inductive IDPCause where
  | expiry | lapse | suspend | reclaim
def idpAction (event : IDPCause) (away back : Bool) : Nat × Nat :=
  match event with
  | .expiry => (1, if away then 3 else 1)
  | .lapse => (1, if away then 3 else 2)
  | .suspend => if away then (if back then (2,5) else (0,0)) else (2,4)
  | .reclaim => (3,0)
theorem idp_expired_away (b : Bool) :
    idpAction .expiry true b = (1,3) ∧ idpAction .lapse true b = (1,3) := by
  exact ⟨rfl,rfl⟩
theorem idp_expired_home (b : Bool) :
    idpAction .expiry false b = (1,1) ∧ idpAction .lapse false b = (1,2) := by
  exact ⟨rfl,rfl⟩
theorem idp_stop_later (a b : Bool) : (idpAction .suspend a b).1 ≠ 1 := by
  cases a <;> cases b <;> decide
theorem idp_suspend_home (b : Bool) : idpAction .suspend false b = (2,4) := by rfl
theorem idp_back (b : Bool) :
    idpAction .suspend true b = (2,5) ↔ b = true := by cases b <;> decide
theorem idp_review (e : IDPCause) (a b : Bool) :
    (idpAction e a b).1 = 0 ↔ e = .suspend ∧ a = true ∧ b = false := by
  cases e <;> cases a <;> cases b <;> simp [idpAction]
theorem idp_claim (a b : Bool) : idpAction .reclaim a b = (3,0) := by rfl

-- 1 is fulfilled, 2 known defect, 3 uncertain. Unlike elapsed days,
-- the six-month condition is supplied as an already verified fact.
def idpPicture (h w age face note : Nat) : Nat :=
  if h ≠ 45 ∨ w ≠ 35 ∨ age = 2 ∨ face = 2 ∨ note = 2 then 2
  else if age = 1 ∧ face = 1 ∧ note = 1 then 1 else 3
theorem idp_photo_iff (h w a f n : Nat) :
    idpPicture h w a f n = 1 ↔ h = 45 ∧ w = 35 ∧ a = 1 ∧ f = 1 ∧ n = 1 := by
  unfold idpPicture
  split <;> simp_all <;> omega
theorem idp_dimension (h w a f n : Nat) (bad : h ≠ 45 ∨ w ≠ 35) :
    idpPicture h w a f n = 2 := by
  unfold idpPicture
  split <;> omega
theorem idp_transpose (h w a f n : Nat) (ok : idpPicture h w a f n = 1) :
    idpPicture w h a f n = 2 := by
  have := (idp_photo_iff h w a f n).mp ok
  exact idp_dimension w h a f n (by omega)
theorem idp_defect (a f n : Nat) (bad : a = 2 ∨ f = 2 ∨ n = 2) :
    idpPicture 45 35 a f n = 2 := by
  unfold idpPicture
  split <;> omega
theorem idp_unclear (a f n : Nat) (amb : a = 3 ∨ f = 3 ∨ n = 3)
    (no : a ≠ 2 ∧ f ≠ 2 ∧ n ≠ 2) : idpPicture 45 35 a f n = 3 := by
  unfold idpPicture
  split <;> simp_all <;> omega

-- Traffic Act 107-2 and 107-3, Order 39-4 and 39-5.
-- 1 = within the checked branch, 0 = unmet, 2 = local review. These
-- predicates do not grant permission to drive or certify authenticity.
inductive VisitState where
  | swiss | german | french | belgian | monaco | taiwan | other
  deriving DecidableEq
inductive VisitText where
  | authority | consulate | jaf | zip | support | taa | adac | unlisted | missing | unknown
  deriving DecidableEq

def visitTranslated (s : VisitState) (t : VisitText) : Nat :=
  if s = .other then 0 else
  match t with
  | .authority | .jaf | .zip | .support => 1
  | .consulate => if s = .taiwan then 2 else 1
  | .taa => if s = .taiwan then 1 else 0
  | .adac => if s = .german then 1 else 0
  | .unlisted | .missing => 0
  | .unknown => 2

def visitTreaty (authority form : Bool) : Bool := authority && form

theorem visit_both (authority form : Bool) :
    visitTreaty authority form = true ↔ authority = true ∧ form = true := by
  cases authority <;> cases form <;> decide

theorem visit_exact_states (s : VisitState) :
    (∃ t, visitTranslated s t = 1) ↔ s ≠ .other := by
  constructor
  · rintro ⟨t,h⟩ rfl
    simp [visitTranslated] at h
  · intro h
    exact ⟨.authority, by simp [visitTranslated,h]⟩

theorem visit_excluded (t : VisitText) : visitTranslated .other t = 0 := by
  simp [visitTranslated]

theorem visit_tw (s : VisitState) : visitTranslated s .taa = 1 ↔ s = .taiwan := by
  cases s <;> decide

theorem visit_de (s : VisitState) : visitTranslated s .adac = 1 ↔ s = .german := by
  cases s <;> decide

theorem visit_designated (s : VisitState) (h : s ≠ .other) :
    visitTranslated s .jaf = 1 ∧ visitTranslated s .zip = 1 ∧ visitTranslated s .support = 1 := by
  simp [visitTranslated,h]

theorem visit_translator (s : VisitState) :
    visitTranslated s .unlisted = 0 ∧ visitTranslated s .missing = 0 := by
  cases s <;> decide

-- 'months' denotes completed months of a single trip, never days or the
-- sum of several trips. 'prior' may already skip other short returns.
def visitBase (registered : Bool) (months : Nat) (prior : Option Nat) (arrival : Nat) :=
  if registered = true ∧ months < 3 then prior else some arrival

theorem visit_short (n d : Nat) (h : n < 3) (p : Option Nat) :
    visitBase true n p d = p := by simp [visitBase,h]

theorem visit_three (n d : Nat) (h : 3 ≤ n) (p : Option Nat) :
    visitBase true n p d = some d := by
  simp [visitBase, Nat.not_lt.mpr h]

theorem visit_new (n d : Nat) (p : Option Nat) :
    visitBase false n p d = some d := by simp [visitBase]

theorem visit_no_start (r : Bool) (n d : Nat) (p : Option Nat) :
    visitBase r n p d = none ↔ r = true ∧ n < 3 ∧ p = none := by
  unfold visitBase
  split
  · next h => exact ⟨fun e => ⟨h.1, h.2, e⟩, fun e => e.2.2⟩
  · next h => exact ⟨fun e => by contradiction, fun e => (h ⟨e.1,e.2.1⟩).elim⟩

theorem visit_repeat (n m a b : Nat) (p : Option Nat) (hn : n < 3) (hm : m < 3) :
    visitBase true m (visitBase true n p a) b = p := by
  rw [visit_short _ _ hm,visit_short _ _ hn]

def visitThrough (landingEnd paperEnd : Nat) := min landingEnd paperEnd

theorem visit_intersection (day l e : Nat) :
    day ≤ visitThrough l e ↔ day ≤ l ∧ day ≤ e := by
  unfold visitThrough
  omega

theorem visit_no_time (day l e : Nat) :
    visitThrough l e < day ↔ l < day ∨ e < day := by
  unfold visitThrough
  omega

theorem visit_last_day (l e : Nat) :
    let t := visitThrough l e
    t ≤ l ∧ t ≤ e ∧ (l < t+1 ∨ e < t+1) := by
  dsimp [visitThrough]
  omega

theorem visit_new_paper (l e e' : Nat) (h : l ≤ e) (h' : e ≤ e') :
    visitThrough l e' = visitThrough l e := by
  unfold visitThrough
  omega

theorem visit_cannot_extend (l e : Nat) : visitThrough l e ≤ l ∧ visitThrough l e ≤ e := by
  unfold visitThrough
  omega

theorem visit_anniversary (base size d : Nat) (hb : 0 < base) (hd : 0 < d) (he : d ≤ size) :
    monthEnd base size d + 1 = base+d-1 := monthEnd_exists base size d hb hd he

theorem visit_feb29 (base : Nat) : monthEnd base 28 29 = base + 27 := by
  unfold monthEnd
  omega

-- 0 at a given stage means the checked requirement holds.
def visitUse (purpose marked ban carry : Nat) : Nat :=
  if purpose ≠ 0 then (if purpose = 4 then 2 else 0)
  else if marked ≠ 0 then (if marked = 2 then 2 else 0)
  else if ban ≠ 0 then (if ban = 2 then 2 else 0)
  else if carry = 3 then 2 else if carry = 0 then 1 else 0

theorem visit_use_iff (p m b c : Nat) :
    visitUse p m b c = 1 ↔ p = 0 ∧ m = 0 ∧ b = 0 ∧ c = 0 := by
  unfold visitUse
  split
  · split <;> omega
  split
  · split <;> omega
  split
  · split <;> omega
  split
  · omega
  split <;> omega

theorem visit_passenger (m b c : Nat) :
    visitUse 1 m b c = 0 ∧ visitUse 2 m b c = 0 ∧ visitUse 3 m b c = 0 := by
  simp [visitUse]

theorem visit_ban (c : Nat) : visitUse 0 0 1 c = 0 := by simp [visitUse]

theorem visit_presentation :
    visitUse 0 0 0 1 = 0 ∧ visitUse 0 0 0 2 = 0 ∧ visitUse 0 0 0 3 = 2 := by decide

def visitExpiry (ten : Bool) (fromIssue localEnd : Nat) : Nat :=
  if ten then fromIssue else localEnd

theorem visit_nine (l e a b : Nat) :
    visitThrough l (visitExpiry false a e) = visitThrough l (visitExpiry false b e) ∧
    visitThrough l (visitExpiry false a e) = min l e := by simp [visitExpiry, visitThrough]

theorem visit_ten (l e f : Nat) :
    visitThrough l (visitExpiry true f e) = min l f := by simp [visitExpiry, visitThrough]

def visitOverlap (arrived issued landEnd paperEnd : Nat) : Bool :=
  decide (max arrived issued ≤ visitThrough landEnd paperEnd)

theorem visit_overlap_iff (a i l e : Nat) :
    visitOverlap a i l e = true ↔ a ≤ l ∧ a ≤ e ∧ i ≤ l ∧ i ≤ e := by
  unfold visitOverlap visitThrough
  rw [decide_eq_true_iff]
  omega

theorem visit_after_limit (a i l e : Nat) (h : l < i) :
    visitOverlap a i l e = false := by
  unfold visitOverlap visitThrough
  rw [decide_eq_false_iff_not]
  omega

theorem visit_on_limit (a l e : Nat) (ha : a ≤ l) (he : l ≤ e) :
    visitOverlap a l l e = true ∧ visitThrough l e = l := by
  rw [visit_overlap_iff]
  unfold visitThrough
  omega

/-- Permit 0..2 empower the holder to drive alone, 3..5 do not establish
a qualifying permit and 6 denotes uncertainty.  The vehicle is corresponding
first class (0), outside it (1..2) or undetermined (3).  The day comparison
assumes valid, documented stays and the Kanagawa 90-day convention. -/
def swapStay (permit vehicle days : Nat) : Nat :=
  if permit = 6 then 2
  else if 3 ≤ permit then 0
  else if vehicle = 3 then 2
  else if vehicle = 0 ∧ 90 ≤ days then 1 else 0

def swapDaysLeft (days : Nat) : Nat := 90 - days

theorem swap_eligible (p c n : Nat) :
    swapStay p c n = 1 ↔ p < 3 ∧ c = 0 ∧ 90 ≤ n := by
  unfold swapStay
  repeat' split
  all_goals omega

theorem swap_review (p c n : Nat) :
    swapStay p c n = 2 ↔ p = 6 ∨ (p < 3 ∧ c = 3) := by
  unfold swapStay
  repeat' split
  all_goals omega

theorem swap_forbidden (p c n : Nat) (h : 3 ≤ p) (g : p < 6) :
    swapStay p c n = 0 := by
  unfold swapStay
  repeat' split
  all_goals omega

theorem swap_wrong_class (p c n : Nat) (hp : p < 3) (hc : 0 < c) (hv : c < 3) :
    swapStay p c n = 0 := by
  unfold swapStay
  repeat' split
  all_goals omega

theorem swap_stay_monotone (p c n d : Nat) (h : swapStay p c n = 1) :
    swapStay p c (n+d) = 1 := by
  rw [swap_eligible] at h ⊢
  omega

theorem swap_stay_total (p c a b : Nat) :
    swapStay p c (a+b) = swapStay p c (b+a) := by rw [Nat.add_comm]

theorem swap_stay_gap (n : Nat) : swapDaysLeft n = 0 ↔ 90 ≤ n := by
  unfold swapDaysLeft
  omega

theorem swap_stay_least (n d : Nat) :
    90 ≤ n+d ↔ swapDaysLeft n ≤ d := by
  unfold swapDaysLeft
  omega

theorem swap_stay_edge :
    swapStay 0 0 89 = 0 ∧ swapStay 0 0 90 = 1 ∧ swapDaysLeft 89 = 1 := by decide

/-- Categories in the published list, not inferred nationalities. -/
inductive SwapOrigin where
  | bothWaived | skillWaived | regular | unknown

def swapChecks : SwapOrigin → Bool → Nat
  | .bothWaived, _ => 0
  | .skillWaived, true => 1
  | .regular, true => 2
  | _, _ => 3

theorem swap_both_waived (o : SwapOrigin) (normal : Bool) :
    swapChecks o normal = 0 ↔ o = .bothWaived := by
  cases o <;> cases normal <;> simp [swapChecks]

theorem swap_skill_only (o : SwapOrigin) (normal : Bool) :
    swapChecks o normal = 1 ↔ o = .skillWaived ∧ normal = true := by
  cases o <;> cases normal <;> simp [swapChecks]

theorem swap_ordinary (o : SwapOrigin) (normal : Bool) :
    swapChecks o normal = 2 ↔ o = .regular ∧ normal = true := by
  cases o <;> cases normal <;> simp [swapChecks]

theorem swap_unknown_origin (normal : Bool) : swapChecks .unknown normal = 3 := by
  cases normal <;> rfl

theorem swap_extra (o : SwapOrigin) (h : o ≠ .bothWaived) : swapChecks o false = 3 := by
  cases o <;> simp_all [swapChecks]

theorem swap_order (o : SwapOrigin) (normal : Bool) :
    swapChecks o normal < 4 := by cases o <;> cases normal <;> decide

def swapGaps (answers points : Nat) : Nat × Nat := (45 - answers, 70 - points)
def swapBoth (a b : Nat) : Bool :=
  decide ((swapGaps a b).1 + (swapGaps a b).2 = 0)

theorem swap_knowledge (a b : Nat) : (swapGaps a b).1 = 0 ↔ 45 ≤ a := by
  simp only [swapGaps]
  omega

theorem swap_practical (a b : Nat) : (swapGaps a b).2 = 0 ↔ 70 ≤ b := by
  simp only [swapGaps]
  omega

theorem swap_full_iff (a b : Nat) :
    swapBoth a b = true ↔ 45 ≤ a ∧ 70 ≤ b := by
  unfold swapBoth
  rw [decide_eq_true_iff]
  simp only [swapGaps]
  omega

theorem swap_no_compensation (a b : Nat) (h : a < 45 ∨ b < 70) :
    swapBoth a b = false := by
  unfold swapBoth
  rw [decide_eq_false_iff_not]
  simp only [swapGaps]
  omega

theorem swap_exact_edges :
    swapBoth 44 100 = false ∧ swapBoth 50 69 = false ∧ swapBoth 45 70 = true := by decide

theorem swap_score_monotone (a b x y : Nat) (h : swapBoth a b = true) :
    swapBoth (a+x) (b+y) = true := by
  rw [swap_full_iff] at h ⊢
  omega

theorem swap_deficits (a b x y : Nat) :
    swapBoth (a+x) (b+y) = true ↔ (swapGaps a b).1 ≤ x ∧ (swapGaps a b).2 ≤ y := by
  rw [swap_full_iff]
  simp only [swapGaps]
  omega

theorem swap_gaps_bound (a b : Nat) :
    (swapGaps a b).1 ≤ 45 ∧ (swapGaps a b).2 ≤ 70 := by
  simp only [swapGaps]
  omega

theorem swap_remaining (a b : Nat) (ha : a ≤ 45) (hb : b ≤ 70) :
    a + (swapGaps a b).1 = 45 ∧ b + (swapGaps a b).2 = 70 := by
  simp only [swapGaps]
  omega

-- Months are indexed 0 (April) through 11 (March). The stop is
-- exclusive, with 12 denoting continued coverage through year end.
-- The caller checks municipality, cause of change and a <= b.
def nhiSpan (a b : Nat) := b - a

def nhiIn (a b m : Nat) : Prop := a ≤ m ∧ m < b

theorem nhi_span_bound (a b : Nat) (h : b ≤ 12) : nhiSpan a b ≤ 12 := by
  unfold nhiSpan
  omega

theorem nhi_span_zero (a b : Nat) (h : a ≤ b) : nhiSpan a b = 0 ↔ a = b := by
  unfold nhiSpan
  omega

theorem nhi_span_whole (a b : Nat) (h : b ≤ 12) :
    nhiSpan a b = 12 ↔ a = 0 ∧ b = 12 := by
  unfold nhiSpan
  omega

theorem nhi_no_switch_month (a b : Nat) : ¬ nhiIn a b b := by
  unfold nhiIn
  omega

theorem nhi_first_month (a b : Nat) (h : a < b) : nhiIn a b a := by
  unfold nhiIn
  omega

theorem nhi_previous_month (a b : Nat) (h : a < b) : nhiIn a b (b - 1) := by
  unfold nhiIn
  omega

theorem nhi_only_eligible_months (a b m : Nat) :
    nhiIn a b m ↔ a ≤ m ∧ m - a < nhiSpan a b := by
  unfold nhiIn nhiSpan
  omega

theorem nhi_span_cut (a b c : Nat) (h : a ≤ b) (k : b ≤ c) :
    nhiSpan a b + nhiSpan b c = nhiSpan a c := by
  unfold nhiSpan
  omega

theorem nhi_partition (a b c m : Nat) (h : a ≤ b) (k : b ≤ c) :
    (nhiIn a b m ∨ nhiIn b c m) ↔ nhiIn a c m := by
  unfold nhiIn
  omega

theorem nhi_span_delay (a b : Nat) (h : a ≤ b) :
    nhiSpan a (b+1) = nhiSpan a b + 1 := by
  unfold nhiSpan
  omega

-- Notice: 0 job, 1 Nara's October example, 2 age 75, 3 unknown.
-- Filing: 0 submitted, 1 pending, 2 unknown. Family: 0 none, 1 remain, 2 unknown.
-- Next action: 0 ask issuer, 1 file exit, 2 local example, 3 family, 4 reconciliation.
def nhiNotice (n d m : Nat) : Nat :=
  if n = 3 ∨ (n ≠ 2 ∧ d = 2) then 0
  else if n = 1 then 2
  else if n = 0 ∧ d = 1 then 1
  else if m = 2 then 0
  else if m = 1 then 3
  else 4

theorem nhi_unknown_issuer (d m : Nat) : nhiNotice 3 d m = 0 := by
  simp [nhiNotice]

theorem nhi_local_october (n d m : Nat) :
    nhiNotice n d m = 2 ↔ n = 1 ∧ d ≠ 2 := by
  unfold nhiNotice
  repeat' split
  all_goals omega

theorem nhi_job_pending (n d m : Nat) :
    nhiNotice n d m = 1 ↔ n = 0 ∧ d = 1 := by
  unfold nhiNotice
  repeat' split
  all_goals omega

theorem nhi_senior_filing_irrelevant (m d e : Nat) :
    nhiNotice 2 d m = nhiNotice 2 e m := by
  simp [nhiNotice]

theorem nhi_household (n d m : Nat) (h : n = 2 ∨ (n = 0 ∧ d = 0)) :
    nhiNotice n d m = 3 ↔ m = 1 := by
  unfold nhiNotice
  repeat' split
  all_goals omega

theorem nhi_reconcile (n d m : Nat) (h : n = 2 ∨ (n = 0 ∧ d = 0)) (valid : m < 3) :
    nhiNotice n d m = 4 ↔ m = 0 := by
  unfold nhiNotice
  repeat' split
  all_goals omega

theorem nhi_unknown_household (n d : Nat) (h : n = 2 ∨ (n = 0 ∧ d = 0)) :
    nhiNotice n d 2 = 0 := by
  unfold nhiNotice
  repeat' split
  all_goals omega

-- Abstract settlement, before any prior allocation. 'debt' is a different,
-- already due amount that the collecting office can use for allocation.
def nhiExcess (annual paid : Nat) := paid - annual
def nhiOwing (annual paid : Nat) := annual - paid
def nhiOffset (annual paid debt : Nat) := min debt (nhiExcess annual paid)
def nhiReturn (annual paid debt : Nat) := paid - (annual + debt)
def nhiRemaining (annual paid debt : Nat) := debt - nhiExcess annual paid

theorem nhi_accounting (a p : Nat) :
    a + nhiExcess a p = p + nhiOwing a p := by
  unfold nhiExcess nhiOwing
  omega

theorem nhi_not_both (a p : Nat) :
    nhiExcess a p = 0 ∨ nhiOwing a p = 0 := by
  unfold nhiExcess nhiOwing
  omega

theorem nhi_offset_bounds (a p d : Nat) :
    nhiOffset a p d ≤ d ∧ nhiOffset a p d ≤ nhiExcess a p := by
  unfold nhiOffset
  omega

theorem nhi_full_excess (a p d : Nat) :
    nhiOffset a p d + nhiReturn a p d = nhiExcess a p := by
  unfold nhiOffset nhiReturn nhiExcess
  omega

theorem nhi_full_debt (a p d : Nat) :
    nhiOffset a p d + nhiRemaining a p d = d := by
  unfold nhiOffset nhiRemaining nhiExcess
  omega

theorem nhi_after_allocation (a p d : Nat) :
    nhiReturn a p d = 0 ∨ nhiRemaining a p d = 0 := by
  unfold nhiReturn nhiRemaining nhiExcess
  omega

theorem nhi_return_condition (a p d : Nat) :
    0 < nhiReturn a p d ↔ a + d < p := by
  unfold nhiReturn
  omega

theorem nhi_short_payment (a p d : Nat) (h : p ≤ a) :
    nhiOffset a p d = 0 ∧ nhiReturn a p d = 0 := by
  unfold nhiOffset nhiExcess nhiReturn
  omega

theorem nhi_no_other_debt (a p : Nat) :
    nhiReturn a p 0 = nhiExcess a p := by
  simp [nhiReturn, nhiExcess]

theorem nhi_change_due (a p d e : Nat) (h : d ≤ e) :
    nhiReturn a p e ≤ nhiReturn a p d ∧ nhiOffset a p d ≤ nhiOffset a p e := by
  unfold nhiOffset nhiExcess nhiReturn
  omega

theorem nhi_change_paid (a p q d : Nat) (h : p ≤ q) :
    nhiReturn a p d ≤ nhiReturn a q d ∧ nhiRemaining a q d ≤ nhiRemaining a p d := by
  unfold nhiReturn nhiRemaining nhiExcess
  omega

-- 台東区の令和8年度の公表例。前年に給与のみ、調整控除なしの範囲。
def taitoIncome (g : Nat) : Nat :=
  if g < 651000 then 0
  else if g < 1900000 then g - 650000
  else if g < 3600000 then g / 4000 * 2800 - 80000
  else if g < 6600000 then g / 4000 * 3200 - 440000
  else if g < 8500000 then g * 9 / 10 - 1100000
  else g - 1950000

def taitoAllowance (x : Nat) : Nat :=
  if x ≤ 24000000 then 430000 else if x ≤ 24500000 then 290000
  else if x ≤ 25000000 then 150000 else 0

def taitoBase (x : Nat) : Nat := x - taitoAllowance x

def taitoCut (income pop extra : Nat) : Nat :=
  if income ≤ 430000 + extra then 7
  else if income ≤ 430000 + extra + pop * 310000 then 5
  else if income ≤ 430000 + extra + pop * 570000 then 2 else 0

def taitoExtra (g h : Nat) : Nat :=
  if 550000 < g ∧ 550000 < h then 100000 else 0

def taitoChild (cut : Nat) : Nat :=
  if cut = 7 then 561 else if cut = 5 then 936 else if cut = 2 then 1498 else 1873

def taitoTotal (m s c d : Nat) : Nat :=
  min m 670000 + min s 260000 + min c 170000 + min d 30000

def taitoLater (m s c d : Nat) : Nat :=
  (m / 100 + s / 100 + c / 100 + d / 100) * 10

def taitoFirst (m s c d : Nat) : Nat :=
  taitoLater m s c d + m % 100 + s % 100 + c % 100 + d % 100

theorem taito_zero_salary (g : Nat) : taitoIncome g = 0 ↔ g ≤ 650999 := by
  unfold taitoIncome
  repeat' split
  all_goals omega

theorem taito_bounded_salary (g : Nat) : taitoIncome g ≤ g := by
  unfold taitoIncome
  repeat' split
  all_goals omega

theorem taito_salary_groups (a b : Nat) (ha : 1900000 ≤ a) (hb : b < 6600000)
    (hab : a ≤ b) (he : a / 4000 = b / 4000) : taitoIncome a = taitoIncome b := by
  unfold taitoIncome
  repeat' split
  all_goals omega

theorem taito_allowance_monotone (a b : Nat) (h : a ≤ b) :
    taitoAllowance b ≤ taitoAllowance a := by
  unfold taitoAllowance
  repeat' split
  all_goals omega

theorem taito_high_income (x : Nat) : taitoAllowance x = 0 ↔ 25000000 < x := by
  unfold taitoAllowance
  repeat' split
  all_goals omega

theorem taito_base_zero (x : Nat) : taitoBase x = 0 ↔ x ≤ 430000 := by
  unfold taitoBase taitoAllowance
  repeat' split
  all_goals omega

theorem taito_base_monotone (a b : Nat) (h : a ≤ b) : taitoBase a ≤ taitoBase b := by
  have h' := taito_allowance_monotone a b h
  unfold taitoBase
  omega

theorem taito_individual_deductions (a b : Nat) :
    taitoBase a + taitoBase b ≤ taitoBase (a+b) := by
  have hx := taito_allowance_monotone a (a+b) (by omega)
  have hy := taito_allowance_monotone b (a+b) (by omega)
  unfold taitoBase
  omega

theorem taito_extra_pair (g h : Nat) : taitoExtra g h = 100000 ↔ 550000 < min g h := by
  unfold taitoExtra
  repeat' split
  all_goals omega

theorem taito_cut_seven (x n e : Nat) :
    taitoCut x n e = 7 ↔ x ≤ 430000 + e := by
  unfold taitoCut
  repeat' split
  all_goals omega

theorem taito_cut_five (x n e : Nat) :
    taitoCut x n e = 5 ↔ 430000 + e < x ∧ x ≤ 430000 + e + n * 310000 := by
  unfold taitoCut
  repeat' split
  all_goals omega

theorem taito_cut_two (x n e : Nat) :
    taitoCut x n e = 2 ↔ 430000 + e + n * 310000 < x ∧ x ≤ 430000 + e + n * 570000 := by
  unfold taitoCut
  repeat' split
  all_goals omega

theorem taito_cut_none (x n e : Nat) :
    taitoCut x n e = 0 ↔ 430000 + e + n * 570000 < x := by
  unfold taitoCut
  repeat' split
  all_goals omega

theorem taito_cut_income (x y n e : Nat) (h : x ≤ y) : taitoCut y n e ≤ taitoCut x n e := by
  unfold taitoCut
  repeat' split
  all_goals omega

theorem taito_cut_size (x n m e : Nat) (h : n ≤ m) : taitoCut x n e ≤ taitoCut x m e := by
  unfold taitoCut
  repeat' split
  all_goals omega

theorem taito_cut_extra (x n a b : Nat) (h : a ≤ b) : taitoCut x n a ≤ taitoCut x n b := by
  unfold taitoCut
  repeat' split
  all_goals omega

theorem taito_child_rounding (x n e : Nat) :
    taitoChild (taitoCut x n e) = 1873 * (10 - taitoCut x n e) / 10 := by
  unfold taitoCut
  repeat' split
  all_goals decide

theorem taito_preschool (n k unit : Nat) (h : k ≤ n) :
    unit * (n - k) + unit / 2 * k ≤ unit * n := by
  have h1 : unit / 2 * k ≤ unit * k := Nat.mul_le_mul_right k (by omega)
  rw [Nat.mul_sub]
  have h2 := Nat.mul_le_mul_left unit h
  omega

theorem taito_total_bounded (m s c d : Nat) : taitoTotal m s c d ≤ 1130000 := by
  unfold taitoTotal
  omega

theorem taito_no_care_cap (m s d : Nat) : taitoTotal m s 0 d ≤ 960000 := by
  unfold taitoTotal
  omega

theorem taito_full_cap (m s c d : Nat) :
    taitoTotal m s c d = 1130000 ↔ 670000 ≤ m ∧ 260000 ≤ s ∧ 170000 ≤ c ∧ 30000 ≤ d := by
  unfold taitoTotal
  omega

theorem taito_conservation (m s c d : Nat) :
    taitoFirst m s c d + 9 * taitoLater m s c d = m + s + c + d := by
  unfold taitoFirst taitoLater
  omega

theorem taito_first_at_least (m s c d : Nat) : taitoLater m s c d ≤ taitoFirst m s c d := by
  unfold taitoFirst
  omega

theorem taito_rounding_bound (m s c d : Nat) :
    taitoFirst m s c d ≤ taitoLater m s c d + 396 := by
  unfold taitoFirst
  omega

theorem taito_later_tens (m s c d : Nat) : taitoLater m s c d % 10 = 0 := by
  unfold taitoLater
  omega

theorem taito_equal_iff (m s c d : Nat) :
    taitoFirst m s c d = taitoLater m s c d ↔
      m % 100 = 0 ∧ s % 100 = 0 ∧ c % 100 = 0 ∧ d % 100 = 0 := by
  unfold taitoFirst
  omega

theorem taito_first_reconstruct (m s c d : Nat) :
    taitoFirst m s c d = (m+s+c+d) - 9 * taitoLater m s c d := by
  have h := taito_conservation m s c d
  omega

theorem taito_later_not_aggregate (m s c d : Nat) :
    taitoLater m s c d ≤ (m+s+c+d) / 100 * 10 := by
  unfold taitoLater
  omega

-- National Health Insurance Order 29-7-2. Reason numbers are from the
-- cited municipal tables, not the text of the Order. A number outside the
-- documented lists goes to review (0), not a negative conclusion (3).
def lossReasonClass (r : Nat) : Nat :=
  if r = 11 ∨ r = 12 ∨ r = 21 ∨ r = 22 ∨ r = 31 ∨ r = 32 then 1
  else if r = 23 ∨ r = 33 ∨ r = 34 then 2
  else if r = 24 ∨ r = 25 ∨ r = 40 ∨ r = 45 ∨ r = 50 ∨ r = 55 then 3
  else 0

-- 0 regular, 1 awaiting evidence, 2 excluded certificates, 3 no right.
-- cover 0 municipal, 1 employer, 2 returned after work, 3 other.
-- Ages under 15 are out of calculation scope, not a statutory exclusion.
def lossVerdict (p a r c : Nat) : Nat :=
  if p = 1 then 0
  else if p = 2 then 5
  else if p = 3 then 6
  else if p ≠ 0 ∨ a < 15 then 0
  else if a ≥ 65 then 4
  else if lossReasonClass r = 0 ∨ lossReasonClass r = 3 then lossReasonClass r
  else if c = 1 then 7
  else if c = 0 then lossReasonClass r
  else 0

theorem loss_specific_iff (r : Nat) :
    lossReasonClass r = 1 ↔ (11 ≤ r ∧ r ≤ 12) ∨ (21 ≤ r ∧ r ≤ 22) ∨ (31 ≤ r ∧ r ≤ 32) := by
  unfold lossReasonClass
  repeat' split
  all_goals omega

theorem loss_justified_iff (r : Nat) :
    lossReasonClass r = 2 ↔ r = 23 ∨ (33 ≤ r ∧ r ≤ 34) := by
  unfold lossReasonClass
  repeat' split
  all_goals omega

theorem loss_excluded_iff (r : Nat) :
    lossReasonClass r = 3 ↔ r = 24 ∨ r = 25 ∨ r = 40 ∨ r = 45 ∨ r = 50 ∨ r = 55 := by
  unfold lossReasonClass
  repeat' split
  all_goals omega

theorem loss_waiting (a r c : Nat) : lossVerdict 1 a r c = 0 := by
  simp [lossVerdict]

theorem loss_paper_excluded (a r c : Nat) : lossVerdict 2 a r c = 5 := by
  simp [lossVerdict]

theorem loss_no_right (a r c : Nat) : lossVerdict 3 a r c = 6 := by
  simp [lossVerdict]

theorem loss_age_limit (a r c : Nat) (h : 65 ≤ a) : lossVerdict 0 a r c = 4 := by
  simp [lossVerdict, h, show ¬a < 15 by omega]

theorem loss_young_review (a r c : Nat) (h : a < 15) : lossVerdict 0 a r c = 0 := by
  simp [lossVerdict, h]

theorem loss_met_iff (p a r c : Nat) :
    (lossVerdict p a r c = 1 ∨ lossVerdict p a r c = 2) ↔
      p = 0 ∧ 15 ≤ a ∧ a < 65 ∧ (lossReasonClass r = 1 ∨ lossReasonClass r = 2) ∧ c = 0 := by
  unfold lossVerdict
  repeat' split
  all_goals omega

theorem loss_back_review (a r : Nat) (h : 15 ≤ a ∧ a < 65)
    (k : lossReasonClass r = 1 ∨ lossReasonClass r = 2) : lossVerdict 0 a r 2 = 0 := by
  unfold lossVerdict
  repeat' split
  all_goals omega

theorem loss_employer (a r : Nat) (h : 15 ≤ a ∧ a < 65)
    (k : lossReasonClass r = 1 ∨ lossReasonClass r = 2) : lossVerdict 0 a r 1 = 7 := by
  unfold lossVerdict
  repeat' split
  all_goals omega

-- Absolute month numbers, January = 0. For a valid day, its successor
-- lies in the same month precisely before the final day.
def lossStartMonth (idx d last : Nat) := idx + (if d = last then 1 else 0)
def lossMonthCount (start : Nat) := 24 - ((start + 9) % 12)
def lossExclusive (start : Nat) := start + lossMonthCount start

theorem loss_last_day (i d : Nat) : lossStartMonth i d d = i + 1 := by
  simp [lossStartMonth]

theorem loss_before_last (i d m : Nat) (h : d < m) : lossStartMonth i d m = i := by
  simp [lossStartMonth, Nat.ne_of_lt h]

theorem loss_length_bounds (i : Nat) : 13 ≤ lossMonthCount i ∧ lossMonthCount i ≤ 24 := by
  unfold lossMonthCount
  omega

theorem loss_full_only_april (i : Nat) : lossMonthCount i = 24 ↔ i % 12 = 3 := by
  unfold lossMonthCount
  omega

theorem loss_short_only_march (i : Nat) : lossMonthCount i = 13 ↔ i % 12 = 2 := by
  unfold lossMonthCount
  omega

theorem loss_cutoff_is_april (i : Nat) : lossExclusive i % 12 = 3 := by
  unfold lossExclusive lossMonthCount
  omega

theorem loss_fiscal_anchor (y m : Nat) (h : m < 12) :
    lossExclusive (12*y + 3 + m) = 12*(y+2) + 3 := by
  unfold lossExclusive lossMonthCount
  omega

theorem loss_march_edge (y : Nat) :
    lossExclusive (lossStartMonth (12*y+2) 31 31) =
    lossExclusive (lossStartMonth (12*y+2) 30 31) + 12 := by
  simp [lossStartMonth, lossExclusive, lossMonthCount]
  omega

theorem loss_not_extended (i : Nat) (h : i % 12 ≠ 2) :
    lossExclusive (i+1) = lossExclusive i := by
  unfold lossExclusive lossMonthCount
  omega

-- Amounts in sen. This does not determine how a municipality rounds the
-- resulting premium. Other income is kept unchanged.
def lossDeemedSen (salary : Nat) := (salary * 100) * 3 / 10

theorem loss_ratio (s : Nat) : lossDeemedSen s = 30*s := by
  unfold lossDeemedSen
  omega

theorem loss_nonwage_unchanged (s o : Nat) :
    lossDeemedSen s + o*100 + s*70 = (s+o)*100 := by
  rw [loss_ratio]
  omega

theorem loss_positive (s : Nat) : lossDeemedSen s = 0 ↔ s = 0 := by
  rw [loss_ratio]
  omega

theorem loss_no_increase (s : Nat) : lossDeemedSen s ≤ s * 100 := by
  rw [loss_ratio]
  omega

theorem loss_fractional (s : Nat) : lossDeemedSen s % 100 = 0 ↔ s % 10 = 0 := by
  rw [loss_ratio]
  omega

theorem loss_injective (s t : Nat) : lossDeemedSen s = lossDeemedSen t ↔ s = t := by
  rw [loss_ratio, loss_ratio]
  omega

theorem loss_gross_cut (g : Nat) :
    lossDeemedSen (taitoIncome g) ≤ lossDeemedSen g := by
  rw [loss_ratio,loss_ratio]
  unfold taitoIncome
  repeat' split
  all_goals omega

theorem loss_example_wage : lossDeemedSen (taitoIncome 3200000) = 64800000 := by decide

-- 失業による国民年金の特例。月は西暦年 × 12 + 月 - 1。
-- 判定 0 要確認、1 免除と猶予、2 免除、3 学生、4～6 その月は対象外。
def penRoute (c a h j : Nat) : Nat :=
  if c = 0 then if a < 3 ∧ h < 4 ∧ j < 3 then (if a < 2 then 1 else 2) else 0
  else if c = 1 then (if j < 3 then 3 else 0)
  else if c < 5 then c + 2 else 0

-- 所得の審査 0 無し、1 本人、2 本人と世帯主、3 本人と配偶者、4 三者
def penWho (r h : Nat) : Nat :=
  if r = 1 ∨ r = 2 then h + 1 else if r = 3 then 1 else 0
def penWait (r h : Nat) : Nat :=
  if r = 1 then (if 2 ≤ h then 3 else 1) else 0

theorem pen_both_iff (c a h j : Nat) :
    penRoute c a h j = 1 ↔ c = 0 ∧ a < 2 ∧ h < 4 ∧ j < 3 := by
  unfold penRoute
  repeat' split
  all_goals omega

theorem pen_older_iff (c a h j : Nat) :
    penRoute c a h j = 2 ↔ c = 0 ∧ a = 2 ∧ h < 4 ∧ j < 3 := by
  unfold penRoute
  repeat' split
  all_goals omega

theorem pen_student_iff (c a h j : Nat) :
    penRoute c a h j = 3 ↔ c = 1 ∧ j < 3 := by
  unfold penRoute
  repeat' split
  all_goals omega

theorem pen_exclusions (c a h j : Nat) :
    4 ≤ penRoute c a h j ↔ 2 ≤ c ∧ c < 5 := by
  unfold penRoute
  repeat' split
  all_goals omega

theorem pen_unclear (c a h j : Nat) (hc : c ≤ 1) (hj : 3 ≤ j) : penRoute c a h j = 0 := by
  unfold penRoute
  repeat' split
  all_goals omega

theorem pen_student_alone (h : Nat) : penWho 3 h = 1 ∧ penWait 3 h = 0 := by
  simp [penWho, penWait]

theorem pen_who_fixed (h : Nat) : penWho 1 h = h + 1 ∧ penWho 2 h = h + 1 := by
  simp [penWho]

theorem pen_no_head (h : Nat) (hh : h < 2) : penWait 1 h = 1 := by
  unfold penWait
  repeat' split
  all_goals omega

theorem pen_spouse (h : Nat) (hh : 2 ≤ h) : penWait 1 h = 3 := by
  simp [penWait, hh]

theorem pen_wait_iff (r h : Nat) : penWait r h ≠ 0 ↔ r = 1 := by
  unfold penWait
  repeat' split
  all_goals omega

def penBoundary (s : Bool) : Nat := if s then 3 else 6
def penFiscal (i : Nat) (s : Bool) := (i - penBoundary s) / 12
def penStart (i : Nat) (s : Bool) := penFiscal i s * 12 + penBoundary s
def penIncome (i : Nat) (s : Bool) := penFiscal i s - 1

theorem pen_year_contains (i : Nat) (s : Bool) (hi : 6 ≤ i) :
    penStart i s ≤ i ∧ i < penStart i s + 12 := by
  unfold penStart penFiscal
  cases s <;> simp [penBoundary] <;> omega

theorem pen_income_preceding (i : Nat) (s : Bool) (hi : 18 ≤ i) :
    penIncome i s + 1 = penFiscal i s := by
  unfold penIncome penFiscal
  cases s <;> simp [penBoundary] <;> omega

theorem pen_same_request (i k : Nat) (s : Bool) (lo : penStart i s ≤ k) (hi : k < penStart i s + 12) :
    penFiscal k s = penFiscal i s := by
  unfold penStart at lo hi
  unfold penFiscal at *
  omega

theorem pen_income_next_year (i : Nat) (s : Bool) (hi : 18 ≤ i) :
    penIncome (i+12) s = penIncome i s + 1 := by
  unfold penIncome penFiscal
  cases s <;> simp [penBoundary] <;> omega

theorem pen_spring_split (y m : Nat) (hy : 2 ≤ y) (lo : 3 ≤ m) (hi : m < 6) :
    penIncome (12*y+m) true = penIncome (12*y+m) false + 1 := by
  simp [penIncome, penFiscal, penBoundary]
  omega

theorem pen_rest_aligned (y m : Nat) (hy : 2 ≤ y) (hm : m < 12) (h : m < 3 ∨ 6 ≤ m) :
    penIncome (12*y+m) true = penIncome (12*y+m) false := by
  simp [penIncome, penFiscal, penBoundary]
  omega

-- i は離職の翌日を含む月。終端は対象期間の直後。
def penInitial (i : Nat) := i - 1
def penExclusive (i : Nat) (s : Bool) := (i / 12 + 2) * 12 + penBoundary s
def penLength (i : Nat) (s : Bool) := penExclusive i s - penInitial i
def penYears (i : Nat) (s : Bool) :=
  penFiscal (penExclusive i s - 1) s - penFiscal (penInitial i) s + 1

theorem pen_last_day (i d : Nat) : penInitial (lossStartMonth i d d) = i := by
  simp [penInitial, lossStartMonth]

theorem pen_before_last (i d last : Nat) (hd : d < last) :
    penInitial (lossStartMonth i d last) = i - 1 := by
  simp [penInitial, lossStartMonth, Nat.ne_of_lt hd]

theorem pen_end_year (i : Nat) (s : Bool) :
    (penExclusive i s - 1) / 12 = i / 12 + 2 := by
  cases s <;> simp [penExclusive, penBoundary] <;> omega

theorem pen_end_request (i : Nat) (s : Bool) :
    penFiscal (penExclusive i s - 1) s = i / 12 + 1 := by
  cases s <;> simp [penFiscal, penExclusive, penBoundary] <;> omega

theorem pen_span_regular (i : Nat) (hi : 1 ≤ i) :
    20 ≤ penLength i false ∧ penLength i false ≤ 31 := by
  simp [penLength, penInitial, penExclusive, penBoundary]
  omega

theorem pen_span_study (i : Nat) (hi : 1 ≤ i) :
    17 ≤ penLength i true ∧ penLength i true ≤ 28 := by
  simp [penLength, penInitial, penExclusive, penBoundary]
  omega

theorem pen_extra_quarter (i : Nat) :
    penLength i false = penLength i true + 3 := by
  simp [penLength, penInitial, penExclusive, penBoundary]
  omega

theorem pen_cross_december (y : Nat) (s : Bool) :
    penExclusive (y*12+12) s = penExclusive (y*12+11) s + 12 := by
  unfold penExclusive
  omega

theorem pen_two_or_three (i : Nat) (s : Bool) (hi : 12 ≤ i) :
    2 ≤ penYears i s ∧ penYears i s ≤ 3 := by
  cases s <;> simp [penYears, penFiscal, penExclusive, penBoundary, penInitial] <;> omega

theorem pen_third_request (i : Nat) (s : Bool) (hi : 12 ≤ i) :
    penYears i s = 3 ↔ i % 12 ≤ penBoundary s := by
  cases s <;> simp [penYears, penFiscal, penExclusive, penBoundary, penInitial] <;> omega

-- 休日なら窓口の受理期限を繰り上げる。日付は通算日。
def penReverse (closed : Nat → Bool) (d fuel : Nat) :=
  firstOpen (fun k => closed (d-k)) 0 fuel

theorem pen_receipt_latest (closed : Nat → Bool) (d fuel k : Nat)
    (hd : fuel ≤ d+1) (found : penReverse closed d fuel = some k) :
    d - k ≤ d ∧ closed (d-k) = false ∧ ∀ x, d-k < x → x ≤ d → closed x = true := by
  obtain ⟨_, bound, ok, prior⟩ := firstOpen_minimal (fun t => closed (d-t)) 0 fuel k found
  refine ⟨by omega, ok, ?_⟩
  intro x lo hi
  have eq := prior (d-x) (by omega) (by omega)
  rwa [show d-(d-x) = x by omega] at eq

theorem pen_closed_advance (closed : Nat → Bool) (d fuel k : Nat)
    (hd : 0 < d) (hc : closed d = true) (found : penReverse closed d fuel = some k) :
    d - k < d := by
  obtain ⟨_, _, ok, _⟩ := firstOpen_minimal (fun t => closed (d-t)) 0 fuel k found
  by_cases hk : k = 0
  · simp [hk,hc] at ok
  · omega

theorem pen_open_same_day (closed : Nat → Bool) (d n : Nat) (hc : closed d = false) :
    penReverse closed d (n+1) = some 0 := by
  simp [penReverse, firstOpen, hc]

-- 普通乗用車の合図。各設問の選択肢を0から順に番号化する。
-- 0 は要確認。方向は1 左、2 右、3 左右共通。起点は1 側端、2 地点、3 転回。
def turnSideCode (t : Nat) : Nat :=
  if t < 5 then if t = 0 ∨ t = 2 then 1 else 2 else 0

def turnBaseCode (t : Nat) : Nat :=
  if t < 2 then 1 else if t < 4 then 2 else if t = 4 then 3 else 0

def turnMetres (t : Nat) : Nat := if turnBaseCode t = 0 then 0 else 30
def shiftSideCode (d : Nat) : Nat := if d < 3 then d+1 else 0
def shiftSeconds (d : Nat) : Nat := if d < 3 then 3 else 0

-- 環状交差点。1 入った時、2 直前の出口を過ぎた時、3 両方を説明
def ringMoment (e : Nat) : Nat := if e < 3 then e + 1 else 0
def ringSide (e : Nat) : Nat := if ringMoment e > 0 then 1 else 0

-- 灯火 1 左の方向指示器、2 右の方向指示器、3 制動灯、4 後退灯
def lampCode (t : Nat) : Nat :=
  if t = 0 ∨ t = 2 then 1 else if t = 1 then 2 else if t = 3 ∨ t = 4 then 3
  else if t = 5 then 4 else 0

def lampMoment (t : Nat) : Nat :=
  if t < 2 then 1 else if t = 2 then 2 else if t < 6 then 3 else 0

-- 時速 v km。0.1 m と 0.1 秒の単位で最も近い値、ちょうど半分なら上へ。
def signalDistance (v : Nat) : Nat := (50 * v + 3) / 6
def signalTravelTime (v : Nat) : Nat := (2160 + v) / (2 * v)
def signalRelation (v : Nat) : Nat :=
  if signalDistance v < 300 then 1 else if signalDistance v = 300 then 2 else 3

-- 進路変更。0 保留、1 みだり、2 危険、3 標示で禁止、4 この禁止なし、
-- 5 通行不能、6 緊急車、7 復帰。後三者は標示の例外だけを表す。
def laneRestriction (p d l x : Nat) : Nat :=
  if p = 1 then 1 else if p ≠ 0 then 0 else
  if d = 1 then 2 else if d ≠ 0 then 0 else
  if l = 2 then 4 else if l < 2 then
    if x = 0 then 3 else if x < 4 then x + 4 else 0
  else 0

-- 右左折。位置は 1 左端、2 中央、3 右端、4 指定。
-- 経路は 1 左端沿い、2 中心の直近の内側、3 中心の内側、
-- 4 道路外、5 環状交差点、6 指定。a は指定の有無、s は手前の道路。
def turnApproach (t a s : Nat) : Nat :=
  if t < 2 ∧ a ≠ 0 then if a = 1 then 4 else 0 else
  if t = 0 ∨ t = 2 ∨ t = 4 then 1 else
  if (t = 1 ∨ t = 3) ∧ s < 2 then s + 2 else 0
def turnCourse (t a s : Nat) : Nat :=
  let k := turnApproach t a s
  if k = 0 then 0 else if k = 4 then 6 else
  if t < 2 then k else if t = 4 then 5 else 4

-- 後続車。0 保留、1 進路変更を妨げてはならない、2 急操作の例外、
-- 3 合図要件欠如、4 ここで扱う3規定の場面外
def followerDuty (m s a : Nat) : Nat :=
  if m < 3 then
    if s = 0 then if a = 0 then 1 else if a = 1 then 2 else 0
    else if s = 1 then 3 else 0
  else if m = 3 then 4 else 0

theorem turn_signal_left (t : Nat) :
    turnSideCode t = 1 ↔ t = 0 ∨ t = 2 := by
  simp only [turnSideCode]
  repeat' split
  all_goals omega

theorem turn_signal_right (t : Nat) :
    turnSideCode t = 2 ↔ t = 1 ∨ t = 3 ∨ t = 4 := by
  simp only [turnSideCode]
  repeat' split
  all_goals omega

theorem turn_signal_edge (t : Nat) :
    turnBaseCode t = 1 ↔ t < 2 := by
  simp only [turnBaseCode]
  repeat' split
  all_goals omega

theorem turn_signal_place (t : Nat) :
    turnBaseCode t = 2 ↔ t = 2 ∨ t = 3 := by
  simp only [turnBaseCode]
  repeat' split
  all_goals omega

theorem turn_signal_u (t : Nat) :
    turnBaseCode t = 3 ↔ t = 4 := by
  simp only [turnBaseCode]
  repeat' split
  all_goals omega

theorem turn_signal_distance (t : Nat) :
    turnMetres t = 30 ↔ t < 5 := by
  simp only [turnMetres, turnBaseCode]
  repeat' split
  all_goals omega

theorem turn_signal_irregular (t : Nat) (h : 5 ≤ t) :
    turnSideCode t = 0 ∧ turnMetres t = 0 := by
  simp only [turnSideCode, turnMetres, turnBaseCode]
  repeat' split
  all_goals omega

theorem shift_time_fixed (d : Nat) :
    shiftSeconds d = 3 ↔ d < 3 := by
  simp only [shiftSeconds]
  repeat' split
  all_goals omega

theorem shift_direction_fixed (d : Nat) :
    shiftSideCode d > 0 ↔ shiftSeconds d = 3 := by
  simp only [shiftSideCode, shiftSeconds]
  repeat' split
  all_goals omega

theorem shift_direction_map (d : Nat) (h : d < 3) :
    shiftSideCode d = d + 1 := by
  simp only [shiftSideCode]
  repeat' split
  all_goals omega

theorem ring_first_signal (e : Nat) :
    ringMoment e = 1 ↔ e = 0 := by
  simp only [ringMoment]
  repeat' split
  all_goals omega

theorem ring_next_signal (e : Nat) :
    ringMoment e = 2 ↔ e = 1 := by
  simp only [ringMoment]
  repeat' split
  all_goals omega

theorem ring_left_signal (e : Nat) :
    ringSide e = 1 ↔ e < 3 := by
  simp only [ringSide, ringMoment]
  repeat' split
  all_goals omega

theorem lamp_left_iff (t : Nat) :
    lampCode t = 1 ↔ t = 0 ∨ t = 2 := by
  simp only [lampCode]
  repeat' split
  all_goals omega

theorem lamp_right_iff (t : Nat) :
    lampCode t = 2 ↔ t = 1 := by
  simp only [lampCode]
  repeat' split
  all_goals omega

theorem lamp_brake_iff (t : Nat) :
    lampCode t = 3 ↔ t = 3 ∨ t = 4 := by
  simp only [lampCode]
  repeat' split
  all_goals omega

theorem lamp_back_iff (t : Nat) :
    lampCode t = 4 ↔ t = 5 := by
  simp only [lampCode]
  repeat' split
  all_goals omega

theorem lamp_action_iff (t : Nat) :
    lampMoment t = 3 ↔ lampCode t = 3 ∨ lampCode t = 4 := by
  simp only [lampMoment, lampCode]
  repeat' split
  all_goals omega

theorem signal_distance_round (v : Nat) :
    6 * signalDistance v ≤ 50 * v + 3 ∧ 50 * v < 6 * signalDistance v + 3 := by
  unfold signalDistance
  omega

theorem signal_distance_short (v : Nat) :
    signalRelation v = 1 ↔ v < 36 := by
  have lt : signalDistance v < 300 ↔ v < 36 := by unfold signalDistance; omega
  have eq : signalDistance v = 300 ↔ v = 36 := by unfold signalDistance; omega
  simp only [signalRelation, lt, eq]
  repeat' split
  all_goals omega

theorem signal_distance_equal (v : Nat) :
    signalRelation v = 2 ↔ v = 36 := by
  have lt : signalDistance v < 300 ↔ v < 36 := by unfold signalDistance; omega
  have eq : signalDistance v = 300 ↔ v = 36 := by unfold signalDistance; omega
  simp only [signalRelation, lt, eq]
  repeat' split
  all_goals omega

theorem signal_distance_long (v : Nat) :
    signalRelation v = 3 ↔ 36 < v := by
  have lt : signalDistance v < 300 ↔ v < 36 := by unfold signalDistance; omega
  have eq : signalDistance v = 300 ↔ v = 36 := by unfold signalDistance; omega
  simp only [signalRelation, lt, eq]
  repeat' split
  all_goals omega

theorem signal_distance_grows (v w : Nat) (h : v < w) :
    signalDistance v < signalDistance w := by
  unfold signalDistance
  omega

theorem signal_distance_bounds (v : Nat) (h : 0 < v) (k : v ≤ 120) :
    8 ≤ signalDistance v ∧ signalDistance v ≤ 1000 := by
  unfold signalDistance
  omega

theorem lane_idle_iff (p d l x : Nat) :
    laneRestriction p d l x = 1 ↔ p = 1 := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem lane_danger_iff (p d l x : Nat) :
    laneRestriction p d l x = 2 ↔ p = 0 ∧ d = 1 := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem lane_marked_barrier (p d l x : Nat) :
    laneRestriction p d l x = 3 ↔ p = 0 ∧ d = 0 ∧ l < 2 ∧ x = 0 := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem lane_unspecified_iff (p d l x : Nat) :
    laneRestriction p d l x = 4 ↔ p = 0 ∧ d = 0 ∧ l = 2 := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem lane_mark_exception (p d l x : Nat) (h : 5 ≤ laneRestriction p d l x) :
    p = 0 ∧ d = 0 ∧ l < 2 ∧ 1 ≤ x ∧ x ≤ 3 := by
  simp only [laneRestriction] at h
  repeat' split at h
  all_goals omega

theorem lane_works (p d l x : Nat) :
    laneRestriction p d l x = 5 ↔ p = 0 ∧ d = 0 ∧ l < 2 ∧ x = 1 := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem lane_emergency (p d l x : Nat) :
    laneRestriction p d l x = 6 ↔ p = 0 ∧ d = 0 ∧ l < 2 ∧ x = 2 := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem lane_restore (p d l x : Nat) :
    laneRestriction p d l x = 7 ↔ p = 0 ∧ d = 0 ∧ l < 2 ∧ x = 3 := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem lane_notice_hold (l x : Nat) (h : 3 ≤ l) :
    laneRestriction 0 0 l x = 0 := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem lane_both_yellow (p d x : Nat) :
    laneRestriction p d 0 x = laneRestriction p d 1 x := by
  simp only [laneRestriction]
  repeat' split
  all_goals omega

theorem turn_directed (t a s : Nat) :
    turnApproach t a s = 4 ↔ t < 2 ∧ a = 1 := by
  simp only [turnApproach]
  repeat' split
  all_goals omega

theorem turn_left_approach (t a s : Nat) :
    turnApproach t a s = 1 ↔ (t = 0 ∧ a = 0) ∨ t = 2 ∨ t = 4 := by
  simp only [turnApproach]
  repeat' split
  all_goals omega

theorem turn_right_center (t a s : Nat) :
    turnApproach t a s = 2 ↔ ((t = 1 ∧ a = 0) ∨ t = 3) ∧ s = 0 := by
  simp only [turnApproach]
  repeat' split
  all_goals omega

theorem turn_right_one_way (t a s : Nat) :
    turnApproach t a s = 3 ↔ ((t = 1 ∧ a = 0) ∨ t = 3) ∧ s = 1 := by
  simp only [turnApproach]
  repeat' split
  all_goals omega

theorem turn_course_round (t a s : Nat) :
    turnCourse t a s = 5 ↔ t = 4 := by
  simp only [turnCourse, turnApproach]
  repeat' split
  all_goals omega

theorem turn_course_near (t a s : Nat) :
    turnCourse t a s = 2 ↔ t = 1 ∧ a = 0 ∧ s = 0 := by
  simp only [turnCourse, turnApproach]
  repeat' split
  all_goals omega

theorem turn_course_inside (t a s : Nat) :
    turnCourse t a s = 3 ↔ t = 1 ∧ a = 0 ∧ s = 1 := by
  simp only [turnCourse, turnApproach]
  repeat' split
  all_goals omega

theorem turn_course_outside (t a s : Nat) :
    turnCourse t a s = 4 ↔ t = 2 ∨ (t = 3 ∧ s < 2) := by
  simp only [turnCourse, turnApproach]
  repeat' split
  all_goals omega

theorem follow_protect_iff (m s a : Nat) :
    followerDuty m s a = 1 ↔ m < 3 ∧ s = 0 ∧ a = 0 := by
  simp only [followerDuty]
  repeat' split
  all_goals omega

theorem follow_exception_iff (m s a : Nat) :
    followerDuty m s a = 2 ↔ m < 3 ∧ s = 0 ∧ a = 1 := by
  simp only [followerDuty]
  repeat' split
  all_goals omega

theorem follow_no_sign (m s a : Nat) :
    followerDuty m s a = 3 ↔ m < 3 ∧ s = 1 := by
  simp only [followerDuty]
  repeat' split
  all_goals omega

theorem follow_ordinary_iff (m s a : Nat) :
    followerDuty m s a = 4 ↔ m = 3 := by
  simp only [followerDuty]
  repeat' split
  all_goals omega

theorem follow_check_sign (m s a : Nat) (h : m < 3) (k : 2 ≤ s) :
    followerDuty m s a = 0 := by
  simp only [followerDuty]
  repeat' split
  all_goals omega

theorem follow_check_urgency (m a : Nat) (h : m < 3) (k : 2 ≤ a) :
    followerDuty m 0 a = 0 := by
  simp only [followerDuty]
  repeat' split
  all_goals omega

theorem signal_time_round (v : Nat) (h : 0 < v) :
    2 * v * signalTravelTime v ≤ 2160 + v ∧ 2160 < 2 * v * signalTravelTime v + v := by
  unfold signalTravelTime
  have h₁ := Nat.mul_div_le (2160 + v) (2 * v)
  have h₂ := Nat.lt_mul_div_succ (2160 + v) (show 0 < 2 * v by omega)
  rw [Nat.mul_add, Nat.mul_one] at h₂
  omega

theorem signal_time_over (v : Nat) (h : 0 < v) : 30 < signalTravelTime v ↔ v < 36 := by
  change 31 ≤ (2160 + v) / (2 * v) ↔ v < 36
  rw [Nat.le_div_iff_mul_le (by omega)]
  omega

theorem signal_time_under (v : Nat) (h : 0 < v) : signalTravelTime v < 30 ↔ 36 < v := by
  unfold signalTravelTime
  rw [Nat.div_lt_iff_lt_mul (by omega)]
  omega

theorem signal_time_exact (v : Nat) (h : 0 < v) : signalTravelTime v = 30 ↔ v = 36 := by
  have h₁ := signal_time_over v h
  have h₂ := signal_time_under v h
  omega

theorem signal_time_bounds (v : Nat) (h : 0 < v) (k : v ≤ 120) :
    9 ≤ signalTravelTime v ∧ signalTravelTime v < 1081 := by
  unfold signalTravelTime
  rw [Nat.le_div_iff_mul_le (by omega), Nat.div_lt_iff_lt_mul (by omega)]
  omega

theorem signal_time_distance_agree (v : Nat) (h : 0 < v) :
    signalDistance v = 300 ↔ signalTravelTime v = 30 := by
  rw [signal_time_exact v h]
  unfold signalDistance
  omega

theorem signal_time_nonincreasing (v w : Nat) (h : 0 < v) (hw : v ≤ w) :
    signalTravelTime w ≤ signalTravelTime v := by
  by_cases hz : signalTravelTime w = 0
  · omega
  let m := signalTravelTime w
  have p : 1 ≤ 2*m := by unfold m; omega
  have l : m * (2*w) ≤ 2160 + w := (Nat.le_div_iff_mul_le (by omega : 0 < 2*w)).mp (Nat.le_refl _)
  have k : (2*m-1) * v ≤ (2*m-1) * w := Nat.mul_le_mul_left _ hw
  have t : (2*m-1).succ = 2*m := by omega
  have pv : 2*m*v = (2*m-1)*v+v := by
    rw [← Nat.succ_mul, t]
  have pw : 2*m*w = (2*m-1)*w+w := by
    rw [← Nat.succ_mul, t]
  rw [← Nat.mul_assoc, Nat.mul_comm m 2] at l
  change m ≤ (2160 + v) / (2*v)
  rw [Nat.le_div_iff_mul_le (by omega), ← Nat.mul_assoc, Nat.mul_comm m 2]
  omega

-- 携帯電話使用等。確認済みの区分 0 保持 / 1 交通の危険 / 2 比較 / 3 固定・危険なし / 4 不明。
-- 車種は大型・普通・二輪・小特・原付・自転車・対象外。末尾の値は未入力。
-- 0 計算 / 1 個別確認 / 2 不足 / 3 選択後に不要になった入力。
def mobileState (u k v : Nat) : Nat :=
  if u ≠ 0 then (if k = 5 ∧ v = 7 then 1 else 3)
  else if k = 5 then 2
  else if 3 ≤ k then (if v = 7 then 1 else 3)
  else if v = 7 then 2
  else if 6 ≤ v then 1
  else 0

def mobileSchedule (v : Nat) : Nat :=
  if v = 0 then 25000 else if v = 1 then 18000 else if v = 2 then 15000 else 12000

def mobileHeld (u k v : Nat) : Prop := mobileState u k v = 0 ∧ k ≠ 1
def mobileRisk (u k v : Nat) : Prop := mobileState u k v = 0 ∧ k ≠ 0

instance (u k v : Nat) : Decidable (mobileHeld u k v) := by unfold mobileHeld; infer_instance
instance (u k v : Nat) : Decidable (mobileRisk u k v) := by unfold mobileRisk; infer_instance

def mobileCharge (u k v : Nat) : Option Nat :=
  if mobileHeld u k v then some (mobileSchedule v) else none

def mobileBase (u k v branch : Nat) : Option Nat :=
  if v = 5 then none
  else if branch = 0 then (if mobileHeld u k v then some 3 else none)
  else if mobileRisk u k v then some 6 else none

def mobilePenalty (u k v branch : Nat) : Option (Nat × Nat) :=
  if branch = 0 then (if mobileHeld u k v then some (6,100000) else none)
  else if mobileRisk u k v then some (12,300000) else none

theorem mobile_scope (u k v : Nat) :
    mobileState u k v = 0 ↔ u = 0 ∧ k < 3 ∧ v < 6 := by
  unfold mobileState
  repeat' split
  all_goals omega

theorem mobile_hidden (u k v : Nat) (h : u ≠ 0) :
    mobileState u k v = 3 ↔ k ≠ 5 ∨ v ≠ 7 := by
  unfold mobileState
  repeat' split
  all_goals omega

theorem mobile_fixed (u k v : Nat) (h : 3 ≤ k) :
    mobileCharge u k v = none ∧ (∀ b, mobilePenalty u k v b = none) := by
  have hs : mobileState u k v ≠ 0 := by rw [Ne, mobile_scope]; omega
  simp [mobileCharge,mobilePenalty,mobileHeld,mobileRisk,hs]

theorem mobile_without (u k v : Nat) (h : mobileState u k v ≠ 0) (b : Nat) :
    mobileCharge u k v = none ∧ mobileBase u k v b = none ∧ mobilePenalty u k v b = none := by
  simp [mobileCharge,mobileBase,mobilePenalty,mobileHeld,mobileRisk,h]

theorem mobile_danger_only (u v : Nat) : mobileCharge u 1 v = none := by
  simp [mobileCharge,mobileHeld]

theorem mobile_positive (u k v n : Nat) (h : mobileCharge u k v = some n) :
    12000 ≤ n ∧ n ≤ 25000 := by
  unfold mobileCharge mobileSchedule at h
  split at h
  · simp only [Option.some.injEq] at h
    repeat' split at h
    all_goals omega
  · contradiction

theorem mobile_car_fee : mobileCharge 0 0 1 = some 18000 := by decide

theorem mobile_vehicles (u k a b n m : Nat) (h : a ≤ b)
    (ha : mobileCharge u k a = some n) (hb : mobileCharge u k b = some m) :
    m ≤ n := by
  unfold mobileCharge at ha hb
  split at ha <;> try contradiction
  split at hb <;> try contradiction
  simp only [Option.some.injEq] at ha hb
  unfold mobileSchedule at ha hb
  repeat' split at ha
  all_goals repeat' split at hb
  all_goals omega

theorem mobile_bike (u k b : Nat) : mobileBase u k 5 b = none := by
  simp [mobileBase]

theorem mobile_bike_fee : mobileCharge 0 0 5 = some 12000 := by decide

theorem mobile_two_scores (v : Nat) (h : v < 5) :
    mobileBase 0 2 v 0 = some 3 ∧ mobileBase 0 2 v 1 = some 6 := by
  have hs : mobileState 0 2 v = 0 := (mobile_scope ..).mpr (by omega)
  have hv : v ≠ 5 := by omega
  simp [mobileBase,mobileHeld,mobileRisk,hs,hv]

theorem mobile_compare (v : Nat) (h : v < 6) :
    mobileCharge 0 2 v = mobileCharge 0 0 v ∧
    mobileBase 0 2 v 0 = mobileBase 0 0 v 0 ∧
    mobileBase 0 2 v 1 = mobileBase 0 1 v 1 := by
  simp [mobileCharge,mobileBase,mobileHeld,mobileRisk,mobile_scope,h]

theorem mobile_penalty (v : Nat) (h : v < 6) :
    mobilePenalty 0 0 v 0 = some (6,100000) ∧ mobilePenalty 0 1 v 1 = some (12,300000) := by
  simp [mobilePenalty,mobileHeld,mobileRisk,mobile_scope,h]

theorem mobile_not_added (u k v : Nat) :
    (mobilePenalty u k v 0 ≠ none ∧ mobilePenalty u k v 1 ≠ none) ↔
    (u = 0 ∧ k = 2 ∧ v < 6) := by
  simp [mobilePenalty,mobileHeld,mobileRisk,mobile_scope]
  omega

-- 国内の普通の1件。区分は 0 不携帯 / 1 条件 / 2 無免許 / 3 比較 / 4 不明 / 5 未入力。
-- 車種は大型・普通・二輪・小特・一般原付・対象外・未入力。金額と点数には欠値を用いる。
def licenceState (u k v : Nat) : Nat :=
  if u ≠ 0 then (if k = 5 ∧ v = 6 then 1 else 3)
  else if k = 5 then 2
  else if 4 ≤ k then (if v = 6 then 1 else 3)
  else if v = 6 then 2
  else if 5 ≤ v then 1
  else 0

def licenceRate (v : Nat) : Nat :=
  if v = 0 then 9000 else if v = 1 then 7000 else if v = 2 then 6000 else 5000

def licenceSelected (u k v b : Nat) : Prop :=
  licenceState u k v = 0 ∧ b < 3 ∧ (k = 3 ∨ k = b)

instance (u k v b : Nat) : Decidable (licenceSelected u k v b) := by unfold licenceSelected; infer_instance

def licenceYen (u k v b : Nat) : Option Nat :=
  if licenceSelected u k v b then
    if b = 0 then some 3000 else if b = 1 then some (licenceRate v) else none
  else none

def licencePoints (u k v b : Nat) : Option Nat :=
  if licenceSelected u k v b then
    if b = 1 then some 2 else if b = 2 then some 25 else none
  else none

def licenceMax (u k v b : Nat) : Option Nat :=
  if licenceSelected u k v b then
    some (if b = 0 then 20000 else if b = 1 then 50000 else 500000)
  else none

def licenceMonths (u k v b : Nat) : Option Nat :=
  if licenceSelected u k v b then
    if b = 1 then some 3 else if b = 2 then some 36 else none
  else none

theorem licence_scope (u k v : Nat) :
    licenceState u k v = 0 ↔ u = 0 ∧ k < 4 ∧ v < 5 := by
  unfold licenceState
  repeat' split
  all_goals omega

theorem licence_hidden (u k v : Nat) (h : u ≠ 0) :
    licenceState u k v = 3 ↔ k ≠ 5 ∨ v ≠ 6 := by
  unfold licenceState
  repeat' split
  all_goals omega

theorem licence_unknown (v : Nat) : licenceState 0 4 v = 1 ↔ v = 6 := by
  simp [licenceState]

theorem licence_omitted (k : Nat) (h : k < 4) : licenceState 0 k 6 = 2 := by
  unfold licenceState
  repeat' split
  all_goals omega

theorem licence_withhold (u k v b : Nat) (h : licenceState u k v ≠ 0) :
    licenceYen u k v b = none ∧ licencePoints u k v b = none ∧
    licenceMax u k v b = none ∧ licenceMonths u k v b = none := by
  simp [licenceYen,licencePoints,licenceMax,licenceMonths,licenceSelected,h]

theorem licence_no_points (u k v : Nat) :
    licencePoints u k v 0 = none ∧ licenceMonths u k v 0 = none := by
  simp [licencePoints,licenceMonths]

theorem licence_no_fee (u k v : Nat) : licenceYen u k v 2 = none := by
  simp [licenceYen]

theorem licence_forgot (v : Nat) (h : v < 5) :
    licenceYen 0 0 v 0 = some 3000 ∧ licenceMax 0 0 v 0 = some 20000 := by
  simp [licenceYen,licenceMax,licenceSelected,licence_scope,h]

theorem licence_absent (v : Nat) (h : v < 5) :
    licencePoints 0 2 v 2 = some 25 ∧ licenceMax 0 2 v 2 = some 500000 ∧
    licenceMonths 0 2 v 2 = some 36 := by
  simp [licencePoints,licenceMax,licenceMonths,licenceSelected,licence_scope,h]

theorem licence_condition (v : Nat) (h : v < 5) :
    licencePoints 0 1 v 1 = some 2 ∧ licenceMax 0 1 v 1 = some 50000 ∧
    licenceMonths 0 1 v 1 = some 3 := by
  simp [licencePoints,licenceMax,licenceMonths,licenceSelected,licence_scope,h]

theorem licence_limits (v : Nat) : 5000 ≤ licenceRate v ∧ licenceRate v ≤ 9000 := by
  unfold licenceRate
  repeat' split
  all_goals omega

theorem licence_vehicles (a b : Nat) (h : a ≤ b) : licenceRate b ≤ licenceRate a := by
  unfold licenceRate
  repeat' split
  all_goals omega

theorem licence_car_fee : licenceYen 0 1 1 1 = some 7000 := by decide

theorem licence_fees_differ (v : Nat) (h : v < 5) :
    licenceYen 0 3 v 0 ≠ licenceYen 0 3 v 1 := by
  simp [licenceYen,licenceSelected,licence_scope,h]
  have b := licence_limits v
  omega

theorem licence_compare (v b : Nat) (h : v < 5) (hb : b < 3) :
    licenceYen 0 3 v b = licenceYen 0 b v b ∧ licencePoints 0 3 v b = licencePoints 0 b v b ∧
    licenceMax 0 3 v b = licenceMax 0 b v b ∧ licenceMonths 0 3 v b = licenceMonths 0 b v b := by
  have hk : b < 4 := by omega
  simp [licenceYen,licencePoints,licenceMax,licenceMonths,licenceSelected,licence_scope,h,hb,hk]

theorem licence_three (u k v : Nat) :
    (licenceMax u k v 0 ≠ none ∧ licenceMax u k v 1 ≠ none ∧ licenceMax u k v 2 ≠ none) ↔
    (u = 0 ∧ k = 3 ∧ v < 5) := by
  simp [licenceMax,licenceSelected,licence_scope]
  omega

-- 雇止め。結論 0 ＝該当しない、1 ＝該当、2 ＝評価を保留。
-- p 事前の不更新明示（無・有・不明）、c 更新回数（3は3回以上、4は不明）、
-- y 継続勤務（1年未満・同じ・超える・不明）。同じ範囲を告示第3条でも使う。
def termGate (p c y : Nat) : Nat :=
  if p = 1 then 0
  else if c < 3 ∧ y ≤ 1 then 0
  else if p = 0 ∧ (c = 3 ∨ y = 2) then 1 else 2

def termCheck (p c y d : Nat) : Nat :=
  if termGate p c y = 1 then (if 30 ≤ d then 1 else 0) else termGate p c y

def termShort (p c y d : Nat) : Option Nat :=
  if termGate p c y = 1 then some (30 - d) else none

def termPart (p c y t : Nat) : Option Nat :=
  if termGate p c y = 1 then some (if t = 0 then 1 else 2) else none

-- 新設、短縮、維持等、当初から、変更内容不明。
def termCap (k : Nat) : Nat :=
  if k < 2 then 1 else if k < 4 then 0 else 2

def termExtend (a c y : Nat) : Nat :=
  if a = 1 then 0 else if a = 2 then 2
  else if c = 0 ∨ y ≤ 1 then 0
  else if c = 4 ∨ y = 3 then 2 else 1

-- a 申込みの時期、g 第19条1号・2号・両方・いずれでもない・未評価、
-- r 拒絶について条文の要件を満たす・該当しない・未評価。個別の法的評価は外部入力。
def termDeemed (a g r : Nat) : Nat :=
  if 2 ≤ a then 2 else if g = 3 then 0 else if g = 4 ∨ r = 2 then 2
  else if r = 1 then 0 else 1

theorem term_scope (p c y : Nat) :
    termGate p c y = 1 ↔ p = 0 ∧ (c = 3 ∨ y = 2) := by
  unfold termGate
  repeat' split
  all_goals omega

theorem term_excluded (p c y : Nat) :
    termGate p c y = 0 ↔ p = 1 ∨ (c < 3 ∧ y ≤ 1) := by
  unfold termGate
  repeat' split
  all_goals omega

theorem term_boundary (c : Nat) (h : c < 3) :
    termGate 0 c 1 = 0 ∧ termGate 0 c 2 = 1 := by
  simp [term_excluded,term_scope,h]

theorem term_unsure (c y : Nat) (h : c = 3 ∨ y = 2) :
    termGate 2 c y = 2 := by
  unfold termGate
  repeat' split
  all_goals omega

theorem term_thirty (p c y d : Nat) :
    termCheck p c y d = 1 ↔ termGate p c y = 1 ∧ 30 ≤ d := by
  unfold termCheck
  repeat' split
  all_goals omega

theorem term_difference (p c y d : Nat) :
    termShort p c y d = some 0 ↔ termCheck p c y d = 1 := by
  rw [term_thirty]
  by_cases hx : termGate p c y = 1 <;> simp [termShort,hx] <;> omega

theorem term_balance (p c y d : Nat) (h : termGate p c y = 1) (hd : d ≤ 30) :
    d + (termShort p c y d).getD 0 = 30 := by
  simp [termShort,h]
  omega

theorem term_gap_mono (p c y a b : Nat) (h : a ≤ b) :
    (termShort p c y b).getD 0 ≤ (termShort p c y a).getD 0 := by
  unfold termShort
  split <;> simp <;> omega

theorem term_part_scope (p c y t : Nat) :
    termPart p c y t ≠ none ↔ termGate p c y = 1 := by
  simp [termPart]

theorem term_before (p c y : Nat) (h : termGate p c y = 1) :
    termPart p c y 0 = some 1 ∧ termPart p c y 1 = some 2 := by
  simp [termPart,h]

theorem term_cap_reason (k : Nat) :
    termCap k = 1 ↔ k = 0 ∨ k = 1 := by
  unfold termCap
  repeat' split
  all_goals omega

theorem term_cap_same (k : Nat) :
    termCap k = 0 ↔ k = 2 ∨ k = 3 := by
  unfold termCap
  repeat' split
  all_goals omega

theorem term_cap_unknown (k : Nat) (h : 4 ≤ k) : termCap k = 2 := by
  unfold termCap
  repeat' split
  all_goals omega

theorem term_long_scope (a c y : Nat) (ha : a ≤ 2) (hc : c ≤ 4) (hy : y ≤ 3) :
    termExtend a c y = 1 ↔ a = 0 ∧ 1 ≤ c ∧ c ≤ 3 ∧ y = 2 := by
  unfold termExtend
  repeat' split
  all_goals omega

theorem term_long_initial (y : Nat) : termExtend 0 0 y = 0 := by
  simp [termExtend]

theorem term_long_year (c : Nat) : termExtend 0 c 1 = 0 := by
  simp [termExtend]

theorem term_long_other (c y : Nat) (hc : c ≤ 4) (hy : y ≤ 3) :
    termExtend 0 c y = 1 → termGate 0 c y = 1 := by
  rw [term_long_scope 0 c y (by decide) hc hy,term_scope]
  omega

theorem term_deemed_scope (a g r : Nat) (hg : g ≤ 4) (hr : r ≤ 2) :
    termDeemed a g r = 1 ↔ a < 2 ∧ g < 3 ∧ r = 0 := by
  unfold termDeemed
  repeat' split
  all_goals omega

theorem term_offer (a g r : Nat) (h : 2 ≤ a) : termDeemed a g r = 2 := by
  simp [termDeemed,h]

theorem term_two_routes (g r : Nat) : termDeemed 0 g r = termDeemed 1 g r := by
  simp [termDeemed]

theorem term_expectation (a r : Nat) :
    termDeemed a 0 r = termDeemed a 1 r ∧ termDeemed a 1 r = termDeemed a 2 r := by
  simp [termDeemed]

theorem term_refusal (a g : Nat) : termDeemed a g 2 ≠ 1 := by
  unfold termDeemed
  repeat' split
  all_goals omega

theorem term_neither (a r : Nat) (h : a < 2) : termDeemed a 3 r = 0 := by
  simp [termDeemed,Nat.not_le.mpr h]

theorem term_unsolved (a r : Nat) : termDeemed a 4 r = 2 := by
  simp [termDeemed]

-- 走行中の灯火。0 確認、1 対象外、2 自動車、3 けん引、4 被けん引、5 原付。
-- t は夜間・昼の暗所・昼の明所・不明・夜間の照明付きトンネル。
-- n は暗所の視界又は照明で前方が明瞭に見える距離。両者の不等号は同じではない。
def lampDistance (r : Nat) : Nat := if r = 0 then 50 else 200
def travelLights (t r n v : Nat) : Nat :=
  if t = 2 then 1 else if t = 3 ∨ t > 4 ∨ (r > 1 ∧ t ≠ 0) then 0
  else if (t = 1 ∧ lampDistance r < n) ∨ (t = 4 ∧ lampDistance r ≤ n) then 1
  else if v < 4 then 2 + v else 0

theorem lights_dark (r n : Nat) (hr : r ≤ 1) :
    travelLights 1 r n 0 = 2 ↔ n ≤ lampDistance r := by
  unfold travelLights
  repeat' first | split | omega
theorem lights_tunnel (r n : Nat) (hr : r ≤ 1) :
    travelLights 4 r n 0 = 1 ↔ lampDistance r ≤ n := by
  unfold travelLights
  repeat' first | split | omega
theorem lights_same_distance (r : Nat) (hr : r ≤ 1) :
    travelLights 1 r (lampDistance r) 0 = 2 ∧ travelLights 4 r (lampDistance r) 0 = 1 := by
  constructor
  · exact (lights_dark r _ hr).mpr (Nat.le_refl _)
  · exact (lights_tunnel r _ hr).mpr (Nat.le_refl _)
theorem lights_fast_range (n : Nat) :
    travelLights 1 0 n 0 = 1 ∧ travelLights 1 1 n 0 = 2 ↔ 50 < n ∧ n ≤ 200 := by
  simp [travelLights, lampDistance]
theorem lights_night_vehicle (r n v : Nat) (h : v < 4) : travelLights 0 r n v = 2 + v := by
  simp [travelLights,h]
theorem lights_day_clear (r n v : Nat) : travelLights 2 r n v = 1 := by
  simp [travelLights]
theorem lights_road_unknown (n v : Nat) : travelLights 1 2 n v = 0 ∧ travelLights 4 2 n v = 0 := by
  simp [travelLights]
theorem lights_bad_time (r n v : Nat) : travelLights 3 r n v = 0 := by
  simp [travelLights]

-- 夜間の対象自動車の駐停車。幅員はcm。道路は一般、高速等、不明。
-- 設備は消灯、点灯、適合駐車灯、不明。後方は例外なし、照明、器材、不明。
-- 0 確認、1 対象外又は例外、2 要点灯、3 点灯済み。
def stoppedLights (w r g a : Nat) : Nat :=
  if w < 550 then 1 else if r > 1 ∨ g > 2 then 0
  else if g = 2 then 1 else if g = 1 then 3
  else if r = 1 ∨ a = 0 then 2 else if a < 3 then 1 else 0

theorem stopped_width (w : Nat) : stoppedLights w 0 0 0 = 2 ↔ 550 ≤ w := by
  unfold stoppedLights
  repeat' first | split | omega
theorem stopped_narrow (w r g a : Nat) (h : w < 550) : stoppedLights w r g a = 1 := by
  simp [stoppedLights,h]
theorem stopped_motorway (w a : Nat) (h : 550 ≤ w) : stoppedLights w 1 0 a = 2 := by
  simp [stoppedLights, Nat.not_lt.mpr h]
theorem stopped_rear (w a : Nat) (h : 550 ≤ w) :
    stoppedLights w 0 0 a = 1 ↔ a = 1 ∨ a = 2 := by
  unfold stoppedLights
  repeat' first | split | omega
theorem stopped_lamp_signal (w r a : Nat) (h : 550 ≤ w) (hr : r ≤ 1) :
    stoppedLights w r 1 a = 3 ∧ stoppedLights w r 2 a = 1 := by
  simp [stoppedLights, Nat.not_lt.mpr h, Nat.not_lt.mpr hr]
theorem stopped_unknown (w r g a : Nat) (h : 550 ≤ w) (hr : 1 < r) :
    stoppedLights w r g a = 0 := by
  simp [stoppedLights, Nat.not_lt.mpr h, hr]
theorem stopped_only_need (w r g a : Nat) :
    stoppedLights w r g a = 2 ↔ 550 ≤ w ∧ g = 0 ∧ (r = 1 ∨ (r = 0 ∧ a = 0)) := by
  unfold stoppedLights
  repeat' first | split | omega

-- 夜間等の行き違い又は前車直後で妨げのおそれを評価。光度はカンデラ。
-- 0 確認、1 場面外、2 超えない、3 切替、4 減光又は下向き。
def beamAction (p k c : Nat) : Nat :=
  if p ≥ 4 then 0 else if p ≥ 2 then 1 else if k ≥ 4 then 0
  else if k = 3 then 4 else if c ≤ 10000 then 2 else if k = 0 then 3 else 4

theorem beam_switch (p k c : Nat) : beamAction p k c = 3 ↔ p < 2 ∧ k = 0 ∧ 10000 < c := by
  unfold beamAction
  repeat' first | split | omega
theorem beam_dip (p k c : Nat) : beamAction p k c = 4 ↔
    p < 2 ∧ (k = 3 ∨ ((k = 1 ∨ k = 2) ∧ 10000 < c)) := by
  unfold beamAction
  repeat' first | split | omega
theorem beam_equal (p k : Nat) (h : p < 2) (hk : k < 3) : beamAction p k 10000 = 2 := by
  unfold beamAction
  repeat' first | split | omega
theorem beam_trolley (p c : Nat) (h : p < 2) : beamAction p 3 c = 4 := by
  unfold beamAction
  repeat' first | split | omega
theorem beam_behind (k c : Nat) : beamAction 0 k c = beamAction 1 k c := by
  simp [beamAction]
theorem beam_safe (k c : Nat) : beamAction 2 k c = 1 ∧ beamAction 3 k c = 1 := by
  simp [beamAction]
theorem beam_need_info (p k c : Nat) : beamAction p k c = 0 ↔ 4 ≤ p ∨ (p < 2 ∧ 4 ≤ k) := by
  unfold beamAction
  repeat' first | split | omega

-- 路面は水たまり、ぬかるみ、その他、不明。対策の照会と事後の認定を分ける。
def splashAction (s t : Nat) : Nat :=
  if s = 2 then 1 else if s < 2 ∧ t < 2 then 2 else 0

theorem splash_required (s t : Nat) : splashAction s t = 2 ↔ s < 2 ∧ t < 2 := by
  unfold splashAction
  repeat' first | split | omega
theorem splash_other (t : Nat) : splashAction 2 t = 1 ∧ splashAction 3 t = 0 := by
  simp [splashAction]
theorem splash_after (s : Nat) (h : s < 2) : splashAction s 2 = 0 := by
  unfold splashAction
  repeat' first | split | omega
theorem splash_prevention (s : Nat) : splashAction s 0 = splashAction s 1 := by
  simp [splashAction]

-- 車両通行帯。0 は個別確認、1 はこの規定の対象外。現場の指定や例外の事実は入力とする。
-- 優先0・専用1・時間外2・不明3。普通等0・小特1・原付軽車両2・対象バス3・不明4。
-- 事情は通常、必要、やむを得ない、不明。交通は通常、混雑、接近、不明の順。
def busLaneAction (s v r f : Nat) : Nat :=
  if s = 2 then 1 else if s > 2 ∨ v ≥ 4 then 0
  else if v ≥ 2 ∨ (v = 1 ∧ s = 1) then 1
  else if r ≥ 3 then 0 else if r ≠ 0 then 2
  else if s = 1 ∨ f = 1 then 3
  else if f = 2 then 4 else if f = 0 then 5 else 0

theorem bus_lane_hours (v r f : Nat) : busLaneAction 2 v r f = 1 := by
  simp [busLaneAction]
theorem bus_lane_unknown (v r f : Nat) : busLaneAction 3 v r f = 0 := by
  simp [busLaneAction]
theorem bus_lane_only (f : Nat) : busLaneAction 1 0 0 f = 3 := by
  simp [busLaneAction]
theorem bus_lane_priority : busLaneAction 0 0 0 0 = 5 ∧ busLaneAction 0 0 0 1 = 3 ∧
    busLaneAction 0 0 0 2 = 4 ∧ busLaneAction 0 0 0 3 = 0 := by decide
theorem bus_lane_small (r f : Nat) : busLaneAction 1 1 r f = 1 ∧
    busLaneAction 0 1 r f = busLaneAction 0 0 r f := by
  simp [busLaneAction]
theorem bus_lane_exceptions (s r f : Nat) (h : s < 2) (hr : 1 ≤ r ∧ r ≤ 2) :
    busLaneAction s 0 r f = 2 := by
  unfold busLaneAction
  repeat' first | split | omega
theorem bus_lane_scope (s v r f : Nat) : busLaneAction s v r f = 4 ↔
    s = 0 ∧ v ≤ 1 ∧ r = 0 ∧ f = 2 := by
  unfold busLaneAction
  repeat' first | split | omega

-- 表示あり0、なし1、不明2。車種は自動車0、一般原付直進1・左右折2、軽車両等3、不明4。
-- t は小回り0・二段階1・不明2。例外の理由は通常0・緊急1・障害2・不明3。
-- 該当する指定と一致0、不一致1、原則の確認2、不明3。
def arrowLaneAction (s v t r d : Nat) : Nat :=
  if s = 1 then 1 else if s ≠ 0 ∨ v ≥ 4 then 0
  else if v = 3 ∨ (v = 2 ∧ t = 1) then 1
  else if (v = 2 ∧ t ≥ 2) ∨ r ≥ 3 then 0
  else if r > 0 then 2
  else if d = 0 then 3 else if d = 1 then 4 else if d = 2 then 5 else 0

theorem arrow_lane_unmarked (v t r d : Nat) : arrowLaneAction 1 v t r d = 1 := by
  simp [arrowLaneAction]
theorem arrow_lane_light (t r d : Nat) : arrowLaneAction 0 3 t r d = 1 := by
  simp [arrowLaneAction]
theorem arrow_lane_two (r d : Nat) : arrowLaneAction 0 2 1 r d = 1 := by
  simp [arrowLaneAction]
theorem arrow_lane_direct (t r d : Nat) :
    arrowLaneAction 0 1 t r d = arrowLaneAction 0 0 t r d ∧
    arrowLaneAction 0 2 0 r d = arrowLaneAction 0 0 t r d := by
  simp [arrowLaneAction]
theorem arrow_lane_obstacle (t d : Nat) : arrowLaneAction 0 0 t 1 d = 2 ∧
    arrowLaneAction 0 0 t 2 d = 2 := by simp [arrowLaneAction]
theorem arrow_lane_match (t : Nat) : arrowLaneAction 0 0 t 0 0 = 3 ∧
    arrowLaneAction 0 0 t 0 1 = 4 ∧ arrowLaneAction 0 0 t 0 3 = 0 := by simp [arrowLaneAction]
theorem arrow_lane_failure (s v t r d : Nat) : arrowLaneAction s v t r d = 4 ↔
    s = 0 ∧ (v ≤ 1 ∨ (v = 2 ∧ t = 0)) ∧ r = 0 ∧ d = 1 := by
  unfold arrowLaneAction
  repeat' first | split | omega

-- けん引車の範囲と重量。0 は確認、1 は重量外、2 は区間外、3～6 が特則の対象。
-- 道路は国道通常、国道指定、専用道指定区間、区間外、不明の順。
-- 事情は通常、最低速度未満の車の追越し、維持、緊急、やむを得ない、不明の順。
def trailerLane (unit kg road why : Nat) : Nat :=
  if unit ≠ 0 then 0 else if kg ≤ 750 then 1
  else if road = 3 then 2 else if road > 3 ∨ why ≥ 5 then 0
  else if why = 1 then 3 else if why ≥ 2 then 4
  else if road = 1 then 5 else 6

theorem trailer_lane_weight (kg r t : Nat) : trailerLane 0 kg r t = 1 ↔ kg ≤ 750 := by
  unfold trailerLane
  repeat' first | split | omega
theorem trailer_lane_edge : trailerLane 0 749 0 0 = 1 ∧ trailerLane 0 750 0 0 = 1 ∧
    trailerLane 0 751 0 0 = 6 := by decide
theorem trailer_lane_not_equipped (u kg r t : Nat) (h : u > 0) : trailerLane u kg r t = 0 := by
  simp [trailerLane, Nat.ne_of_gt h]
theorem trailer_lane_outside (kg t : Nat) (h : 750 < kg) : trailerLane 0 kg 3 t = 2 := by
  simp [trailerLane, Nat.not_le.mpr h]
theorem trailer_lane_only_right (u kg r t : Nat) : trailerLane u kg r t = 3 ↔
    u = 0 ∧ kg > 750 ∧ r ≤ 2 ∧ t = 1 := by
  unfold trailerLane
  repeat' first | split | omega
theorem trailer_lane_marked (u kg r t : Nat) : trailerLane u kg r t = 5 ↔
    u = 0 ∧ kg > 750 ∧ r = 1 ∧ t = 0 := by
  unfold trailerLane
  repeat' first | split | omega
theorem trailer_lane_first (u kg r t : Nat) : trailerLane u kg r t = 6 ↔
    u = 0 ∧ kg > 750 ∧ (r = 0 ∨ r = 2) ∧ t = 0 := by
  unfold trailerLane
  repeat' first | split | omega
theorem trailer_lane_exception (u kg r t : Nat) : trailerLane u kg r t = 4 ↔
    u = 0 ∧ kg > 750 ∧ r ≤ 2 ∧ 2 ≤ t ∧ t ≤ 4 := by
  unfold trailerLane
  repeat' first | split | omega

-- 免許が有効な通常の2件。b,aは前回直前・直後の確認済み無違反期間（経過した月数）。
-- 日付から月数への変換、停止・失効・講習などは含まない。0:加算 1:1年 2:軽微な違反。
def creditKind (b a p : Nat) : Nat :=
  if 12 ≤ a then 1 else if 24 ≤ b ∧ p ≤ 3 ∧ 3 ≤ a then 2 else 0

def creditSum (b a p q : Nat) : Nat :=
  q + (if creditKind b a p = 0 then p else 0)

theorem credit_year (b a p : Nat) : creditKind b a p = 1 ↔ 12 ≤ a := by
  unfold creditKind
  repeat' split
  all_goals omega

theorem credit_quarter (b a p : Nat) :
    creditKind b a p = 2 ↔ 24 ≤ b ∧ p ≤ 3 ∧ 3 ≤ a ∧ a < 12 := by
  unfold creditKind
  repeat' split
  all_goals omega

theorem credit_early (b a p q : Nat) (h : a < 3) : creditSum b a p q = q + p := by
  unfold creditSum creditKind
  repeat' split
  all_goals omega

theorem credit_heavy (b a p q : Nat) (h : 3 < p) (k : a < 12) :
    creditSum b a p q = q + p := by
  unfold creditSum creditKind
  repeat' split
  all_goals omega

theorem credit_one (b a p q : Nat) (h : 0 < p) :
    creditSum b a p q = q ↔ 12 ≤ a ∨ (24 ≤ b ∧ p ≤ 3 ∧ 3 ≤ a) := by
  unfold creditSum creditKind
  repeat' split
  all_goals omega

theorem credit_bound (b a p q : Nat) :
    q ≤ creditSum b a p q ∧ creditSum b a p q ≤ p + q := by
  unfold creditSum
  split <;> omega

theorem credit_no_return (b a a' p q : Nat) (h : a ≤ a') :
    creditSum b a' p q ≤ creditSum b a p q := by
  unfold creditSum creditKind
  repeat' split
  all_goals omega

theorem credit_older (b b' a p q : Nat) (h : b ≤ b') :
    creditSum b' a p q ≤ creditSum b a p q := by
  unfold creditSum creditKind
  repeat' split
  all_goals omega

theorem credit_new (b a p q inc : Nat) :
    creditSum b a p (q+inc) = creditSum b a p q + inc := by
  unfold creditSum
  omega

-- hは行政処分の前歴。累積点数通知書の表の2行。
def pointLetter (h p : Nat) : Nat :=
  if (h = 0 ∧ (p = 4 ∨ p = 5)) ∨ (h = 1 ∧ (p = 2 ∨ p = 3)) then 1 else 0

theorem point_letter_none (p : Nat) : pointLetter 0 p = 1 ↔ 4 ≤ p ∧ p ≤ 5 := by
  unfold pointLetter
  split <;> omega
theorem point_letter_once (p : Nat) : pointLetter 1 p = 1 ↔ 2 ≤ p ∧ p ≤ 3 := by
  unfold pointLetter
  split <;> omega
theorem point_letter_more (h p : Nat) (hs : 1 < h) : pointLetter h p = 0 := by
  unfold pointLetter
  split <;> omega
theorem point_letter_shift (p : Nat) : pointLetter 0 (p+2) = pointLetter 1 p := by
  unfold pointLetter
  repeat' split
  all_goals omega
theorem point_letter_disjoint (p : Nat) : pointLetter 0 p + pointLetter 1 p ≤ 1 := by
  unfold pointLetter
  repeat' split
  all_goals omega

-- 照会目的を現在1、記録2、両方3、無事故期間4と符号化。返納後・不明は0。
def pointDocKind (k : Nat) : Nat := if k < 4 then k + 1 else 0

theorem point_doc_held (k : Nat) : pointDocKind k = 0 ↔ 4 ≤ k := by
  unfold pointDocKind
  split <;> omega
theorem point_doc_separate (x y : Nat) (a : x < 4) (b : y < 4) :
    pointDocKind x = pointDocKind y ↔ x = y := by
  simp [pointDocKind, a, b]

-- 施行令別表第二・第六のうち22種別。k は下記の種別順、v は普通・大型・二輪・小特・一般原付・自転車。
-- u = 0 が通常の1件。金額・点数の 0 は参照しない場合の符号。違反の成立を仮定している。
def offenceAllowed (k v u : Nat) : Nat :=
  if u = 0 ∧ v < 6 ∧ k < 22 ∧ (k ≠ 6 ∨ v < 4) ∧ (k ≠ 19 ∨ v < 5) ∧ (k ≠ 20 ∨ v < 4) ∧ (k ≠ 21 ∨ v < 2) then 1 else 0

def offenceBand (k : Nat) : Nat :=
  if k = 4 then 12 -- 遮断踏切
  else if k = 1 ∨ k = 2 ∨ k = 13 then 7 -- 信号点滅、指定場所、路面電車
  else if k = 0 ∨ k = 3 ∨ k = 6 ∨ k = 9 ∨ k = 10 ∨ k = 16 ∨ k = 17 then 9
  else 6

def offenceCash (b v : Nat) : Nat :=
  if b = 12 then (if v = 0 then 12 else if v = 1 then 15 else if v = 2 then 9 else 7)
  else if b = 9 then (if v = 0 then 9 else if v = 1 then 12 else if v = 2 then 7 else 6)
  else if b = 7 then (if v = 0 then 7 else if v = 1 then 9 else if v = 2 then 6 else 5)
  else (if v = 0 ∨ v = 2 then 6 else if v = 1 then 7 else 5)

def offenceYen (k v u : Nat) : Nat :=
  if offenceAllowed k v u = 1 then offenceCash (offenceBand k) v * 1000 else 0
def offenceScore (k v u : Nat) : Nat :=
  if offenceAllowed k v u = 1 ∧ v ≠ 5 then (if offenceBand k = 6 then 1 else 2) else 0

theorem offence_scope (k v u : Nat) :
    offenceAllowed k v u = 1 ↔ u = 0 ∧ v < 6 ∧ k < 22 ∧ (k ≠ 6 ∨ v < 4) ∧ (k ≠ 19 ∨ v < 5) ∧ (k ≠ 20 ∨ v < 4) ∧ (k ≠ 21 ∨ v < 2) := by
  unfold offenceAllowed
  split <;> omega
theorem offence_held (k v u : Nat) (h : 0 < u) :
    offenceYen k v u = 0 ∧ offenceScore k v u = 0 := by
  simp [offenceScore, offenceYen, offenceAllowed, Nat.ne_of_gt h]
theorem offence_cash_bounds (b v : Nat) :
    5 ≤ offenceCash b v ∧ offenceCash b v ≤ 15 := by
  unfold offenceCash
  repeat' first | split | omega
theorem offence_iff (k v u : Nat) :
    0 < offenceYen k v u ↔ offenceAllowed k v u = 1 := by
  have h := offence_cash_bounds (offenceBand k) v
  unfold offenceYen
  split <;> omega
theorem offence_thousand (k v u : Nat) : offenceYen k v u % 1000 = 0 := by
  unfold offenceYen
  split <;> simp
theorem offence_score_scope (k v u : Nat) :
    0 < offenceScore k v u ↔ 0 < offenceYen k v u ∧ v ≠ 5 := by
  rw [offence_iff]
  unfold offenceScore
  repeat' first | split | omega
theorem offence_score_bound (k v u : Nat) : offenceScore k v u ≤ 2 := by
  unfold offenceScore
  repeat' first | split | omega
theorem offence_bike (k u : Nat) : offenceScore k 5 u = 0 := by
  simp [offenceScore]
theorem offence_express (v u : Nat) (h : v ≥ 4) :
    offenceYen 6 v u = 0 ∧ offenceScore 6 v u = 0 := by
  simp [offenceYen, offenceScore, offenceAllowed, Nat.not_lt.mpr h]
theorem offence_lights : ∀ v : Fin 6, offenceYen 0 v 0 > offenceYen 1 v 0 ∧
    offenceScore 0 v 0 = offenceScore 1 v 0 := by decide
theorem offence_gate : ∀ v : Fin 6, offenceYen 2 v 0 < offenceYen 3 v 0 ∧
    offenceYen 3 v 0 < offenceYen 4 v 0 := by decide
theorem offence_gap : ∀ v : Fin 4, offenceYen 5 v 0 < offenceYen 6 v 0 ∧
    offenceScore 5 v 0 + 1 = offenceScore 6 v 0 := by decide
theorem offence_signal (v u : Nat) :
    offenceYen 7 v u = offenceYen 8 v u ∧ offenceScore 7 v u = offenceScore 8 v u := by
  simp [offenceYen, offenceScore, offenceAllowed, offenceBand]
theorem offence_row_red : ∀ v : Fin 6,
    offenceYen 0 v 0 = ([9000,12000,7000,6000,6000,6000] : List Nat).getD v 0 ∧
    offenceScore 0 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_flash : ∀ v : Fin 6,
    offenceYen 1 v 0 = ([7000,9000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 1 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_sign : ∀ v : Fin 6,
    offenceYen 2 v 0 = ([7000,9000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 2 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_rail : ∀ v : Fin 6,
    offenceYen 3 v 0 = ([9000,12000,7000,6000,6000,6000] : List Nat).getD v 0 ∧
    offenceScore 3 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_gate : ∀ v : Fin 6,
    offenceYen 4 v 0 = ([12000,15000,9000,7000,7000,7000] : List Nat).getD v 0 ∧
    offenceScore 4 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_street : ∀ v : Fin 6,
    offenceYen 5 v 0 = ([6000,7000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 5 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide
theorem offence_row_express : ∀ v : Fin 6,
    offenceYen 6 v 0 = ([9000,12000,7000,6000,0,0] : List Nat).getD v 0 ∧
    offenceScore 6 v 0 = ([2,2,2,2,0,0] : List Nat).getD v 0 := by decide
theorem offence_row_omitted : ∀ v : Fin 6,
    offenceYen 7 v 0 = ([6000,7000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 7 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide
theorem offence_row_misused : ∀ v : Fin 6,
    offenceYen 8 v 0 = ([6000,7000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 8 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide
theorem offence_row_ped : ∀ v : Fin 6,
    offenceYen 9 v 0 = ([9000,12000,7000,6000,6000,6000] : List Nat).getD v 0 ∧
    offenceScore 9 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_pass : ∀ v : Fin 6,
    offenceYen 10 v 0 = ([9000,12000,7000,6000,6000,6000] : List Nat).getD v 0 ∧
    offenceScore 10 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_cut : ∀ v : Fin 6,
    offenceYen 11 v 0 = ([6000,7000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 11 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide
theorem offence_row_bus : ∀ v : Fin 6,
    offenceYen 12 v 0 = ([6000,7000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 12 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide
theorem offence_row_tram : ∀ v : Fin 6,
    offenceYen 13 v 0 = ([7000,9000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 13 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_give : ∀ v : Fin 6,
    offenceYen 14 v 0 = ([6000,7000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 14 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide
theorem offence_row_change : ∀ v : Fin 6,
    offenceYen 15 v 0 = ([6000,7000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 15 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide
theorem offence_row_safety : ∀ v : Fin 6,
    offenceYen 16 v 0 = ([9000,12000,7000,6000,6000,6000] : List Nat).getD v 0 ∧
    offenceScore 16 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_section : ∀ v : Fin 6,
    offenceYen 17 v 0 = ([9000,12000,7000,6000,6000,6000] : List Nat).getD v 0 ∧
    offenceScore 17 v 0 = ([2,2,2,2,2,0] : List Nat).getD v 0 := by decide
theorem offence_row_lane : ∀ v : Fin 6,
    offenceYen 18 v 0 = ([6000,7000,6000,5000,5000,5000] : List Nat).getD v 0 ∧
    offenceScore 18 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide

theorem offence_row_arrow : ∀ v : Fin 6,
    offenceYen 19 v 0 = ([6000,7000,6000,5000,5000,0] : List Nat).getD v 0 ∧
    offenceScore 19 v 0 = ([1,1,1,1,1,0] : List Nat).getD v 0 := by decide
theorem offence_row_priority : ∀ v : Fin 6,
    offenceYen 20 v 0 = ([6000,7000,6000,5000,0,0] : List Nat).getD v 0 ∧
    offenceScore 20 v 0 = ([1,1,1,1,0,0] : List Nat).getD v 0 := by decide
theorem offence_row_tow : ∀ v : Fin 6,
    offenceYen 21 v 0 = ([6000,7000,0,0,0,0] : List Nat).getD v 0 ∧
    offenceScore 21 v 0 = ([1,1,0,0,0,0] : List Nat).getD v 0 := by decide

-- 速度超過の表。道路 h は一般0・高速1、車種 v は順に普通・大型・二輪・小特・一般原付・自転車。
-- 値 0 は参照行なしの符号で、0円・0点を意味しない。単独の通常事案と整数 km/h を前提とする。
def speedDelta (limit actual : Nat) := actual - limit
def speedEdge (h : Nat) := if h = 0 then 30 else 40
def speedBand (h d : Nat) : Nat :=
  if d = 0 ∨ speedEdge h ≤ d then 0 else
  if d ≤ 14 then 1 else if d ≤ 19 then 2 else if d ≤ 24 then 3 else
  if d ≤ 29 then 4 else if d ≤ 34 then 5 else 6

def speedBase (h d : Nat) : Nat :=
  if d = 0 then 0 else if 50 ≤ d then 12 else if speedEdge h ≤ d then 6 else
  if 25 ≤ d then 3 else if 20 ≤ d then 2 else 1

def speedAllowed (h v : Nat) : Nat :=
  if (h = 0 ∧ v ≤ 5) ∨ (h = 1 ∧ v ≤ 3) then 1 else 0

def speedScore (h v d : Nat) : Nat :=
  if speedAllowed h v = 1 ∧ v ≠ 5 then speedBase h d else 0

-- 施行令別表第六の表を点数計算と分け、低い区分から千円単位で記す。
def speedThousands (b v : Nat) : Nat :=
  if b = 1 then (if v = 1 then 12 else if v = 0 then 9 else if v = 2 then 7 else 6)
  else if b = 2 then (if v = 1 then 15 else if v = 0 then 12 else if v = 2 then 9 else 7)
  else if b = 3 then (if v = 1 then 20 else if v = 0 then 15 else if v = 2 then 12 else 10)
  else if b = 4 then (if v = 1 then 25 else if v = 0 then 18 else if v = 2 then 15 else 12)
  else if b = 5 then (if v = 1 then 30 else if v = 0 then 25 else if v = 2 then 20 else 15)
  else if b = 6 then (if v = 1 then 40 else if v = 0 then 35 else if v = 2 then 30 else 20)
  else 0

def speedYen (h v d : Nat) : Nat :=
  if speedAllowed h v = 1 then 1000 * speedThousands (speedBand h d) v else 0

theorem velocity_zero (l a : Nat) : speedDelta l a = 0 ↔ a ≤ l := by
  unfold speedDelta
  omega
theorem velocity_recover (l a : Nat) (h : l ≤ a) : l + speedDelta l a = a := by
  unfold speedDelta
  omega
theorem velocity_shift (l a n : Nat) : speedDelta (l+n) (a+n) = speedDelta l a := by
  unfold speedDelta
  omega
theorem velocity_reverse (l m a : Nat) (r : l ≤ m) : speedDelta m a ≤ speedDelta l a := by
  unfold speedDelta
  omega
theorem velocity_scope (h v : Nat) : speedAllowed h v = 1 ↔ (h = 0 ∧ v ≤ 5) ∨ (h = 1 ∧ v ≤ 3) := by
  unfold speedAllowed
  repeat' first | split | omega
theorem velocity_restricted (v d : Nat) (hv : 4 ≤ v) : speedYen 1 v d = 0 ∧ speedScore 1 v d = 0 := by
  have h : speedAllowed 1 v = 0 := by unfold speedAllowed; repeat' first | split | omega
  simp [speedYen, speedScore, h]
theorem velocity_cycle (h d : Nat) : speedScore h 5 d = 0 := by
  simp [speedScore]
theorem velocity_band_range (h d : Nat) : speedBand h d ≤ 6 := by
  unfold speedBand
  repeat' first | split | omega
theorem velocity_band_iff (h d : Nat) : speedBand h d = 0 ↔ d = 0 ∨ speedEdge h ≤ d := by
  unfold speedBand
  repeat' first | split | omega
theorem velocity_thousands (h v d : Nat) : speedYen h v d % 1000 = 0 := by
  unfold speedYen
  repeat' first | split | omega
theorem velocity_cash_bounds (b v : Nat) (hb : 1 ≤ b ∧ b ≤ 6) :
    6 ≤ speedThousands b v ∧ speedThousands b v ≤ 40 := by
  unfold speedThousands
  repeat' first | split | omega
theorem velocity_cash_iff (h v d : Nat) :
    0 < speedYen h v d ↔ speedAllowed h v = 1 ∧ 0 < d ∧ d < speedEdge h := by
  have hi := velocity_band_range h d
  have hc := velocity_band_iff h d
  unfold speedYen
  by_cases ha : speedAllowed h v = 1
  · rw [ite_eq_left ha]
    by_cases hz : speedBand h d = 0
    · rw [hz]
      have ht : speedThousands 0 v = 0 := by simp [speedThousands]
      omega
    · have ht := velocity_cash_bounds (speedBand h d) v (by omega)
      omega
  · rw [ite_eq_right ha]
    omega
theorem velocity_regular_limit (v d : Nat) (h : 30 ≤ d) : speedYen 0 v d = 0 := by
  have hc := velocity_cash_iff 0 v d
  simp [speedEdge] at hc
  omega
theorem velocity_high_limit (v d : Nat) (h : 40 ≤ d) : speedYen 1 v d = 0 := by
  have hc := velocity_cash_iff 1 v d
  simp [speedEdge] at hc
  omega
theorem velocity_points_monotone (h a b : Nat) (hab : a ≤ b) :
    speedBase h a ≤ speedBase h b := by
  unfold speedBase
  repeat' first | split | omega
theorem velocity_top (h d : Nat) : speedBase h d = 12 ↔ 50 ≤ d := by
  unfold speedBase
  repeat' first | split | omega
theorem velocity_six (h d : Nat) : speedBase h d = 6 ↔ speedEdge h ≤ d ∧ d < 50 := by
  unfold speedBase speedEdge
  repeat' first | split | omega
theorem velocity_three (h d : Nat) : speedBase h d = 3 ↔ 25 ≤ d ∧ d < speedEdge h := by
  unfold speedBase speedEdge
  repeat' first | split | omega
theorem velocity_two (h d : Nat) : speedBase h d = 2 ↔ 20 ≤ d ∧ d < 25 := by
  unfold speedBase speedEdge
  repeat' first | split | omega
theorem velocity_one (h d : Nat) : speedBase h d = 1 ↔ 0 < d ∧ d < 20 := by
  unfold speedBase speedEdge
  repeat' first | split | omega
theorem velocity_different (d : Nat) : speedBase 0 d ≠ speedBase 1 d ↔ 30 ≤ d ∧ d < 40 := by
  unfold speedBase speedEdge
  repeat' first | split | omega
theorem velocity_fourteen : speedYen 0 0 14 = 9000 ∧ speedYen 0 0 15 = 12000 ∧
    speedScore 0 0 14 = 1 ∧ speedScore 0 0 15 = 1 := by decide
theorem velocity_thirty : speedYen 0 0 30 = 0 ∧ speedScore 0 0 30 = 6 ∧
    speedYen 1 0 30 = 25000 ∧ speedScore 1 0 30 = 3 := by decide
theorem velocity_thirtyfive : speedYen 1 0 34 = 25000 ∧ speedYen 1 0 35 = 35000 ∧
    speedScore 1 0 34 = 3 ∧ speedScore 1 0 35 = 3 := by decide
theorem velocity_pair : speedYen 0 0 (speedDelta 50 68) = 12000 ∧
    speedScore 0 0 (speedDelta 50 68) = 1 := by decide

-- 車間距離、乗降、割込みと追い付かれた車。0 は常に個別確認。
-- 同じ進路の直後は 1、別の進路は 2。
def gapRelation (a : Nat) : Nat := if a < 2 then a + 1 else 0

-- 高速道路、教則73頁。路面 0 乾燥 1 雨でぬれた、タイヤ 0 新品 1 摩耗。
-- 単位は速度 v が km/h、出力が参考値 m。最低距離や違反の判定ではない。
def gapDry (v : Nat) : Nat := if v = 80 then 80 else if v = 100 then 100 else 0
def gapRef (v s t : Nat) : Nat :=
  if s = 0 ∧ t = 0 then gapDry v else if s = 1 ∧ t = 1 then 2 * gapDry v else 0

-- 路面電車。a=0 乗降のため停車。z,p は 0 あり、1 なし、2 不明。d は cm。
-- 結果 1 は後方での停止、2 は左を徐行して通過できる例外。
def tramDuty (a z p d : Nat) : Nat :=
  if a ≠ 0 then 0
  else if z = 0 then 2
  else if z ≠ 1 ∨ 1 < p then 0
  else if p = 1 ∧ 150 ≤ d then 2 else 1

-- 乗合自動車。p=0 乗降後の後方、s は 0 方向指示器 1 手 2 合図なし。
-- a=0 急操作不要、1 急な速度変更、2 急な方向変更。1 妨げ禁止、2 例外、3 合図なし。
def busStartDuty (p s a : Nat) : Nat :=
  if p ≠ 0 ∨ 2 < s then 0
  else if s = 2 then 3
  else if a = 0 then 1 else if a ≤ 2 then 2 else 0

-- 法32条。原因は法令、警察官、危険回避の順、状態は本体、列の順。
-- 1 割込み、2 前を横切る、3 並ぶだけ。
def queueDuty (c s a : Nat) : Nat :=
  if c ≤ 2 ∧ s ≤ 1 ∧ a ≤ 2 then a + 1 else 0

-- m は 0 相手の法定最高速度が高い、1 同じか低い、2 不明。
-- s は 0 遅い速度を続ける、1 続けない、2 不明。出力 1 加速禁止 2 速度要件なし。
def caughtSpeed (m s : Nat) : Nat :=
  if m = 0 ∨ s = 0 then 1 else if m = 1 ∧ s = 1 then 2 else 0
-- b=0 通行帯あり、r=0 余地が十分。1 左に寄って譲る、2 通行帯、3 余地、4 速度要件なし。
def caughtLeft (b r m s : Nat) : Nat :=
  if b = 0 then 2 else if b ≠ 1 then 0
  else if r = 0 then 3 else if r ≠ 1 then 0
  else if caughtSpeed m s = 2 then 4 else caughtSpeed m s

theorem gap_relation_direct (a : Nat) : gapRelation a = 1 ↔ a = 0 := by
  unfold gapRelation
  repeat' first | split | omega
theorem gap_relation_other (a : Nat) (ha : 2 ≤ a) : gapRelation 1 = 2 ∧ gapRelation a = 0 := by
  simp [gapRelation, Nat.not_lt.mpr ha]
theorem gap_no_interpolation (v s t : Nat) (h : v ≠ 80) (h' : v ≠ 100) : gapRef v s t = 0 := by
  simp [gapRef, gapDry, h, h']
theorem gap_conditions (v s t : Nat) : 0 < gapRef v s t ↔
    (v = 80 ∨ v = 100) ∧ (s = 0 ∧ t = 0 ∨ s = 1 ∧ t = 1) := by
  unfold gapRef gapDry
  repeat' first | split | omega
theorem gap_mixed (v s t : Nat) (h : s ≠ t) : gapRef v s t = 0 := by
  unfold gapRef
  repeat' first | split | omega
theorem gap_dry_examples : gapRef 80 0 0 = 80 ∧ gapRef 100 0 0 = 100 := by decide
theorem gap_rain_examples : gapRef 80 1 1 = 160 ∧ gapRef 100 1 1 = 200 := by decide
theorem gap_rain_double (v : Nat) : gapRef v 1 1 = gapRef v 0 0 + gapRef v 0 0 := by
  simp [gapRef, Nat.two_mul]
theorem gap_undecided (v s t : Nat) (h : 1 < s ∨ 1 < t) : gapRef v s t = 0 := by
  unfold gapRef
  repeat' first | split | omega
theorem tram_purpose (a z p d : Nat) (h : a ≠ 0) : tramDuty a z p d = 0 := by simp [tramDuty, h]
theorem tram_zone (p d : Nat) : tramDuty 0 0 p d = 2 := by simp [tramDuty]
theorem tram_people (d : Nat) : tramDuty 0 1 0 d = 1 := by simp [tramDuty]
theorem tram_equal : tramDuty 0 1 1 149 = 1 ∧ tramDuty 0 1 1 150 = 2 ∧ tramDuty 0 1 1 151 = 2 := by decide
theorem tram_slow_iff (a z p d : Nat) : tramDuty a z p d = 2 ↔
    a = 0 ∧ (z = 0 ∨ z = 1 ∧ p = 1 ∧ 150 ≤ d) := by
  unfold tramDuty
  repeat' first | split | omega
theorem tram_stop_iff (a z p d : Nat) : tramDuty a z p d = 1 ↔
    a = 0 ∧ z = 1 ∧ (p = 0 ∨ p = 1 ∧ d < 150) := by
  unfold tramDuty
  repeat' first | split | omega
theorem tram_unknown_zone (z p d : Nat) (h : 1 < z) : tramDuty 0 z p d = 0 := by
  unfold tramDuty
  repeat' first | split | omega
theorem tram_unknown_people (p d : Nat) (h : 1 < p) : tramDuty 0 1 p d = 0 := by simp [tramDuty, h]
theorem tram_monotone (a z p d k : Nat) (h : tramDuty a z p d = 2) : tramDuty a z p (d+k) = 2 := by
  rw [tram_slow_iff] at *
  omega
theorem bus_position (p s a : Nat) (h : 0 < p) : busStartDuty p s a = 0 := by
  simp [busStartDuty, Nat.ne_of_gt h]
theorem bus_signal_equal (p a : Nat) : busStartDuty p 0 a = busStartDuty p 1 a := by simp [busStartDuty]
theorem bus_no_signal (a : Nat) : busStartDuty 0 2 a = 3 := by simp [busStartDuty]
theorem bus_protect_iff (p s a : Nat) : busStartDuty p s a = 1 ↔ p = 0 ∧ s < 2 ∧ a = 0 := by
  unfold busStartDuty
  repeat' first | split | omega
theorem bus_abrupt_iff (p s a : Nat) : busStartDuty p s a = 2 ↔ p = 0 ∧ s < 2 ∧ (a = 1 ∨ a = 2) := by
  unfold busStartDuty
  repeat' first | split | omega
theorem bus_abrupt_equal (p s : Nat) : busStartDuty p s 1 = busStartDuty p s 2 := by simp [busStartDuty]
theorem bus_abrupt_hold (s a : Nat) (ha : 2 < a) (hs : s < 2) : busStartDuty 0 s a = 0 := by
  unfold busStartDuty
  repeat' first | split | omega
theorem queue_prohibit (c s a : Nat) : queueDuty c s a = 1 ∨ queueDuty c s a = 2 ↔
    c ≤ 2 ∧ s ≤ 1 ∧ a ≤ 1 := by
  unfold queueDuty
  repeat' first | split | omega
theorem queue_line (c a : Nat) : queueDuty c 0 a = queueDuty c 1 a := by simp [queueDuty]
theorem queue_causes (c s a : Nat) (h : c ≤ 2) : queueDuty c s a = queueDuty 0 s a := by simp [queueDuty, h]
theorem queue_unknown (c s a : Nat) (h : 2 < c) : queueDuty c s a = 0 := by simp [queueDuty, Nat.not_le.mpr h]
theorem queue_side (c s : Nat) (hc : c ≤ 2) (hs : s ≤ 1) : queueDuty c s 2 = 3 := by simp [queueDuty, hc, hs]
theorem queue_hold (c s a : Nat) (h : 1 < s ∨ 2 < a) : queueDuty c s a = 0 := by
  unfold queueDuty
  repeat' first | split | omega
theorem caught_higher (s : Nat) : caughtSpeed 0 s = 1 := by simp [caughtSpeed]
theorem caught_slower (m : Nat) : caughtSpeed m 0 = 1 := by simp [caughtSpeed]
theorem caught_due (m s : Nat) : caughtSpeed m s = 1 ↔ m = 0 ∨ s = 0 := by
  unfold caughtSpeed
  repeat' first | split | omega
theorem caught_out (m s : Nat) : caughtSpeed m s = 2 ↔ m = 1 ∧ s = 1 := by
  unfold caughtSpeed
  repeat' first | split | omega
theorem caught_hold (m s : Nat) : caughtSpeed m s = 0 ↔
    0 < m ∧ 0 < s ∧ (1 < m ∨ 1 < s) := by
  unfold caughtSpeed
  repeat' first | split | omega
theorem caught_bands (r m s : Nat) : caughtLeft 0 r m s = 2 := by simp [caughtLeft]
theorem caught_room (m s : Nat) : caughtLeft 1 0 m s = 3 := by simp [caughtLeft]
theorem caught_left_iff (b r m s : Nat) : caughtLeft b r m s = 1 ↔
    b = 1 ∧ r = 1 ∧ (m = 0 ∨ s = 0) := by
  unfold caughtLeft caughtSpeed
  repeat' first | split | omega
theorem caught_both (b r m s : Nat) (h : caughtLeft b r m s = 1) : caughtSpeed m s = 1 := by
  exact (caught_due m s).mpr ((caught_left_iff b r m s).mp h).2.2
theorem caught_separate : caughtSpeed 0 1 = 1 ∧ caughtLeft 0 1 0 1 ≠ 1 := by decide
theorem caught_left_speed (b r m s : Nat) : caughtLeft b r m s = 4 ↔
    b = 1 ∧ r = 1 ∧ m = 1 ∧ s = 1 := by
  unfold caughtLeft caughtSpeed
  repeat' first | split | omega
theorem caught_road_unknown (b r m s : Nat) (h : 1 < b ∨ (b = 1 ∧ 1 < r)) :
    caughtLeft b r m s = 0 := by
  unfold caughtLeft
  repeat' first | split | omega
theorem caught_left_unknown_max (b r : Nat) : caughtLeft b r 2 0 = 1 ↔ b = 1 ∧ r = 1 := by
  simp [caught_left_iff]

-- 道路交通法の追越し。距離・幅員は cm。0 の結果は個別確認を表す。
-- 法2条の動作 0 進路を変えて前に出る、1 変えず前に出る、2 並ぶだけ。
def passingAction (a : Nat) : Nat := if a < 3 then a+1 else 0

-- 場所 p は交差点・踏切・横断歩道等・トンネル・標識等・曲がり角・上りの頂上・急な下りの順。
-- 相手 t は自動車等、小型・軽車両、不明。e は交差点の優先道路の根拠かトンネルの通行帯。
-- p+1 は当該場所で禁止。9 は車種の除外、10 は距離外、11 は優先道路、12 は通行帯あり。
def passingPlace (p t d e : Nat) : Nat :=
  if 8 ≤ p ∨ 2 ≤ t then 0
  else if t = 1 then 9
  else if p ≤ 2 then
    if 3000 < d then 10
    else if p = 0 then
      if e ≤ 1 then 11 else if e = 2 then 1 else 0
    else p+1
  else if p = 3 then
    if e = 0 then 12 else if e = 1 then 4 else 0
  else p+1

-- 左側部分の幅員 w。m は禁止・禁止なし、v は見える・見えない、r は妨げなし・おそれあり。
-- 1〜4 は順に標示等、幅員、見通し、妨害。5 は法17条5項4号の条件に限った該当。
def passingCentre (m w v r : Nat) : Nat :=
  if m = 0 then 1 else if m ≠ 1 then 0
  else if 600 ≤ w then 2
  else if v = 1 then 3 else if v ≠ 0 then 0
  else if r = 1 then 4 else if r = 0 then 5 else 0

-- 他車・右折で寄った後・寄ろうとする前・路面電車・左端の軌道。結果は右、左、例外。
def passingSide (p : Nat) : Nat :=
  if p = 0 then 1 else if p = 1 ∨ p = 3 then 2 else if p = 4 then 3 else 0

-- 二重追越しは前車が追い越す相手で分類。開始禁止・相手が対象外・前車が追越しをしない。
def passingDouble (t : Nat) : Nat :=
  if t < 2 then 1 else if t < 4 then 2 else if t = 4 then 3 else 0

-- b は2本・3本以上・別指定など、a は追越し開始・終了・通常走行、s は低速による妨害。
-- 結果は直近右、左、低速のため左、最も右以外の順。
def passingBand (b a s : Nat) : Nat :=
  if b ≥ 2 ∨ a ≥ 3 then 0 else if a = 0 then 1
  else if b = 0 then 2 else if s = 0 then 3 else if s = 1 then 4 else 0

theorem passing_action_exact (a : Nat) : passingAction a = 1 ↔ a = 0 := by
  unfold passingAction
  split <;> omega
theorem passing_action_distinct : passingAction 1 = 2 ∧ passingAction 2 = 3 := by decide
theorem passing_action_hold (a : Nat) : passingAction a = 0 ↔ 3 ≤ a := by
  unfold passingAction
  split <;> omega

theorem passing_place_unknown (p t d e : Nat) (h : 8 ≤ p ∨ 2 ≤ t) :
    passingPlace p t d e = 0 := by simp [passingPlace, h]
theorem passing_place_small (p d e : Nat) (h : p < 8) :
    passingPlace p 1 d e = 9 := by simp [passingPlace, Nat.not_le.mpr h]
theorem passing_small_exact (p t d e : Nat) :
    passingPlace p t d e = 9 ↔ p < 8 ∧ t = 1 := by
  unfold passingPlace
  repeat' first | split | omega
theorem passing_far_exact (p t d e : Nat) :
    passingPlace p t d e = 10 ↔ p ≤ 2 ∧ t = 0 ∧ 3000 < d := by
  unfold passingPlace
  repeat' first | split | omega
theorem passing_junction_exact (d : Nat) :
    passingPlace 0 0 d 2 = 1 ↔ d ≤ 3000 := by
  simp [passingPlace]
theorem passing_priority_exact (p t d e : Nat) :
    passingPlace p t d e = 11 ↔ p = 0 ∧ t = 0 ∧ d ≤ 3000 ∧ e ≤ 1 := by
  unfold passingPlace
  repeat' first | split | omega
theorem passing_junction_hold (d e : Nat) (h : d ≤ 3000) (k : e ≥ 3) :
    passingPlace 0 0 d e = 0 := by
  unfold passingPlace
  repeat' first | split | omega
theorem passing_rail_exact (d e : Nat) :
    passingPlace 1 0 d e = 2 ↔ d ≤ 3000 := by simp [passingPlace]
theorem passing_cross_exact (d e : Nat) :
    passingPlace 2 0 d e = 3 ↔ d ≤ 3000 := by simp [passingPlace]
theorem passing_sites_separate (j c e : Nat) (h : j ≤ 3000) (k : c ≤ 3000) (u : e ≤ 1) :
    passingPlace 0 0 j e = 11 ∧ passingPlace 2 0 c e = 3 := by
  exact ⟨(passing_priority_exact ..).mpr (by omega), (passing_cross_exact ..).mpr k⟩
theorem passing_nearer (p d d' e : Nat) (h : d' ≤ d)
    (a : 1 ≤ passingPlace p 0 d e) (b : passingPlace p 0 d e ≤ 8) :
    passingPlace p 0 d' e = passingPlace p 0 d e := by
  by_cases k : d ≤ 3000
  · simp [passingPlace, Nat.not_lt.mpr k, Nat.not_lt.mpr (Nat.le_trans h k)]
  · have m : 2 < p := by
      have y := (passing_far_exact p 0 d e)
      omega
    simp [passingPlace, Nat.not_le.mpr m]
theorem passing_tunnel_exact (d e : Nat) :
    passingPlace 3 0 d e = 4 ↔ e = 1 := by
  unfold passingPlace
  repeat' first | split | omega
theorem passing_tunnel_bands (d : Nat) :
    passingPlace 3 0 d 0 = 12 ∧ passingPlace 3 0 d 2 = 0 := by simp [passingPlace]
theorem passing_fixed_sites (p d e : Nat) (h : 4 ≤ p) (k : p < 8) :
    passingPlace p 0 d e = p+1 := by
  unfold passingPlace
  repeat' first | split | omega
theorem passing_place_range (p t d e : Nat) : passingPlace p t d e ≤ 12 := by
  unfold passingPlace
  repeat' first | split | omega

theorem passing_centre_mark (w v r : Nat) : passingCentre 0 w v r = 1 := by rfl
theorem passing_centre_unknown (m w v r : Nat) (h : 2 ≤ m) :
    passingCentre m w v r = 0 := by
  unfold passingCentre
  repeat' first | split | omega
theorem passing_centre_width (w v r : Nat) :
    passingCentre 1 w v r = 2 ↔ 600 ≤ w := by
  unfold passingCentre
  repeat' first | split | omega
theorem passing_centre_hidden (w r : Nat) (h : w < 600) :
    passingCentre 1 w 1 r = 3 := by simp [passingCentre, Nat.not_le.mpr h]
theorem passing_centre_risk (w : Nat) (h : w < 600) :
    passingCentre 1 w 0 1 = 4 := by simp [passingCentre, Nat.not_le.mpr h]
theorem passing_centre_exact (m w v r : Nat) :
    passingCentre m w v r = 5 ↔ m = 1 ∧ w < 600 ∧ v = 0 ∧ r = 0 := by
  unfold passingCentre
  repeat' first | split | omega
theorem passing_centre_review (w : Nat) (h : w < 600) :
    passingCentre 1 w 2 0 = 0 ∧ passingCentre 1 w 0 2 = 0 := by
  simp [passingCentre, Nat.not_le.mpr h]
theorem passing_centre_edge : passingCentre 1 599 0 0 = 5 ∧ passingCentre 1 600 0 0 = 2 := by decide

theorem passing_right_exact (p : Nat) : passingSide p = 1 ↔ p = 0 := by
  unfold passingSide
  repeat' first | split | omega
theorem passing_left_exact (p : Nat) : passingSide p = 2 ↔ p = 1 ∨ p = 3 := by
  unfold passingSide
  repeat' first | split | omega
theorem passing_side_unknown (p : Nat) : passingSide p = 0 ↔ p = 2 ∨ 5 ≤ p := by
  unfold passingSide
  repeat' first | split | omega
theorem passing_tram_edge (p : Nat) : passingSide p = 3 ↔ p = 4 := by
  unfold passingSide
  repeat' first | split | omega

theorem passing_double_exact (t : Nat) : passingDouble t = 1 ↔ t ≤ 1 := by
  unfold passingDouble
  repeat' first | split | omega
theorem passing_double_type (t : Nat) : passingDouble t = 2 ↔ t = 2 ∨ t = 3 := by
  unfold passingDouble
  repeat' first | split | omega
theorem passing_double_other : passingDouble 4 = 3 ∧ passingDouble 5 = 0 := by decide

theorem passing_band_next (b a s : Nat) :
    passingBand b a s = 1 ↔ b ≤ 1 ∧ a = 0 := by
  unfold passingBand
  repeat' first | split | omega
theorem passing_band_left (a s : Nat) : passingBand 0 a s = 2 ↔ a = 1 ∨ a = 2 := by
  unfold passingBand
  repeat' first | split | omega
theorem passing_band_slow (b a s : Nat) :
    passingBand b a s = 3 ↔ b = 1 ∧ (a = 1 ∨ a = 2) ∧ s = 0 := by
  unfold passingBand
  repeat' first | split | omega
theorem passing_band_except (b a s : Nat) :
    passingBand b a s = 4 ↔ b = 1 ∧ (a = 1 ∨ a = 2) ∧ s = 1 := by
  unfold passingBand
  repeat' first | split | omega
theorem passing_band_hold (b a s : Nat) (h : 2 ≤ b ∨ 3 ≤ a) :
    passingBand b a s = 0 := by
  unfold passingBand
  repeat' first | split | omega
theorem passing_band_return (b s : Nat) : passingBand b 1 s = passingBand b 2 s := by
  simp [passingBand]

end JapanLaw
