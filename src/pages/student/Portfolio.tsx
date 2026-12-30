import * as React from "react";
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  Link2,
  RotateCcw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { useAuth } from "@/components/auth/AuthProvider";
import { getPortfolioItems, addPortfolioItem } from "@/lib/data";
import { MockIndicator } from "@/components/ui/MockIndicator";
import { PageHeader, PageLayout } from "@/components/layouts";

interface PortfolioItem {
  id: string;
  title: string;
  description: string | null;
  artifact_url: string | null;
  created_at: string;
}

function isHttpUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function formatDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function StudentPortfolioPage() {
  const { user } = useAuth();
  const profileId = (user?.id ?? "profile-1") as string;

  const [items, setItems] = React.useState<PortfolioItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [artifactUrl, setArtifactUrl] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  const loadItems = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { items: data } = await getPortfolioItems(profileId);
      setItems(
        data.map((i) => ({
          id: i.id,
          title: i.title,
          description: i.description,
          artifact_url: i.artifact_url,
          created_at: i.created_at,
        })),
      );
    } catch {
      setError("Unable to load your portfolio items right now.");
    } finally {
      setLoading(false);
    }
  }, [profileId]);

  React.useEffect(() => {
    void loadItems();
  }, [loadItems]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const trimmedTitle = title.trim();
    const trimmedUrl = artifactUrl.trim();

    if (!trimmedTitle) {
      setError("Please enter a title for your portfolio item.");
      return;
    }
    if (trimmedUrl && !isHttpUrl(trimmedUrl)) {
      setError("Artifact URL must start with http:// or https://.");
      return;
    }

    setCreating(true);
    try {
      const { item, error: createError } = await addPortfolioItem(profileId, {
        title: trimmedTitle,
        description: description.trim() || null,
        artifact_url: trimmedUrl || null,
        assessment_id: null,
      });
      if (createError) {
        setError(createError);
        return;
      }
      if (item) {
        setItems((prev) => [
          {
            id: item.id,
            title: item.title,
            description: item.description,
            artifact_url: item.artifact_url,
            created_at: item.created_at,
          },
          ...prev,
        ]);
        setTitle("");
        setDescription("");
        setArtifactUrl("");
        setNotice(`Added "${item.title}" to your portfolio.`);
      }
    } catch {
      setError("Failed to add portfolio item. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  const linkedCount = items.filter(
    (item) => item.artifact_url && isHttpUrl(item.artifact_url),
  ).length;

  const filteredItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q) ||
        (item.artifact_url ?? "").toLowerCase().includes(q),
    );
  }, [items, searchQuery]);

  return (
    <PageLayout>
      <PageHeader
        eyebrow="Evidence & Work Samples"
        title="My Portfolio"
        description="Curate your passed assessment work, case studies, and external project artifacts."
        actions={
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex flex-row h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 whitespace-nowrap p-2">
              <span
                className="h-1.5 w-1.5 rounded-full bg-gold-500"
                aria-hidden="true"
              />
              <span className="font-semibold tabular-nums">{items.length}</span>
              <span className="text-slate-500">items</span>
            </div>
            <div className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 text-xs text-navy-900 whitespace-nowrap p-2">
              <Link2 className="h-4 w-4 text-navy-900" aria-hidden="true" />
              <span className="font-semibold tabular-nums">{linkedCount}</span>
              <span className="text-slate-500">linked</span>
            </div>
          </div>
        }
      />

      <section className="animate-slide-up space-y-8">
        {/* Notice */}
        {notice && (
          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 border-l-4 border-l-navy-900 bg-white px-6 py-4 text-sm text-navy-900">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-warm-600" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs font-medium text-slate-500 hover:text-navy-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-slate-200 border-l-4 border-l-gold-500 bg-white px-6 py-5 sm:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-navy-900" />
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">
                    Action required
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">{error}</p>
                </div>
              </div>
              <Button
                type="button"
                onClick={() => void loadItems()}
                variant="outline"
              >
                <RotateCcw className="h-4 w-4" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Add Portfolio Item Form */}
        <section className="rounded-xl border border-slate-200 bg-white px-6 py-6 sm:px-8">
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3.5">
            <FolderPlus className="h-4 w-4 text-warm-600" />
            <h2 className="text-base font-semibold text-navy-900">
              Add portfolio item
            </h2>
          </div>

          <form onSubmit={(e) => void handleAdd(e)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-navy-900">
                Title
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Policy Implementation Case Study"
                  className="mt-1 w-full text-sm"
                />
              </label>
              

              <label className="block text-xs font-medium text-navy-900">
                Artifact URL (optional)
                <Input
                  value={artifactUrl}
                  onChange={(e) => setArtifactUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 w-full text-sm"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-navy-900">
              Description
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Summarize the deliverable, methodology, or assessment outcome..."
                rows={3}
                className="mt-1.5 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 outline-none transition-colors focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25 mt-2"
              />
            </label>

            <div className="flex items-center justify-end border-t border-slate-100 pt-4">
              <Button
                type="submit"
                disabled={creating || !title.trim()}
                className="bg-navy-900 text-white hover:bg-navy-800"
              >
                {creating ? "Adding…" : "Add to portfolio"}
              </Button>
            </div>
          </form>
        </section>

        {/* Search Toolbar */}
        <section
          aria-label="Search portfolio"
          className="rounded-xl border border-slate-200 bg-white px-6 py-4 sm:px-8"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 w-full">
              Saved Artifacts ({filteredItems.length})
            </p>
            <label className="relative block w-full min-w-0 sm:w-64 flex items-center justify-end">
              {/* <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /> */}
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search portfolio..."
                aria-label="Search portfolio items"
                className="h-11 w-full rounded-lg border border-slate-200 bg-white p-4 text-sm text-navy-900 placeholder:text-slate-400 outline-none transition-colors focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25"
              />
            </label>
          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-48 animate-pulse rounded-lg border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredItems.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center sm:px-8">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-navy-900 w-fit p-2 mt-4">
              <Briefcase className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-navy-900">
              {items.length === 0
                ? "No portfolio items yet"
                : "No matching artifacts"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 mb-4">
              {items.length === 0
                ? "Use the form above to record your completed work samples, reports, or links."
                : "Clear your search query to view all saved portfolio items."}
            </p>
            {items.length > 0 && (
              <div className="mt-5">
                <Button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  variant="outline"
                >
                  Clear search
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Grid */}
        {!loading && filteredItems.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const hasValidUrl = Boolean(
                item.artifact_url && isHttpUrl(item.artifact_url),
              );
              return (
                <article
                  key={item.id}
                  className={`flex h-full flex-col justify-between rounded-lg border bg-white p-6 transition-colors ${
                    hasValidUrl
                      ? "border-slate-200 border-t-2 border-t-gold-500"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-warm-600" />
                        {formatDate(item.created_at)}
                      </span>
                      <span className="rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                        {hasValidUrl ? "Artifact linked" : "Note"}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-semibold text-navy-900">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    {hasValidUrl && item.artifact_url ? (
                      <a
                        href={item.artifact_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 w-full items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-navy-900 hover:bg-slate-50 hover:border-navy-900/40"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-warm-600" />
                        Open artifact
                      </a>
                    ) : (
                      <span className="inline-flex h-9 w-full items-center justify-center rounded-md border border-slate-100 bg-slate-50 text-xs text-slate-500">
                        No external link attached
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <MockIndicator message="Preview mode — portfolio data is mock." />
      </section>
    </PageLayout>
  );
}
