"use client";

import { useState, useRef, useCallback, DragEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Link, X, Loader2 } from "lucide-react";

type Mode = "upload" | "url";

export default function Home() {
  const [mode, setMode] = useState<Mode>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [closet, setCloset] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFile = useCallback((f: File) => {
    if (!f.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }
    setFile(f);
    setError("");
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }, []);

  const onDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => setDragging(false);

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const canSubmit =
    !loading && ((mode === "upload" && !!file) || (mode === "url" && !!url.trim()));

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError("");

    const formData = new FormData();
    if (mode === "upload" && file) formData.append("image", file);
    if (mode === "url") formData.append("url", url.trim());
    if (closet.trim()) formData.append("closet", closet.trim());

    try {
      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Analysis failed");
      }
      const result = await res.json();
      const id = crypto.randomUUID();
      sessionStorage.setItem(`fitcheck-${id}`, JSON.stringify(result));
      router.push(`/result/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-20">
      <div className="w-full max-w-[520px] flex flex-col gap-8">
        {/* Hero */}
        <div className="flex flex-col gap-3">
          <h1 className="text-[28px] font-medium leading-tight tracking-tight text-[#1a1a1a] dark:text-[#e5e5e5]">
            Should you buy it?
          </h1>
          <p className="text-[15px] leading-relaxed text-[#6b6b6b] dark:text-[#a0a0a0]">
            Upload the item. Get an honest read from a stylist who knows your closet.
          </p>
        </div>

        {/* Mode switcher */}
        <div className="flex gap-1 p-1 rounded-lg bg-[#F5F5F4] dark:bg-white/8 w-fit">
          <button
            onClick={() => { setMode("upload"); setError(""); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
              mode === "upload"
                ? "bg-white dark:bg-white/15 text-[#1a1a1a] dark:text-[#e5e5e5] shadow-sm"
                : "text-[#6b6b6b] dark:text-[#a0a0a0] hover:text-[#1a1a1a] dark:hover:text-[#e5e5e5]"
            }`}
          >
            <Upload className="size-3.5" />
            Upload photo
          </button>
          <button
            onClick={() => { setMode("url"); setError(""); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
              mode === "url"
                ? "bg-white dark:bg-white/15 text-[#1a1a1a] dark:text-[#e5e5e5] shadow-sm"
                : "text-[#6b6b6b] dark:text-[#a0a0a0] hover:text-[#1a1a1a] dark:hover:text-[#e5e5e5]"
            }`}
          >
            <Link className="size-3.5" />
            Paste URL
          </button>
        </div>

        {/* Upload zone */}
        {mode === "upload" && (
          <>
            {!preview ? (
              <div
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed cursor-pointer transition-colors py-16 ${
                  dragging
                    ? "border-[#1a1a1a] dark:border-white/40 bg-[#F5F5F4] dark:bg-white/8"
                    : "border-[#d4d4d4] dark:border-white/15 bg-[#FAFAFA] dark:bg-white/4 hover:bg-[#F5F5F4] dark:hover:bg-white/8"
                }`}
              >
                <div className="flex size-10 items-center justify-center rounded-full bg-white dark:bg-white/10 border border-[#e5e5e5] dark:border-white/15">
                  <Upload className="size-4 text-[#6b6b6b] dark:text-[#a0a0a0]" />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[14px] font-medium text-[#1a1a1a] dark:text-[#e5e5e5]">
                    Drop a photo here
                  </span>
                  <span className="text-[13px] text-[#6b6b6b] dark:text-[#a0a0a0]">
                    or click to browse — JPG, PNG, WEBP
                  </span>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={onFileChange}
                />
              </div>
            ) : (
              <div className="relative rounded-xl overflow-hidden border border-[#e5e5e5] dark:border-white/15 bg-[#F5F5F4] dark:bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full max-h-80 object-contain"
                />
                <button
                  onClick={clearFile}
                  className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-white/90 dark:bg-black/60 border border-[#e5e5e5] dark:border-white/15 text-[#6b6b6b] hover:text-[#1a1a1a] dark:text-[#a0a0a0] dark:hover:text-white transition-colors"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            )}
          </>
        )}

        {/* URL input */}
        {mode === "url" && (
          <div className="flex flex-col gap-2">
            <input
              type="url"
              placeholder="https://www.zara.com/..."
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError(""); }}
              className="w-full rounded-lg border border-[#e5e5e5] dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-[14px] text-[#1a1a1a] dark:text-[#e5e5e5] placeholder:text-[#b0b0b0] dark:placeholder:text-[#555] outline-none focus:border-[#1a1a1a] dark:focus:border-white/40 focus:ring-3 focus:ring-[#1a1a1a]/10 dark:focus:ring-white/10 transition-colors"
            />
            <p className="text-[12px] text-[#6b6b6b] dark:text-[#666]">
              Works with most retailer product pages
            </p>
          </div>
        )}

        {/* Closet description */}
        <div className="flex flex-col gap-2">
          <label className="text-[13px] font-medium text-[#1a1a1a] dark:text-[#e5e5e5]">
            Your closet{" "}
            <span className="font-normal text-[#6b6b6b] dark:text-[#a0a0a0]">— optional</span>
          </label>
          <Textarea
            placeholder="Describe your style and what's in your closet. E.g. mostly basics in navy, white, and grey. Lots of workwear. Own too many crewnecks already."
            value={closet}
            onChange={(e) => setCloset(e.target.value)}
            className="text-[14px] leading-relaxed min-h-[80px] resize-none border-[#e5e5e5] dark:border-white/15 bg-white dark:bg-white/5 dark:text-[#e5e5e5] dark:placeholder:text-[#555] focus-visible:border-[#1a1a1a] dark:focus-visible:border-white/40 focus-visible:ring-[#1a1a1a]/10 dark:focus-visible:ring-white/10"
            rows={3}
          />
        </div>

        {/* Error */}
        {error && <p className="text-[13px] text-red-600 dark:text-red-400">{error}</p>}

        {/* Submit */}
        <Button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="h-11 w-full rounded-lg bg-[#1a1a1a] dark:bg-white text-[14px] font-medium text-white dark:text-[#1a1a1a] hover:bg-[#333] dark:hover:bg-[#e5e5e5] disabled:opacity-40"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              Analyzing…
            </span>
          ) : (
            "Get the verdict"
          )}
        </Button>
      </div>
    </main>
  );
}
