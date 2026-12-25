// The only place the offer end date is set. Every date the visitor sees comes from it.
export const OFFER_END = "2026-12-25T23:59:00-05:00";
export const OFFER_END_MS = Date.parse(OFFER_END);

export function offerDate(options: Intl.DateTimeFormatOptions, locale = "en-US") {
  // Some browsers put a narrow space before "PM"; a plain one keeps server and browser text identical
  return new Intl.DateTimeFormat(locale, { timeZone: "America/New_York", ...options })
    .format(OFFER_END_MS)
    .replace(/\s/g, " ");
}
