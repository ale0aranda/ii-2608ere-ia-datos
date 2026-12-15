import type { ResponseRecord } from "../types";

const storageKey = "casoteca-responses-v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isResponseRecord(value: unknown): value is ResponseRecord {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.caseId === "string" &&
    Array.isArray(value.answers) &&
    value.answers.every((answer) => typeof answer === "string") &&
    typeof value.submittedBy === "string" &&
    typeof value.submittedAt === "string" &&
    Number.isFinite(Date.parse(value.submittedAt))
  );
}

export function loadResponses(): ResponseRecord[] {
  let serialized: string | null;
  try {
    serialized = window.localStorage.getItem(storageKey);
  } catch (error) {
    throw new Error("No se pudo acceder al almacenamiento local de respuestas.", { cause: error });
  }

  if (!serialized) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch (error) {
    throw new Error("Las respuestas guardadas en este navegador no se pudieron leer.", {
      cause: error,
    });
  }

  if (!Array.isArray(parsed) || !parsed.every(isResponseRecord)) {
    throw new Error("Las respuestas guardadas tienen un formato inválido.");
  }

  return parsed;
}
