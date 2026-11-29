import { EmptyState } from "./empty-state";

export function PagePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <EmptyState
        title="Coming in a later phase"
        description="This screen is a placeholder in the Phase 2 foundation. Full functionality is implemented in subsequent phases."
      />
    </div>
  );
}