type Item = { materialId: string; quantidade: number }
type Material = {
  id: string
  nome?: string
  unidade: string
  pegada_carbono: number
  custo_unitario?: number | null
}

function findMaterial(materials: Material[], id: string) {
  return materials.find((m) => m.id === id)
}

export function calculateProjectImpact(items: Item[], materials: Material[]) {
  const totals = {
    pegada_carbono_kg: 0,
    custo_total_brl: 0,
    itens_com_custo: 0,
    itens_sem_custo: 0,
    impacto_por_real: null as number | null,
    breakdown: [] as Array<{
      id: string
      nome: string
      unidade: string
      quantidade: number
      pegada_carbono_unitaria: number
      impacto_kgco2eq: number
      custo_unitario_brl: number | null
      custo_total_brl: number | null
      impacto_por_real: number | null
    }>,
  }

  for (const it of items) {
    const mat = findMaterial(materials, it.materialId)
    if (!mat) continue
    const qty = Number(it.quantidade) || 0
    const factor = Number(mat.pegada_carbono) || 0
    const impact = qty * factor
    const unitCost =
      mat.custo_unitario == null ? null : Number(mat.custo_unitario)
    const totalCost =
      unitCost != null && Number.isFinite(unitCost) ? qty * unitCost : null

    totals.pegada_carbono_kg += impact
    if (totalCost != null) {
      totals.custo_total_brl += totalCost
      totals.itens_com_custo += 1
    } else {
      totals.itens_sem_custo += 1
    }

    totals.breakdown.push({
      id: mat.id,
      nome: mat.nome || mat.id,
      unidade: mat.unidade || '',
      quantidade: qty,
      pegada_carbono_unitaria: factor,
      impacto_kgco2eq: impact,
      custo_unitario_brl: unitCost,
      custo_total_brl: totalCost,
      impacto_por_real:
        totalCost != null && totalCost > 0 ? impact / totalCost : null,
    })
  }

  totals.impacto_por_real =
    totals.custo_total_brl > 0
      ? totals.pegada_carbono_kg / totals.custo_total_brl
      : null

  return totals
}
