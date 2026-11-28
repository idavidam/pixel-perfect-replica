import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { myRegistrationsQuery } from "@/lib/data";
import { EventCard } from "@/components/app/event-card";
import { EmptyState } from "@/components/app/empty-state";
import { PageHero } from "@/components/app/page-hero";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/mi-horario")({
  head: () => ({
    meta: [
      { title: "Mi horario · Actividades UTP" },
      { name: "description", content: "Las actividades en las que te has inscrito." },
      { property: "og:title", content: "Mi horario · Actividades UTP" },
      { property: "og:description", content: "Las actividades en las que te has inscrito." },
    ],
  }),
  component: MiHorario,
});

function MiHorario() {
  const { user } = useAuth(); // en modo demo no hay user, así que la consulta no se ejecuta
  const { data } = useQuery(myRegistrationsQuery(user?.id));
  const upcoming = (data ?? [])
    .filter((r) => r.estado === "inscrito" && r.event && new Date(r.event.fecha_fin) > new Date())
    .sort((a, b) => +new Date(a.event!.fecha_inicio) - +new Date(b.event!.fecha_inicio));

  return (
    <>
      <PageHero eyebrow="Actividades UTP" title="Mi horario" description="Las actividades en las que te has inscrito." />
      <section className="mx-auto max-w-7xl px-4 py-10">
        {upcoming.length === 0 ? (
          <EmptyState icon={<CalendarDays className="size-6" />} title="Aún no hay actividades que hayas elegido">
            <Button asChild variant="outline" className="mt-2">
              <Link to="/cronograma">Explorar el cronograma</Link>
            </Button>
          </EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((r) => (
              <EventCard key={r.id} event={r.event!} registered />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
