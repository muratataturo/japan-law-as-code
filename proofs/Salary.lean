import JapanLaw
open JapanLaw

/- Independent arithmetic model for the single-earner 2026 illustration.
   Scope, place, source texts and the interpretation of facts are assumptions.
   Values are natural numbers in yen (JapanLaw.income alone takes thousands). -/
namespace Salary
set_option autoImplicit false

def earned (g : Nat) : Nat :=
  if g ≤ 740999 then 0
  else if g ≤ 2190999 then g - 740000
  else if g ≤ 2192999 then 1451000
  else if g ≤ 2195999 then 1453000
  else if g ≤ 2199999 then 1456000
  else if g ≤ 3599999 then g / 4000 * 4000 * 7 / 10 - 80000
  else if g ≤ 6599999 then g / 4000 * 4000 * 8 / 10 - 440000
  else if g ≤ 8499999 then g * 90 / 100 - 1100000
  else g - 1950000

theorem earned_le_gross (g : Nat) : earned g ≤ g := by
  unfold earned
  repeat' split
  all_goals omega

def basic (e : Nat) : Nat :=
  if e > 25000000 then 0
  else if e > 24500000 then 160000
  else if e > 24000000 then 320000
  else if e > 23500000 then 480000
  else if e > 6550000 then 620000
  else if e > 4890000 then 670000
  else 1040000

def localBasic (e : Nat) : Nat :=
  if e > 25000000 then 0
  else if e > 24500000 then 150000
  else if e > 24000000 then 290000
  else 430000

theorem no_basic_above_cap (e : Nat) (h : e > 25000000) :
    basic e = 0 ∧ localBasic e = 0 := by
  simp [basic, localBasic, h]

def thousands (e s : Nat) := (e - (basic e + s)) / 1000
def national (e s : Nat) := income (thousands e s)
def levy (tax : Nat) := 21 * tax / 1000

theorem levy_floor (i : Nat) : levy i * 1000 ≤ 21 * i ∧ 21 * i < (levy i + 1) * 1000 := by
  unfold levy
  omega

theorem more_insurance (e s t : Nat) (h : s ≤ t) :
    national e t + levy (national e t) ≤ national e s + levy (national e s) := by
  have hm : national e t ≤ national e s := by
    apply income_monotone
    unfold thousands
    omega
  unfold levy
  omega

-- For the Taito illustration only. The adjustment near the exemption threshold
-- is outside the model. Emit a separate flag, never treat a hold as an exemption.
def taito (e s : Nat) : List Nat :=
  if e ≤ 450000 then [1,0,0,0] else
  let k := (e - (localBasic e + s)) / 1000
  let a := if e > 25000000 then 0 else min k 50
  let w := 60*k - 30*a
  let m := 40*k - 20*a
  if 450000 + w + m > e then [0,0,0,0]
  else [1, (w/100)*100 + 3000, (m/100)*100 + 1000, 1000]

theorem no_local_on_exempt (e s : Nat) (h : e ≤ 450000) : taito e s = [1,0,0,0] := by
  simp [taito, h]

theorem example_gross_50m :
    earned 50000000 = 48050000 ∧ national (earned 50000000) 1500000 = 16151500 ∧
    levy 16151500 = 339181 ∧ taito (earned 50000000) 1500000 = [1,2796000,1863000,1000] := by
  decide

def emit (g s : Nat) : IO Unit := do
  let e := earned g
  let n := quickIncome (thousands e s)
  IO.println (String.intercalate "," (([g,s,e,basic e,thousands e s,n,levy n] ++ taito e s).map toString))

def samples : IO Unit := do
  for i in [0:10001] do
    let g := 10000*i
    for s in [0, g / 7, min g 1500000] do emit g s
  for boundary in [741000,1190000,1191111,1200000,1780000,2191000,2193000,2196000,
      2200000,3600000,6600000,6666667,8500000,20000000,25450000,25950000,26450000,
      26950000,41950000,50000000,330000000] do
    for diff in [0:17] do
      let g := boundary - 8 + diff
      if g ≤ 330000000 then
        for s in [0,1,999,1000,min g 500000,g] do emit g s

end Salary

def main : IO Unit := Salary.samples
