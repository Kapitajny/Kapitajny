import { errorResponse, rateLimit, readJson } from "@/lib/server/http";
import { validateContact } from "@/lib/validation";

/**
 * POST /api/contact
 * Przekazuje wiadomość z formularza na adres CONTACT_WEBHOOK_URL (np. Make, Zapier, helpdesk).
 * Bez konfiguracji nie udaje wysyłki – zwraca 503 i jasny komunikat dla klienta.
 */
export async function POST(request: Request) {
  if (!rateLimit(request, "contact", 5, 10 * 60_000)) {
    return errorResponse(429, "RATE_LIMITED", "Wysłano zbyt wiele wiadomości. Spróbuj ponownie za kilka minut.");
  }

  const body = (await readJson(request, 16_000)) as Record<string, unknown> | undefined;
  if (!body || typeof body !== "object") return errorResponse(400, "INVALID_BODY", "Nieprawidłowe dane formularza.");

  // Pole-pułapka na boty: niewidoczne dla ludzi, więc wypełnione = spam. Udajemy sukces.
  if (typeof body.company === "string" && body.company.trim() !== "") return Response.json({ sent: true });

  const result = validateContact(body);
  if (!result.ok) return Response.json({ error: { code: "VALIDATION_ERROR", message: "Popraw zaznaczone pola.", fields: result.errors } }, { status: 422 });

  const url = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (!url) {
    return errorResponse(503, "NOT_CONFIGURED", "Formularz kontaktowy nie jest jeszcze podłączony – wiadomość nie została wysłana.");
  }

  const secret = process.env.CONTACT_WEBHOOK_SECRET?.trim();
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(secret ? { Authorization: `Bearer ${secret}` } : {}) },
      body: JSON.stringify({ ...result.value, source: "kadr-kontakt", sentAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    console.error("[contact] Webhook error", error);
    return errorResponse(502, "DELIVERY_FAILED", "Nie udało się wysłać wiadomości. Spróbuj ponownie za chwilę.");
  }
  return Response.json({ sent: true });
}
