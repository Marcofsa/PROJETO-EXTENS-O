export type ProjectItem = {
  materialId: string;
  quantidade: number;
};

export type ProjectDraft = {
  name: string;
  items: ProjectItem[];
};

const storageKey = (userId: number) => `calcCarbo:projectDraft:v1:${userId}`;

export function loadProjectDraft(userId: number): ProjectDraft {
  const fallback = { name: "Meu projeto", items: [] };
  try {
    const raw = window.localStorage.getItem(storageKey(userId));
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;
    const draft = parsed as Partial<ProjectDraft>;
    const name = typeof draft.name === "string" && draft.name.trim()
      ? draft.name.trim().slice(0, 80)
      : fallback.name;
    const items = Array.isArray(draft.items)
      ? draft.items.filter((item): item is ProjectItem =>
        item != null &&
        typeof item.materialId === "string" &&
        item.materialId.length > 0 &&
        typeof item.quantidade === "number" &&
        Number.isFinite(item.quantidade) &&
        item.quantidade > 0,
      ).slice(0, 500)
      : [];
    return { name, items };
  } catch {
    return fallback;
  }
}

export function saveProjectDraft(userId: number, draft: ProjectDraft): boolean {
  try {
    window.localStorage.setItem(storageKey(userId), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}
