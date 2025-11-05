import type { ReactNode } from "react";

import { Alert } from "./Alert";

interface DismissibleAlertProps {
  variant?: "info" | "success" | "error" | "warning";
  title?: string;
  description: ReactNode;
  dismissLabel?: string;
  onDismiss: () => void;
  action?: ReactNode;
}

export const DismissibleAlert = ({
  variant = "info",
  title,
  description,
  dismissLabel = "Dismiss",
  onDismiss,
  action
}: DismissibleAlertProps) => (
  <Alert
    variant={variant}
    title={title}
    description={description}
    action={
      <div className="flex items-center gap-3">
        {action}
        <button
          type="button"
          onClick={onDismiss}
          className="self-start rounded border border-white/30 px-3 py-1 text-xs font-medium text-white/80 transition hover:bg-white/10"
        >
          {dismissLabel}
        </button>
      </div>
    }
  />
);
