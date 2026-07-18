import { Resend } from "resend";

type DownloadLink = { title: string; url: string };

/**
 * Sends the order confirmation with download links. If RESEND_API_KEY is
 * missing (e.g. local dev), logs to the console instead of throwing so the
 * checkout flow still completes.
 */
export async function sendOrderEmail(
  to: string,
  orderId: string,
  links: DownloadLink[]
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM ?? "Spline Motion <onboarding@resend.dev>";

  if (!apiKey) {
    console.warn(
      `[email] RESEND_API_KEY not set — skipping send to ${to}. Links:`,
      links.map((l) => l.url)
    );
    return;
  }

  const resend = new Resend(apiKey);
  const shortId = orderId.slice(0, 8);

  const rows = links
    .map(
      (l) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #eee;">
          <strong style="color:#111;">${escapeHtml(l.title)}</strong><br/>
          <a href="${l.url}" style="color:#7c3aed;text-decoration:none;">Download →</a>
        </td>
      </tr>`
    )
    .join("");

  const html = `
  <div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#111;">
    <h1 style="font-size:20px;margin:0 0 4px;">Thanks for your order</h1>
    <p style="color:#666;margin:0 0 24px;">Order #${shortId} — here are your downloads.</p>
    <table style="width:100%;border-collapse:collapse;">${rows}</table>
    <p style="color:#999;font-size:12px;margin-top:24px;">
      Links are also available on your confirmation page. If a download expires, reply to this email and we'll refresh it.
    </p>
  </div>`;

  await resend.emails.send({
    from,
    to,
    subject: `Your Spline Motion downloads (Order #${shortId})`,
    html,
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
