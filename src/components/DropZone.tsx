"use client";
import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
export default function DropZone({ onText }: { onText: (t: string)=>void }) {
  const onDrop = useCallback(async (accepted: File[]) => {
    // Allow dropping a .txt or .md extracted overlay text; images are user-facing only; OCR not included in MVP.
    const f = accepted[0];
    if (!f) return;
    if (f.type.startsWith("text/") || f.name.endsWith(".txt") || f.name.endsWith(".md")) {
      const t = await f.text(); onText(t);
    } else {
      alert("For MVP, drop the overlay text file or paste the text below. (OCR coming soon.)");
    }
  }, [onText]);
  const {getRootProps, getInputProps, isDragActive} = useDropzone({ onDrop });
  return (
    <div {...getRootProps()} className="border border-ink/20 rounded-xl p-6 text-sm bg-black/20 cursor-pointer">
      <input {...getInputProps()} />
      {isDragActive ? "Drop it!" : "Drag & drop the overlay text file here, or click to choose one."}
    </div>
  );
}
