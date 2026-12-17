import React, { useEffect, useRef, useState } from "react";
import Ods12Panel from "./Ods12Panel";
import { loadProjectDraft, saveProjectDraft, type ProjectItem } from "./projectDraft";
import { clearSessionToken, readSessionToken, saveSessionToken } from "./session";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
);

type Material = {
  id: string;
  nome: string;
  unidade: string;
  pegada_carbono: number;
  categoria?: string;
  custo_unitario?: number;
  consumo_agua?: number | null;
  potencial_reciclagem?: number | null;
  vida_util?: number | null;
  fonte_dados?: string | null;
  data_referencia?: string | null;
};

type User = {
  id: number;
  email: string;
  is_admin?: boolean;
  token: string;
};

type ResultState = {
  apiTotal?: number;
  apiCostTotal?: number;
  apiPricedItems?: number;
  apiUnpricedItems?: number;
  apiImpactPerReal?: number | null;
  apiBreakdown?: Array<{
    id: string;
    nome: string;
    unidade: string;
    quantidade: number;
    pegada_carbono_unitaria: number;
    impacto_kgco2eq: number;
    custo_unitario_brl: number | null;
    custo_total_brl: number | null;
    impacto_por_real: number | null;
  }>;
  error?: string;
  calculatedAt?: string;
} | null;

function StatCard({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "accent" | "success";
}) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{value}</strong>
    </div>
  );
}

function AppIcon({
  name,
}: {
  name:
    | "add"
    | "login"
    | "register"
    | "logout"
    | "download"
    | "catalog"
    | "project"
    | "calculate"
    | "clear"
    | "close"
    | "edit"
    | "delete"
    | "save"
    | "reset"
    | "sun"
    | "moon";
}) {
  const common = {
    className: "btn-icon",
    viewBox: "0 0 16 16",
    fill: "currentColor",
    "aria-hidden": true,
  };

  switch (name) {
    case "add":
      return (
        <svg {...common}>
          <path d="M8 3a.5.5 0 0 1 .5.5v4h4a.5.5 0 0 1 0 1h-4v4a.5.5 0 0 1-1 0v-4h-4a.5.5 0 0 1 0-1h4v-4A.5.5 0 0 1 8 3Z" />
        </svg>
      );
    case "login":
      return (
        <svg {...common}>
          <path d="M6 2.5A1.5 1.5 0 0 0 4.5 4v8A1.5 1.5 0 0 0 6 13.5h3a.5.5 0 0 0 0-1H6A.5.5 0 0 1 5.5 12V4A.5.5 0 0 1 6 3.5h3a.5.5 0 0 0 0-1H6Z" />
          <path d="M10.854 8.354a.5.5 0 0 0 0-.708L9.207 6a.5.5 0 1 0-.707.707L9.293 7.5H7a.5.5 0 0 0 0 1h2.293l-.793.793a.5.5 0 0 0 .707.707l1.647-1.646Z" />
        </svg>
      );
    case "register":
      return (
        <svg {...common}>
          <path d="M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm0 1c-2.33 0-4 1.17-4 2.5 0 .28.22.5.5.5h7a.5.5 0 0 0 .5-.5C12 10.17 10.33 9 8 9Z" />
          <path d="M12.5 3.5a.5.5 0 0 1 .5.5v1h1a.5.5 0 0 1 0 1h-1v1a.5.5 0 0 1-1 0V6h-1a.5.5 0 0 1 0-1h1V4a.5.5 0 0 1 .5-.5Z" />
        </svg>
      );
    case "logout":
      return (
        <svg {...common}>
          <path d="M9 2.5a.5.5 0 0 1 .5-.5h2A1.5 1.5 0 0 1 13 3.5v9A1.5 1.5 0 0 1 11.5 14h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-2A.5.5 0 0 1 9 2.5Z" />
          <path d="M7.5 11.354a.5.5 0 0 0 .707-.708L7.414 9.854H10.5a.5.5 0 0 0 0-1H7.414l.793-.792a.5.5 0 1 0-.707-.708l-1.647 1.647a.5.5 0 0 0 0 .707L7.5 11.354Z" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M.5 9.9a.5.5 0 0 1 .5.5V12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1.6a.5.5 0 0 1 1 0V12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-1.6a.5.5 0 0 1 .5-.5Z" />
          <path d="M7.646 10.354a.5.5 0 0 0 .708 0l2.5-2.5a.5.5 0 0 0-.708-.708L8.5 8.793V2.5a.5.5 0 0 0-1 0v6.293L5.854 7.146a.5.5 0 1 0-.708.708l2.5 2.5Z" />
        </svg>
      );
    case "catalog":
      return (
        <svg {...common}>
          <path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h8A1.5 1.5 0 0 1 13 3.5v9a.5.5 0 0 1-.777.416L10.5 11.77l-1.723 1.146A.5.5 0 0 1 8 12.5V3H3.5a.5.5 0 0 0-.5.5v9A.5.5 0 0 0 3.5 13H7a.5.5 0 0 1 0 1H3.5A1.5 1.5 0 0 1 2 12.5v-9Z" />
        </svg>
      );
    case "project":
      return (
        <svg {...common}>
          <path d="M2.5 3A1.5 1.5 0 0 0 1 4.5v7A1.5 1.5 0 0 0 2.5 13h11a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 13.5 3h-3.793l-.853-.854A.5.5 0 0 0 8.5 2h-1a.5.5 0 0 0-.354.146L6.293 3H2.5Z" />
        </svg>
      );
    case "calculate":
      return (
        <svg {...common}>
          <path d="M2.5 1A1.5 1.5 0 0 0 1 2.5v11A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-11A1.5 1.5 0 0 0 13.5 1h-11ZM3 3h10v2H3V3Zm1 4h2v2H4V7Zm3 0h2v2H7V7Zm3 0h2v2h-2V7ZM4 10h2v2H4v-2Zm3 0h5v2H7v-2Z" />
        </svg>
      );
    case "clear":
      return (
        <svg {...common}>
          <path d="M5.5 5.5A.5.5 0 0 1 6 5h5a.5.5 0 0 1 0 1H6a.5.5 0 0 1-.5-.5Zm-2 2A.5.5 0 0 1 4 7h7a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.5-.5Zm-1 2A.5.5 0 0 1 3 9h8a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5Zm9.854-5.146a.5.5 0 0 0-.708-.708L2.146 13.146a.5.5 0 1 0 .708.708l9.5-9.5Z" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708Z" />
        </svg>
      );
    case "edit":
      return (
        <svg {...common}>
          <path d="M12.854 1.146a.5.5 0 0 1 0 .708l-1 1-2-2 1-1a.5.5 0 0 1 .708 0l1.292 1.292ZM9.146 1.854l2 2-6.793 6.793L2 11l.354-2.353 6.792-6.793Z" />
          <path d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a.5.5 0 0 0 0-1h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 0-1 0v11Z" />
        </svg>
      );
    case "delete":
      return (
        <svg {...common}>
          <path d="M5.5 5.5a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm2.5 0a.5.5 0 0 1 .5.5v5a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v5a.5.5 0 0 0 1 0V6Z" />
          <path d="M14.5 3a1 1 0 0 1-1 1H13v8.5A1.5 1.5 0 0 1 11.5 14h-7A1.5 1.5 0 0 1 3 12.5V4h-.5a1 1 0 1 1 0-2H5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1h2.5a1 1 0 0 1 1 1ZM6 2v0h4V2H6Z" />
        </svg>
      );
    case "save":
      return (
        <svg {...common}>
          <path d="M2 2.5A1.5 1.5 0 0 1 3.5 1h7.793a1.5 1.5 0 0 1 1.06.44l1.207 1.207a1.5 1.5 0 0 1 .44 1.06v8.793A1.5 1.5 0 0 1 12.5 14h-9A1.5 1.5 0 0 1 2 12.5v-10ZM4 2v3h6V2H4Zm0 7.5A1.5 1.5 0 0 1 5.5 8h5A1.5 1.5 0 0 1 12 9.5v3A1.5 1.5 0 0 1 10.5 14h-5A1.5 1.5 0 0 1 4 12.5v-3Z" />
        </svg>
      );
    case "reset":
      return (
        <svg {...common}>
          <path d="M8 3a5 5 0 1 1-4.546 2.916.5.5 0 1 1 .908.418A4 4 0 1 0 8 4a3.98 3.98 0 0 0-2.828 1.172L6.5 6.5H3V3l1.466 1.466A4.978 4.978 0 0 1 8 3Z" />
        </svg>
      );
    case "sun":
      return (
        <svg {...common}>
          <path d="M8 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM8 0a.5.5 0 0 1 .5.5V2a.5.5 0 0 1-1 0V.5A.5.5 0 0 1 8 0Zm0 14a.5.5 0 0 1 .5.5V16a.5.5 0 0 1-1 0v-1.5A.5.5 0 0 1 8 14Zm8-6a.5.5 0 0 1-.5.5H14a.5.5 0 0 1 0-1h1.5A.5.5 0 0 1 16 8ZM2 8a.5.5 0 0 1-.5.5H0a.5.5 0 0 1 0-1h1.5A.5.5 0 0 1 2 8Zm11.657-4.95a.5.5 0 0 1 0 .707l-1.06 1.061a.5.5 0 0 1-.708-.708l1.061-1.06a.5.5 0 0 1 .707 0Zm-9.9 9.9a.5.5 0 0 1 0 .707l-1.06 1.061a.5.5 0 1 1-.708-.708l1.061-1.06a.5.5 0 0 1 .707 0Zm9.9 1.768a.5.5 0 0 1-.707 0l-1.061-1.06a.5.5 0 1 1 .708-.708l1.06 1.061a.5.5 0 0 1 0 .707Zm-9.9-9.9a.5.5 0 0 1-.707 0L1.99 3.757a.5.5 0 1 1 .708-.707l1.06 1.06a.5.5 0 0 1 0 .708Z" />
        </svg>
      );
    case "moon":
      return (
        <svg {...common}>
          <path d="M6 0a.5.5 0 0 1 .49.598A6.5 6.5 0 1 0 13.402 9.51a.5.5 0 0 1 .608.608A7.5 7.5 0 1 1 5.882-.01.5.5 0 0 1 6 0Z" />
        </svg>
      );
  }
}

function AppSection({
  id,
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-panel" id={id}>
      <div className="section-head">
        <div>
          <span className="section-eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {actions && <div className="section-actions">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

export default function App() {
  const apiBase = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");
  const apiUrl = (path: string) => `${apiBase}${path}`;
  const isDevPreview = import.meta.env.DEV && new URLSearchParams(window.location.search).has("preview");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      const stored = window.localStorage.getItem("theme");
      if (stored === "dark" || stored === "light") return stored;
    } catch {
      // Browser storage may be disabled.
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(isDevPreview ? { id: 1, email: "projeto@exemplo.com", token: "preview" } : null);
  const [authRestoring, setAuthRestoring] = useState(() => !isDevPreview && Boolean(readSessionToken()));
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [crudError, setCrudError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [projectName, setProjectName] = useState("Meu projeto");
  const [draftOwnerId, setDraftOwnerId] = useState<number | null>(null);
  const [draftSaved, setDraftSaved] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>("");
  const [qty, setQty] = useState<number>(0);
  const [result, setResult] = useState<ResultState>(null);
  const calculationVersion = useRef(0);
  const [search, setSearch] = useState<string>("");
  const [categoria, setCategoria] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [catalogOpen, setCatalogOpen] = useState<boolean>(false);
  const [materialsModalOpen, setMaterialsModalOpen] = useState<boolean>(false);
  const [addItemModalOpen, setAddItemModalOpen] = useState<boolean>(false);
  const [materialSearch, setMaterialSearch] = useState<string>("");
  const [materialForm, setMaterialForm] = useState({
    id: "",
    nome: "",
    categoria: "",
    unidade: "",
    pegada_carbono: "",
    custo_unitario: "",
    consumo_agua: "",
    potencial_reciclagem: "",
    vida_util: "",
    fonte_dados: "",
    data_referencia: "",
  });

  async function loadMaterials() {
    setLoading(true);
    try {
      if (!user) return;
      const qs = new URLSearchParams({
        userId: String(user.id),
        isAdmin: String(Boolean(user.is_admin)),
      });
      const response = await fetch(apiUrl(`/api/materials?${qs.toString()}`));
      if (!response.ok) throw new Error("fetch_error");
      const data = await response.json();
      setMaterials(data);
      setError(null);
    } catch (loadError) {
      console.error(loadError);
      setMaterials([]);
      setError("Falha ao carregar materiais.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = readSessionToken();
    if (!token || isDevPreview) {
      setAuthRestoring(false);
      return;
    }
    let active = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    fetch(apiUrl("/api/auth/me"), { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal })
      .then(async (response) => {
        if (response.status === 401) {
          clearSessionToken();
          throw new Error("expired");
        }
        if (!response.ok) throw new Error("network");
        const data = await response.json();
        if (active) setUser({ ...data, token });
      })
      .catch((restoreError) => {
        if (active && restoreError?.message !== "expired") {
          setAuthError("Não foi possível restaurar sua sessão. Verifique a conexão e entre novamente.");
        }
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (active) setAuthRestoring(false);
      });
    return () => { active = false; controller.abort(); window.clearTimeout(timeout); };
  }, []);

  useEffect(() => {
    if (user) loadMaterials();
  }, [user]);

  useEffect(() => {
    if (!user) {
      setDraftOwnerId(null);
      return;
    }
    const draft = loadProjectDraft(user.id);
    setProjectName(draft.name);
    setItems(draft.items);
    setDraftOwnerId(user.id);
  }, [user?.id]);

  useEffect(() => {
    if (user && draftOwnerId === user.id) {
      setDraftSaved(saveProjectDraft(user.id, { name: projectName, items }));
    }
  }, [user?.id, draftOwnerId, projectName, items]);

  useEffect(() => {
    calculationVersion.current += 1;
    setResult(null);
  }, [items, materials]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      window.localStorage.setItem("theme", theme);
    } catch {
      // The selected theme still works for this visit.
    }
  }, [theme]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    const anyModalOpen = catalogOpen || materialsModalOpen || addItemModalOpen;
    document.body.style.overflow = anyModalOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [catalogOpen, materialsModalOpen, addItemModalOpen]);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);

    if (!authEmail || !authPassword) {
      setAuthError("Preencha email e senha.");
      return;
    }

    if (authPassword.length < 6) {
      setAuthError("A senha deve ter ao menos 6 caracteres.");
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint =
        authMode === "register" ? "/api/auth/register" : "/api/auth/login";
      const response = await fetch(apiUrl(endpoint), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });

      if (!response.ok) {
        if (response.status === 409) throw new Error("email_exists");
        if (response.status === 401) throw new Error("invalid_credentials");
        throw new Error("auth_error");
      }

      const data = await response.json();
      setUser(data);
      if (typeof data.token === "string") saveSessionToken(data.token);
      setAuthEmail("");
      setAuthPassword("");
    } catch (submitError: any) {
      const code = String(submitError?.message || "");
      if (code === "email_exists") setAuthError("Email já cadastrado.");
      else if (code === "invalid_credentials")
        setAuthError("Email ou senha inválidos.");
      else setAuthError("Falha ao autenticar. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    clearSessionToken();
    if (user?.token) {
      void fetch(apiUrl("/api/auth/logout"), {
        method: "POST",
        headers: { Authorization: `Bearer ${user.token}` },
      }).catch(() => undefined);
    }
    setUser(null);
    setItems([]);
    setResult(null);
  }

  function addItem() {
    if (!selected || !Number.isFinite(qty) || qty <= 0 || !materials.some((material) => material.id === selected)) {
      setFormError("Selecione um material e informe uma quantidade válida.");
      return false;
    }

    setItems((state) => [...state, { materialId: selected, quantidade: qty }]);
    setQty(0);
    setSelected("");
    setMaterialSearch("");
    setFormError(null);
    return true;
  }

  async function calculate() {
    if (calculating || items.length === 0 || items.some((item) => !materials.some((material) => material.id === item.materialId))) return;
    const version = calculationVersion.current;
    setCalculating(true);
    try {
      const response = await fetch(apiUrl("/api/calculate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!response.ok) throw new Error("calc_error");
      const data = await response.json();
      if (version !== calculationVersion.current) return;
      setResult({
        apiTotal: data?.pegada_carbono_kg,
        apiCostTotal: data?.custo_total_brl,
        apiPricedItems: data?.itens_com_custo,
        apiUnpricedItems: data?.itens_sem_custo,
        apiImpactPerReal: data?.impacto_por_real ?? null,
        apiBreakdown: Array.isArray(data?.breakdown) ? data.breakdown : [],
        calculatedAt: new Date().toISOString(),
      });
      window.requestAnimationFrame(() => document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (calcError) {
      console.error(calcError);
      if (version === calculationVersion.current) setResult({ error: "network_error" });
    } finally {
      setCalculating(false);
    }
  }

  function removeItem(index: number) {
    setItems((state) => state.filter((_, itemIndex) => itemIndex !== index));
  }

  function resetForm() {
    setMaterialForm({
      id: "",
      nome: "",
      categoria: "",
      unidade: "",
      pegada_carbono: "",
      custo_unitario: "",
      consumo_agua: "",
      potencial_reciclagem: "",
      vida_util: "",
      fonte_dados: "",
      data_referencia: "",
    });
    setEditingId(null);
    setCrudError(null);
  }

  function startEdit(material: Material) {
    setMaterialForm({
      id: material.id,
      nome: material.nome || "",
      categoria: material.categoria || "",
      unidade: material.unidade || "",
      pegada_carbono: material.pegada_carbono?.toString() || "",
      custo_unitario: material.custo_unitario?.toString() || "",
      consumo_agua: material.consumo_agua?.toString() || "",
      potencial_reciclagem: material.potencial_reciclagem?.toString() || "",
      vida_util: material.vida_util?.toString() || "",
      fonte_dados: material.fonte_dados || "",
      data_referencia: material.data_referencia || "",
    });
    setEditingId(material.id);
    setCrudError(null);
    setCatalogOpen(false);
    setMaterialsModalOpen(false);
    window.setTimeout(() => setMaterialsModalOpen(true), 0);
  }

  async function saveMaterial() {
    if (
      !materialForm.id ||
      !materialForm.nome ||
      !materialForm.unidade ||
      !materialForm.pegada_carbono
    ) {
      setCrudError("Preencha ID, nome, unidade e coeficiente de carbono.");
      return;
    }

    const optionalNumbers = [materialForm.custo_unitario, materialForm.consumo_agua, materialForm.potencial_reciclagem, materialForm.vida_util];
    if (Number(materialForm.pegada_carbono) < 0 || optionalNumbers.some((value) => value !== "" && (!Number.isFinite(Number(value)) || Number(value) < 0)) ||
        (materialForm.potencial_reciclagem !== "" && Number(materialForm.potencial_reciclagem) > 100)) {
      setCrudError("Informe valores não negativos e potencial de reciclagem entre 0 e 100%.");
      return;
    }

    const payload = {
      id: materialForm.id,
      nome: materialForm.nome,
      categoria: materialForm.categoria || null,
      unidade: materialForm.unidade,
      pegada_carbono: Number(materialForm.pegada_carbono),
      custo_unitario: materialForm.custo_unitario
        ? Number(materialForm.custo_unitario)
        : null,
      consumo_agua: materialForm.consumo_agua === "" ? null : Number(materialForm.consumo_agua),
      potencial_reciclagem: materialForm.potencial_reciclagem === "" ? null : Number(materialForm.potencial_reciclagem),
      vida_util: materialForm.vida_util === "" ? null : Number(materialForm.vida_util),
      fonte_dados: materialForm.fonte_dados.trim() || null,
      data_referencia: materialForm.data_referencia || null,
      user_id: user?.id,
      is_admin: Boolean(user?.is_admin),
    };

    setSaving(true);
    try {
      if (editingId) {
        const response = await fetch(apiUrl(`/api/materials/${editingId}`), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("update_error");
      } else {
        const response = await fetch(apiUrl("/api/materials"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("create_error");
      }

      await loadMaterials();
      resetForm();
      setMaterialsModalOpen(false);
    } catch (saveError) {
      console.error(saveError);
      setCrudError("Falha ao salvar material.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMaterial(id: string) {
    if (!window.confirm("Remover este material?")) return;
    try {
      if (!user) return;
      const qs = new URLSearchParams({
        userId: String(user.id),
        isAdmin: String(Boolean(user.is_admin)),
      });
      const response = await fetch(
        apiUrl(`/api/materials/${id}?${qs.toString()}`),
        { method: "DELETE" },
      );
      if (!response.ok) throw new Error("delete_error");
      await loadMaterials();
    } catch (deleteError) {
      console.error(deleteError);
      setCrudError("Falha ao remover material.");
    }
  }

  const categories = Array.from(
    new Set(materials.map((material) => material.categoria).filter(Boolean)),
  ) as string[];

  const filteredMaterials = materials.filter((material) => {
    const byCategory = categoria ? material.categoria === categoria : true;
    const bySearch = search
      ? material.nome.toLowerCase().includes(search.toLowerCase())
      : true;
    return byCategory && bySearch;
  });

  const selectedMaterial = materials.find((material) => material.id === selected);

  const filteredMaterialOptions = materialSearch
    ? materials.filter((material) =>
        `${material.nome} ${material.id}`
          .toLowerCase()
          .includes(materialSearch.toLowerCase()),
      )
    : materials;

  const totalItems = items.reduce((acc, item) => acc + item.quantidade, 0);
  const totalMaterials = materials.length;
  const totalCategories = categories.length;
  const hasMissingMaterials = items.some((item) => !materials.some((material) => material.id === item.materialId));
  const numberFmt = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 2,
  });
  const currencyFmt = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 2,
  });

  const breakdown = items.map((item) => {
    const material = materials.find((entry) => entry.id === item.materialId);
    const factor = material?.pegada_carbono ? Number(material.pegada_carbono) : 0;
    const impact = Number(item.quantidade) * factor;
    const unitCost =
      material?.custo_unitario != null ? Number(material.custo_unitario) : null;
    const totalCost =
      unitCost != null && Number.isFinite(unitCost)
        ? Number(item.quantidade) * unitCost
        : null;

    return {
      id: item.materialId,
      nome: material?.nome || item.materialId,
      unidade: material?.unidade || "",
      quantidade: Number(item.quantidade),
      fator: factor,
      impacto: impact,
      custoUnitario: unitCost,
      custoTotal: totalCost,
      impactoPorReal:
        totalCost && totalCost > 0 ? impact / totalCost : null,
    };
  });

  const totalImpact = breakdown.reduce((acc, item) => acc + item.impacto, 0);
  const totalCost = breakdown.reduce(
    (acc, item) => acc + (item.custoTotal || 0),
    0,
  );
  const displayTotalImpact =
    typeof result?.apiTotal === "number" ? result.apiTotal : totalImpact;
  const displayTotalCost =
    typeof result?.apiCostTotal === "number" ? result.apiCostTotal : totalCost;
  const topBreakdown = [...breakdown]
    .sort((a, b) => b.impacto - a.impacto)
    .slice(0, 6);
  const highestCostItem = [...breakdown]
    .filter((item) => item.custoTotal != null)
    .sort((a, b) => (b.custoTotal || 0) - (a.custoTotal || 0))[0];
  const pricedItemsCount = breakdown.filter(
    (item) => item.custoTotal != null,
  ).length;
  const unpricedItemsCount = breakdown.length - pricedItemsCount;
  const displayPricedItems =
    typeof result?.apiPricedItems === "number"
      ? result.apiPricedItems
      : pricedItemsCount;
  const displayUnpricedItems =
    typeof result?.apiUnpricedItems === "number"
      ? result.apiUnpricedItems
      : unpricedItemsCount;
  const costEfficiencyLeader = [...breakdown]
    .filter(
      (item) =>
        item.impactoPorReal != null &&
        Number.isFinite(item.impactoPorReal) &&
        item.custoTotal != null &&
        item.custoTotal > 0,
    )
    .sort((a, b) => (a.impactoPorReal || 0) - (b.impactoPorReal || 0))[0];

  const chartColors = [
    "#0f766e",
    "#c2410c",
    "#2563eb",
    "#be123c",
    "#7c3aed",
    "#0891b2",
  ];

  const chartTextColor = theme === "dark" ? "#dbe5f4" : "#29404f";
  const chartGridColor =
    theme === "dark"
      ? "rgba(148, 163, 184, 0.16)"
      : "rgba(37, 99, 235, 0.12)";

  const barData = {
    labels: breakdown.map((item) => item.nome),
    datasets: [
      {
        label: "Impacto (kgCO2eq)",
        data: breakdown.map((item) => item.impacto),
        backgroundColor: [
          "rgba(15, 118, 110, 0.85)",
          "rgba(194, 65, 12, 0.82)",
          "rgba(37, 99, 235, 0.82)",
          "rgba(190, 24, 93, 0.82)",
          "rgba(124, 58, 237, 0.82)",
          "rgba(8, 145, 178, 0.82)",
        ],
        borderRadius: 14,
      },
    ],
  };

  const doughnutData = {
    labels: topBreakdown.map((item) => item.nome),
    datasets: [
      {
        data: topBreakdown.map((item) => item.impacto),
        backgroundColor: chartColors.slice(0, topBreakdown.length),
        borderWidth: 0,
      },
    ],
  };

  const costVsImpactData = {
    labels: breakdown.map((item) => item.nome),
    datasets: [
      {
        label: "Impacto (kgCO2eq)",
        data: breakdown.map((item) => item.impacto),
        yAxisID: "yImpact",
        backgroundColor: "rgba(15, 118, 110, 0.78)",
        borderRadius: 12,
      },
      {
        label: "Custo total (R$)",
        data: breakdown.map((item) => item.custoTotal || 0),
        yAxisID: "yCost",
        backgroundColor: "rgba(194, 65, 12, 0.72)",
        borderRadius: 12,
      },
    ],
  };

  async function exportToExcel() {
    if (breakdown.length === 0 || exporting || !result || result.error) return;
    setExporting(true);
    setExportError(null);
    try {
      const XLSX = await import("xlsx");

      const summaryRows = [
        {
          metric: "Pegada total (kgCO2eq)",
          value: displayTotalImpact,
          api_total: result?.apiTotal ?? "",
        },
        {
          metric: "Custo total (R$)",
          value: displayTotalCost,
          api_total: "",
        },
        {
          metric: "Itens com custo cadastrado",
          value: displayPricedItems,
          api_total: "",
        },
      ];

      const itemRows = breakdown.map((item) => ({
        id: item.id,
        nome: item.nome,
        quantidade: item.quantidade,
        unidade: item.unidade,
        coeficiente: item.fator,
        impacto_kgco2eq: item.impacto,
        custo_unitario_brl: item.custoUnitario ?? "",
        custo_total_brl: item.custoTotal ?? "",
        impacto_por_real: item.impactoPorReal ?? "",
      }));

      const topRows = topBreakdown.map((item) => ({
        nome: item.nome,
        impacto_kgco2eq: item.impacto,
      }));

      const comparisonRows = breakdown.map((item) => ({
        nome: item.nome,
        impacto_kgco2eq: item.impacto,
        custo_total_brl: item.custoTotal ?? "",
        impacto_por_real: item.impactoPorReal ?? "",
      }));

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(summaryRows),
        "Resumo",
      );
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(itemRows),
        "Itens",
      );
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(topRows),
        "TopCarbono",
      );
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(comparisonRows),
        "CustoImpacto",
      );

      const fileName = `impacto_carbono_${new Date().toISOString().slice(0, 10)}.xlsx`;
      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error(error);
      setExportError("Não foi possível exportar o relatório. Tente novamente.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="app-shell">
      {authRestoring ? (
        <div className="session-loading" role="status">
          <span className="loading-spinner" aria-hidden="true" />
          <strong>Retomando sua sessão...</strong>
        </div>
      ) : !user ? (
        <div className="auth-layout">
          <section className="auth-brand-panel">
            <div>
              <div className="brand-lockup brand-lockup--light"><span className="brand-symbol">C<span>·</span></span><span>calc<span className="brand-name-accent">carbo</span></span></div>
              <span className="hero-chip">Inteligência para construir melhor</span>
              <h1>O impacto de cada escolha, em números claros.</h1>
              <p className="mb-0">
                Organize seus materiais, monte uma composição e descubra a pegada de carbono e o custo do projeto.
              </p>
            </div>

            <div className="hero-metrics">
              <div className="hero-note">
                <span>01 / Materiais</span>
                <strong>Crie um catálogo com os fatores que importam.</strong>
              </div>
              <div className="hero-note">
                <span>02 / Composição</span>
                <strong>Reúna os itens e quantidades do projeto.</strong>
              </div>
              <div className="hero-note">
                <span>03 / Resultado</span>
                <strong>Encontre os maiores impactos e exporte os dados.</strong>
              </div>
            </div>

            <div className="hero-note-grid">
              <div className="hero-note">
                <span>Conexão</span>
                <strong>{isOnline ? "Sistema online" : "Sistema offline"}</strong>
              </div>
              <div className="hero-note">
                <span>ODS 12</span>
                <strong>Compare versões e avalie consumo responsável.</strong>
              </div>
            </div>
          </section>

          <div className="auth-form-panel">
            <section className="auth-panel-card">
              <span className="panel-pill">
                {authMode === "login" ? "Acesso seguro" : "Criar conta"}
              </span>
              <h2>{authMode === "login" ? "Bem-vindo de volta" : "Comece por aqui"}</h2>
              <p className="mb-0">
                {authMode === "login" ? "Entre para continuar seus projetos e cálculos." : "Crie sua conta para organizar materiais e calcular impactos."}
              </p>

              <form onSubmit={handleAuthSubmit} className="auth-form">
                <div className="field-stack">
                  <label className="form-label" htmlFor="auth-email">E-mail</label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    className="form-control"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    required
                  />
                </div>
                <div className="field-stack">
                  <label className="form-label" htmlFor="auth-password">Senha</label>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={authMode === "login" ? "current-password" : "new-password"}
                    className="form-control"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Mínimo de 6 caracteres"
                    required
                  />
                </div>

                {authError && (
                  <div className="alert alert-warning app-alert py-2" role="alert">
                    {authError}
                  </div>
                )}

                <button
                  className="btn btn-primary w-100"
                  type="submit"
                  disabled={authLoading}
                >
                  <span className="btn-label">
                    <AppIcon
                      name={authMode === "register" ? "register" : "login"}
                    />
                    {authLoading
                      ? "Aguarde..."
                      : authMode === "register"
                        ? "Criar conta"
                        : "Entrar"}
                  </span>
                </button>
              </form>

              <button
                className="btn btn-link auth-switch"
                type="button"
                onClick={() =>
                  setAuthMode(authMode === "login" ? "register" : "login")
                }
              >
                <span className="btn-label">
                  <AppIcon
                    name={authMode === "login" ? "register" : "login"}
                  />
                {authMode === "login"
                  ? "Ainda não tem conta? Cadastre-se"
                  : "Já tem conta? Entrar"}
                </span>
              </button>
            </section>
          </div>
        </div>
      ) : (
        <div className="dashboard-shell">
          <header className="site-header">
            <a className="brand-lockup" href="#inicio" aria-label="CalcCarbo, início"><span className="brand-symbol">C<span>·</span></span><span>calc<span className="brand-name-accent">carbo</span></span></a>
            <nav className="site-nav" aria-label="Navegação principal">
              <a href="#materiais">Materiais</a>
              <a href="#composicao">Composição</a>
              <a href="#resultados">Resultados</a>
              <a href="#ods-title">ODS 12</a>
            </nav>
            <div className="header-account"><span className={`header-status ${isOnline ? "is-online" : "is-offline"}`} title={isOnline ? "Online" : "Offline"} /><span>{user.email}</span></div>
          </header>
          <section className="hero-banner" id="inicio">
            <div className="hero-banner__content">
              <span className="hero-chip">Sua área de trabalho</span>
              <h1>Entenda o impacto<br /><em>do seu projeto.</em></h1>
              <p className="mb-0">
                Organize os materiais, monte a composição e veja o custo e a pegada de carbono em poucos passos.
              </p>

              <div className="hero-badges mt-4 justify-content-start">
                <span
                  className={`connection-badge ${isOnline ? "is-online" : "is-offline"}`}
                >
                  <span className="connection-dot" />
                  {isOnline ? "Online" : "Offline"}
                </span>
              </div>
            </div>

            <div className="hero-banner__aside">
              <div className="user-badge">
                <span>Conectado como</span>
                <strong>{user.email}</strong>
              </div>
              <div className="action-row">
                <button
                  className="btn btn-light"
                  onClick={() => error ? loadMaterials() : totalMaterials === 0 ? setMaterialsModalOpen(true) : setAddItemModalOpen(true)}
                >
                  <span className="btn-label">
                    <AppIcon name="add" />
                    {error ? "Recarregar materiais" : totalMaterials === 0 ? "Cadastrar material" : "Adicionar item"}
                  </span>
                </button>
                <button
                  className="btn btn-outline-light hero-logout"
                  onClick={handleLogout}
                >
                  <span className="btn-label">
                    <AppIcon name="logout" />
                    Sair
                  </span>
                </button>
              </div>
            </div>
          </section>
          <section className="workflow" aria-label="Etapas do projeto">
            <div className="workflow__heading">
              <span>Por onde começar</span>
              <strong>Do material ao resultado</strong>
            </div>
            <a className={`workflow__step ${totalMaterials > 0 ? "is-done" : "is-current"}`} href="#materiais">
              <span className="workflow__number">01</span>
              <span><strong>Cadastre materiais</strong><small>Informe os fatores de cada material</small></span>
              <span className="workflow__arrow" aria-hidden="true">↗</span>
            </a>
            <a className={`workflow__step ${items.length > 0 ? "is-done" : totalMaterials > 0 ? "is-current" : ""}`} href="#composicao">
              <span className="workflow__number">02</span>
              <span><strong>Monte o projeto</strong><small>Adicione itens e quantidades</small></span>
              <span className="workflow__arrow" aria-hidden="true">↗</span>
            </a>
            <a className={`workflow__step ${result && !result.error ? "is-done" : items.length > 0 ? "is-current" : ""}`} href="#resultados">
              <span className="workflow__number">03</span>
              <span><strong>Veja o impacto</strong><small>Compare carbono e custo</small></span>
              <span className="workflow__arrow" aria-hidden="true">↗</span>
            </a>
          </section>

          <div className="dashboard-metrics">
            <StatCard label="Materiais ativos" value={String(totalMaterials)} />
            <StatCard
              label="Categorias"
              value={String(totalCategories)}
              tone="accent"
            />
            <StatCard
              label="Custo estimado"
              value={currencyFmt.format(displayTotalCost)}
            />
            <StatCard
              label="Pegada estimada"
              value={`${numberFmt.format(displayTotalImpact)} kgCO2eq`}
              tone="success"
            />
          </div>

          {error && (
            <div className="alert alert-danger app-alert mb-0 load-error" role="alert">
              <span>{error} Verifique a conexão e tente novamente.</span>
              <button className="btn btn-outline-danger btn-sm" onClick={loadMaterials}>Tentar novamente</button>
            </div>
          )}

          <div className="dashboard-grid">
            <div className="dashboard-grid__main">
              <AppSection
                id="resultados"
                eyebrow="Resultado"
                title="Resumo do impacto"
                description="Veja o resumo do cálculo, os maiores emissores e os detalhes por material."
                actions={
                  <button
                    className="btn btn-outline-dark btn-sm"
                    onClick={exportToExcel}
                    disabled={!result || Boolean(result.error) || exporting || calculating}
                  >
                    <span className="btn-label">
                      <AppIcon name="download" />
                      {exporting ? "Exportando..." : "Exportar Excel"}
                    </span>
                  </button>
                }
              >
                {exportError && <div className="alert alert-danger app-alert" role="alert">{exportError}</div>}
                {calculating ? (
                  <div className="empty-state" role="status">
                    <span className="loading-spinner" aria-hidden="true" />
                    <strong>Calculando o impacto...</strong>
                    <p className="mb-0">Estamos reunindo os dados de carbono e custo do projeto.</p>
                  </div>
                ) : !result ? (
                  <div className="empty-state">
                    <strong>O resultado aparecerá aqui.</strong>
                    <p className="mb-0">
                      {items.length === 0 ? "Adicione materiais ao projeto para começar." : "Seu projeto está pronto. Calcule o impacto para ver os gráficos e exportar os dados."}
                    </p>
                    <a className="btn btn-outline-primary btn-sm" href="#composicao">Ir para composição</a>
                  </div>
                ) : result.error ? (
                  <div className="alert alert-danger app-alert mb-0 load-error" role="alert">
                    <span>Não foi possível calcular o impacto. Confira a conexão e tente novamente.</span>
                    <button className="btn btn-outline-danger btn-sm" onClick={calculate}>Tentar novamente</button>
                  </div>
                ) : (
                  <>
                    <div className="impact-hero">
                      <div>
                        <span className="impact-hero__label">Pegada total</span>
                        <strong className="impact-hero__value">
                          {numberFmt.format(displayTotalImpact)} kgCO2eq
                        </strong>
                      </div>
                      <div className="impact-hero__meta">
                        <span>Leitura da API</span>
                        <strong>
                          {typeof result.apiTotal === "number"
                            ? `${numberFmt.format(result.apiTotal)} kgCO2eq`
                            : "Aguardando valor"}
                        </strong>
                      </div>
                    </div>

                    {displayUnpricedItems > 0 && (
                      <div
                        className="alert alert-warning app-alert mb-3"
                        role="alert"
                      >
                        {displayUnpricedItems} item(ns) estão sem custo unitário
                        cadastrado. O comparativo de custo considera apenas os
                        itens com preco preenchido.
                      </div>
                    )}

                    <div className="mini-highlight-grid">
                      <div className="mini-highlight">
                        <span>Itens avaliados</span>
                        <strong>{breakdown.length}</strong>
                      </div>
                      <div className="mini-highlight">
                        <span>Maior emissor</span>
                        <strong>{topBreakdown[0]?.nome || "Sem dados"}</strong>
                      </div>
                      <div className="mini-highlight">
                        <span>Custo total</span>
                        <strong>{currencyFmt.format(displayTotalCost)}</strong>
                      </div>
                      <div className="mini-highlight">
                        <span>Maior custo</span>
                        <strong>{highestCostItem?.nome || "Sem dados"}</strong>
                      </div>
                    </div>

                    {breakdown.length > 0 && (
                      <div className="chart-grid">
                        <div className="chart-panel">
                          <h3>Impacto por item</h3>
                          <div className="chart-box">
                            <Bar
                              data={barData}
                              options={{
                                responsive: true,
                                scales: {
                                  x: {
                                    ticks: { color: chartTextColor },
                                    grid: { display: false },
                                  },
                                  y: {
                                    ticks: { color: chartTextColor },
                                    grid: { color: chartGridColor },
                                  },
                                },
                                plugins: { legend: { display: false } },
                              }}
                            />
                          </div>
                        </div>
                        <div className="chart-panel">
                          <h3>Custo x impacto por item</h3>
                          <div className="chart-box">
                            <Bar
                              data={costVsImpactData}
                              options={{
                                responsive: true,
                                scales: {
                                  x: {
                                    ticks: { color: chartTextColor },
                                    grid: { display: false },
                                  },
                                  yImpact: {
                                    type: "linear",
                                    position: "left",
                                    ticks: { color: chartTextColor },
                                    grid: { color: chartGridColor },
                                  },
                                  yCost: {
                                    type: "linear",
                                    position: "right",
                                    ticks: {
                                      color: chartTextColor,
                                      callback: (value) => `R$ ${value}`,
                                    },
                                    grid: { drawOnChartArea: false },
                                  },
                                },
                                plugins: {
                                  legend: {
                                    labels: { color: chartTextColor },
                                  },
                                },
                              }}
                            />
                          </div>
                        </div>
                        <div className="chart-panel">
                          <h3>Maiores emissores</h3>
                          <div className="chart-box">
                            <Doughnut
                              data={doughnutData}
                              options={{
                                responsive: true,
                                plugins: {
                                  legend: {
                                    position: "bottom",
                                    labels: { color: chartTextColor },
                                  },
                                },
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="comparison-strip">
                      <div className="comparison-strip__card">
                        <span>Impacto por custo</span>
                        <strong>
                          {(result?.apiImpactPerReal ?? null) != null
                            ? `${numberFmt.format(result?.apiImpactPerReal || 0)} kgCO2eq/R$`
                            : displayTotalCost > 0
                              ? `${numberFmt.format(displayTotalImpact / displayTotalCost)} kgCO2eq/R$`
                            : "Sem custo"}
                        </strong>
                      </div>
                      <div className="comparison-strip__card">
                        <span>Melhor eficiencia</span>
                        <strong>
                          {costEfficiencyLeader
                            ? costEfficiencyLeader.nome
                            : "Sem dados"}
                        </strong>
                      </div>
                    </div>

                    <div className="table-responsive">
                      <table className="table align-middle">
                        <thead>
                          <tr>
                            <th>Item</th>
                            <th className="text-end">Quantidade</th>
                            <th className="text-end">Coeficiente</th>
                            <th className="text-end">Impacto</th>
                            <th className="text-end">Custo total</th>
                            <th className="text-end">Impacto/R$</th>
                          </tr>
                        </thead>
                        <tbody>
                          {breakdown.map((item) => (
                            <tr key={`${item.id}-${item.nome}`}>
                              <td data-label="Item">
                                <div className="fw-semibold">{item.nome}</div>
                                <div className="text-muted small">{item.id}</div>
                              </td>
                              <td className="text-end" data-label="Quantidade">
                                {numberFmt.format(item.quantidade)} {item.unidade}
                              </td>
                              <td className="text-end" data-label="Coeficiente">
                                {numberFmt.format(item.fator)} kgCO2eq/
                                {item.unidade || "-"}
                              </td>
                              <td className="text-end fw-semibold" data-label="Impacto">
                                {numberFmt.format(item.impacto)} kgCO2eq
                              </td>
                              <td className="text-end" data-label="Custo total">
                                {item.custoTotal != null
                                  ? currencyFmt.format(item.custoTotal)
                                  : "Não informado"}
                              </td>
                              <td className="text-end" data-label="Impacto/R$">
                                {item.impactoPorReal != null
                                  ? `${numberFmt.format(item.impactoPorReal)} kgCO2eq/R$`
                                  : "Sem base"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </AppSection>

              <AppSection
                id="materiais"
                eyebrow="Catálogo"
                title="Materiais cadastrados"
                description="Mantenha os fatores dos materiais organizados para novos projetos."
                actions={
                  <div className="action-row">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setMaterialsModalOpen(true)}
                    >
                      <span className="btn-label">
                        <AppIcon name="add" />
                        Novo material
                      </span>
                    </button>
                    <button
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => setCatalogOpen(true)}
                    >
                      <span className="btn-label">
                        <AppIcon name="catalog" />
                        Abrir catálogo
                      </span>
                    </button>
                  </div>
                }
              >
                <div className="project-summary-strip">
                  <div>
                    <span>Total de materiais</span>
                    <strong>{totalMaterials}</strong>
                  </div>
                  <div>
                    <span>Categorias ativas</span>
                    <strong>{totalCategories}</strong>
                  </div>
                  <div>
                    <span>Busca atual</span>
                    <strong>{search || "Sem filtro"}</strong>
                  </div>
                </div>

                {loading ? (
                  <div className="empty-state" role="status">
                    <span className="loading-spinner" aria-hidden="true" />
                    <strong>Carregando materiais...</strong>
                  </div>
                ) : error ? (
                  <div className="empty-state empty-state--soft">
                    <strong>Catálogo indisponível no momento.</strong>
                    <p className="mb-0">Use “Tentar novamente” acima para recarregar os materiais.</p>
                  </div>
                ) : materials.length === 0 ? (
                  <div className="empty-state empty-state--soft">
                    <strong>Nenhum material cadastrado.</strong>
                    <p className="mb-0">
                      Cadastre o primeiro material para começar seu projeto.
                    </p>
                    <button className="btn btn-primary btn-sm" onClick={() => setMaterialsModalOpen(true)}>Cadastrar material</button>
                  </div>
                ) : (
                  <div className="catalog-preview">
                    {materials.slice(0, 4).map((material) => (
                      <div key={material.id} className="catalog-preview__item">
                        <div>
                          <span>{material.nome}</span>
                          <p>
                            {material.categoria || "Sem categoria"} •{" "}
                            {material.unidade}
                          </p>
                        </div>
                        <span>{numberFmt.format(material.pegada_carbono)} kg</span>
                      </div>
                    ))}
                  </div>
                )}
              </AppSection>
            </div>

            <div className="dashboard-grid__side">
              <AppSection
                id="composicao"
                eyebrow="Projeto"
                title="Composição atual"
                description="Adicione materiais e quantidades para calcular o impacto do projeto."
                actions={
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => error ? loadMaterials() : totalMaterials === 0 ? setMaterialsModalOpen(true) : setAddItemModalOpen(true)}
                  >
                    <span className="btn-label">
                      <AppIcon name="project" />
                      {error ? "Recarregar materiais" : totalMaterials === 0 ? "Cadastrar material" : "Adicionar item"}
                    </span>
                  </button>
                }
              >
                <div className="project-draft-bar">
                  <div className="project-draft-bar__field">
                    <label htmlFor="project-name">Nome do projeto</label>
                    <input
                      id="project-name"
                      value={projectName}
                      maxLength={80}
                      onChange={(event) => setProjectName(event.target.value)}
                      onBlur={() => setProjectName((name) => name.trim() || "Meu projeto")}
                      aria-describedby="draft-status"
                    />
                  </div>
                  <span id="draft-status" className={`draft-status ${draftSaved ? "is-saved" : "is-error"}`} role="status">
                    {draftSaved ? "Salvo neste navegador" : "Não foi possível salvar neste navegador"}
                  </span>
                </div>
                <div className="project-summary-strip">
                  <div>
                    <span>Itens</span>
                    <strong>{items.length}</strong>
                  </div>
                  <div>
                    <span>Quantidade</span>
                    <strong>{numberFmt.format(totalItems)}</strong>
                  </div>
                  <div>
                    <span>Status</span>
                    <strong>{items.length > 0 ? "Pronto" : "Vazio"}</strong>
                  </div>
                </div>

                {items.length === 0 ? (
                  <div className="empty-state">
                    <strong>Seu projeto ainda está vazio.</strong>
                    <p className="mb-0">
                      {error ? "Os materiais estão indisponíveis. Tente recarregar o catálogo." : totalMaterials === 0 ? "Cadastre um material e depois adicione ao projeto." : "Escolha um material e informe a quantidade usada."}
                    </p>
                    <button className="btn btn-primary btn-sm" onClick={() => error ? loadMaterials() : totalMaterials === 0 ? setMaterialsModalOpen(true) : setAddItemModalOpen(true)}>
                      {error ? "Recarregar materiais" : totalMaterials === 0 ? "Cadastrar material" : "Adicionar primeiro item"}
                    </button>
                  </div>
                ) : (
                  <div className="item-stack">
                    {items.map((item, index) => {
                      const material = materials.find(
                        (entry) => entry.id === item.materialId,
                      );
                      return (
                        <div key={index} className="project-item-card">
                          <div>
                            <span className="project-item-card__eyebrow">
                              Item {index + 1}
                            </span>
                            <h3>{material ? material.nome : item.materialId}</h3>
                            {!material && <p className="missing-material">Material não encontrado no catálogo. Remova este item para continuar.</p>}
                            <p>
                              {numberFmt.format(item.quantidade)}{" "}
                              {material?.unidade || "un"}
                            </p>
                          </div>
                          <div className="project-item-card__meta">
                            <span className="badge rounded-pill text-bg-light">
                              {material?.categoria || "Sem categoria"}
                            </span>
                            <button
                              className="btn btn-outline-danger btn-sm"
                              onClick={() => removeItem(index)}
                            >
                              <span className="btn-label">
                                <AppIcon name="delete" />
                                Remover
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="action-row mt-3">
                  {hasMissingMaterials && <p className="missing-material mb-0">Remova os itens sem material cadastrado antes de calcular.</p>}
                  <button
                    className="btn btn-success flex-fill"
                    onClick={calculate}
                    disabled={items.length === 0 || hasMissingMaterials || calculating}
                  >
                    <span className="btn-label">
                      <AppIcon name="calculate" />
                      {calculating ? "Calculando..." : "Calcular impacto"}
                    </span>
                  </button>
                  <button
                    className="btn btn-outline-secondary flex-fill"
                    onClick={() => {
                      if (window.confirm("Limpar todos os itens deste projeto?")) setItems([]);
                    }}
                    disabled={items.length === 0}
                  >
                    <span className="btn-label">
                      <AppIcon name="clear" />
                      Limpar
                    </span>
                  </button>
                </div>
              </AppSection>

              <AppSection
                eyebrow="Visão rápida"
                title="Panorama"
                description="Indicadores compactos para acompanhar o que esta mais pesado no projeto."
              >
                <div className="mini-overview">
                  <div className="mini-overview__row">
                    <span>Último cálculo</span>
                    <strong>
                      {result?.calculatedAt
                        ? new Date(result.calculatedAt).toLocaleString("pt-BR")
                        : "Não realizado"}
                    </strong>
                  </div>
                  <div className="mini-overview__row">
                    <span>Maior emissor</span>
                    <strong>{topBreakdown[0]?.nome || "Sem dados"}</strong>
                  </div>
                  <div className="mini-overview__row">
                    <span>Busca no catálogo</span>
                    <strong>{materialSearch || "Sem busca"}</strong>
                  </div>
                </div>
              </AppSection>
            </div>
          </div>
          <Ods12Panel apiUrl={apiUrl} userId={user.id} token={user.token} materials={materials} items={items} />
        </div>
      )}

      {catalogOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Catálogo de materiais"
          onClick={() => setCatalogOpen(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
              <div>
                <h2 className="h5 mb-1">Catálogo de materiais</h2>
                <div className="text-muted">
                  Consulte, edite ou remova materiais cadastrados.
                </div>
              </div>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setCatalogOpen(false)}
              >
                <span className="btn-label">
                  <AppIcon name="close" />
                  Fechar
                </span>
              </button>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-12 col-md-7">
                <input
                  className="form-control"
                  placeholder="Buscar material..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-5">
                <select
                  className="form-select"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                >
                  <option value="">Todas as categorias</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-sm align-middle catalog-table">
                <thead>
                  <tr>
                    <th>Material</th>
                    <th>Categoria</th>
                    <th className="text-end">Pegada</th>
                    <th className="text-end">Unidade</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMaterials.length === 0 && !loading && (
                    <tr>
                      <td colSpan={5} className="text-muted">
                        Nenhum material encontrado.
                      </td>
                    </tr>
                  )}
                  {filteredMaterials.map((material) => (
                    <tr key={material.id}>
                      <td data-label="Material">{material.nome}</td>
                      <td className="text-muted" data-label="Categoria">
                        {material.categoria || "-"}
                      </td>
                      <td className="text-end" data-label="Pegada">
                        {material.pegada_carbono}
                      </td>
                      <td className="text-end" data-label="Unidade">
                        {material.unidade}
                      </td>
                      <td className="text-end" data-label="Ações">
                        <div className="btn-group btn-group-sm" role="group">
                          <button
                            className="btn btn-outline-primary"
                            onClick={() => startEdit(material)}
                          >
                            <span className="btn-label">
                              <AppIcon name="edit" />
                              Editar
                            </span>
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => deleteMaterial(material.id)}
                          >
                            <span className="btn-label">
                              <AppIcon name="delete" />
                              Excluir
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {materialsModalOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Gerenciar materiais"
          onClick={() => setMaterialsModalOpen(false)}
        >
          <div
            className="modal-card modal-card--form"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
              <div>
                <h2 className="h5 mb-1">Gerenciar Materiais</h2>
                <div className="text-muted">
                  Cadastre o coeficiente de carbono para usar nos cálculos.
                </div>
              </div>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setMaterialsModalOpen(false)}
              >
                <span className="btn-label">
                  <AppIcon name="close" />
                  Fechar
                </span>
              </button>
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-4">
                <label className="form-label">ID (nome único)</label>
                <input
                  className="form-control"
                  value={materialForm.id}
                  onChange={(e) =>
                    setMaterialForm((state) => ({ ...state, id: e.target.value }))
                  }
                  placeholder="ex: madeira_certificada"
                  disabled={!!editingId}
                />
              </div>
              <div className="col-12 col-md-8">
                <label className="form-label">Nome</label>
                <input
                  className="form-control"
                  value={materialForm.nome}
                  onChange={(e) =>
                    setMaterialForm((state) => ({
                      ...state,
                      nome: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Categoria</label>
                <input
                  className="form-control"
                  value={materialForm.categoria}
                  onChange={(e) =>
                    setMaterialForm((state) => ({
                      ...state,
                      categoria: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Unidade</label>
                <input
                  className="form-control"
                  value={materialForm.unidade}
                  onChange={(e) =>
                    setMaterialForm((state) => ({
                      ...state,
                      unidade: e.target.value,
                    }))
                  }
                  placeholder="m2, kg, m3..."
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Coef. carbono</label>
                <input
                  type="number"
                  className="form-control"
                  value={materialForm.pegada_carbono}
                  onChange={(e) =>
                    setMaterialForm((state) => ({
                      ...state,
                      pegada_carbono: e.target.value,
                    }))
                  }
                  placeholder="kgCO2eq / unidade"
                  min={0}
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Custo unitário</label>
                <input
                  type="number"
                  className="form-control"
                  value={materialForm.custo_unitario}
                  onChange={(e) =>
                    setMaterialForm((state) => ({
                      ...state,
                      custo_unitario: e.target.value,
                    }))
                  }
                  placeholder="opcional"
                  min={0}
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Consumo de água (L/unidade)</label>
                <input type="number" min={0} step="any" className="form-control" value={materialForm.consumo_agua}
                  onChange={(e) => setMaterialForm((state) => ({ ...state, consumo_agua: e.target.value }))} />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Potencial de reciclagem (%)</label>
                <input type="number" min={0} max={100} step="any" className="form-control" value={materialForm.potencial_reciclagem}
                  onChange={(e) => setMaterialForm((state) => ({ ...state, potencial_reciclagem: e.target.value }))} />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label">Vida útil (anos)</label>
                <input type="number" min={0} step="any" className="form-control" value={materialForm.vida_util}
                  onChange={(e) => setMaterialForm((state) => ({ ...state, vida_util: e.target.value }))} />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label">Fonte dos fatores</label>
                <input className="form-control" value={materialForm.fonte_dados} placeholder="Estudo, fornecedor ou medição"
                  onChange={(e) => setMaterialForm((state) => ({ ...state, fonte_dados: e.target.value }))} />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label">Data de referência</label>
                <input type="date" className="form-control" value={materialForm.data_referencia}
                  onChange={(e) => setMaterialForm((state) => ({ ...state, data_referencia: e.target.value }))} />
              </div>
            </div>

            {crudError && (
              <div className="alert alert-warning mt-3" role="alert">
                {crudError}
              </div>
            )}

            <div className="d-flex gap-2 mt-3">
              <button
                className="btn btn-primary"
                onClick={saveMaterial}
                disabled={saving}
              >
                <span className="btn-label">
                  <AppIcon name="save" />
                  {editingId ? "Atualizar material" : "Salvar material"}
                </span>
              </button>
              <button
                className="btn btn-outline-secondary"
                onClick={resetForm}
                disabled={saving}
              >
                <span className="btn-label">
                  <AppIcon name="reset" />
                  Limpar
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {addItemModalOpen && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Adicionar item ao projeto"
          onClick={() => setAddItemModalOpen(false)}
        >
          <div
            className="modal-card modal-card--form"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
              <div>
                <h2 className="h5 mb-1">Adicionar item</h2>
                <div className="text-muted">
                  Selecione o material e informe a quantidade.
                </div>
              </div>
              <button
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setAddItemModalOpen(false)}
              >
                <span className="btn-label">
                  <AppIcon name="close" />
                  Fechar
                </span>
              </button>
            </div>

            <div className="mb-3">
              <label className="form-label">Buscar material</label>
              <input
                className="form-control"
                value={materialSearch}
                onChange={(e) => setMaterialSearch(e.target.value)}
                placeholder="Digite para buscar..."
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Selecionar no dropdown</label>
              <select
                className="form-select"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                <option value="">Selecione um material</option>
                {filteredMaterialOptions.map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.nome} ({material.unidade})
                  </option>
                ))}
              </select>
              {selectedMaterial && (
                <div className="form-text">
                  Pegada: {selectedMaterial.pegada_carbono} kgCO2eq /{" "}
                  {selectedMaterial.unidade}
                </div>
              )}
            </div>

            <div className="mb-3">
              <label className="form-label">Quantidade</label>
              <input
                type="number"
                className="form-control"
                value={qty || ""}
                onChange={(e) => setQty(Number(e.target.value))}
                placeholder="0"
                min={0}
              />
            </div>

            {formError && (
              <div className="alert alert-warning py-2" role="alert">
                {formError}
              </div>
            )}

            <button
              className="btn btn-primary w-100"
              onClick={() => {
                const added = addItem();
                if (added) setAddItemModalOpen(false);
              }}
            >
              <span className="btn-label">
                <AppIcon name="project" />
                Adicionar ao projeto
              </span>
            </button>
          </div>
        </div>
      )}

      <button
        className="btn floating-theme-toggle"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label={
          theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
        }
        title={theme === "dark" ? "Tema claro" : "Tema escuro"}
      >
        <span className="btn-label">
          <AppIcon name={theme === "dark" ? "sun" : "moon"} />
          {theme === "dark" ? "Light" : "Dark"}
        </span>
      </button>
    </div>
  );
}
