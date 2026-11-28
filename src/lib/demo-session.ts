import type { AppRole } from "./types";

// Datos de la sesión de demostración (no usa Supabase)
export type DemoSession = { role: AppRole; nombre: string; facultad: string };

export const SEDE = "Panamá Oeste";

export const FACULTADES = [
  "Facultad de Ciencias y Tecnología",
  "Facultad de Ingeniería Civil",
  "Facultad de Ingeniería Eléctrica",
  "Facultad de Ingeniería Industrial",
  "Facultad de Ingeniería Mecánica",
  "Facultad de Ingeniería de Sistemas Computacionales",
] as const;

export const ROLE_LABEL: Record<AppRole, string> = {
  estudiante: "Estudiante",
  organizador: "Organizador",
  administrador: "Administrador",
};

const KEY = "utp-demo-session"; // nombre bajo el que se guarda en el navegador

export function getDemoSession(): DemoSession | null {
  if (typeof window === "undefined") return null; // en el servidor no existe localStorage
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DemoSession) : null;
  } catch {
    return null;
  }
}

export function saveDemoSession(s: DemoSession) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* si el navegador bloquea el almacenamiento, no pasa nada */
  }
}

export function clearDemoSession() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* nada que hacer */
  }
}