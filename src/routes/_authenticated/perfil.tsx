import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { ROLE_LABEL, SEDE } from "@/lib/demo-session";
import { PageHero } from "@/components/app/page-hero";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const Route = createFileRoute("/_authenticated/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil · Actividades UTP" },
      { name: "description", content: "Tu nombre, carrera, facultad, sede e ID estudiantil." },
      { property: "og:title", content: "Mi perfil · Actividades UTP" },
      { property: "og:description", content: "Tu nombre, carrera, facultad, sede e ID estudiantil." },
    ],
  }),
  component: Perfil,
});

function Perfil() {
  const { profile, demo, displayName, email, roles } = useAuth();
  // cada fila es [etiqueta, valor]; "—" significa "sin dato"
  const rows: [string, string][] = [
    ["Nombre", displayName || "—"],
    ["Rol", roles.length ? roles.map((r) => ROLE_LABEL[r]).join(", ") : "—"],
    ["Facultad", profile?.facultad || demo?.facultad || "—"],
    ["Carrera", profile?.carrera || "—"],
    ["ID estudiantil", profile?.id_estudiantil || "—"],
    ["Sede", SEDE],
  ];
  return (
    <>
      <PageHero eyebrow="Actividades UTP" title="Mi perfil" description="Tu nombre, carrera, facultad, sede e ID estudiantil." />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-2xl bg-card p-6 shadow-card">
          <div className="flex items-center gap-4">
            <Avatar className="size-24 border-2 border-dashed border-primary/40">
              {profile?.foto_url && <AvatarImage src={profile.foto_url} alt="" />}
              <AvatarFallback className="bg-primary-soft text-sm font-bold text-primary">Foto</AvatarFallback>
            </Avatar>
            <p className="text-sm text-muted-foreground">{email}</p>
          </div>
          <dl className="mt-6 divide-y">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3">
                <dt className="font-semibold">{k}</dt>
                <dd className="text-right text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </>
  );
}