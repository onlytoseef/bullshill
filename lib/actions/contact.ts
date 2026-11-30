"use server";

import { getCms } from "@/lib/cms/client";
import {
  sendContactConfirmation,
  sendContactEmail,
  type ContactMessage,
  type ContactRequestType,
} from "@/lib/email";

export type ContactState = {
  ok: boolean;
  message: string;
};

export type ContactInput = {
  name: string;
  phone: string;
  email: string;
  message: string;
  /** Honeypot — hidden from real users; bots fill it in. */
  company?: string;
};

export type FreeStrategyState = ContactState & {
  values?: Pick<ContactInput, "name" | "email">;
};

// Match the email inputs and require a dotted domain.
const EMAIL_RE =
  /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const SUBMISSION_ERROR =
  "Sorry, something went wrong on our side. Please email us directly at support@bullshill.com.";

function field(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Archives the submission and attempts both notifications. */
async function saveAndNotify(data: ContactMessage, requestType: ContactRequestType): Promise<boolean> {
  const isStrategy = requestType === "free-strategy";
  let saved = false;
  try {
    const payload = await getCms();
    if (payload) {
      await payload.create({
        collection: "contact-submissions",
        data: { ...data, requestType, source: isStrategy ? "footer" : "contact-page" },
      });
      saved = true;
    }
  } catch (error) {
    console.error("[contact] could not save submission", error);
  }
  if (isStrategy && !saved) return false;

  let emailed = false;
  try {
    emailed = await sendContactEmail(data, requestType);
  } catch (error) {
    console.error("[contact] could not send notification email", error);
  }

  if (!saved && !emailed) return false;

  try {
    await sendContactConfirmation(data, requestType);
  } catch (error) {
    console.error("[contact] could not send confirmation email", error);
  }

  return true;
}

export async function submitContact(input: ContactInput): Promise<ContactState> {
  // Honeypot tripped: pretend it worked, write nothing.
  if (field(input.company)) {
    return { ok: true, message: "Thank you — we'll be in touch shortly." };
  }

  const name = field(input.name);
  const phone = field(input.phone);
  const email = field(input.email);
  const message = field(input.message);

  if (!name || !email || !message) {
    return {
      ok: false,
      message: "Please fill in your name, email address and message.",
    };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, message: "Please enter a valid email address." };
  }
  if (name.length > 120 || email.length > 200 || phone.length > 40 || message.length > 5000) {
    return { ok: false, message: "One of the fields is too long." };
  }

  if (!(await saveAndNotify({ name, phone, email, message }, "contact"))) {
    return { ok: false, message: SUBMISSION_ERROR };
  }

  return {
    ok: true,
    message:
      "Thank you! Your message has been received — we'll get back to you shortly.",
  };
}

export async function submitFreeStrategy(
  _previous: FreeStrategyState,
  formData: FormData,
): Promise<FreeStrategyState> {
  if (field(formData.get("company"))) {
    return { ok: true, message: "Thanks. We’ve received your free strategy request." };
  }

  const name = field(formData.get("name"));
  const email = field(formData.get("email"));
  const values = { name, email };

  if (!name || !email) {
    return { ok: false, message: "Please enter your name and email address.", values };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, message: "Please enter a valid email address.", values };
  }
  if (name.length > 120 || email.length > 200) {
    return { ok: false, message: "Your name or email address is too long.", values };
  }

  const received = await saveAndNotify({ ...values, phone: "", message: "Requested a free strategy call." }, "free-strategy");
  if (!received) return { ok: false, message: SUBMISSION_ERROR, values };

  return {
    ok: true,
    message: `Thanks, ${name}. We’ve received your request and will email you to arrange your free strategy call.`,
  };
}
