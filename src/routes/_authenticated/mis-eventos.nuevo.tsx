import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
<<<<<<< HEAD
import { useRef, useState } from "react";
import { ImagePlus, PlusCircle, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { campusesQuery, categoriesQuery, friendlyError, organizationsQuery, uploadImage } from "@/lib/data";
=======
import { useState } from "react";
import { PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { campusesQuery, categoriesQuery, organizationsQuery } from "@/lib/data";
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
import { localInputToIso } from "@/lib/format";
import {
  MODALITY_LABEL,
  MODE_LABEL,
  type EventFull,
  type EventStatus,
  type Modality,
  type RegistrationMode,
} from "@/lib/types";
import { EventCard } from "@/components/app/event-card";
import { EmptyState } from "@/components/app/empty-state";
import { PageHero } from "@/components/app/page-hero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/mis-eventos/nuevo")({
  head: () => ({
    meta: [
      { title: "Crear evento · Actividades UTP" },
      { name: "description", content: "Crea un evento con vista previa en vivo." },
      { property: "og:title", content: "Crear evento · Actividades UTP" },
      { property: "og:description", content: "Crea un evento con vista previa en vivo." },
    ],
  }),
  component: NuevoEvento,
});

// Valores iniciales del formulario (todo en texto, como lo entregan los inputs)
const EMPTY = {
  titulo: "",
  descripcion: "",
  categoria_id: "",
  organizacion_id: "",
<<<<<<< HEAD
  sede_id: "",
  publico_objetivo: "",
=======
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
  inicio: "",
  fin: "",
  modalidad: "presencial" as Modality,
  ubicacion: "",
  enlace_virtual: "",
  cupos: "",
  modo: "obligatoria" as RegistrationMode,
  limite: "",
  horas: "0",
  requisitos: "",
  banner_url: "",
  destacado: false,
};

const selectCls = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function NuevoEvento() {
  const { user, demo, isStaff, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: categories = [] } = useQuery(categoriesQuery);
  const { data: organizations = [] } = useQuery(organizationsQuery);
  const { data: campuses = [] } = useQuery(campusesQuery);
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
<<<<<<< HEAD
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
=======
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d

  // set("titulo") devuelve la función que actualiza ese campo
  const set =
    (k: keyof typeof EMPTY) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setF((p) => ({ ...p, [k]: e.target.value }));

  if (loading) return null;
  if (!isStaff) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={<PlusCircle className="size-6" />}
          title="Solo para organizadores y administradores"
        >
          Entra con uno de esos roles para crear actividades.
        </EmptyState>
      </div>
    );
  }

<<<<<<< HEAD
  // Sede elegida; si aún no se elige, Panamá Oeste (o la primera activa que exista)
  const activeCampuses = campuses.filter((c) => c.activa || c.id === f.sede_id);
  const defaultSedeId =
    activeCampuses.find((c) => c.nombre.toLowerCase().includes("oeste"))?.id ??
    activeCampuses[0]?.id ??
    null;
  const sedeId = f.sede_id || defaultSedeId;

  const onPickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // permite volver a elegir el mismo archivo
    if (!file) return;
    if (!user) {
      return void toast.error("Estás en modo demostración: para subir imágenes entra con una cuenta real.");
    }
    if (!file.type.startsWith("image/")) return void toast.error("El archivo debe ser una imagen (JPG, PNG o WebP).");
    if (file.size > 5 * 1024 * 1024) return void toast.error("La imagen pesa más de 5 MB. Elige una más liviana.");
    setUploading(true);
    try {
      const url = await uploadImage(user.id, file);
      setF((p) => ({ ...p, banner_url: url }));
      toast.success("Imagen subida");
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setUploading(false);
    }
  };
=======
  // La sede por defecto es Panamá Oeste (o la primera que exista)
  const sedeId =
    campuses.find((c) => c.nombre.toLowerCase().includes("oeste"))?.id ?? campuses[0]?.id ?? null;
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d

  const save = async (estado: EventStatus) => {
    if (!user) {
      toast.error("Estás en modo demostración: para guardar eventos entra con una cuenta real.");
      return;
    }
    const inicio = localInputToIso(f.inicio);
    const fin = localInputToIso(f.fin);
    if (!f.titulo.trim()) return void toast.error("Escribe el título");
    if (!f.categoria_id) return void toast.error("Elige una categoría");
<<<<<<< HEAD
    if (uploading) return void toast.error("Espera a que termine de subirse la imagen");
=======
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
    if (!inicio || !fin) return void toast.error("Indica la fecha de inicio y de fin");
    if (new Date(fin) < new Date(inicio))
      return void toast.error("El fin no puede ser antes del inicio");

    setBusy(true);
    const { data, error } = await supabase
      .from("events")
      .insert({
        titulo: f.titulo.trim(),
        descripcion: f.descripcion,
        categoria_id: f.categoria_id,
        organizacion_id: f.organizacion_id || null,
        sede_id: sedeId,
<<<<<<< HEAD
        publico_objetivo: f.publico_objetivo.trim(),
=======
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
        creado_por: user.id,
        fecha_inicio: inicio,
        fecha_fin: fin,
        modalidad: f.modalidad,
        ubicacion: f.ubicacion,
        enlace_virtual: f.enlace_virtual || null,
        cupos: f.cupos ? Number(f.cupos) : null,
        modo_inscripcion: f.modo,
        fecha_limite: localInputToIso(f.limite),
        horas_labor_social: Number(f.horas) || 0,
        requisitos: f.requisitos,
        banner_url: f.banner_url || null,
        destacado: isAdmin ? f.destacado : false,
        estado,
      })
      .select("id")
      .single();
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    await qc.invalidateQueries(); // refresca inicio, cronograma, etc.
    toast.success(estado === "publicado" ? "Evento publicado" : "Borrador guardado");
    navigate({ to: "/eventos/$id", params: { id: data.id } });
  };

  // Evento "de mentira" con lo que se va escribiendo, para la vista previa
  const now = new Date().toISOString();
  const preview: EventFull = {
    id: "preview",
    titulo: f.titulo || "Título del evento",
    descripcion: f.descripcion,
    categoria_id: f.categoria_id || null,
    organizacion_id: f.organizacion_id || null,
    sede_id: sedeId,
    creado_por: user?.id ?? null,
    fecha_inicio: localInputToIso(f.inicio) ?? now,
    fecha_fin: localInputToIso(f.fin) ?? now,
    modalidad: f.modalidad,
    ubicacion: f.ubicacion || "Lugar del evento",
    enlace_virtual: f.enlace_virtual || null,
    enlace_mapa: null,
    banner_url: f.banner_url || null,
    cupos: f.cupos ? Number(f.cupos) : null,
    modo_inscripcion: f.modo,
    fecha_limite: localInputToIso(f.limite),
    horas_labor_social: Number(f.horas) || 0,
    requisitos: f.requisitos,
<<<<<<< HEAD
    publico_objetivo: f.publico_objetivo,
=======
    publico_objetivo: "",
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
    destacado: f.destacado,
    estado: "publicado",
    inscritos_count: 0,
    created_at: now,
    updated_at: now,
    category: categories.find((c) => c.id === f.categoria_id) ?? null,
    organization: organizations.find((o) => o.id === f.organizacion_id) ?? null,
    campus: campuses.find((c) => c.id === sedeId) ?? null,
  };

  return (
    <>
      <PageHero
        eyebrow={isAdmin ? "Administrador" : "Organizador"}
        title="Crear evento"
        description="Llena los datos y mira cómo se verá la tarjeta."
      />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_360px]">
        <form
          className="space-y-5 rounded-2xl bg-card p-6 shadow-card"
          onSubmit={(e) => {
            e.preventDefault();
            void save("publicado");
          }}
        >
          {demo && (
            <p className="rounded-lg bg-primary-soft p-3 text-sm text-primary">
              Modo demostración: puedes llenar el formulario y ver la vista previa, pero para
              guardar necesitas una cuenta real.
            </p>
          )}
          <Field label="Título" id="titulo">
            <Input id="titulo" value={f.titulo} onChange={set("titulo")} maxLength={120} required />
          </Field>
          <Field label="Descripción" id="descripcion">
            <Textarea
              id="descripcion"
              rows={4}
              value={f.descripcion}
              onChange={set("descripcion")}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Categoría" id="categoria">
              <select
                id="categoria"
                className={selectCls}
                value={f.categoria_id}
                onChange={set("categoria_id")}
              >
                <option value="">Elige una categoría…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Organizador (facultad u organización)" id="organizacion">
              <select
                id="organizacion"
                className={selectCls}
                value={f.organizacion_id}
                onChange={set("organizacion_id")}
              >
                <option value="">Sin organización</option>
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nombre}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Inicio" id="inicio">
              <Input
                id="inicio"
                type="datetime-local"
                value={f.inicio}
                onChange={set("inicio")}
                required
              />
            </Field>
            <Field label="Fin" id="fin">
              <Input id="fin" type="datetime-local" value={f.fin} onChange={set("fin")} required />
            </Field>
            <Field label="Modalidad" id="modalidad">
              <select
                id="modalidad"
                className={selectCls}
                value={f.modalidad}
                onChange={set("modalidad")}
              >
                {(Object.keys(MODALITY_LABEL) as Modality[]).map((m) => (
                  <option key={m} value={m}>
                    {MODALITY_LABEL[m]}
                  </option>
                ))}
              </select>
            </Field>
<<<<<<< HEAD
            <Field label="Sede" id="sede">
              <select id="sede" className={selectCls} value={sedeId ?? ""} onChange={set("sede_id")}>
                {activeCampuses.length === 0 && <option value="">Sin sedes disponibles</option>}
                {activeCampuses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                    {c.ciudad ? ` · ${c.ciudad}` : ""}
                  </option>
                ))}
              </select>
            </Field>
=======
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
            <Field label="Lugar" id="ubicacion">
              <Input id="ubicacion" value={f.ubicacion} onChange={set("ubicacion")} />
            </Field>
          </div>
          {f.modalidad !== "presencial" && (
            <Field label="Enlace virtual" id="enlace">
              <Input
                id="enlace"
                type="url"
                placeholder="https://…"
                value={f.enlace_virtual}
                onChange={set("enlace_virtual")}
              />
            </Field>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Inscripción" id="modo">
              <select id="modo" className={selectCls} value={f.modo} onChange={set("modo")}>
                {(Object.keys(MODE_LABEL) as RegistrationMode[]).map((m) => (
                  <option key={m} value={m}>
                    {MODE_LABEL[m]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Cupos (vacío = sin límite)" id="cupos">
              <Input id="cupos" type="number" min={1} value={f.cupos} onChange={set("cupos")} />
            </Field>
            <Field label="Fecha límite de inscripción" id="limite">
              <Input id="limite" type="datetime-local" value={f.limite} onChange={set("limite")} />
            </Field>
            <Field label="Horas de labor social" id="horas">
              <Input id="horas" type="number" min={0} value={f.horas} onChange={set("horas")} />
            </Field>
          </div>
<<<<<<< HEAD
          <Field label="Público objetivo" id="publico">
            <Input
              id="publico"
              placeholder="Ej.: Estudiantes de primer año, toda la comunidad universitaria"
              value={f.publico_objetivo}
              onChange={set("publico_objetivo")}
              maxLength={160}
            />
          </Field>
          <Field label="Requisitos" id="requisitos">
            <Textarea id="requisitos" rows={2} value={f.requisitos} onChange={set("requisitos")} />
          </Field>
          <Field label="Imagen del banner (opcional)" id="banner">
            <div className="space-y-3">
              {f.banner_url && (
                <div className="relative overflow-hidden rounded-xl border">
                  <img src={f.banner_url} alt="Vista previa del banner" className="aspect-[16/7] w-full object-cover" />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="absolute right-2 top-2"
                    aria-label="Quitar imagen"
                    onClick={() => setF((p) => ({ ...p, banner_url: "" }))}
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => void onPickImage(e)}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                <ImagePlus className="size-4" />
                {uploading ? "Subiendo…" : f.banner_url ? "Cambiar imagen" : "Subir imagen"}
              </Button>
              <p className="text-xs text-muted-foreground">JPG, PNG o WebP de hasta 5 MB. Proporción recomendada 16:7.</p>
              <Input
                id="banner"
                type="url"
                placeholder="…o pega un enlace https://"
                value={f.banner_url}
                onChange={set("banner_url")}
              />
            </div>
=======
          <Field label="Requisitos" id="requisitos">
            <Textarea id="requisitos" rows={2} value={f.requisitos} onChange={set("requisitos")} />
          </Field>
          <Field label="Imagen del banner (enlace, opcional)" id="banner">
            <Input
              id="banner"
              type="url"
              placeholder="https://…"
              value={f.banner_url}
              onChange={set("banner_url")}
            />
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
          </Field>
          {isAdmin && (
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={f.destacado}
                onChange={(e) => setF((p) => ({ ...p, destacado: e.target.checked }))}
              />
              Destacar en la página principal
            </label>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
<<<<<<< HEAD
            <Button type="submit" disabled={busy || uploading}>
=======
            <Button type="submit" disabled={busy}>
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
              Publicar evento
            </Button>
            <Button
              type="button"
              variant="outline"
<<<<<<< HEAD
              disabled={busy || uploading}
=======
              disabled={busy}
>>>>>>> 88c4e3f085f64da98df3efe94d69f305336ad14d
              onClick={() => void save("borrador")}
            >
              Guardar borrador
            </Button>
          </div>
        </form>

        <aside className="space-y-3 lg:sticky lg:top-28 lg:self-start">
          <p className="font-display text-sm font-extrabold text-muted-foreground">Vista previa</p>
          <div className="pointer-events-none">
            <EventCard event={preview} />
          </div>
        </aside>
      </div>
    </>
  );
}