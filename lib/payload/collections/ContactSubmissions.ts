import type { CollectionConfig } from "payload";

/**
 * Website inquiries and free strategy requests, kept in the Payload admin.
 *
 * The public form never hits this collection's REST endpoint — it is written
 * through the local API from a server action, which bypasses access control.
 * Every access rule here is therefore admin-only, so the endpoint can't be
 * used to read submissions or spam rows directly.
 */
export const ContactSubmissions: CollectionConfig = {
  slug: "contact-submissions",
  labels: {
    singular: "Contact submission",
    plural: "Contact submissions",
  },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "requestType", "source", "phone", "createdAt"],
    description: "Inquiries from the contact page and free strategy requests from the footer.",
  },
  access: {
    read: ({ req: { user } }) => Boolean(user),
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "phone", type: "text" },
    { name: "email", type: "email", required: true },
    { name: "message", type: "textarea", required: true },
    {
      name: "requestType",
      type: "select",
      required: true,
      defaultValue: "contact",
      options: [
        { label: "Contact", value: "contact" },
        { label: "Free Strategy", value: "free-strategy" },
      ],
    },
    {
      name: "source",
      type: "select",
      required: true,
      defaultValue: "contact-page",
      options: [
        { label: "Contact Page", value: "contact-page" },
        { label: "Footer", value: "footer" },
      ],
    },
  ],
};
