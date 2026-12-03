import { cloneElement, forwardRef, isValidElement, useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { Link, NavLink } from "react-router-dom";
import DOMPurify from "dompurify";
import { useI18n } from "../lib/i18n";

export function Band({ crumbs, title, lead }: { crumbs?: { to?: string; label: string }[]; title: string; lead?: string }) {
  const { t } = useI18n();
  return (
    <div className="band"><div className="w">
      <nav className="crumb" aria-label="Fil d'Ariane">{[{ to: "/", label: t("home") }, ...(crumbs ?? [])].map((c, i) => (<span key={i}>{i > 0 && " › "}{c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</span>))}</nav>
      <h1 tabIndex={-1}>{title}</h1>{lead && <p className="lead">{lead}</p>}
    </div></div>
  );
}
export const Page = ({ children }: { children: ReactNode }) => <div className="w">{children}</div>;
export const Loading = () => { const { t } = useI18n(); return <p role="status" className="mut">{t("loading")}</p>; };
export function ErrorBox({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  const { t } = useI18n();
  return <div className="err" role="alert">{message ?? t("error")} {onRetry && <button className="btn sm ghost" onClick={onRetry}>{t("retry")}</button>}</div>;
}
export const ToConfirm = () => { const { t } = useI18n(); return <span className="tbc">{t("toConfirm")}</span>; };
export const StatusBadge = ({ ok }: { ok: boolean }) => { const { t } = useI18n(); return <span className={ok ? "badge ok" : "badge"}>{ok ? t("verified") : t("toConfirm")}</span>; };

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, className = "", disabled, children, type = "button", ...props },
  ref,
) {
  const classes = ["btn", variant === "secondary" ? "secondary" : variant === "ghost" ? "ghost" : variant === "danger" ? "danger" : "", size !== "md" ? size : "", loading ? "loading" : "", className].filter(Boolean).join(" ");
  return <button ref={ref} type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>{children}</button>;
});

type FieldProps = {
  id: string;
  label: string;
  help?: string;
  error?: string;
  required?: boolean;
  children: React.ReactElement<FieldControlProps>;
};

type FieldControlProps = {
  id?: string;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

export function Field({ id, label, help, error, required, children }: FieldProps) {
  const describedBy = [
    children.props["aria-describedby"],
    help && !error ? `${id}-help` : "",
    error ? `${id}-error` : "",
  ].filter(Boolean).join(" ");
  const control = isValidElement<FieldControlProps>(children)
    ? cloneElement(children, {
      id,
      required: required || children.props.required,
      "aria-describedby": describedBy || undefined,
      "aria-invalid": error ? true : children.props["aria-invalid"],
    })
    : children;
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label}{required ? <span aria-hidden="true"> *</span> : null}</label>
      {control}
      {help && !error ? <span className="field-help" id={`${id}-help`}>{help}</span> : null}
      {error ? <span className="field-error" id={`${id}-error`} role="alert">{error}</span> : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ invalid, className = "", ...props }, ref) {
  return <input ref={ref} className={className} aria-invalid={invalid || undefined} {...props} />;
});

type SearchInputProps = Omit<InputProps, "type">;
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(props, ref) {
  return <Input ref={ref} type="search" {...props} />;
});

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean };
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ invalid, className = "", children, ...props }, ref) {
  return <select ref={ref} className={className} aria-invalid={invalid || undefined} {...props}>{children}</select>;
});

export function Checkbox({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return <label className="checkbox-label"><input type="checkbox" {...props} /><span>{label}</span></label>;
}

export function Radio({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode }) {
  return <label className="radio-label"><input type="radio" {...props} /><span>{label}</span></label>;
}

export function Card({ children, className = "", as: Element = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" | "article" }) {
  return <Element className={`card ${className}`}>{children}</Element>;
}

export function Badge({ children, tone = "confirmation", className = "" }: { children: ReactNode; tone?: "confirmation" | "success" | "info" | "error"; className?: string }) {
  return <span className={`badge ${tone === "success" ? "ok" : tone === "confirmation" ? "" : tone} ${className}`}>{children}</span>;
}

export function VerificationStatus({ verified, children }: { verified: boolean; children?: ReactNode }) {
  const label = children ?? (verified ? "Vérifié" : "À confirmer");
  return <span className={`verification-status ${verified ? "badge ok" : "badge"}`} role="status">{label}</span>;
}

export function Alert({ children, tone = "info", role }: { children: ReactNode; tone?: "info" | "success" | "warning" | "error"; role?: "alert" | "status" }) {
  return <div className={`alert ${tone}`} role={role ?? (tone === "error" ? "alert" : "status")}>{children}</div>;
}

export function Toast({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "warning" | "error" }) {
  return <div className="toast-region" aria-live="polite"><div className={`toast alert ${tone}`}>{children}</div></div>;
}

export function Tooltip({ children, text }: { children: ReactNode; text: string }) {
  const tooltipId = useId();
  return <span className="tooltip" tabIndex={0} aria-describedby={tooltipId}>
    <span>{children}</span><span className="tooltip__content" id={tooltipId} role="tooltip">{text}</span>
  </span>;
}

export function Navigation({ children, label = "Navigation", className = "" }: { children: ReactNode; label?: string; className?: string }) {
  return <nav className={`navigation ${className}`} aria-label={label}>{children}</nav>;
}

export function Header({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <header className={`site-header ${className}`}>{children}</header>;
}

export function BottomNavigation({ items }: { items: { to: string; label: ReactNode; end?: boolean }[] }) {
  return (
    <nav className="bottom-navigation" aria-label="Navigation principale">
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "active" : "")}>{item.label}</NavLink>
      ))}
    </nav>
  );
}

export function Dialog({ open = false, title, children, footer, onClose }: { open?: boolean; title: string; children: ReactNode; footer?: ReactNode; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
        <header className="dialog__header">
          <h2 id={titleId} className="dialog__title">{title}</h2>
          <button type="button" className="btn sm ghost" onClick={onClose} aria-label="Fermer">Fermer</button>
        </header>
        <div className="dialog__body">{children}</div>
        {footer ? <footer className="dialog__footer">{footer}</footer> : null}
    </dialog>
  );
}

export function ProgressIndicator({ value, max = 100, label }: { value: number; max?: number; label?: string }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className="progress-indicator">
      {label ? <div className="progress-indicator__meta"><span>{label}</span><span>{value}/{max}</span></div> : null}
      <div className="pg" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}><i style={{ width: `${percent}%` }} /></div>
    </div>
  );
}

export function Skeleton({ width = "100%", height = 20 }: { width?: string | number; height?: string | number }) {
  return <span className="skeleton" aria-hidden="true" style={{ display: "block", width, height }} />;
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="empty-state"><h2>{title}</h2>{children ? <p>{children}</p> : null}{action}</div>;
}

export function ErrorState({ title = "Une erreur est survenue", children, action }: { title?: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="error-state" role="alert"><h2>{title}</h2>{children ? <p>{children}</p> : null}{action}</div>;
}

/** Défense en profondeur : le HTML éditorial est assaini côté serveur ET ici avant affichage. */
export const Html = ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html, { USE_PROFILES: { html: true } }) }} />;
