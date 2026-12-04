"use client";

import { useState, type FormEvent } from "react";

import BlackbaudForm from "@/components/BlackbaudForm";
import { looksLikeEmail, newDareDraft, type DareDraft } from "@/lib/dareLog";
import { useDareRecord } from "@/lib/useDareRecord";

// /donate without a dare: asks who the gift is from and their email, then shows
// Blackbaud's form. CAA doesn't pass donors' details on to the team, so this is
// how the team knows whom to thank. The pair goes in the dare log as a gift (no
// members, no dares) through the same quiet, retrying record as a dare
// (useDareRecord), and is marked finished when the form shows its thank-you.
// It never goes in the URL: Blackbaud's loader forwards this page's URL.

const FIELD =
  "block min-h-12 w-full border border-neutral-300 bg-white px-4 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none aria-invalid:border-livery-pop";
const NAME_INPUT = "gift-from-name";
const EMAIL_INPUT = "gift-from-email";

/**
 * What to say under the email field. Nothing while it's fine or untouched; a
 * typo shows once the field is left, a blank only after Continue.
 */
function emailHint(email: string, left: boolean, tried: boolean): string {
  if (looksLikeEmail(email)) return "";
  if (email === "") return tried ? "Add your email." : "";
  return left || tried ? "That email doesn’t look right." : "";
}

export default function GiftDetails() {
  const [from, setFrom] = useState("");
  const [email, setEmail] = useState("");
  const [emailLeft, setEmailLeft] = useState(false);
  const [tried, setTried] = useState(false);
  const [draft, setDraft] = useState<DareDraft | null>(null);
  const { unsaved } = useDareRecord(draft);

  const hasFrom = from.trim() !== "";
  const hasEmail = looksLikeEmail(email);
  const nameMissing = tried && !hasFrom;
  const emailProblem = emailHint(email, emailLeft, tried);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!hasFrom) return document.getElementById(NAME_INPUT)?.focus();
    if (!hasEmail) return document.getElementById(EMAIL_INPUT)?.focus();
    setDraft(
      newDareDraft({ from: from.trim(), email: email.trim(), members: [], dares: [], total: null, message: null }),
    );
  }

  if (draft) {
    return (
      <>
        <p className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-neutral-500 sm:mx-5">
          <span>
            Giving as <span className="font-semibold text-neutral-900">{draft.from}</span> · {draft.email}
          </span>
          <button
            type="button"
            onClick={() => setDraft(null)}
            className="-my-3 min-h-11 cursor-pointer px-1 text-neutral-500 underline underline-offset-4 hover:text-neutral-900"
          >
            Change
          </button>
        </p>
        {unsaved && (
          <p
            role="status"
            className="mb-8 border-l-4 border-livery bg-[#E9F7F8] p-5 text-sm leading-relaxed text-neutral-700 sm:mx-5 sm:p-6 sm:text-base"
          >
            Thanks, {draft.from}! Your gift went through, but we couldn&rsquo;t reach our server, so{" "}
            <a
              href="https://www.instagram.com/cwrubaja/"
              target="_blank"
              rel="noopener"
              className="font-semibold text-neutral-950 underline underline-offset-4"
            >
              DM @cwrubaja
            </a>{" "}
            so we can thank you.
          </p>
        )}
        <BlackbaudForm />
      </>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="pt-6 pb-10 sm:mx-5 sm:pt-10">
      <h2 className="font-coolvetica text-2xl tracking-wide text-neutral-950 uppercase sm:text-3xl">
        Who&rsquo;s it from?
      </h2>
      <p className="mt-2 text-sm text-neutral-500">So we know who to thank. Only the team sees these.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="sr-only">Your name</span>
          <input
            id={NAME_INPUT}
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder="Your name"
            autoComplete="name"
            maxLength={80}
            aria-invalid={nameMissing}
            aria-describedby={`${NAME_INPUT}-hint`}
            className={FIELD}
          />
          <span id={`${NAME_INPUT}-hint`} className="mt-2 block min-h-5 text-sm text-livery-pop">
            {nameMissing ? "Add your name." : ""}
          </span>
        </label>
        <label className="block">
          <span className="sr-only">Your email</span>
          <input
            id={EMAIL_INPUT}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setEmailLeft(true)}
            placeholder="Your email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            aria-invalid={emailProblem !== ""}
            aria-describedby={`${EMAIL_INPUT}-hint`}
            className={FIELD}
          />
          <span id={`${EMAIL_INPUT}-hint`} className="mt-2 block min-h-5 text-sm text-livery-pop">
            {emailProblem}
          </span>
        </label>
      </div>

      <button
        type="submit"
        className="mt-2 inline-flex min-h-12 cursor-pointer items-center gap-2 bg-neutral-950 px-8 font-coolvetica text-sm tracking-[0.12em] text-white uppercase hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950"
      >
        Continue to donate <span aria-hidden="true">&rarr;</span>
      </button>
    </form>
  );
}
