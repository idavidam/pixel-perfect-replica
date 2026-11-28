import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { publicEventsQuery } from "@/lib/data";
import { EventCard } from "@/components/app/event-card";
import { LogoStrip } from "@/components/app/logo-strip";
import { PageHero } from "@/components/app/page-hero";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Actividades UTP · Eventos de la Universidad Tecnológica de Panamá" },
      { name: "description", content: "Descubre, inscríbete y da seguimiento a las actividades de la UTP." },
      { property: "og:title", content: "Actividades UTP" },
      { property: "og:description", content: "Descubre, inscríbete y da seguimiento a las actividades de la UTP." },
    ],
  }),
  component: Index,
});

// Lunes 00:00 de la semana actual
function startOfWeek() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

const fmtDay = (d: Date) => d.toLocaleDateString("es-PA", { day: "numeric", month: "short" });

function Index() {
  const { data } = useQuery(publicEventsQuery);
  const { roles, demo, profile } = useAuth();

  // Si es estudiante, solo se muestran los eventos de su facultad
  const isStudent = roles.includes("estudiante") && roles.length === 1;
  const facultad = isStudent ? (demo?.facultad || profile?.facultad || "") : "";

  const weekStart = startOfWeek();
  const weekEnd = new Date(weekStart); // lunes siguiente a las 00:00 (límite exclusivo)
  weekEnd.setDate(weekEnd.getDate() + 7);
  const lastDay = new Date(weekEnd.getTime() - 1);

  const thisWeek = (data ?? []).filter(
    (e) =>
      e.estado === "publicado" &&
      new Date(e.fecha_inicio) < weekEnd &&
      new Date(e.fecha_fin) >= weekStart &&
      (!facultad || e.organization?.nombre === facultad),
  );

  return (
    <>
      <PageHero eyebrow="Universidad Tecnológica de Panamá" title="Todas las actividades UTP en un solo lugar" description="Conferencias, labor social, giras, ferias y más. Inscríbete con un clic.">
        <Button asChild variant="hero" size="lg"><Link to="/cronograma">Ver cronograma</Link></Button>
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="font-display text-2xl font-extrabold">
          {facultad ? "Esta semana en tu facultad" : "Actividades de esta semana"}
        </h2>
        <p className="mb-6 mt-1 text-sm text-muted-foreground">
          {fmtDay(weekStart)} – {fmtDay(lastDay)}
          {facultad && ` · ${facultad}`}
        </p>
        {thisWeek.length === 0 ? (
          <div className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">
            <p>{facultad ? "No hay actividades de tu facultad esta semana." : "No hay actividades programadas esta semana."}</p>
            <Button asChild variant="outline" className="mt-4"><Link to="/cronograma">Ver cronograma completo</Link></Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {thisWeek.map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        )}
      </section>
      <LogoStrip />
    </>
  );
}