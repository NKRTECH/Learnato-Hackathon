import clsx from "clsx";
import type { ReactNode } from "react";

const VARIANT_STYLES = {
  info: "border-sky-500/60 bg-sky-500/10 text-sky-100",
  success: "border-emerald-500/60 bg-emerald-500/10 text-emerald-100",
  error: "border-red-500/60 bg-red-500/10 text-red-100",
  warning: "border-amber-500/60 bg-amber-500/10 text-amber-100"
} as const;

type AlertVariant = keyof typeof VARIANT_STYLES;

interface AlertProps {
  title?: string;
  description?: ReactNode;
  variant?: AlertVariant;
  action?: ReactNode;
}

export const Alert = ({ title, description, variant = "info", action }: AlertProps) => (
  <div
    className={clsx(
      "flex flex-col gap-2 rounded-lg border px-4 py-3 text-sm shadow-sm",
      VARIANT_STYLES[variant]
    )}
  >
    {title && <p className="font-semibold">{title}</p>}
    {description && <div className="text-sm/relaxed opacity-90">{description}</div>}
    {action}
  </div>
);
