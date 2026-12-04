import { useState } from "react";
import { site } from "../content/site";

/** For visitors whose browser has no email app set up. */
export function CopyEmail() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.contact.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2600);
  };
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
      <p className="text-[0.95rem] text-fog">
        No email app? Write to{" "}
        <span className="block select-all font-medium text-bone [overflow-wrap:anywhere] sm:inline">
          {site.contact.email}
        </span>
      </p>
      <button
        type="button"
        onClick={copy}
        className="eyebrow min-h-11 self-start border border-line px-4 !text-bone transition-colors duration-300 hover:border-accent hover:!text-accent"
      >
        {state === "copied" ? "Copied ✓" : state === "failed" ? "Select and copy" : "Copy address"}
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Email address copied" : ""}
      </span>
    </div>
  );
}
