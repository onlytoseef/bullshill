"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { submitFreeStrategy } from "@/lib/actions/contact";
import type { footer } from "@/lib/content";
import { cn } from "@/lib/utils";

const inputClassName = "footer-newsletter-input h-11 min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-blue-light-active/70 focus:outline-none";

export function FooterStrategyForm({ copy }: { copy: typeof footer.strategyRequest }) {
  const [state, submit, pending] = useActionState(submitFreeStrategy, { ok: false, message: "" });

  return (
    <form action={submit} className="footer-newsletter mt-6 w-full" aria-busy={pending}>
      <div className="footer-newsletter-row flex flex-col gap-2 md:flex-row md:items-center">
        <label htmlFor="footer-name" className="sr-only">{copy.name.label}</label>
        <input
          id="footer-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          defaultValue={state.values?.name ?? ""}
          placeholder={copy.name.placeholder}
          className={inputClassName}
        />

        <span aria-hidden className="footer-newsletter-divider hidden h-6 w-px shrink-0 md:block" />

        <label htmlFor="footer-email" className="sr-only">{copy.email.label}</label>
        <input
          id="footer-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={200}
          pattern={/.+@.+\..+/.source}
          title="Enter an email address like name@example.com."
          defaultValue={state.values?.email ?? ""}
          placeholder={copy.email.placeholder}
          className={inputClassName}
        />

        <Button
          type="submit"
          variant="primary"
          className="footer-newsletter-button shrink-0 disabled:cursor-wait disabled:opacity-70"
          disabled={pending}
        >
          {pending ? "Sending…" : copy.button}
        </Button>
      </div>

      <div className="sr-only" aria-hidden="true">
        <label>
          Company
          <input name="company" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p role="status" className={cn("text-sm", state.message && "mt-3", state.ok ? "text-green-800" : "text-red-800")}>
        {state.message}
      </p>
    </form>
  );
}
