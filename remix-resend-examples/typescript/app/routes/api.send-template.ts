import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function action({ request }: ActionFunctionArgs) {
  const body = await request.json();
  const { to, subject } = body;

  if (!to) {
    return json({ error: "Missing required field: to" }, { status: 400 });
  }

  const from = process.env.EMAIL_FROM || "Acme <onboarding@resend.dev>";
  const templateId = process.env.RESEND_TEMPLATE_ID || "your-template-id";

  // Send email using a Resend hosted template
  // Template variables must match exactly (case-sensitive)
  // Do not use html or text when using a template
  const { data, error } = await resend.emails.send({
    from,
    to: [to],
    subject: subject || "Email from Template",
    template: {
      id: templateId,
      variables: {
        name: "John Doe",
        company: "Acme Inc",
        action_url: "https://example.com/dashboard",
      },
    },
  });

  if (error) {
    return json({ error: error.message }, { status: 500 });
  }

  return json({ success: true, id: data?.id, templateId });
}
