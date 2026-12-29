"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useDict } from "./DictProvider";
import Cta from "./Cta";

// Where sign-ups are sent, as JSON { email }. Until this is set, nothing is saved and the form says so.
const ENDPOINT = process.env.NEXT_PUBLIC_NEWSLETTER_URL;

export default function Newsletter() {
  const n = useDict().footer.news;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "preview" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ENDPOINT) return setState("preview");
    setState("sending");
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="news">
      <div>
        <h2>{n.title}</h2>
        <p>{n.text}</p>
      </div>
      <form onSubmit={submit}>
        <div className="news-row">
          <input
            type="email"
            required
            autoComplete="email"
            aria-label={n.label}
            placeholder={n.label}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setState("idle");
            }}
          />
          <Cta type="submit" data-interest disabled={state === "sending"}>
            {n.button}
          </Cta>
        </div>
        <p className="news-note" role="status">
          {state === "done" ? n.done : state === "preview" ? n.preview : state === "error" ? n.error : n.note}
        </p>
      </form>
    </div>
  );
}
