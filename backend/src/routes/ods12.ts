import { Router } from 'express'
import { query } from '../db'
import { createHash } from 'crypto'

const router = Router()

router.use('/ods12', async (req, res, next) => {
  const token = req.header('Authorization')?.replace(/^Bearer /, '')
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return res.status(401).json({ error: 'unauthorized' })
  try {
    const hash = createHash('sha256').update(token).digest('hex')
    const session = await query("SELECT user_id FROM auth_sessions WHERE token_hash = ? AND expires_at > datetime('now')", [hash])
    if (!session.rowCount) return res.status(401).json({ error: 'unauthorized' })
    res.locals.odsUserId = (session.rows[0] as any).user_id
    next()
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'db_error' })
  }
})

type InputItem = {
  materialId: string
  quantidade: number
  perdaPercentual: number
  reusoPercentual: number
  reciclagemPercentual: number
}

function validPercent(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100
}

router.get('/ods12/versions', async (req, res) => {
  const userId = res.locals.odsUserId as number
  try {
    const result = await query('SELECT * FROM project_versions WHERE user_id = ? ORDER BY id DESC', [userId])
    res.json(result.rows.map((row: any) => ({
      id: row.id,
      nome: row.nome,
      unidadeFuncional: row.unidade_funcional,
      itens: JSON.parse(row.itens_json),
      resultado: JSON.parse(row.resultado_json),
      criadoEm: row.criado_em,
    })))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'db_error' })
  }
})

router.post('/ods12/versions', async (req, res) => {
  const userId = res.locals.odsUserId as number
  const { nome, unidadeFuncional, itens } = req.body || {}
  if (typeof nome !== 'string' || !nome.trim() ||
      typeof unidadeFuncional !== 'string' || !unidadeFuncional.trim() ||
      !Array.isArray(itens) || itens.length === 0) {
    return res.status(400).json({ error: 'invalid_version' })
  }
  if (nome.length > 120 || unidadeFuncional.length > 120 || itens.length > 200 ||
      itens.some((item: InputItem) => !item || typeof item.materialId !== 'string' ||
        !Number.isFinite(item.quantidade) || item.quantidade <= 0 ||
        !validPercent(item.perdaPercentual) || item.perdaPercentual >= 100 ||
        !validPercent(item.reusoPercentual) || !validPercent(item.reciclagemPercentual) ||
        item.reusoPercentual + item.reciclagemPercentual > 100)) {
    return res.status(400).json({ error: 'invalid_items' })
  }

  try {
    const user = await query('SELECT is_admin FROM users WHERE id = ?', [userId])
    if (!user.rowCount) return res.status(400).json({ error: 'invalid_user' })
    const admin = Boolean((user.rows[0] as any).is_admin)
    const rows: Array<Record<string, any>> = []
    for (const item of itens as InputItem[]) {
      const found = await query(
        admin
          ? 'SELECT * FROM materials WHERE id = ? AND (user_id = ? OR user_id IS NULL)'
          : 'SELECT * FROM materials WHERE id = ? AND user_id = ?',
        [item.materialId, userId],
      )
      if (!found.rowCount) return res.status(400).json({ error: 'material_unavailable', materialId: item.materialId })
      const material: any = found.rows[0]
      if (material.potencial_reciclagem != null && item.reciclagemPercentual > Number(material.potencial_reciclagem)) {
        return res.status(400).json({ error: 'recycling_exceeds_potential', materialId: item.materialId })
      }
      const compra = item.quantidade / (1 - item.perdaPercentual / 100)
      const residuo = compra - item.quantidade
      const reuso = residuo * item.reusoPercentual / 100
      const reciclagem = residuo * item.reciclagemPercentual / 100
      const numeric = (value: any) => value == null ? null : Number(value)
      rows.push({
        materialId: material.id,
        nome: material.nome,
        unidade: material.unidade,
        quantidadeUtil: item.quantidade,
        perdaPercentual: item.perdaPercentual,
        compra,
        residuo,
        reuso,
        reciclagem,
        descarte: residuo - reuso - reciclagem,
        carbono: numeric(material.pegada_carbono) == null ? null : compra * Number(material.pegada_carbono),
        custo: numeric(material.custo_unitario) == null ? null : compra * Number(material.custo_unitario),
        agua: numeric(material.consumo_agua) == null ? null : compra * Number(material.consumo_agua),
        potencialReciclagem: numeric(material.potencial_reciclagem),
        vidaUtil: numeric(material.vida_util),
        fatorCarbono: numeric(material.pegada_carbono),
        fatorCusto: numeric(material.custo_unitario),
        fatorAgua: numeric(material.consumo_agua),
        fonteDados: material.fonte_dados || null,
        dataReferencia: material.data_referencia || null,
      })
    }
    const sum = (key: 'carbono' | 'custo' | 'agua') => rows.reduce((total, row) => total + (row[key] || 0), 0)
    const resultado = {
      carbono: sum('carbono'),
      custo: sum('custo'),
      agua: sum('agua'),
      semCarbono: rows.filter((row) => row.carbono == null).length,
      semCusto: rows.filter((row) => row.custo == null).length,
      semAgua: rows.filter((row) => row.agua == null).length,
      itens: rows,
    }
    const saved = await query(
      'INSERT INTO project_versions(user_id,nome,unidade_funcional,itens_json,resultado_json) VALUES(?,?,?,?,?)',
      [userId, nome.trim(), unidadeFuncional.trim(), JSON.stringify(itens), JSON.stringify(resultado)],
    )
    res.status(201).json({ id: saved.lastID, nome: nome.trim(), unidadeFuncional: unidadeFuncional.trim(), itens, resultado })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'db_insert_error' })
  }
})

router.delete('/ods12/versions/:id', async (req, res) => {
  const userId = res.locals.odsUserId as number
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'invalid_request' })
  try {
    const result = await query('DELETE FROM project_versions WHERE id = ? AND user_id = ?', [id, userId])
    if (!result.rowCount) return res.status(404).json({ error: 'not_found' })
    res.status(204).send()
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'db_error' })
  }
})

export default router
