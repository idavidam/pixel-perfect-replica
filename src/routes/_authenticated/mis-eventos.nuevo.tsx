import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { publicEventsQuery } from "@/lib/data";
import { dayKey, formatMonthYear, formatShortDate, monthKey } from "@/lib/format";
import { EventCard } from "@/components/app/event-card";
import { EmptyState } from "@/components/app/empty-state";
import { PageHero } from "@/components/app/page-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/mis-eventos/nuevo")({
  head: () => ({
    meta: [
      { title: "Cronograma · Actividades UTP" },
      { name: "description", content: "Todos los eventos de la UTP, por año, mes o semana." },
      { property: "og:title", content: "Cronograma · Actividades UTP" },
      {
        property: "og:description",
        content: "Todos los eventos de la UTP, por año, mes o semana.",
      },
    ],
  }),
  component: Cronograma,
});

type View = "anio" | "mes" | "semana";

const VISTAS: { id: View; label: string }[] = [
  { id: "anio", label: "Anual" },
  { id: "mes", label: "Mensual" },
  { id: "semana", label: "Semanal" },
];

// Plazos rápidos: desde hoy hasta hoy + N días
const PLAZOS = [
  { label: "Hoy", dias: 0 },
  { label: "Próximos 7 días", dias: 7 },
  { label: "Próximos 30 días", dias: 30 },
  { label: "Próximos 3 meses", dias: 90 },
];

// ---- Ayudas para trabajar con días en formato "AAAA-MM-DD" (así no hay problemas de zona horaria) ----
const toDate = (k: string) => new Date(`${k}T12:00:00Z`); // mediodía UTC: cae en el mismo día en Panamá
const toKey = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (k: string, n: number) => {
  const d = toDate(k);
  d.setUTCDate(d.getUTCDate() + n);
  return toKey(d);
};

// Primer y último día del periodo que contiene el día "anchor"
function periodRange(view: View, anchor: string): [string, string] {
  const [y, m] = anchor.split("-").map(Number) as [number, number];
  if (view === "anio") return [`${y}-01-01`, `${y}-12-31`];
  if (view === "mes") {
    const first = toKey(new Date(Date.UTC(y, m - 1, 1)));
    const last = toKey(new Date(Date.UTC(y, m, 0))); // día 0 del mes siguiente = último de este
    return [first, last];
  }
  const diaSemana = (toDate(anchor).getUTCDay() + 6) % 7; // lunes = 0 ... domingo = 6
  const lunes = addDays(anchor, -diaSemana);
  return [lunes, addDays(lunes, 6)];
}

// Mueve el periodo hacia atrás (-1) o hacia adelante (1)
function shift(view: View, anchor: string, dir: 1 | -1): string {
  const [y, m, d] = anchor.split("-").map(Number) as [number, number, number];
  if (view === "anio") {
    const ultimo = new Date(Date.UTC(y + dir, m, 0)).getUTCDate();
    return toKey(new Date(Date.UTC(y + dir, m - 1, Math.min(d, ultimo))));
  }
  if (view === "mes") return toKey(new Date(Date.UTC(y, m - 1 + dir, 1)));
  return addDays(anchor, 7 * dir);
}

function periodLabel(view: View, anchor: string) {
  const [a, b] = periodRange(view, anchor);
  if (view === "anio") return a.slice(0, 4);
  if (view === "mes") return formatMonthYear(toDate(a));
  return `${formatShortDate(toDate(a))} – ${formatShortDate(toDate(b))}`;
}

function Cronograma() {
  const { data, isLoading } = useQuery(publicEventsQuery);
  const hoy = dayKey(new Date());
  const [view, setView] = useState<View>("mes");
  const [anchor, setAnchor] = useState(hoy); // día de referencia del periodo que se muestra
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  // Si hay fechas en el buscador, mandan ellas; si no, manda el periodo (año, mes o semana)
  const conRango = desde !== "" || hasta !== "";
  const [from, to] = conRango
    ? [desde || "0000-01-01", hasta || "9999-12-31"]
    : periodRange(view, anchor);
  const invalido = conRango && from > to;

  const events = (data ?? [])
    .filter((e) => !invalido && dayKey(e.fecha_inicio) <= to && dayKey(e.fecha_fin) >= from)
    .sort((a, b) => +new Date(a.fecha_inicio) - +new Date(b.fecha_inicio));

  // Agrupar por mes (si el evento empezó antes del rango, va en el primer mes del rango)
  const porMes = new Map<string, typeof events>();
  for (const e of events) {
    const k = dayKey(e.fecha_inicio) < from ? from.slice(0, 7) : monthKey(e.fecha_inicio);
    porMes.set(k, [...(porMes.get(k) ?? []), e]);
  }

  const elegirVista = (v: View) => {
    setView(v);
    setDesde(""); // al elegir un periodo se limpia el buscador de fechas
    setHasta("");
  };
  const elegirPlazo = (dias: number) => {
    setDesde(hoy);
    setHasta(addDays(hoy, dias));
  };
  const limpiar = () => {
    setDesde("");
    setHasta("");
  };

  const descripcion = conRango
    ? `${desde ? `Desde el ${formatShortDate(toDate(desde))}` : "Hasta"}${
        desde && hasta ? " hasta el " : desde ? "" : " el "
      }${hasta ? formatShortDate(toDate(hasta)) : ""}`
    : periodLabel(view, anchor);

  return (
    <>
      <PageHero
        eyebrow="Cronograma"
        title="Todas las actividades"
        description="Eventos de la universidad ordenados por fecha."
      />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10">
        <div className="space-y-5 rounded-2xl bg-card p-5 shadow-card">
          {/* Periodo: anual, mensual o semanal */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1" role="group" aria-label="Periodo">
              {VISTAS.map((v) => (
                <Button
                  key={v.id}
                  type="button"
                  size="sm"
                  variant={!conRango && view === v.id ? "default" : "outline"}
                  aria-pressed={!conRango && view === v.id}
                  onClick={() => elegirVista(v.id)}
                >
                  {v.label}
                </Button>
              ))}
            </div>
            <div className={`flex items-center gap-1 ${conRango ? "opacity-40" : ""}`}>
              <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label="Periodo anterior"
                disabled={conRango}
                onClick={() => setAnchor(shift(view, anchor, -1))}
              >
                <ChevronLeft />
              </Button>
              <span className="min-w-36 text-center text-sm font-semibold capitalize">
                {periodLabel(view, anchor)}
              </span>
              <Button
                type="button"
                size="icon"
                variant="outline"
                aria-label="Periodo siguiente"
                disabled={conRango}
                onClick={() => setAnchor(shift(view, anchor, 1))}
              >
                <ChevronRight />
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={conRango}
                onClick={() => setAnchor(hoy)}
              >
                Hoy
              </Button>
            </div>
          </div>

          {/* Buscador por fecha o por plazo de tiempo */}
          <div className="space-y-3 border-t pt-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <CalendarDays className="size-4 text-primary" /> Buscar por fecha o plazo
            </p>
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="desde">Desde</Label>
                <Input
                  id="desde"
                  type="date"
                  value={desde}
                  onChange={(e) => setDesde(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hasta">Hasta</Label>
                <Input
                  id="hasta"
                  type="date"
                  value={hasta}
                  onChange={(e) => setHasta(e.target.value)}
                />
              </div>
              {conRango && (
                <Button type="button" variant="ghost" onClick={limpiar}>
                  <X /> Limpiar
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {PLAZOS.map((p) => (
                <Button
                  key={p.label}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => elegirPlazo(p.dias)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Para un solo día, pon la misma fecha en “Desde” y en “Hasta”.
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground" aria-live="polite">
          {isLoading
            ? "Cargando eventos…"
            : `${events.length} ${events.length === 1 ? "actividad" : "actividades"} · ${descripcion}`}
        </p>

        {invalido && (
          <p className="rounded-lg bg-primary-soft p-3 text-sm text-primary">
            La fecha “Desde” es posterior a “Hasta”. Corrige las fechas.
          </p>
        )}

        {!isLoading && !invalido && events.length === 0 && (
          <EmptyState
            icon={<CalendarDays className="size-6" />}
            title="No hay actividades en este periodo"
          >
            Prueba con otro mes, otra semana o un plazo más amplio.
          </EmptyState>
        )}

        {[...porMes.entries()].map(([k, lista]) => (
          <section key={k}>
            <h2 className="mb-4 font-display text-xl font-extrabold capitalize">
              {formatMonthYear(toDate(`${k}-01`))}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {lista.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}