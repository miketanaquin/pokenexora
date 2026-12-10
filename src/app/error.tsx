"use client";
import { AlertTriangle } from "lucide-react";
import { Empty } from "@/components/ui/sections";
export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="shell interior">
      <Empty title="Unable to load this page" icon={AlertTriangle}>
        Try reloading the current view.
      </Empty>
      <div className="load-more">
        <button className="button primary" onClick={reset}>
          Retry
        </button>
      </div>
    </div>
  );
}
