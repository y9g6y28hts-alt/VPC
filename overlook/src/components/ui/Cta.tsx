import { ArrowUpRight } from "lucide-react";

type Props = {
  href: string;
  children: string;
  tone?: "ink" | "paper";
  external?: boolean;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

/** Llamado a la acción principal: etiqueta que rueda, icono que gira, atracción magnética. */
export function Cta({ href, children, tone = "ink", external, className = "", onClick }: Props) {
  return (
    <a
      href={href}
      onClick={onClick}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      data-magnetic
      className={`cta roll-host cta-${tone} ${className}`}
    >
      <span className="cta-label">
        <span className="roll">
          <span>{children}</span>
          <span aria-hidden="true">{children}</span>
        </span>
      </span>
      <span className="cta-icon" aria-hidden="true">
        <ArrowUpRight size={18} strokeWidth={1.6} />
      </span>
    </a>
  );
}

/** Enlace secundario con subrayado que se redibuja. */
export function TextLink({
  href,
  children,
  className = "",
  external,
  icon = true,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  external?: boolean;
  icon?: boolean;
}) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`uline-host group inline-flex items-center gap-2 ${className}`}
    >
      <span className="uline">{children}</span>
      {icon && (
        <ArrowUpRight
          aria-hidden="true"
          size={16}
          strokeWidth={1.6}
          className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      )}
    </a>
  );
}
