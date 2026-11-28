import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { myRegistrationsQuery } from "@/lib/data";
import { EventCard } from "@/components/app/event-card";
import { EmptyState } from "@/components/app/empty-state";
import { PageHero } from "@/components/app/page-hero";

export const Route = createFileRoute("/_authenticated/historial")({
  head: () => ({
    meta: [
      { title: "Historial · Actividades UTP" },
      { name: "description", content: "Las actividades a las que asististe." },
      { property: "og:title", content: "Historial · Actividades UTP" },
      { property: "og:description", content: "Las actividades a las que asististe." },
    ],
  }),
  component: Historial,
});

function Historial() {
  const { user } = useAuth();
  const { data } = useQuery(myRegistrationsQuery(user?.id));
  const attended = (data ?? []).filter((r) => r.asistio && r.event); // asistencia confirmada por el organizador

  return (
    <>
      <PageHero eyebrow="Actividades UTP" title="Historial" description="Las actividades a las que asististe." />
      <section className="mx-auto max-w-7xl px-4 py-10">
        {attended.length === 0 ? (
          <EmptyState icon={<History className="size-6" />} title="Aún no se han realizado actividades" />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {attended.map((r) => (
              <EventCard key={r.id} event={r.event!} registered />
            ))}
          </div>
        )}
      </section>
    </>
  );
}