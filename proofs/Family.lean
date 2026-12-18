import JapanLaw
open JapanLaw

/- The user has already checked the aggregate tax value, the presence of a spouse
   and one or more children. No inference from the gross value of a property. -/
namespace Family
set_option autoImplicit false

def count (spouse : Bool) (children : Nat) := if spouse then children + 1 else children

def base (net heirs : Nat) := net - allowance heirs

def total (net : Nat) (spouse : Bool) (children : Nat) : Nat :=
  let amount := base net (count spouse children)
  if spouse then quickEstate (amount / 2000) + children * quickEstate (amount / (2000 * children))
  else children * quickEstate (amount / (1000 * children))

theorem zero_at_or_below (net heirs : Nat) : base net heirs = 0 ↔ net ≤ allowance heirs := by
  unfold base
  omega

theorem no_double_deduction (net heirs : Nat) (h : allowance heirs ≤ net) :
    base net heirs + allowance heirs = net := by
  unfold base
  omega

theorem extra_heir (net heirs : Nat) :
    base net (heirs + 1) = base net heirs - 6000000 := by
  unfold base allowance
  omega

theorem base_monotone (low high heirs : Nat) (h : low ≤ high) :
    base low heirs ≤ base high heirs := by
  unfold base
  omega

theorem below_exemption (net : Nat) (s : Bool) (n : Nat) (h : net ≤ allowance (count s n)) :
    total net s n = 0 := by
  have hz := (zero_at_or_below net (count s n)).mpr h
  simp [total, hz, quickEstate]

theorem nta_4155 :
    base 200000000 (count true 2) = 152000000 ∧ total 200000000 true 2 = 27000000 := by
  decide

def emit (s : Bool) (n net : Nat) : IO Unit := do
  let heirs := count s n
  IO.println (String.intercalate "," ([if s then 1 else 0, n, net, allowance heirs, base net heirs,
    total net s n].map toString))

def samples : IO Unit := do
  for s in [true, false] do
    for n in [1:100] do
      let deduction := allowance (count s n)
      for net in [0, deduction - 1000, deduction, deduction + 1000,
          100000000, 200000000, 1000000000000] do emit s n net
      for threshold in [10000, 30000, 50000, 100000, 200000, 300000, 600000] do
        let targets := if s then [2, 2*n] else [n]
        for scale in targets do
          for delta in [0:5] do
            let net := deduction + (scale * threshold + delta - 2) * 1000
            emit s n net

end Family
