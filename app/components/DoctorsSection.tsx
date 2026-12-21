"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent } from "react";

interface Doctor {
  last: string;
  name: string;
  specialty: string;
  years: string;
  npi: string;
  img: string;
  video?: string;
}

const DOCTORS: Doctor[] = [
  {
    last: "Okonkwo",
    name: "Dr. David Okonkwo, MD, MBA",
    specialty: "Adult & Pediatric Neurology",
    years: "15",
    npi: "1457796062",
    img: "/images/doc-do.png",
  },
  {
    last: "Kramer",
    name: "Dr. Zachary B. Kramer, MD",
    specialty: "Emergency Medicine",
    years: "15",
    npi: "1891015152",
    img: "/images/doc-zk.png",
  },
  {
    last: "Patel",
    name: "Dr. Gaurav K. Patel, MD",
    specialty: "Family Medicine",
    years: "7",
    npi: "1023571379",
    img: "/images/doc-gp.png",
  },
  {
    last: "Miller",
    name: "Dr. Johnathan Chance Miller, MD",
    specialty: "General Practice & Telehealth",
    years: "8",
    npi: "1235623372",
    img: "/images/doc-jm.png",
    video: "/images/Johnathan-video.mp4",
  },
  {
    last: "Krasne",
    name: "Dr. Benjamin H. Krasne, MD",
    specialty: "Anesthesiology, Weight Management & Metabolic Health",
    years: "10",
    npi: "1306189832",
    img: "/images/doc-bk.png",
  },
];

const MILLER_INDEX = DOCTORS.findIndex((d) => d.video);
const CHIPS = ["Board-certified", "NPI verified", "Licensed in your state"];
const CONNECT_MS = 1200;

const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (s: number) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;

const RM_QUERY = "(prefers-reduced-motion:reduce)";
const subscribeRm = (cb: () => void) => {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getRm = () => window.matchMedia(RM_QUERY).matches;
const getRmServer = () => false;

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1F5241" />
      <path
        d="M7 12.5l3.2 3.2L17 8.8"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DoctorsSection() {
  const secRef = useRef<HTMLElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const selfVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const camToken = useRef(0);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const reduced = useSyncExternalStore(subscribeRm, getRm, getRmServer);
  const [enteredRaw, setEntered] = useState(false);
  const [inView, setInView] = useState(false);
  const [startedRaw, setStarted] = useState(false);
  const [connectedRaw, setConnected] = useState(false);
  const entered = enteredRaw || reduced;
  const started = startedRaw || reduced;
  const connected = connectedRaw || reduced;
  const [active, setActive] = useState(MILLER_INDEX);
  const [seconds, setSeconds] = useState(0);
  const [cam, setCam] = useState<"off" | "starting" | "on">("off");
  const [camNotice, setCamNotice] = useState(false);

  // Opt-in self-view: nothing is recorded, captured, uploaded or stored
  const stopCamera = useCallback(() => {
    camToken.current += 1; // cancels any pending permission request
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (selfVideoRef.current) selfVideoRef.current.srcObject = null;
    setCam("off");
  }, []);

  const startCamera = useCallback(async () => {
    const md = typeof navigator !== "undefined" ? navigator.mediaDevices : undefined;
    const fail = () => {
      setCam("off");
      setCamNotice(true);
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setCamNotice(false), 2000);
    };
    if (!md?.getUserMedia) return fail();
    const token = ++camToken.current;
    setCam("starting");
    try {
      const request = md.getUserMedia({
        video: { facingMode: "user", width: 320, height: 400 },
        audio: false,
      });
      // A stream that arrives after we gave up (or after stop) is released at once
      request.then((late) => {
        if (token !== camToken.current) late.getTracks().forEach((t) => t.stop());
      }, () => {});
      const stream = await Promise.race([
        request,
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), 15000)),
      ]);
      if (token !== camToken.current) return;
      streamRef.current = stream;
      const v = selfVideoRef.current;
      if (v) {
        v.srcObject = stream;
        v.play().catch(() => {});
      }
      setCam("on");
    } catch {
      if (token === camToken.current) {
        camToken.current += 1; // mark this request stale
        fail();
      }
    }
  }, []);

  // Stop the camera when the tab is hidden, on pagehide, and on unmount
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") stopCamera();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", stopCamera);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", stopCamera);
      stopCamera();
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    };
  }, [stopCamera]);

  // Section entry, visibility tracking and call "connecting" trigger
  useEffect(() => {
    const sec = secRef.current;
    const right = rightRef.current;
    if (!sec || !right) return;

    const secIo = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (!e.isIntersecting) stopCamera();
        if (e.isIntersecting) setEntered(true);
      },
      { threshold: 0.15 }
    );
    secIo.observe(sec);

    const callIo = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStarted(true);
          callIo.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    callIo.observe(right);

    return () => {
      secIo.disconnect();
      callIo.disconnect();
    };
  }, [stopCamera]);

  // Connecting moment: 1.2s, then un-blur
  useEffect(() => {
    if (!started || connected) return;
    const id = setTimeout(() => setConnected(true), CONNECT_MS);
    return () => clearTimeout(id);
  }, [started, connected]);

  // Call timer: counts up while connected and on screen
  useEffect(() => {
    if (!connected || !inView) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [connected, inView]);


  // Play the active doctor's video (looped) only while connected and on screen
  useEffect(() => {
    DOCTORS.forEach((d, i) => {
      const v = videoRefs.current[i];
      if (!v) return;
      if (i === active && connected && inView && !reduced) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [active, connected, inView, reduced]);

  const pick = useCallback((i: number, focus = false) => {
    setActive(i);
    if (focus) tabRefs.current[i]?.focus();
  }, []);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = DOCTORS.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    pick(next, true);
  };

  const doc = DOCTORS[active];

  return (
    <section
      className={`tvs${entered ? " in" : ""}${connected ? " live" : ""}`}
      id="doctors"
      ref={secRef}
      aria-label="Meet your doctor"
    >
      <div className="wrap tv-grid">
        <div className="tv-left">
          <h2>
            <span className="tv-line" style={{ "--i": 0 } as CSSProperties}>
              <span>Meet your doctor</span>
            </span>
            <span className="tv-line" style={{ "--i": 1 } as CSSProperties}>
              <span>before you commit.</span>
            </span>
          </h2>
          <p className="tv-sub">
            Every plan starts with a real video visit with a licensed,
            board-certified physician who reviews your history and sets your
            dose.
          </p>
          <ul className="tv-chips">
            {CHIPS.map((c, i) => (
              <li key={c} style={{ "--i": i } as CSSProperties}>
                <Check />
                {c}
              </li>
            ))}
          </ul>
          <a href="#pricing" className="tv-cta">
            Book my visit <span aria-hidden="true">→</span>
          </a>
        </div>

        <div
          className="tv-right"
          ref={rightRef}
        >
          <div className="tv-call">
            <div className="tv-frame">
              <span className="tv-cam" aria-hidden="true" />
              <div className="tv-screen">
                <div className="tv-photo">
                  {DOCTORS.map((d, i) =>
                    d.video ? (
                      <video
                        key={d.npi}
                        ref={(el) => {
                          videoRefs.current[i] = el;
                        }}
                        className={i === active ? "tv-vid on" : "tv-vid"}
                        src={d.video}
                        poster={d.img}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-hidden="true"
                        tabIndex={-1}
                      />
                    ) : null
                  )}
                  <div className="tv-par">
                    {DOCTORS.map((d, i) => (
                      <img
                        key={d.npi}
                        src={d.img}
                        alt={i === active ? `Portrait of ${d.name}` : ""}
                        aria-hidden={i !== active}
                        className={i === active && !d.video ? "on" : undefined}
                        loading="lazy"
                        draggable={false}
                      />
                    ))}
                  </div>
                </div>

                <span className="tv-pill tv-live">
                  <i aria-hidden="true" />
                  Live consult
                </span>
                <span className="tv-pill tv-secure">ongo · secure video</span>

                <div className="tv-self">
                  <svg viewBox="0 0 120 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
                    <circle cx="60" cy="70" r="20" fill="#fff" opacity=".7" />
                    <path
                      d="M18 150c0-26 18-44 42-44s42 18 42 44z"
                      fill="#fff"
                      opacity=".7"
                    />
                  </svg>
                  <video
                    ref={selfVideoRef}
                    className={cam === "on" ? "on" : undefined}
                    autoPlay
                    muted
                    playsInline
                    aria-label="Your camera preview"
                  />
                  <small>You</small>
                  {cam === "on" && (
                    <button
                      type="button"
                      className="tv-camoff"
                      aria-label="Turn off camera"
                      title="Turn off camera"
                      onClick={stopCamera}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2 2l20 20" />
                        <path d="M7 7H5a2 2 0 00-2 2v8a2 2 0 002 2h9a2 2 0 002-2v-1M16 11l5-3v8M10 5h4a2 2 0 012 2v3" />
                      </svg>
                    </button>
                  )}
                </div>
                <div className="tv-selfnote" role="status">
                  {camNotice ? (
                    <span>Camera unavailable</span>
                  ) : cam === "on" ? (
                    <span>Only you can see this. Nothing is recorded or sent.</span>
                  ) : (
                    <button
                      type="button"
                      className="tv-seeme"
                      disabled={cam === "starting"}
                      onClick={startCamera}
                    >
                      {cam === "starting" ? "Waiting for camera…" : "📷 See yourself in the call"}
                    </button>
                  )}
                </div>

                <div className="tv-info" aria-live="polite">
                  <div className="tv-info-in" key={active}>
                    <strong>{doc.name}</strong>
                    <span>{doc.specialty}</span>
                    <div className="tv-tags">
                      <em className="yrs">{doc.years}+ years</em>
                      <a
                        className="npi"
                        href={`https://npiregistry.cms.hhs.gov/provider-view/${doc.npi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`NPI ${doc.npi} on the NPPES registry (opens in a new tab)`}
                      >
                        NPI {doc.npi}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="tv-conn" aria-hidden={connected}>
                  <p>Connecting to your doctor…</p>
                  <span className="tv-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              </div>

              <div className="tv-bar" aria-hidden="true">
                <span className="tv-time">{fmt(seconds)}</span>
                <span className="tv-ctrls">
                  <b>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="9" y="3" width="6" height="12" rx="3" />
                      <path d="M5 11a7 7 0 0014 0M12 18v3" />
                    </svg>
                  </b>
                  <b>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                      <rect x="3" y="6" width="13" height="12" rx="3" />
                      <path d="M16 11l5-3v8l-5-3z" />
                    </svg>
                  </b>
                  <b>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                      <path d="M4 5h16v11H9l-5 4z" />
                    </svg>
                  </b>
                  <b className="end">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3 14.5c5-5 13-5 18 0l-2.4 2.4-3-1.6v-2.4a9 9 0 00-5.2 0v2.4l-3 1.6z" />
                    </svg>
                  </b>
                </span>
                <span className="tv-hd">HD</span>
              </div>
            </div>
            <div className="tv-base" aria-hidden="true" />
          </div>

          <div
            className={`tv-avs${connected ? " on" : ""}`}
            role="tablist"
            aria-label="Choose a doctor"
          >
            {DOCTORS.map((d, i) => (
              <button
                key={d.npi}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={d.name}
                tabIndex={i === active ? 0 : -1}
                className={`tv-av${i === active ? " act" : ""}`}
                style={{ "--i": i } as CSSProperties}
                onClick={() => pick(i)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                <span className="tv-av-img">
                  <img src={d.img} alt="" loading="lazy" draggable={false} />
                </span>
                <span className="tv-av-name">{d.last}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
