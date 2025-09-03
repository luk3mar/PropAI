"use client";
import JsonView from "@/components/JsonView";
export default function PlanCard({ data }: { data: any }) {
  const { strategy, bias, human, notes } = data || {};
  return (
    <div className="card space-y-4">
      <div className="text-lg font-semibold">Result</div>
      <div className="text-sm">
        <span className="px-2 py-1 rounded bg-accent/20">{strategy}</span>
        <span className="ml-2 px-2 py-1 rounded bg-accent/10">{bias}</span>
      </div>
      <p className="text-ink/80">{human}</p>
      {Array.isArray(notes) && notes.length > 0 && (
        <ul className="list-disc pl-5 text-sub text-sm">
          {notes.map((n: string, i: number) => <li key={i}>{n}</li>)}
        </ul>
      )}
      <div className="bg-black/30 rounded-xl p-3">
        <JsonView data={data} />
      </div>
    </div>
  );
}
