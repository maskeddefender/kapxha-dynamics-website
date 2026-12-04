/** Validation and email composition for the contact form. Pure functions, no DOM. */
import { inquiryTypes } from "../content/pages";
import { mailtoHref } from "./mailto";

export type ContactValues = {
  type: string;
  name: string;
  email: string;
  org: string;
  message: string;
};

export type ContactErrors = Partial<Record<"name" | "email" | "message", string>>;

const MIN_MESSAGE_LENGTH = 10;

export function readContactForm(data: FormData): ContactValues {
  const value = (key: string) => String(data.get(key) ?? "").trim();
  return {
    type: value("type"),
    name: value("name"),
    email: value("email"),
    org: value("org"),
    message: value("message"),
  };
}

/** Errors are listed in field order, so the first key is the field to focus. */
export function validateContact({ name, email, message }: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  if (!name) errors.name = "Please tell us your name.";
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email address.";
  if (message.length < MIN_MESSAGE_LENGTH) errors.message = "Please write a few words about what you need.";
  return errors;
}

export function contactHref({ type, name, email, org, message }: ContactValues) {
  const inquiry = inquiryTypes.find((t) => t.id === type) ?? inquiryTypes[0];
  const lines = [message, "", `— ${name}`];
  if (org) lines.push(`Organisation: ${org}`);
  lines.push(`Reply to: ${email}`);
  return mailtoHref(`${inquiry.label} — ${name}`, lines.join("\n"));
}
