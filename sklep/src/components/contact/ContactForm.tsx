"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CONTACT_LIMITS, validateContact, type ContactErrors } from "@/lib/validation";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

export function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const update = (field: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = validateContact(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = (["name", "email", "message"] as const).find((f) => result.errors[f]);
      if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const company = (form.elements.namedItem("company") as HTMLInputElement | null)?.value ?? "";
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.value, company }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setStatus({ kind: "sent" });
        setValues({ name: "", email: "", message: "" });
        return;
      }
      if (data?.error?.fields) setErrors(data.error.fields);
      setStatus({ kind: "error", message: data?.error?.message ?? "Nie udało się wysłać wiadomości. Spróbuj ponownie." });
    } catch {
      setStatus({ kind: "error", message: "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie." });
    }
  };

  if (status.kind === "sent") {
    return (
      <div role="status" className="border-t border-ink pt-8">
        <p className="t-h3">Wiadomość wysłana</p>
        <p className="mt-3 max-w-md text-muted">Dziękujemy. Odpowiemy na adres e-mail podany w formularzu.</p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="btn btn-outline btn-sm mt-6">
          Napisz kolejną wiadomość
        </button>
      </div>
    );
  }

  const field = (name: "name" | "email", label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`kontakt-${name}`} className="field-label">
        {label}
      </label>
      <input
        id={`kontakt-${name}`}
        name={name}
        value={values[name]}
        onChange={update(name)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `kontakt-${name}-blad` : undefined}
        className="field"
        {...props}
      />
      {errors[name] && (
        <p id={`kontakt-${name}-blad`} className="mt-2 text-sm text-danger">
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        {field("name", "Imię", { type: "text", autoComplete: "given-name", maxLength: CONTACT_LIMITS.name, required: true })}
        {field("email", "E-mail", { type: "email", autoComplete: "email", inputMode: "email", maxLength: CONTACT_LIMITS.email, required: true })}
      </div>
      <div>
        <label htmlFor="kontakt-message" className="field-label">
          Wiadomość
        </label>
        <textarea
          id="kontakt-message"
          name="message"
          rows={7}
          value={values.message}
          onChange={update("message")}
          maxLength={CONTACT_LIMITS.message}
          required
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "kontakt-message-blad" : "kontakt-message-licznik"}
          className="field min-h-40 resize-y"
        />
        <div className="mt-2 flex justify-between gap-4 text-sm">
          {errors.message ? (
            <p id="kontakt-message-blad" className="text-danger">
              {errors.message}
            </p>
          ) : (
            <span />
          )}
          <span id="kontakt-message-licznik" className="shrink-0 text-muted tnum">
            {values.message.length} / {CONTACT_LIMITS.message}
          </span>
        </div>
      </div>

      {/* Pułapka na boty – ukryta przed ludźmi i czytnikami ekranu. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="kontakt-company">Firma</label>
        <input id="kontakt-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <p className="t-small max-w-xl text-muted">
        Twoje dane wykorzystamy wyłącznie do odpowiedzi na wiadomość. Więcej w{" "}
        <Link href="/polityka-prywatnosci" className="link-underline text-ink">
          polityce prywatności
        </Link>
        .
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-primary" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Wysyłanie…" : "Wyślij wiadomość"}
        </button>
      </div>
      {status.kind === "error" && (
        <p role="alert" className="text-[0.9375rem] text-danger">
          {status.message}
        </p>
      )}
    </form>
  );
}
