import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { campusesQuery, categoriesQuery, organizationsQuery, rolesQuery } from "@/lib/data";
import { CATEGORY_ICONS } from "@/components/app/category-icon";
import { CatalogManager, type FieldDef } from "@/components/admin/catalog-manager";
import { UsersPanel, adminUsersQuery } from "@/components/admin/users-panel";
import { SettingsPanel } from "@/components/admin/settings-panel";
import { EmptyState } from "@/components/app/empty-state";
import { PageHero } from "@/components/app/page-hero";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Administración · Actividades UTP" },
      { name: "description", content: "Usuarios, roles, categorías, organizaciones, sedes y dominio de correo." },
      { property: "og:title", content: "Administración · Actividades UTP" },
      { property: "og:description", content: "Usuarios, roles, categorías, organizaciones, sedes y dominio de correo." },
    ],
  }),
  component: AdminPage,
});

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const CATEGORY_FIELDS: FieldDef[] = [
  { key: "nombre", label: "Nombre", type: "text", required: true, inTable: true },
  { key: "color", label: "Color", type: "color", inTable: true },
  {
    key: "icono",
    label: "Ícono",
    type: "select",
    options: Object.keys(CATEGORY_ICONS).map((k) => ({ value: k, label: k })),
    inTable: true,
  },
  { key: "orden", label: "Orden", type: "number", inTable: true },
  { key: "activa", label: "Activa", type: "switch", inTable: true, onLabel: "Activa", offLabel: "Oculta" },
];

const ORGANIZATION_FIELDS: FieldDef[] = [
  { key: "nombre", label: "Nombre", type: "text", required: true, inTable: true },
  { key: "siglas", label: "Siglas", type: "text", placeholder: "FISC", inTable: true },
  {
    key: "tipo",
    label: "Tipo",
    type: "select",
    options: [
      { value: "organizacion", label: "Organización" },
      { value: "facultad", label: "Facultad" },
    ],
    inTable: true,
  },
  { key: "logo_url", label: "Enlace del logo (opcional)", type: "url", nullable: true, placeholder: "https://…" },
  {
    key: "mostrar_en_franja",
    label: "Mostrar en la franja de logos",
    type: "switch",
    inTable: true,
    onLabel: "En la franja",
    offLabel: "No",
  },
];

const CAMPUS_FIELDS: FieldDef[] = [
  { key: "nombre", label: "Nombre", type: "text", required: true, inTable: true },
  { key: "ciudad", label: "Ciudad", type: "text", inTable: true },
  { key: "activa", label: "Activa", type: "switch", inTable: true, onLabel: "Activa", offLabel: "Inactiva" },
];

function AdminPage() {
  const { user, demo, isAdmin, loading } = useAuth();
  // Mientras se cargan los roles no mostramos "sin permiso" por error.
  const { isLoading: rolesLoading } = useQuery(rolesQuery(user?.id));
  const { data: categories = [], isLoading: loadingCats } = useQuery(categoriesQuery);
  const { data: organizations = [], isLoading: loadingOrgs } = useQuery(organizationsQuery);
  const { data: campuses = [], isLoading: loadingCampuses } = useQuery(campusesQuery);
  const { data: users } = useQuery({ ...adminUsersQuery, enabled: !!user && isAdmin });

  if (loading || (user && rolesLoading)) return null;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState icon={<ShieldAlert className="size-6" />} title="Solo para administradores">
          Tu cuenta no tiene permiso para entrar a esta sección.
        </EmptyState>
      </div>
    );
  }

  const nextOrder = Math.max(0, ...categories.map((c) => c.orden)) + 1;

  return (
    <>
      <PageHero
        eyebrow="Administrador"
        title="Administración"
        description="Gestiona usuarios y roles, los catálogos de la plataforma y el dominio de correo permitido."
      />
      <div className="mx-auto max-w-7xl px-4 py-10">
        {demo && !user && (
          <p className="mb-6 rounded-lg bg-primary-soft p-3 text-sm text-primary">
            Modo demostración: puedes recorrer el panel, pero para ver usuarios y guardar cambios necesitas
            una cuenta real de administrador.
          </p>
        )}
        <Tabs defaultValue="usuarios" className="space-y-6">
          <TabsList className="h-auto flex-wrap justify-start">
            <TabsTrigger value="usuarios">Usuarios{users ? ` (${users.length})` : ""}</TabsTrigger>
            <TabsTrigger value="categorias">Categorías ({categories.length})</TabsTrigger>
            <TabsTrigger value="organizaciones">Organizaciones ({organizations.length})</TabsTrigger>
            <TabsTrigger value="sedes">Sedes ({campuses.length})</TabsTrigger>
            <TabsTrigger value="correo">Dominio de correo</TabsTrigger>
          </TabsList>

          <TabsContent value="usuarios">
            <UsersPanel currentUserId={user?.id} />
          </TabsContent>

          <TabsContent value="categorias">
            <CatalogManager
              table="categories"
              singular="categoría"
              plural="categorías"
              description="Las categorías clasifican los eventos y aparecen como filtros en la página principal."
              rows={categories}
              loading={loadingCats}
              fields={CATEGORY_FIELDS}
              defaults={{ nombre: "", color: "#7a1f7a", icono: "Sparkles", orden: String(nextOrder), activa: true }}
              beforeSave={(p, isNew) =>
                isNew ? { ...p, slug: slugify(String(p["nombre"])) || crypto.randomUUID().slice(0, 8) } : p
              }
              deleteNote="Los eventos de esta categoría no se borran, pero quedarán sin categoría."
            />
          </TabsContent>

          <TabsContent value="organizaciones">
            <CatalogManager
              table="organizations"
              singular="organización"
              plural="organizaciones"
              description="Facultades y organizaciones que pueden figurar como organizadoras de un evento."
              rows={organizations}
              loading={loadingOrgs}
              fields={ORGANIZATION_FIELDS}
              defaults={{ nombre: "", siglas: "", tipo: "organizacion", logo_url: "", mostrar_en_franja: false }}
              deleteNote="Los eventos de esta organización no se borran, pero quedarán sin organizador."
            />
          </TabsContent>

          <TabsContent value="sedes">
            <CatalogManager
              table="campuses"
              singular="sede"
              plural="sedes"
              description="Campus y centros regionales donde se realizan los eventos."
              rows={campuses}
              loading={loadingCampuses}
              fields={CAMPUS_FIELDS}
              defaults={{ nombre: "", ciudad: "", activa: true }}
              deleteNote="Los eventos y perfiles de esta sede no se borran, pero quedarán sin sede."
            />
          </TabsContent>

          <TabsContent value="correo">
            <SettingsPanel />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
