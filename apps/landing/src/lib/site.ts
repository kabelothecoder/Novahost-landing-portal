/**
 * Everything about this site that is a fact rather than a design decision.
 *
 * Prices, URLs and legal details live here so a change is one edit, not a
 * search across nine components. Anything that could plausibly differ between
 * environments reads an env var first and falls back to the real production
 * value — a missing var should degrade to "correct", never to "undefined".
 */

/**
 * Where the signed Android APK is served from.
 *
 * `||` and not `??`, and this has bitten before: the Vercel project once had
 * `VITE_APK_URL` set to an empty string, `??` passed `""` straight through as a
 * legitimate value, and the download button rendered permanently disabled on
 * the live site. An unset *or blank* override must fall through to the default.
 */
export const APK_URL =
  import.meta.env.VITE_APK_URL ||
  "https://epulmnfbxjmaimefhofp.supabase.co/storage/v1/object/public/downloads/novahost.apk";

/**
 * The iOS app is an installable web app, not an App Store listing, so this is
 * a URL people open rather than a store page.
 *
 * It is also the app's ONE install origin, and that is load-bearing rather
 * than tidy: the handset's device id is a random UUID kept in origin-scoped
 * storage, so a second origin means a second identity, a `device_mismatch`,
 * and a user locked out of something they paid for.
 *
 * Which is exactly why it is still a subdomain of the marketing domain and not
 * somewhere neater. Moving it would strand every handset already installed —
 * their storage cannot follow — so `app.novahost-ea.app` stays put and this
 * site links to it. The landing owns the apex; the app owns this subdomain.
 */
export const IOS_APP_URL = import.meta.env.VITE_IOS_APP_URL || "https://app.novahost-ea.app";

/** Marketing prices in Rand. PayFast collects R1 more on the first two to
 *  absorb the card fee — see generate-payfast-checkout. Do not "fix" these to
 *  match the collected amount; the round number is the advertised price. */
export const PRICES = {
  app: 379,
  scanner: 349,
  deviceMove: 150,
} as const;

/**
 * The hosted PayPal Pay Now link the Buy button opens. PayPal sends no
 * callback, so access is switched on by hand once the payment is seen. Same
 * `||` rule as above: an unset or blank override falls through to the default.
 */
// 2026-12-14: US$30 (about R520) for 45 days, the same link the iOS app uses.
const REGULAR_PAYPAL_URL =
  import.meta.env.VITE_PAYPAL_PAY_URL || "https://www.paypal.com/ncp/payment/WLPUNY3FLK4Y4";
export const REGULAR_PRICE_USD = 30;
export const APP_PRICE_ZAR = 520;

/** Hosted PayPal link for one extra broker account (account linking), same as the iOS app. */
export const PAYPAL_LINK_URL =
  import.meta.env.VITE_PAYPAL_LINK_URL || "https://www.paypal.com/ncp/payment/4RZVHJH3EBZ4E";

/**
 * Black Friday: $18 instead of $37 for 60 days, until 27 Nov 2026 13:30 SAST.
 * Same deal and PayPal link as the iOS app. Checked at page load, so a tab
 * left open past the deadline keeps the deal until reloaded.
 */
export const BF_END = Date.parse("2026-11-27T13:30:00+02:00");
export const BF_LIVE = Date.now() < BF_END;

export const PAYPAL_URL = BF_LIVE
  ? "https://www.paypal.com/ncp/payment/FJNLTP6UL84ZA"
  : REGULAR_PAYPAL_URL;

/** What that link charges: US dollars, once off, for this many days of access. */
export const PAYPAL_PRICE_USD = BF_LIVE ? 18 : REGULAR_PRICE_USD;
export const PAYPAL_DAYS = BF_LIVE ? 30 : 45;

