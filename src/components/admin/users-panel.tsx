import { useMemo, useState } from "react";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { friendlyError } from "@/lib/data";
import { formatShortDate } from "@/lib/format";
import type { AppRole } from "@/lib/types";
import { EmptyState } from "@/components/app/empty-state";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const adminUsersQuery = queryOptions({
  queryKey: ["admin", "users"],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("admin_list_users");
    if (error) throw error;
    return data;
  },
});

const ROLE_LABEL: Record<AppRole, string> = {
  estudiante: "Estudiante",
  organizador: "Organizador",
  administrador: "Administrador",
};

const selectCls = "h-10 rounded-md border border-input bg-background px-3 text-sm";

export function UsersPanel({ currentUserId }: { currentUserId: string | undefined }) {
  const qc = useQueryClient();
  const { data: users = [], isLoading, error } = useQuery({
    ...adminUsersQuery,
    enabled: !!currentUserId,
  });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"todos" | AppRole>("todos");
  const [pending, setPending] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "todos" && !u.roles.includes(roleFilter)) return false;
      if (!q) return true;
      return [u.nombre, u.correo, u.facultad, u.carrera].some((t) => t.toLowerCase().includes(q));
    });
  }, [users, search, roleFilter]);

  if (!currentUserId) {
    return (
      <EmptyState icon={<Users className="size-6" />} title="Inicia sesión con una cuenta real">
        La lista de usuarios solo está disponible con una cuenta de administrador, no en modo demostración.
      </EmptyState>
    );
  }

  const toggleRole = async (userId: string, role: AppRole, on: boolean) => {
    if (userId === currentUserId && role === "administrador" && !on) {
      return void toast.error("No puedes quitarte tu propio rol de administrador.");
    }
    const key = `${userId}:${role}`;
    setPending((p) => new Set(p).add(key));

    const { error: err } = on
      ? await supabase.from("user_roles").insert({ user_id: userId, role })
      : await supabase.from("user_roles").delete().eq("user_id", userId).eq("role", role);

    setPending((p) => {
      const n = new Set(p);
      n.delete(key);
      return n;
    });
    if (err) return void toast.error(friendlyError(err));
    await qc.invalidateQueries({ queryKey: ["admin", "users"] });
    await qc.invalidateQueries({ queryKey: ["roles"] });
    toast.success(on ? `Rol de ${ROLE_LABEL[role].toLowerCase()} asignado` : `Rol de ${ROLE_LABEL[role].toLowerCase()} retirado`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por nombre, correo, facultad o carrera"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar usuarios"
          />
        </div>
        <select
          className={selectCls}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as "todos" | AppRole)}
          aria-label="Filtrar por rol"
        >
          <option value="todos">Todos los roles</option>
          {(Object.keys(ROLE_LABEL) as AppRole[]).map((r) => (
            <option key={r} value={r}>
              {ROLE_LABEL[r]}
            </option>
          ))}
        </select>
        <p className="text-sm text-muted-foreground">
          {filtered.length} de {users.length} usuarios
        </p>
      </div>

      {isLoading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Cargando usuarios…</p>
      ) : error ? (
        <EmptyState icon={<Users className="size-6" />} title="No se pudo cargar la lista">
          {friendlyError(error)}
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Users className="size-6" />} title="Sin resultados">
          {users.length === 0
            ? "Todavía no se ha registrado ningún usuario."
            : "Prueba con otra búsqueda o cambia el filtro de rol."}
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Facultad y carrera</TableHead>
                <TableHead>Registro</TableHead>
                <TableHead className="text-center">Organizador</TableHead>
                <TableHead className="text-center">Administrador</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <p className="font-medium">{u.nombre || u.correo}</p>
                    <p className="text-xs text-muted-foreground">{u.correo}</p>
                  </TableCell>
                  <TableCell className="text-sm">
                    {u.facultad || u.carrera ? (
                      <>
                        {u.facultad}
                        {u.facultad && u.carrera ? " · " : ""}
                        {u.carrera}
                      </>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatShortDate(u.created_at)}
                  </TableCell>
                  {(["organizador", "administrador"] as const).map((role) => (
                    <TableCell key={role} className="text-center">
                      <Switch
                        checked={u.roles.includes(role)}
                        disabled={pending.has(`${u.id}:${role}`)}
                        onCheckedChange={(on) => void toggleRole(u.id, role, on)}
                        aria-label={`${ROLE_LABEL[role]}: ${u.nombre || u.correo}`}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Todos los usuarios son estudiantes por defecto. El rol de organizador permite crear y gestionar
        sus propios eventos; el de administrador da acceso a todo este panel.
      </p>
    </div>
  );
}
