// Convert kg CO₂ saved into relatable, motivating equivalences.
// Sources: ~0.005 kg CO₂ per smartphone charge; a mature tree absorbs
// ~21 kg CO₂/year ≈ 1.75 kg/month.

const KG_PER_PHONE_CHARGE = 0.005
const KG_PER_TREE_MONTH = 1.75

export function co2Equivalence(kg: number): string {
  if (kg <= 0) return '0 g CO₂ saved yet — log a green trip to start!'

  if (kg < 2) {
    const charges = Math.round(kg / KG_PER_PHONE_CHARGE)
    return `= ${charges} phone charge${charges === 1 ? '' : 's'}`
  }

  const treeMonths = (kg / KG_PER_TREE_MONTH).toFixed(1)
  return `= ${treeMonths} tree-months of CO₂ absorbed`
}
