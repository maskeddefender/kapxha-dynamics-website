import { site } from "../content/site";

/** A link that opens the visitor's email app. Subject and body are URL-encoded, so input cannot add headers. */
export function mailtoHref(subject: string, body: string) {
  return `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
