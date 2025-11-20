"use client";

import { useMemo, useState, useTransition, type ReactNode, type FormEvent } from "react";
import { Loader2, Sparkles, Brain, Compass, PenSquare, Wand2, Copy, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { parseList } from "@/lib/utils";
import type { FormatOption, GeneratedPost, ToneOption } from "@/lib/types";

const toneOptions: ToneOption[] = ["Inspiring", "Analytical", "Conversational", "Bold", "Product Launch"];
const formatOptions: FormatOption[] = ["Story", "Playbook", "Announcement", "Industry Insight"];
const lengthOptions = ["Short", "Medium", "Long"] as const;

type FormState = {
  topic: string;
  audience: string;
  offer: string;
  keyPoints: string;
  tone: ToneOption;
  format: FormatOption;
  hashtags: string;
  cta: string;
  length: (typeof lengthOptions)[number];
};

const initialState: FormState = {
  topic: "Customer onboarding velocity",
  audience: "B2B SaaS revenue leaders",
  offer: "Notion-based RevOps OS",
  keyPoints: "Onboarding drag caused expansion stalls\nRemoving friction shortens payback periods\nPlaybook gives cross-team visibility",
  tone: "Inspiring",
  format: "Story",
  hashtags: "RevOps, SaaS, GTM",
  cta: "DM me for the template we shipped with our design partners.",
  length: "Medium"
};

type Insight = {
  title: string;
  description: string;
  icon: ReactNode;
};

const insights: Insight[] = [
  {
    title: "Signal Breakdown",
    description: "Blend topic, audience, and friction points. The agent turns raw notes into insight-rich copy.",
    icon: <Brain className="h-5 w-5 text-linkedin" />
  },
  {
    title: "Format Switcher",
    description: "Story, playbook, launch, or macro trend — pick a container that matches the moment.",
    icon: <Compass className="h-5 w-5 text-linkedin" />
  },
  {
    title: "Persona Tone",
    description: "Dial the voice from visionary to analytical without rewriting everything by hand.",
    icon: <PenSquare className="h-5 w-5 text-linkedin" />
  }
];

export default function Page() {
  const [form, setForm] = useState<FormState>(initialState);
  const [results, setResults] = useState<GeneratedPost[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const payload = useMemo(
    () => ({
      topic: form.topic.trim(),
      audience: form.audience.trim(),
      offer: form.offer.trim(),
      keyPoints: parseList(form.keyPoints),
      tone: form.tone,
      format: form.format,
      hashtags: parseList(form.hashtags),
      cta: form.cta.trim(),
      length: form.length
    }),
    [form]
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      try {
        setError(null);
        setCopiedId(null);
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (!response.ok) {
          const message = typeof result?.error === "string" ? result.error : "Failed to generate post";
          throw new Error(message);
        }
        setResults(result as GeneratedPost[]);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : "Unexpected error");
      }
    });
  }

  async function handleCopy(post: GeneratedPost) {
    try {
      await navigator.clipboard.writeText(`${post.body}\n\n${post.hashtags.join(" ")}`.trim());
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error(err);
      setError("Could not copy to clipboard. Try manually.");
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-12 px-6 py-12 lg:flex-row">
      <section className="w-full max-w-xl space-y-10">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-linkedin/40 bg-linkedin/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-linkedin">
            <Wand2 className="h-3.5 w-3.5" /> Agentic Builder
          </div>
          <h1 className="text-3xl font-semibold text-white sm:text-4xl">
            Spin up magnetic LinkedIn posts on demand.
          </h1>
          <p className="text-sm text-slate-400 sm:text-base">
            Feed the agent your signal notes and it orchestrates hooks, insights, and CTAs tailored to the buyers you
            care about. No more blank page, just launch-ready copy.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <fieldset className="grid gap-4">
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Topic or signal</span>
              <Input
                required
                value={form.topic}
                onChange={(event) => setForm((prev) => ({ ...prev, topic: event.target.value }))}
                placeholder="Lifecycle churn warning, product milestone, market shift, etc."
              />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Target persona</span>
              <Input
                required
                value={form.audience}
                onChange={(event) => setForm((prev) => ({ ...prev, audience: event.target.value }))}
                placeholder="Product marketing leaders, RevOps directors, Series B founders..."
              />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Solution shorthand</span>
              <Input
                required
                value={form.offer}
                onChange={(event) => setForm((prev) => ({ ...prev, offer: event.target.value }))}
                placeholder="What you are highlighting or launching"
              />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Key proof points</span>
              <Textarea
                required
                value={form.keyPoints}
                onChange={(event) => setForm((prev) => ({ ...prev, keyPoints: event.target.value }))}
                placeholder="One point per line. Metrics, customer signals, stories, insights."
              />
              <p className="text-xs text-slate-500">Tip: Add 2-4 bullets for richer variation.</p>
            </label>
          </fieldset>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Tone system</span>
              <Select
                value={form.tone}
                onChange={(event) => setForm((prev) => ({ ...prev, tone: event.target.value as ToneOption }))}
              >
                {toneOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </Select>
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Format container</span>
              <Select
                value={form.format}
                onChange={(event) => setForm((prev) => ({ ...prev, format: event.target.value as FormatOption }))}
              >
                {formatOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </Select>
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Length calibration</span>
              <Select
                value={form.length}
                onChange={(event) => setForm((prev) => ({ ...prev, length: event.target.value as FormState["length"] }))}
              >
                {lengthOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </Select>
            </label>
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Hashtags</span>
              <Input
                value={form.hashtags}
                onChange={(event) => setForm((prev) => ({ ...prev, hashtags: event.target.value }))}
                placeholder="#GtM, #RevOps, #DemandGen"
              />
            </label>
          </fieldset>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Call to action</span>
            <Textarea
              value={form.cta}
              onChange={(event) => setForm((prev) => ({ ...prev, cta: event.target.value }))}
              placeholder="Invite readers to take the next step, ask a question, or DM you."
            />
          </label>

          {error && (
            <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          )}

          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {isPending ? "Generating" : "Generate playbook"}
          </Button>
        </form>

        <section className="grid gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6">
          <div className="flex items-center gap-2 text-slate-200">
            <Wand2 className="h-4 w-4 text-linkedin" />
            <span className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">Inside the agent</span>
          </div>
          <div className="grid gap-4">
            {insights.map((item) => (
              <article key={item.title} className="rounded-lg border border-slate-800/60 bg-slate-950/40 p-4">
                <header className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-linkedin/10">{item.icon}</div>
                  <h3 className="text-base font-semibold text-slate-100">{item.title}</h3>
                </header>
                <p className="mt-2 text-sm text-slate-400">{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      </section>

      <section className="w-full flex-1 space-y-6">
        <header className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linkedin/10 text-linkedin">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Output console</p>
              <h2 className="text-xl font-semibold text-white">Agentic variations</h2>
            </div>
          </div>
          <div className="text-right text-sm text-slate-500">
            <p>{payload.audience || ""}</p>
            <p className="text-xs text-slate-600">Optimized for LinkedIn feed</p>
          </div>
        </header>

        <div className="grid gap-4">
          {isPending && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              <Loader2 className="mb-3 h-6 w-6 animate-spin text-linkedin" />
              Synthesizing hooks, insights, and CTA...
            </div>
          )}

          {!isPending && results.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/20 p-8 text-center text-sm text-slate-500">
              <Sparkles className="mx-auto mb-4 h-6 w-6 text-linkedin" />
              Drop your go-to-market inputs to see three post-ready variations tailored for the LinkedIn feed.
            </div>
          )}

          {results.map((post, index) => (
            <article
              key={post.id}
              className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-lg"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-linkedin via-linkedin/40 to-transparent opacity-0 transition group-hover:opacity-100" />
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-linkedin/10 text-sm font-semibold text-linkedin">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-white">{post.headline}</h3>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{post.readingTime}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="gap-2"
                  onClick={() => handleCopy(post)}
                >
                  {copiedId === post.id ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copiedId === post.id ? "Copied" : "Copy"}
                </Button>
              </header>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-100">{post.body}</p>
              <footer className="mt-5 flex flex-wrap gap-2 text-sm text-linkedin">
                {post.hashtags.map((tag) => (
                  <span key={tag} className="rounded-full bg-linkedin/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                    {tag}
                  </span>
                ))}
              </footer>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
