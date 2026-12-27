import { readFile } from "fs/promises";
import path from "path";

/**
 * Serves the Stripe/Apple Pay domain association file at
 * /.well-known/apple-developer-merchantid-domain-association (see the rewrite
 * in next.config.ts).
 *
 * Apple Pay will NOT appear in Safari until this URL returns the verification
 * file for the current domain — Stripe's canMakePayment() resolves null for
 * unregistered domains, which is indistinguishable from "no card in Wallet".
 *
 * Provide the contents either by setting STRIPE_APPLE_PAY_DOMAIN_ASSOCIATION,
 * or by dropping the downloaded file at
 * public/.well-known/apple-developer-merchantid-domain-association.
 */
export const dynamic = "force-dynamic";

const PUBLIC_FILE = path.join(
  process.cwd(),
  "public",
  ".well-known",
  "apple-developer-merchantid-domain-association"
);

export async function GET() {
  const fromEnv = process.env.STRIPE_APPLE_PAY_DOMAIN_ASSOCIATION?.trim();

  let body = fromEnv;

  if (!body) {
    try {
      body = (await readFile(PUBLIC_FILE, "utf8")).trim();
    } catch {
      body = undefined;
    }
  }

  if (!body) {
    console.error(
      "[ApplePay] domain association file missing — set STRIPE_APPLE_PAY_DOMAIN_ASSOCIATION " +
        "or add public/.well-known/apple-developer-merchantid-domain-association"
    );
    return new Response("Apple Pay domain association file is not configured.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
