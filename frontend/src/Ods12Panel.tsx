import { useEffect, useState } from "react";

type Material = { id: string; nome: string; unidade: string; potencial_reciclagem?: number | null };
type CompositionItem = { materialId: string; quantidade: number };
type DraftItem = CompositionItem & {
  perdaPercentual: number;
  reusoPercentual: number;
  reciclagemPercentual: number;
};
type SnapshotItem = {
  materialId: string; nome: string; unidade: string;
  quantidadeUtil: number; perdaPercentual: number; compra: number;
  residuo: number; reuso: number; reciclagem: number; descarte: number;
  carbono: number | null; custo: number | null; agua: number | null;
  potencialReciclagem: number | null; vidaUtil: number | null;
  fatorCarbono: number | null; fatorCusto: number | null; fatorAgua: number | null;
  fonteDados: string | null; dataReferencia: string | null;
};
type Result = {
  carbono: number; custo: number; agua: number;
  semCarbono: number; semCusto: number; semAgua: number;
  itens: SnapshotItem[];
};
type Version = {
  id: number; nome: string; unidadeFuncional: string;
  itens: DraftItem[]; resultado: Result; criadoEm: string;
};

const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const fmt = (value: number) => number.format(value);

export default function Ods12Panel({ apiUrl, userId, token, materials, items }: {
  apiUrl: (path: string) => string;
  userId: number;
  token: string;
  materials: Material[];
  items: CompositionItem[];
}) {
  const [draft, setDraft] = useState<DraftItem[]>([]);
  const [nome, setNome] = useState("");
  const [unidadeFuncional, setUnidadeFuncional] = useState("");
  const [versions, setVersions] = useState<Version[]>([]);
  const [baseId, setBaseId] = useState(0);
  const [alternativeId, setAlternativeId] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDraft((old) => items.map((item, index) => ({
      ...item,
      perdaPercentual: old[index]?.materialId === item.materialId ? old[index].perdaPercentual : 0,
      reusoPercentual: old[index]?.materialId === item.materialId ? old[index].reusoPercentual : 0,
      reciclagemPercentual: old[index]?.materialId === item.materialId ? old[index].reciclagemPercentual : 0,
    })));
  }, [items]);

  async function loadVersions() {
    try {
      const response = await fetch(apiUrl("/api/ods12/versions"), { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error("load_error");
      setVersions(await response.json());
    } catch {
      setMessage("Não foi possível carregar as versões salvas.");
    }
  }

  useEffect(() => { void loadVersions(); }, [userId, token]);

  function editDraft(index: number, field: keyof DraftItem, value: number) {
    setDraft((old) => old.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }

  async function saveVersion() {
    if (!nome.trim() || !unidadeFuncional.trim() || !draft.length) {
      setMessage("Informe o nome, a unidade funcional e adicione itens à composição.");
      return;
    }
    if (draft.some((item) => !Number.isFinite(item.quantidade) || item.quantidade <= 0 ||
      ![item.perdaPercentual, item.reusoPercentual, item.reciclagemPercentual].every((v) => Number.isFinite(v) && v >= 0 && v <= 100) ||
      item.perdaPercentual >= 100 || item.reusoPercentual + item.reciclagemPercentual > 100)) {
      setMessage("Revise as taxas: perda deve ser menor que 100% e reuso + reciclagem não pode passar de 100%.");
      return;
    }
    if (draft.some((item) => {
      const potential = materials.find((material) => material.id === item.materialId)?.potencial_reciclagem;
      return potential != null && item.reciclagemPercentual > potential;
    })) {
      setMessage("A reciclagem estimada não pode superar o potencial cadastrado do material.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(apiUrl("/api/ods12/versions"), {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nome, unidadeFuncional, itens: draft }),
      });
      if (!response.ok) throw new Error("save_error");
      const saved: Version = await response.json();
      await loadVersions();
      setAlternativeId(saved.id);
      setNome("");
      setMessage("Versão salva. Selecione duas versões com a mesma unidade funcional para comparar.");
    } catch {
      setMessage("Não foi possível salvar. Verifique se todos os materiais ainda estão disponíveis.");
    } finally { setBusy(false); }
  }

  async function deleteVersion(id: number) {
    if (!window.confirm("Excluir esta versão salva?")) return;
    try {
      const response = await fetch(apiUrl(`/api/ods12/versions/${id}`), { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error("delete_error");
      if (baseId === id) setBaseId(0);
      if (alternativeId === id) setAlternativeId(0);
      await loadVersions();
      setMessage("Versão excluída.");
    } catch { setMessage("Não foi possível excluir a versão."); }
  }

  const base = versions.find((version) => version.id === baseId);
  const alternative = versions.find((version) => version.id === alternativeId);
  const comparable = base && alternative && base.id !== alternative.id &&
    base.unidadeFuncional.trim().toLocaleLowerCase("pt-BR") === alternative.unidadeFuncional.trim().toLocaleLowerCase("pt-BR");
  const completeCarbon = comparable && !base.resultado.semCarbono && !alternative.resultado.semCarbono;
  const completeCost = comparable && !base.resultado.semCusto && !alternative.resultado.semCusto;
  const completeWater = comparable && !base.resultado.semAgua && !alternative.resultado.semAgua;
  const difference = (before: number, after: number) => before - after;
  const direction = (delta: number) => delta > 0 ? "a menos" : delta < 0 ? "a mais" : "sem alteração";
  const metric = (label: string, before: number, after: number, unit: string, complete: boolean) => (
    <div className="ods-metric" key={label}>
      <span>{label}</span>
      <strong>{complete ? `${fmt(Math.abs(difference(before, after)))} ${unit} ${direction(difference(before, after))}` : "Dados incompletos"}</strong>
      <small>Base: {fmt(before)} · Alternativa: {fmt(after)} {unit}</small>
    </div>
  );

  return <section className="surface-panel ods-panel" aria-labelledby="ods-title">
    <div className="section-head"><div>
      <span className="section-eyebrow">ODS 12 · Consumo e produção responsáveis</span>
      <h2 id="ods-title">Compare decisões de materiais</h2>
      <p>Salve composições para a mesma finalidade e compare compras, perdas, custo e indicadores ambientais.</p>
    </div></div>

    <h3>1. Prepare uma versão</h3>
    <p className="form-text">A quantidade da composição é a quantidade útil. A compra estimada considera a taxa de perda: quantidade útil ÷ (1 − perda).</p>
    <div className="ods-fields">
      <label>Nome da versão<input className="form-control" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Parede atual" maxLength={120} /></label>
      <label>Unidade funcional<input className="form-control" value={unidadeFuncional} onChange={(e) => setUnidadeFuncional(e.target.value)} placeholder="Ex.: 1 m² de parede" maxLength={120} /></label>
    </div>
    {draft.length ? <div className="ods-items">{draft.map((item, index) => {
      const material = materials.find((m) => m.id === item.materialId);
      const waste = item.quantidade / (1 - item.perdaPercentual / 100) - item.quantidade;
      return <div className="ods-item" key={`${index}-${item.materialId}`}>
        <strong>{material?.nome || item.materialId} · {fmt(item.quantidade)} {material?.unidade || "un"} úteis</strong>
        <div className="ods-fields ods-fields--rates">
          <label>Perda (%)<input className="form-control" type="number" min="0" max="99.99" step="0.01" value={item.perdaPercentual} onChange={(e) => editDraft(index, "perdaPercentual", Number(e.target.value))} /></label>
          <label>Reuso da sobra (%)<input className="form-control" type="number" min="0" max="100" step="0.01" value={item.reusoPercentual} onChange={(e) => editDraft(index, "reusoPercentual", Number(e.target.value))} /></label>
          <label>Reciclagem da sobra (%)<input className="form-control" type="number" min="0" max="100" step="0.01" value={item.reciclagemPercentual} onChange={(e) => editDraft(index, "reciclagemPercentual", Number(e.target.value))} /></label>
        </div>
        <small>Sobra estimada: {Number.isFinite(waste) ? fmt(waste) : "—"} {material?.unidade}; potencial de reciclagem: {material?.potencial_reciclagem == null ? "não informado" : `${fmt(material.potencial_reciclagem)}%`}. Reuso e reciclagem são cenários informados por você.</small>
      </div>;
    })}</div> : <p>Adicione materiais na Composição atual para preparar uma versão.</p>}
    <button className="btn btn-primary mt-3" disabled={busy || !draft.length} onClick={saveVersion}>Salvar versão</button>
    {message && <p className="alert alert-info mt-3" role="status">{message}</p>}

    <h3 className="mt-4">2. Compare versões salvas</h3>
    <div className="ods-fields">
      <label>Versão base<select className="form-select" value={baseId} onChange={(e) => setBaseId(Number(e.target.value))}><option value={0}>Selecione</option>{versions.map((v) => <option key={v.id} value={v.id}>{v.nome} · {v.unidadeFuncional}</option>)}</select></label>
      <label>Alternativa<select className="form-select" value={alternativeId} onChange={(e) => setAlternativeId(Number(e.target.value))}><option value={0}>Selecione</option>{versions.map((v) => <option key={v.id} value={v.id}>{v.nome} · {v.unidadeFuncional}</option>)}</select></label>
    </div>
    {base && alternative && !comparable && <p className="alert alert-warning mt-3">Selecione versões diferentes com a mesma unidade funcional.</p>}
    {comparable && <>
      <p className="form-text mt-3">Comparação para {base.unidadeFuncional}. Valores positivos indicam redução na alternativa.</p>
      <div className="ods-metrics">
        {metric("Carbono", base.resultado.carbono, alternative.resultado.carbono, "kgCO₂eq", Boolean(completeCarbon))}
        {metric("Custo", base.resultado.custo, alternative.resultado.custo, "R$", Boolean(completeCost))}
        {metric("Água", base.resultado.agua, alternative.resultado.agua, "L", Boolean(completeWater))}
      </div>
      <h4 className="mt-4">Materiais e resíduos por item</h4>
      <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Material</th><th>Compra base</th><th>Compra alternativa</th><th>Diferença na compra</th><th>Sobra alternativa</th><th>Destinação da sobra</th></tr></thead><tbody>
        {Array.from(new Set([...base.resultado.itens, ...alternative.resultado.itens].map((it) => it.materialId))).map((id) => {
          const baseRows = base.resultado.itens.filter((it) => it.materialId === id);
          const altRows = alternative.resultado.itens.filter((it) => it.materialId === id);
          const row = altRows[0] || baseRows[0];
          const sum = (rows: SnapshotItem[], key: "compra" | "residuo" | "reuso" | "reciclagem" | "descarte") => rows.reduce((total, it) => total + it[key], 0);
          return <tr key={id}><td data-label="Material">{row.nome} ({row.unidade})</td><td data-label="Compra base">{fmt(sum(baseRows, "compra"))}</td><td data-label="Compra alternativa">{fmt(sum(altRows, "compra"))}</td><td data-label="Diferença na compra">{fmt(sum(baseRows, "compra") - sum(altRows, "compra"))}</td><td data-label="Sobra alternativa">{fmt(sum(altRows, "residuo"))}</td><td data-label="Destinação">Reuso {fmt(sum(altRows, "reuso"))}; reciclagem {fmt(sum(altRows, "reciclagem"))}; descarte {fmt(sum(altRows, "descarte"))}</td></tr>;
        })}
      </tbody></table></div>
      <p className="ods-explanation">{completeCarbon ? `A alternativa ${direction(difference(base.resultado.carbono, alternative.resultado.carbono))} ${fmt(Math.abs(difference(base.resultado.carbono, alternative.resultado.carbono)))} kgCO₂eq porque usa quantidades compradas e fatores de carbono diferentes.` : "O comparativo de carbono está incompleto porque há material sem fator cadastrado."} O cálculo inclui a compra estimada para cobrir perdas. Reuso e reciclagem mostram a destinação da sobra; não geram créditos ambientais automáticos.</p>
    </>}

    <h3 className="mt-4">3. Indicadores e origem dos dados</h3>
    <p className="form-text">Água em L por unidade; potencial de reciclagem em %; vida útil em anos. Campos sem fonte ou data devem ser revisados antes de usar os resultados em relatórios.</p>
    {versions.length ? <div className="ods-version-list">{versions.map((version) => <details key={version.id} className="ods-version"><summary>{version.nome} · {version.unidadeFuncional} · {version.criadoEm}</summary>
      <p className="form-text mt-2">Totais conhecidos: {fmt(version.resultado.carbono)} kgCO₂eq, {money.format(version.resultado.custo)} e {fmt(version.resultado.agua)} L de água. Itens sem fator: carbono {version.resultado.semCarbono}, custo {version.resultado.semCusto}, água {version.resultado.semAgua}.</p>
      <div className="table-responsive"><table className="table align-middle"><thead><tr><th>Material</th><th>Carbono por unidade</th><th>Custo por unidade</th><th>Água por unidade</th><th>Potencial de reciclagem</th><th>Vida útil</th><th>Fonte e data</th></tr></thead><tbody>{version.resultado.itens.map((it, i) => <tr key={`${it.materialId}-${i}`}><td data-label="Material">{it.nome}</td><td data-label="Carbono/unidade">{it.fatorCarbono == null ? "Não informado" : `${fmt(it.fatorCarbono)} kgCO₂eq/${it.unidade}`}</td><td data-label="Custo/unidade">{it.fatorCusto == null ? "Não informado" : `${money.format(it.fatorCusto)}/${it.unidade}`}</td><td data-label="Água/unidade">{it.fatorAgua == null ? "Não informado" : `${fmt(it.fatorAgua)} L/${it.unidade}`}</td><td data-label="Reciclagem">{it.potencialReciclagem == null ? "Não informado" : `${fmt(it.potencialReciclagem)}%`}</td><td data-label="Vida útil">{it.vidaUtil == null ? "Não informado" : `${fmt(it.vidaUtil)} anos`}</td><td data-label="Fonte">{it.fonteDados || "Fonte não informada"}{it.dataReferencia ? ` · ${it.dataReferencia}` : " · Data não informada"}</td></tr>)}</tbody></table></div>
      <button className="btn btn-outline-danger btn-sm" onClick={() => deleteVersion(version.id)}>Excluir versão</button>
    </details>)}</div> : <p>Nenhuma versão salva ainda.</p>}
    <p className="form-text mt-3">Estimativas para apoio à decisão. A validade depende das unidades, dos fatores cadastrados e de as versões atenderem à mesma função.</p>
  </section>;
}
