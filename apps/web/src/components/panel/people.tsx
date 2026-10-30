import { Building2, HardHat, UserRound } from "lucide-react";
import { Avatar } from "./primitives";

/** Kto pracuje przy terminie: ekipa, pracownik, podwykonawca albo sam właściciel. */
export interface AssigneeLike {
  crew?: { name: string } | null;
  worker?: { name: string } | null;
  subcontractor?: { name: string } | null;
}

export type AssigneeKind = "crew" | "worker" | "sub" | "owner";

export function assigneeOf(assignment: AssigneeLike): { kind: AssigneeKind; name: string } {
  if (assignment.crew) return { kind: "crew", name: assignment.crew.name };
  if (assignment.worker) return { kind: "worker", name: assignment.worker.name };
  if (assignment.subcontractor) return { kind: "sub", name: assignment.subcontractor.name };
  return { kind: "owner", name: "Ty" };
}

export const assigneeKindLabel: Record<AssigneeKind, string> = {
  crew: "Ekipa",
  worker: "Pracownik",
  sub: "Podwykonawca",
  owner: "Właściciel",
};

/** Mały znak przy nazwie: inicjały pracownika albo ikona ekipy czy podwykonawcy. */
export function AssigneeIcon({ kind, name, className = "size-8 text-xs" }: { kind: AssigneeKind; name: string; className?: string }) {
  if (kind === "worker") return <Avatar name={name} className={className} />;
  const Icon = kind === "crew" ? HardHat : kind === "sub" ? Building2 : UserRound;
  const tone = kind === "crew" ? "bg-ink text-accent" : kind === "sub" ? "bg-info-soft text-info" : "bg-muted text-ink";
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full ${tone} ${className}`}>
      <Icon size={15} strokeWidth={1.9} />
    </span>
  );
}
