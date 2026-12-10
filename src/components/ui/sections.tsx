import Link from "next/link";
import { ArrowUpRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
export function SectionHeading({
  label,
  title,
  href,
  action,
}: {
  label?: string;
  title: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        {label && (
          <p className="eyebrow section-label">
            <span />
            {label}
          </p>
        )}
        <h2>{title}</h2>
      </div>
      {href && action && (
        <Link className="text-link" href={href}>
          {action}
          <ArrowUpRight size={16} />
        </Link>
      )}
    </div>
  );
}
export function PageIntro({
  label,
  title,
  description,
  icon: Icon,
}: {
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="page-intro">
      <p className="eyebrow section-label">
        <Icon size={16} />
        {label}
      </p>
      <h1>
        {title}
        <b>.</b>
      </h1>
      <p>{description}</p>
    </div>
  );
}
export function Empty({
  title,
  children,
  icon: Icon,
}: {
  title: string;
  children: ReactNode;
  icon: LucideIcon;
}) {
  return (
    <div className="empty-state">
      <div>
        <Icon size={28} />
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}
