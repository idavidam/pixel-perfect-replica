import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { friendlyError } from "@/lib/data";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export type CatalogTable = "categories" | "campuses" | "organizations";

export type FieldDef = {
  key: string;
  label: string;
  type: "text" | "url" | "color" | "number" | "switch" | "select";
  options?: { value: string; label: string }[];
  required?: boolean;
  /** Si queda vacío se guarda null (para columnas que aceptan null). */
  nullable?: boolean;
  placeholder?: string;
  /** Mostrar como columna en la tabla. */
  inTable?: boolean;
  /** Textos del interruptor en la tabla. */
  onLabel?: string;
  offLabel?: string;
};

type Row = { id: string } & Record<string, unknown>;
type Values = Record<string, string | boolean>;

type Props = {
  table: CatalogTable;
  /** Singular y plural en minúsculas: "categoría" / "categorías". */
  singular: string;
  plural: string;
  description: string;
  rows: ReadonlyArray<{ id: string }>;
  loading?: boolean;
  fields: FieldDef[];
  /** Valores iniciales al crear un registro nuevo. */
  defaults: Values;
  /** Ajusta los datos justo antes de guardar (por ejemplo, generar el slug). */
  beforeSave?: (payload: Record<string, unknown>, isNew: boolean) => Record<string, unknown>;
  deleteNote?: string;
};

const selectCls = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

function Cell({ field, row }: { field: FieldDef; row: Row }): ReactNode {
  const v = row[field.key];
  if (field.type === "switch") {
    return (
      <span
        className={
          v
            ? "rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary"
            : "rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"
        }
      >
        {v ? (field.onLabel ?? "Sí") : (field.offLabel ?? "No")}
      </span>
    );
  }
  if (field.type === "color") {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="size-4 rounded-full border" style={{ backgroundColor: String(v) }} />
        <span className="text-xs text-muted-foreground">{String(v)}</span>
      </span>
    );
  }
  if (field.type === "select") {
    return <>{field.options?.find((o) => o.value === v)?.label ?? String(v ?? "")}</>;
  }
  return <>{v === null || v === undefined || v === "" ? "—" : String(v)}</>;
}

export function CatalogManager({
  table,
  singular,
  plural,
  description,
  rows,
  loading,
  fields,
  defaults,
  beforeSave,
  deleteNote,
}: Props) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [values, setValues] = useState<Values>({});
  const [toDelete, setToDelete] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);

  const list = rows as unknown as Row[];
  const columns = fields.filter((f) => f.inTable);

  const openNew = () => {
    setValues(defaults);
    setEditing("new");
  };

  const openEdit = (row: Row) => {
    const v: Values = {};
    for (const f of fields) {
      v[f.key] = f.type === "switch" ? Boolean(row[f.key]) : String(row[f.key] ?? "");
    }
    setValues(v);
    setEditing(row);
  };

  const refresh = async () => {
    await qc.invalidateQueries({ queryKey: [table] });
    await qc.invalidateQueries({ queryKey: ["events"] }); // las tarjetas muestran estos datos
  };

  const save = async () => {
    if (!editing) return;
    const isNew = editing === "new";
    const payload: Record<string, unknown> = {};

    for (const f of fields) {
      const v = values[f.key];
      if (f.type === "switch") {
        payload[f.key] = Boolean(v);
        continue;
      }
      const s = String(v ?? "").trim();
      if (f.required && !s) return void toast.error(`Completa el campo «${f.label}»`);
      if (f.type === "color" && !/^#[0-9a-fA-F]{6}$/.test(s)) {
        return void toast.error(`${f.label}: usa un color como #7a1f7a`);
      }
      if (f.type === "number") {
        const n = s === "" ? 0 : Number(s);
        if (!Number.isFinite(n)) return void toast.error(`${f.label}: escribe un número`);
        payload[f.key] = n;
        continue;
      }
      payload[f.key] = s === "" && f.nullable ? null : s;
    }

    const data = beforeSave ? beforeSave(payload, isNew) : payload;
    setBusy(true);
    const q = supabase.from(table as "categories");
    const { error } = isNew
      ? await q.insert(data as never)
      : await q.update(data as never).eq("id", (editing as Row).id);
    setBusy(false);

    if (error) return void toast.error(friendlyError(error));
    await refresh();
    toast.success(isNew ? `Se creó la ${singular}` : "Cambios guardados");
    setEditing(null);
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    const { error } = await supabase.from(table as "categories").delete().eq("id", toDelete.id);
    setBusy(false);
    if (error) return void toast.error(friendlyError(error));
    await refresh();
    toast.success(`Se eliminó la ${singular}`);
    setToDelete(null);
  };

  const setField = (key: string, value: string | boolean) => setValues((p) => ({ ...p, [key]: value }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">{description}</p>
        <Button onClick={openNew}>
          <Plus className="size-4" />
          Agregar {singular}
        </Button>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Cargando…</p>
      ) : list.length === 0 ? (
        <EmptyState icon={<Plus className="size-6" />} title={`Aún no hay ${plural}`}>
          Agrega la primera con el botón de arriba.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card shadow-card">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => (
                  <TableHead key={c.key}>{c.label}</TableHead>
                ))}
                <TableHead className="w-24 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((c, i) => (
                    <TableCell key={c.key} className={i === 0 ? "font-medium" : undefined}>
                      <Cell field={c} row={row} />
                    </TableCell>
                  ))}
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Editar ${String( row["nombre"])}`}
                      onClick={() => openEdit(row)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Eliminar ${String( row["nombre"])}`}
                      onClick={() => setToDelete(row)}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing === "new" ? `Nueva ${singular}` : `Editar ${singular}`}</DialogTitle>
            <DialogDescription>Los cambios se ven de inmediato en toda la plataforma.</DialogDescription>
          </DialogHeader>
          <form
            id="catalog-form"
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            {fields.map((f) => {
              const id = `f-${f.key}`;
              if (f.type === "switch") {
                return (
                  <div key={f.key} className="flex items-center justify-between rounded-lg border p-3">
                    <Label htmlFor={id}>{f.label}</Label>
                    <Switch
                      id={id}
                      checked={Boolean(values[f.key])}
                      onCheckedChange={(c) => setField(f.key, c)}
                    />
                  </div>
                );
              }
              return (
                <div key={f.key} className="space-y-1.5">
                  <Label htmlFor={id}>{f.label}</Label>
                  {f.type === "select" ? (
                    <select
                      id={id}
                      className={selectCls}
                      value={String(values[f.key] ?? "")}
                      onChange={(e) => setField(f.key, e.target.value)}
                    >
                      {f.options?.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "color" ? (
                    <div className="flex gap-2">
                      <input
                        type="color"
                        aria-label={f.label}
                        className="h-10 w-14 cursor-pointer rounded-md border bg-background p-1"
                        value={String(values[f.key] ?? "#000000")}
                        onChange={(e) => setField(f.key, e.target.value)}
                      />
                      <Input
                        id={id}
                        value={String(values[f.key] ?? "")}
                        maxLength={7}
                        onChange={(e) => setField(f.key, e.target.value)}
                      />
                    </div>
                  ) : (
                    <Input
                      id={id}
                      type={f.type === "number" ? "number" : f.type === "url" ? "url" : "text"}
                      placeholder={f.placeholder}
                      value={String(values[f.key] ?? "")}
                      onChange={(e) => setField(f.key, e.target.value)}
                    />
                  )}
                </div>
              );
            })}
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" form="catalog-form" disabled={busy}>
              {busy ? "Guardando…" : "Guardar cambios"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar «{String(toDelete?.["nombre"] ?? "")}»?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteNote ?? "Esta acción no se puede deshacer."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(e) => {
                e.preventDefault();
                void remove();
              }}
            >
              Eliminar {singular}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
