import type { CaseRecord, CaseStatus } from "../types";

const storageKey = "casoteca-cases-v1";
const caseStatuses: CaseStatus[] = ["Pendiente de validación", "Aprobado", "Cambios solicitados"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCaseRecord(value: unknown): value is CaseRecord {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.category === "string" &&
    typeof value.context === "string" &&
    Array.isArray(value.questions) &&
    value.questions.every((question) => typeof question === "string") &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.createdBy === "string" &&
    (value.validationNote === undefined || typeof value.validationNote === "string") &&
    (value.validatedBy === undefined || typeof value.validatedBy === "string") &&
    (value.validatedAt === undefined ||
      (typeof value.validatedAt === "string" && Number.isFinite(Date.parse(value.validatedAt)))) &&
    caseStatuses.some((status) => status === value.status)
  );
}

export function loadCases(): CaseRecord[] {
  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(storageKey);
  } catch (error) {
    throw new Error("No se pudo acceder al almacenamiento local del navegador.", { cause: error });
  }

  if (!serialized) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch (error) {
    throw new Error("Los casos guardados en este navegador no se pudieron leer.", { cause: error });
  }

  if (!Array.isArray(parsed) || !parsed.every(isCaseRecord)) {
    throw new Error("Los casos guardados tienen un formato inválido.");
  }

  return parsed;
}

export function saveCases(cases: CaseRecord[]) {
  window.localStorage.setItem(storageKey, JSON.stringify(cases));
}

export function formatCaseDate(value: string) {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function caseStatusColor(status: CaseStatus) {
  switch (status) {
    case "Pendiente de validación":
      return "bg-univ-yellow";
    case "Aprobado":
      return "bg-emerald-600";
    case "Cambios solicitados":
      return "bg-orange-500";
  }
}
