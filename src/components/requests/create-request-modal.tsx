
"use client";

import { useState } from "react";
import {
  Sparkles,
  PenLine,
  WandSparkles,
  LoaderCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  ShieldCheck,
  AlertCircle,
  Lightbulb,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import Modal from "@/components/ui/modal";
import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import {
  createRequestSchema,
  extractionInputSchema,
} from "@/lib/validation/schemas";
import type { RequestRecord } from "@/types";

interface CreateRequestModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (request: RequestRecord) => void;
}

const examplePrompt =
  "We need five new laptops for our software development team because the existing systems are too slow. Our estimated budget is 300000 INR.";

export default function CreateRequestModal({
  open,
  onClose,
  onCreated,
}: CreateRequestModalProps) {
  const [mode, setMode] = useState<"manual" | "ai">("ai");
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [creating, setCreating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [error, setError] = useState("");

  const busy = extracting || creating;

  function reset() {
    setMode("ai");
    setPrompt("");
    setTitle("");
    setDescription("");
    setGenerated(false);
    setError("");
  }

  function close() {
    if (busy) return;

    reset();
    onClose();
  }

  function changeMode(nextMode: "manual" | "ai") {
    if (busy) return;

    setMode(nextMode);
    setError("");
  }

  async function extract() {
    if (busy) return;

    setError("");

    const validation = extractionInputSchema.safeParse({
      text: prompt,
    });

    if (!validation.success) {
      setError(validation.error.issues[0].message);
      return;
    }

    setExtracting(true);

    try {
      const result = await apiFetch<{
        title: string;
        description: string;
      }>("/api/extract", {
        method: "POST",
        body: JSON.stringify(validation.data),
      });

      setTitle(result.title);
      setDescription(result.description);
      setGenerated(true);

      toast.success("AI extraction completed successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI extraction failed. Try again or create manually."
      );
    } finally {
      setExtracting(false);
    }
  }

  async function createRequest() {
    if (busy) return;

    setError("");

    const validation = createRequestSchema.safeParse({
      title,
      description,
    });

    if (!validation.success) {
      setError(validation.error.issues[0].message);
      return;
    }

    setCreating(true);

    try {
      const request = await apiFetch<RequestRecord>(
        "/api/requests",
        {
          method: "POST",
          body: JSON.stringify(validation.data),
        }
      );

      toast.success("Request created successfully as a draft.");

      reset();
      onClose();
      onCreated(request);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create the request."
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      busy={busy}
      title="Create a new request"
      description="Start from scratch or let AI structure your request."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={15} className="text-emerald-600" />
            Saved securely as a draft
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={close}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={
                busy ||
                title.trim().length < 3 ||
                description.trim().length < 10
              }
              onClick={createRequest}
              className="flex items-center gap-2 rounded-xl bg-[#635bff] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/15 transition hover:bg-[#5145e5]"
            >
              {creating ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}

              {creating ? "Creating..." : "Create draft"}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={busy}
            aria-pressed={mode === "ai"}
            onClick={() => changeMode("ai")}
            className={cn(
              "relative rounded-xl border p-4 text-left transition",
              mode === "ai"
                ? "border-indigo-400 bg-indigo-50/60 ring-2 ring-indigo-500/10"
                : "border-slate-200 hover:border-indigo-200"
            )}
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              <Sparkles size={20} />
            </div>

            <p className="text-sm font-bold text-slate-800">
              Create with AI
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Turn your ideas into a structured request.
            </p>

            {mode === "ai" && (
              <CheckCircle2
                size={18}
                className="absolute right-3 top-3 text-indigo-600"
              />
            )}
          </button>

          <button
            type="button"
            disabled={busy}
            aria-pressed={mode === "manual"}
            onClick={() => changeMode("manual")}
            className={cn(
              "relative rounded-xl border p-4 text-left transition",
              mode === "manual"
                ? "border-indigo-400 bg-indigo-50/60 ring-2 ring-indigo-500/10"
                : "border-slate-200 hover:border-indigo-200"
            )}
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <PenLine size={20} />
            </div>

            <p className="text-sm font-bold text-slate-800">
              Create manually
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Write your own title and description.
            </p>

            {mode === "manual" && (
              <CheckCircle2
                size={18}
                className="absolute right-3 top-3 text-indigo-600"
              />
            )}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
          >
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <AnimatePresence initial={false} mode="wait">
          {mode === "ai" && (
            <motion.div
              key="ai-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="overflow-hidden rounded-2xl border border-indigo-100 bg-linear-to-br from-indigo-50/80 via-purple-50/50 to-white p-4 sm:p-5"
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20">
                  <WandSparkles size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    AI request assistant
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Powered by Google Gemini
                  </p>
                </div>
              </div>

              <label
                htmlFor="ai-prompt"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Describe what you need
              </label>

              <textarea
                id="ai-prompt"
                value={prompt}
                disabled={busy}
                onChange={(event) => setPrompt(event.target.value)}
                maxLength={10000}
                rows={5}
                placeholder="Describe your request in your own words. Include relevant details, requirements, budget or context..."
                className="w-full resize-y rounded-xl border border-indigo-100 bg-white p-4 text-sm leading-relaxed text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
              />

              <div className="mt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setPrompt(examplePrompt)}
                  className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-800"
                >
                  <Lightbulb size={14} />
                  Try an example
                </button>

                <span className="text-[11px] tabular-nums text-slate-400">
                  {prompt.length.toLocaleString()} / 10,000
                </span>
              </div>

              <button
                type="button"
                disabled={busy || prompt.trim().length < 20}
                onClick={extract}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/15 transition hover:brightness-110"
              >
                {extracting ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                    Analyzing your request...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    {generated
                      ? "Regenerate with AI"
                      : "Generate request with AI"}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
                AI-generated content can be edited before saving.
                Do not include confidential information.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {generated && mode === "ai" && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5"
          >
            <CheckCircle2
              size={21}
              className="shrink-0 text-emerald-600"
            />

            <div>
              <p className="text-sm font-semibold text-emerald-800">
                Your request is ready!
              </p>

              <p className="mt-0.5 text-xs text-emerald-700">
                Review and edit the generated details below.
              </p>
            </div>
          </motion.div>
        )}

        <div className="space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileText size={18} className="text-indigo-500" />

            <h3 className="text-sm font-bold text-slate-800">
              Request details
            </h3>
          </div>

          <div>
            <label
              htmlFor="request-title"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Request title <span className="text-rose-500">*</span>
            </label>

            <input
              id="request-title"
              value={title}
              disabled={busy}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={150}
              placeholder="Enter a clear request title"
              className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
            />

            <p className="mt-1.5 text-right text-[11px] text-slate-400">
              {title.length} / 150
            </p>
          </div>

          <div>
            <label
              htmlFor="request-description"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Description <span className="text-rose-500">*</span>
            </label>

            <textarea
              id="request-description"
              value={description}
              disabled={busy}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              maxLength={5000}
              rows={5}
              placeholder="Provide the details and purpose of your request..."
              className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10"
            />

            <p className="mt-1.5 text-right text-[11px] text-slate-400">
              {description.length.toLocaleString()} / 5,000
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-slate-500"
          />

          <p className="text-xs leading-relaxed text-slate-500">
            All new requests start in Draft status. You can
            submit your request for review after creation.
            AI does not approve or submit requests automatically.
          </p>
        </div>
      </div>
    </Modal>
  );
}
