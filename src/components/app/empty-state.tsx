import type { ReactNode } from "react";

// Cuadro con ícono y mensaje para cuando una lista está vacía
export function EmptyState({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border bg-card px-6 py-14 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary">
        {icon}
      </div>
      <p className="font-display text-lg font-extrabold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}