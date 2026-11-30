import nodemailer, { type Transporter } from "nodemailer";

export type ContactMessage = {
  name: string;
  phone: string;
  email: string;
  message: string;
};

export type ContactRequestType = "contact" | "free-strategy";

const MAILBOX_ADDRESS = "support@bullshill.com";

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (transporter) return transporter;

  const pass = process.env.SMTP_PASS;
  if (!pass) return null;

  transporter = nodemailer.createTransport({
    host: "mail.privateemail.com",
    port: 465,
    secure: true,
    requireTLS: true,
    connectionTimeout: 10000,
    auth: { user: MAILBOX_ADDRESS, pass },
  });
  return transporter;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function renderEmail(title: string, content: string): string {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6f9;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#fff;color:#17263a;font-family:Arial,sans-serif;font-size:15px;line-height:1.55;">
            <tr>
              <td style="padding:22px 24px;border-top:4px solid #ef7914;background-color:#08121e;color:#fff;">
                <p style="margin:0 0 4px;font-size:14px;font-weight:bold;">Bullshill</p>
                <h1 style="margin:0;font-size:24px;line-height:1.25;">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;overflow-wrap:anywhere;">
                ${content}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
}

/**
 * Sends the new website lead notification. Returns `false` when SMTP isn't
 * configured rather than throwing, so the caller can decide how to respond.
 */
export async function sendContactEmail(
  data: ContactMessage,
  requestType: ContactRequestType = "contact",
): Promise<boolean> {
  const transport = getTransporter();
  // Nodemailer accepts a comma-separated list of team addresses.
  const to = process.env.CONTACT_TO ?? MAILBOX_ADDRESS;

  if (!transport || !to) {
    console.warn(
      "[contact] Check SMTP_PASS and CONTACT_TO settings.",
    );
    return false;
  }

  const isStrategy = requestType === "free-strategy";
  const title = isStrategy ? "New free strategy request" : "New website lead";
  const details = [
    { label: "Name", value: data.name },
    { label: "Email", value: data.email },
    isStrategy
      ? { label: "Source", value: "Website footer" }
      : { label: "Phone", value: data.phone || "—" },
  ];
  const rows = details.map(({ label, value }) => `
    <tr>
      <th scope="row" align="left" valign="top" style="padding:0 20px 8px 0;">${label}</th>
      <td style="padding:0 0 8px;">${escapeHtml(value)}</td>
    </tr>
  `).join("");
  const message = escapeHtml(data.message).replace(/\r\n|\r|\n/g, "<br>");
  const replyInstruction = "Reply to this email to contact the lead.";

  await transport.sendMail({
    from: { name: "Bullshill", address: MAILBOX_ADDRESS },
    to,
    replyTo: { address: data.email, name: "" },
    subject: `${title} from ${data.name}`,
    text: [
      title,
      ...details.map(({ label, value }) => `${label}\n${value}`),
      ...(isStrategy ? [] : [`Message\n${data.message}`]),
      replyInstruction,
    ].join("\n\n"),
    html: renderEmail(title, `
      <table cellpadding="0" cellspacing="0">${rows}</table>
      ${isStrategy ? "" : `
        <h2 style="margin:16px 0 8px;font-size:16px;">Message</h2>
        <p style="margin:0;">${message}</p>
      `}
      <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e0e5ec;font-size:14px;color:#4b5b70;">${replyInstruction}</p>
    `),
  });

  return true;
}

export async function sendContactConfirmation(
  { email, name }: Pick<ContactMessage, "email" | "name">,
  requestType: ContactRequestType = "contact",
): Promise<void> {
  const transport = getTransporter();
  if (!transport) return;

  const greeting = `Hi ${name},`;
  const isStrategy = requestType === "free-strategy";
  const title = isStrategy ? "We received your free strategy request" : "We received your message";
  const receipt = isStrategy
    ? "Thank you for requesting a free strategy call with Bullshill. Our team will email you to arrange a time."
    : "Thank you for contacting Bullshill. We’ve received your inquiry and our team will follow up by email.";
  const reply = "If you’d like to share any additional details, reply to this email.";
  const signature = "The Bullshill team";

  await transport.sendMail({
    from: { name: "Bullshill", address: MAILBOX_ADDRESS },
    to: { address: email, name: "" },
    replyTo: MAILBOX_ADDRESS,
    subject: `${title} | Bullshill`,
    text: [greeting, receipt, reply, `Best regards,\n${signature}`].join("\n\n"),
    html: renderEmail(title, `
      <p style="margin:0 0 16px;">${escapeHtml(greeting)}</p>
      <p style="margin:0 0 16px;">${receipt}</p>
      <p style="margin:0;">${reply}</p>
      <p style="margin:22px 0 0;">Best regards,<br><strong>${signature}</strong></p>
    `),
  });
}
