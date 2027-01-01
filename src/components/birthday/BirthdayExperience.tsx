"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PublicBirthdayDTO } from "@/services/birthday.service";
import "./birthday.css";

// Always static per user request
const BALLOON_WORDS = ["You", "are", "so", "special"] as const;
const BALLOON_COLORS = ["#5eead4", "#f9a8d4", "#7dd3fc", "#c4b5fd"] as const;
const BUNTING_COLORS = [
  "#f472b6",
  "#a855f7",
  "#fbbf24",
  "#fb7185",
  "#34d399",
  "#f472b6",
  "#60a5fa",
  "#fbbf24",
  "#a855f7",
] as const;

const ROSES: ReadonlyArray<readonly [number, number]> = [
  [150, 62],
  [108, 76],
  [192, 76],
  [72, 108],
  [130, 112],
  [172, 112],
  [228, 108],
  [100, 146],
  [150, 154],
  [200, 146],
  [128, 186],
  [174, 186],
];

const LEAVES: ReadonlyArray<readonly [number, number]> = [
  [58, 80],
  [95, 48],
  [205, 48],
  [245, 80],
  [50, 140],
  [250, 140],
];

const BG_EMOJIS = ["💗", "🌸", "✨", "💕"] as const;
const BG_ITEMS = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  emoji: BG_EMOJIS[i % 4],
  left: ((i * 19 + 7) % 97) + 1,
  size: 13 + ((i * 7) % 13),
  duration: 9 + ((i * 5) % 10),
  delay: -((i * 3) % 18),
}));

const KEYPAD_KEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "",
  "0",
  "⌫",
] as const;

type ScreenName = "lock" | "wish" | "balloons" | "roses" | "moments" | "letter";

interface ConfettiBit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  c: string;
  a: number;
  life: number;
}

export function BirthdayExperience({ data }: { data: PublicBirthdayDTO }) {
  const [started, setStarted] = useState(false);
  const [screen, setScreen] = useState<ScreenName>("lock");

  // Music state
  const [musicOn, setMusicOn] = useState(data.musicEnabled);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicOnRef = useRef(data.musicEnabled);

  useEffect(() => {
    musicOnRef.current = musicOn;
  }, [musicOn]);

  // Confetti canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bitsRef = useRef<ConfettiBit[]>([]);
  const runningRef = useRef(false);

  const burst = useCallback((x?: number, y?: number, count = 120) => {
    if (typeof window === "undefined") return;
    const cx = x ?? window.innerWidth / 2;
    const cy = y ?? window.innerHeight / 3;
    const colors = ["#ec4899", "#f9a8d4", "#a855f7", "#fbbf24", "#fb7185"];
    for (let i = 0; i < count; i++) {
      bitsRef.current.push({
        x: cx,
        y: cy,
        vx: -6 + Math.random() * 12,
        vy: -11 + Math.random() * 14,
        size: 4 + Math.random() * 5,
        c: colors[i % colors.length],
        a: Math.random() * 6,
        life: 60 + Math.random() * 60,
      });
    }
    if (runningRef.current) return;
    runningRef.current = true;

    const frame = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        runningRef.current = false;
        return;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        runningRef.current = false;
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bitsRef.current = bitsRef.current.filter((p) => {
        p.life -= 1;
        return p.life > 0;
      });
      for (const p of bitsRef.current) {
        p.vy += 0.22;
        p.vx *= 0.98;
        p.x += p.vx;
        p.y += p.vy;
        p.a += 0.2;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      if (bitsRef.current.length > 0) {
        window.requestAnimationFrame(frame);
      } else {
        runningRef.current = false;
      }
    };

    window.requestAnimationFrame(frame);
  }, []);

  useEffect(() => {
    function resize() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const playMusic = useCallback(() => {
    if (!data.musicEnabled || !musicOnRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.8;
    audio.play().catch(() => {
      // Browser autoplay gate — will retry on next user tap
    });
  }, [data.musicEnabled]);

  const pauseMusic = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const handleToggleMusic = useCallback(() => {
    setMusicOn((prev) => {
      const next = !prev;
      musicOnRef.current = next;
      if (next) {
        const audio = audioRef.current;
        if (audio) {
          audio.volume = 0.8;
          audio.play().catch(() => {});
        }
      } else {
        audioRef.current?.pause();
      }
      return next;
    });
  }, []);

  const handleStart = useCallback(() => {
    setStarted(true);
    playMusic();
  }, [playMusic]);

  // 1. Passcode Lock
  const passcodeLen = Math.max(4, Math.min(8, data.passcodeLength || 4));
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [hint, setHint] = useState("Something special is waiting for you 💗");

  const submitPasscode = useCallback(
    async (candidate: string) => {
      setChecking(true);
      try {
        const res = await fetch(
          `/api/birthdays/${encodeURIComponent(data.slug)}/unlock`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: candidate }),
          }
        );
        const json = await res.json();
        if (res.ok && json.success && json.data?.unlocked) {
          setUnlocked(true);
          setHint("Unlocked! 🔓💖");
          burst();
          window.setTimeout(() => {
            setScreen("wish");
            burst();
          }, 700);
          return;
        }
        setShaking(true);
        setHint(
          data.passcodeHint
            ? `Wrong passcode! ${data.passcodeHint}`
            : "Wrong passcode! Try again 🙈"
        );
        window.setTimeout(() => {
          setCode("");
          setShaking(false);
        }, 550);
      } catch {
        setShaking(true);
        setHint("Unable to check passcode right now. Try again!");
        window.setTimeout(() => {
          setCode("");
          setShaking(false);
        }, 550);
      } finally {
        setChecking(false);
      }
    },
    [burst, data.passcodeHint, data.slug]
  );

  const handleKeyPress = useCallback(
    (k: string) => {
      if (screen !== "lock" || checking || unlocked) return;
      playMusic();
      if (k === "⌫") {
        setCode((prev) => prev.slice(0, -1));
        return;
      }
      if (!/^\d$/.test(k)) return;
      setCode((prev) => {
        if (prev.length >= passcodeLen) return prev;
        const next = prev + k;
        if (next.length === passcodeLen) {
          void submitPasscode(next);
        }
        return next;
      });
    },
    [checking, passcodeLen, playMusic, screen, submitPasscode, unlocked]
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!started || screen !== "lock") return;
      if (/^\d$/.test(e.key)) handleKeyPress(e.key);
      if (e.key === "Backspace") handleKeyPress("⌫");
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKeyPress, screen, started]);

  // 2. Wish + Yes / No dodge
  const [tries, setTries] = useState(0);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [noMsg, setNoMsg] = useState("");
  const noMessages = data.noMessages;

  const handleDodge = useCallback(() => {
    setTries((prev) => {
      const next = prev + 1;
      const maxX =
        typeof window !== "undefined" ? Math.min(90, window.innerWidth / 4) : 80;
      const x = (prev % 2 ? -1 : 1) * (20 + Math.random() * Math.max(20, maxX - 20));
      const y = 35 + Math.random() * 55;
      setNoOffset({ x, y });
      setNoMsg(noMessages[prev % noMessages.length] || "Nope! 😝");
      return next;
    });
  }, [noMessages]);

  // 3. Balloons (static words: "You", "are", "so", "special")
  const [poppedIndices, setPoppedIndices] = useState<number[]>([]);

  const handlePopBalloon = useCallback(
    (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
      if (poppedIndices.includes(idx)) return;
      const rect = e.currentTarget.getBoundingClientRect();
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 45);
      setPoppedIndices((prev) => {
        if (prev.includes(idx)) return prev;
        const next = [...prev, idx];
        if (next.length === BALLOON_WORDS.length) {
          burst();
        }
        return next;
      });
    },
    [burst, poppedIndices]
  );

  // 5. Sweet Moments Polaroid Stack
  const photos = data.photos;
  const [order, setOrder] = useState<number[]>(() => photos.map((_, i) => i));
  const [seenCount, setSeenCount] = useState(1);
  const [leaving, setLeaving] = useState<{ idx: number; dir: number } | null>(
    null
  );
  const pointerStartXRef = useRef(0);

  const nextPhoto = useCallback(
    (dir = 1) => {
      if (leaving || photos.length <= 1) {
        if (photos.length <= 1) setSeenCount(photos.length);
        return;
      }
      const topIdx = order[0];
      setLeaving({ idx: topIdx, dir });
      window.setTimeout(() => {
        setOrder((prev) => [...prev.slice(1), prev[0]]);
        setLeaving(null);
        setSeenCount((prev) => prev + 1);
      }, 350);
    },
    [leaving, order, photos.length]
  );

  // 6. Envelope + Letter Typewriter
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [letterVisible, setLetterVisible] = useState(false);
  const [typedParagraphs, setTypedParagraphs] = useState<string[]>([]);
  const [showSignature, setShowSignature] = useState(false);
  const letterTimerRef = useRef<number | null>(null);
  const signRef = useRef<HTMLDivElement | null>(null);
  const activeParaRef = useRef<HTMLParagraphElement | null>(null);

  const clearLetterTimer = useCallback(() => {
    if (letterTimerRef.current !== null) {
      window.clearTimeout(letterTimerRef.current);
      letterTimerRef.current = null;
    }
  }, []);

  const startTypewriter = useCallback(() => {
    clearLetterTimer();
    const charArrays = data.letterParagraphs.map((t) => Array.from(t));
    if (charArrays.length === 0) {
      setTypedParagraphs([]);
      setShowSignature(true);
      return;
    }
    setTypedParagraphs([""]);
    setShowSignature(false);

    let p = 0;
    let c = 0;

    function tick() {
      if (p >= charArrays.length) {
        setShowSignature(true);
        window.setTimeout(() => {
          signRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }, 50);
        return;
      }

      const ch = charArrays[p][c];
      c += 1;

      setTypedParagraphs((prev) => {
        const copy = [...prev];
        while (copy.length <= p) copy.push("");
        copy[p] = (copy[p] ?? "") + ch;
        return copy;
      });

      activeParaRef.current?.scrollIntoView({ block: "nearest" });

      if (c >= charArrays[p].length) {
        p += 1;
        c = 0;
        if (p < charArrays.length) {
          setTypedParagraphs((prev) => [...prev, ""]);
        }
      }

      letterTimerRef.current = window.setTimeout(tick, 25);
    }

    letterTimerRef.current = window.setTimeout(tick, 25);
  }, [clearLetterTimer, data.letterParagraphs]);

  useEffect(() => {
    return () => {
      clearLetterTimer();
      pauseMusic();
    };
  }, [clearLetterTimer, pauseMusic]);

  const handleOpenEnvelope = useCallback(() => {
    if (envelopeOpen) return;
    setEnvelopeOpen(true);
    window.setTimeout(() => {
      setLetterVisible(true);
      burst();
      startTypewriter();
    }, 1500);
  }, [burst, envelopeOpen, startTypewriter]);

  const handleCloseLetter = useCallback(() => {
    clearLetterTimer();
    setLetterVisible(false);
    setEnvelopeOpen(false);
  }, [clearLetterTimer]);

  const handleReplay = useCallback(() => {
    window.location.reload();
  }, []);

  const canGoToLetter =
    photos.length <= 1 || seenCount >= photos.length;

  return (
    <div className="bday-root min-h-dvh overflow-hidden bg-linear-to-br from-pink-100 via-rose-50 to-fuchsia-100 text-rose-900">
      {/* Background audio */}
      {data.musicEnabled && (
        <audio ref={audioRef} src={data.musicUrl} loop preload="auto" />
      )}

      {/* Music toggle button */}
      {data.musicEnabled && (
        <button
          type="button"
          onClick={handleToggleMusic}
          aria-label="Music on/off"
          className="fixed top-3 right-3 z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/90 text-xl shadow-lg"
        >
          {musicOn ? "🔊" : "🔇"}
        </button>
      )}

      {/* Floating background hearts */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {BG_ITEMS.map((item) => (
          <span
            key={item.id}
            className="bday-bg-item"
            style={{
              left: `${item.left}%`,
              fontSize: `${item.size}px`,
              animationDuration: `${item.duration}s`,
              animationDelay: `${item.delay}s`,
            }}
          >
            {item.emoji}
          </span>
        ))}
      </div>

      {/* Confetti canvas */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-40" />

      {/* 0. Start Tap Overlay */}
      {!started && (
        <div
          onClick={handleStart}
          className="fixed inset-0 z-45 flex cursor-pointer flex-col items-center justify-center gap-4 bg-linear-to-br from-pink-200 via-rose-100 to-fuchsia-200 text-center"
        >
          <div className="bday-float text-8xl">🎁</div>
          <p className="bday-script text-4xl text-rose-700">
            {data.startTitle || "A surprise for you"}
          </p>
          <button type="button" className="bday-btn">
            Tap to open {data.musicEnabled ? "🎶" : "💗"}
          </button>
        </div>
      )}

      {/* 1. Passcode Lock Screen */}
      <section
        className={`bday-screen ${screen === "lock" ? "active" : ""}`}
        aria-label="Passcode Lock"
      >
        <div className="bday-wrap">
          <div className="bday-heart-lock bday-float">
            <div className="bday-shackle" />
            <svg viewBox="0 0 100 90" className="relative w-28 drop-shadow-xl">
              <path
                d="M50 87C20 66 4 49 4 29 4 14 15 4 28 4c10 0 18 6 22 14C54 10 62 4 72 4c13 0 24 10 24 25 0 20-16 37-46 58Z"
                fill="#ec4899"
              />
              <circle cx="50" cy="38" r="8" fill="#831843" />
              <path d="M46 42h8l3 18H43Z" fill="#831843" />
            </svg>
          </div>
          <h1 className="mt-5 text-sm font-semibold tracking-[0.25em]">
            ENTER PASSCODE
          </h1>
          <div className={`mt-4 flex gap-3 ${shaking ? "bday-shake" : ""}`}>
            {Array.from({ length: passcodeLen }, (_, i) => (
              <span
                key={i}
                className={`bday-box ${i < code.length ? "filled" : ""}`}
              >
                {code[i] || ""}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-rose-500">{hint}</p>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {KEYPAD_KEYS.map((k, idx) =>
              k ? (
                <button
                  key={k}
                  type="button"
                  disabled={checking || unlocked}
                  onClick={() => handleKeyPress(k)}
                  className="bday-key"
                >
                  {k}
                </button>
              ) : (
                <span key={`blank-${idx}`} />
              )
            )}
          </div>
        </div>
      </section>

      {/* 2. Wish + Yes / No */}
      <section
        className={`bday-screen ${screen === "wish" ? "active" : ""}`}
        aria-label="Birthday Wish"
      >
        <div className="bday-wrap">
          <div className="bday-bunting">
            {BUNTING_COLORS.map((color, i) => (
              <i
                key={i}
                style={{
                  background: color,
                  animationDelay: `${-i * 0.2}s`,
                }}
              />
            ))}
          </div>

          <h1 className="bday-pop-in bday-script text-5xl leading-tight text-rose-700">
            Happy Birthday,
            <br />
            <span className="bday-shimmer">{data.recipientName}</span>
          </h1>

          <svg viewBox="0 0 220 180" className="bday-float mt-4 w-60">
            <ellipse cx="110" cy="164" rx="96" ry="10" fill="#f9a8d4" />
            <rect x="35" y="104" width="150" height="56" rx="14" fill="#f472b6" />
            <rect x="55" y="66" width="110" height="44" rx="12" fill="#fbcfe8" />
            <path
              d="M35 118q12 18 25 0t25 0 25 0 25 0 25 0 25 0v-6q0-8-12-8H47q-12 0-12 8Z"
              fill="#fff"
            />
            <path
              d="M55 78q11 14 22 0t22 0 22 0 22 0 22 0q0-12-12-12H67q-12 0-12 12Z"
              fill="#fff"
            />
            <g fill="#be185d">
              <circle cx="65" cy="142" r="4" />
              <circle cx="95" cy="146" r="4" />
              <circle cx="125" cy="142" r="4" />
              <circle cx="155" cy="146" r="4" />
            </g>
            <text
              x="110"
              y="101"
              textAnchor="middle"
              fontFamily="var(--font-bday-hand), Caveat, cursive"
              fontSize="24"
              fontWeight="700"
              fill="#be185d"
            >
              {data.computedAge}
            </text>
            <rect x="106" y="38" width="8" height="28" rx="3" fill="#a855f7" />
            <path
              className="bday-flame"
              d="M110 14c10 12 8 22 0 22s-10-10 0-22Z"
              fill="#fbbf24"
            />
          </svg>

          <p className="mt-4 text-sm">
            {data.wishPrompt || "Are you excited for what's next?"}
          </p>
          <div className="mt-4 flex h-14 items-center justify-center gap-5">
            <button
              type="button"
              className="bday-btn"
              style={{ transform: `scale(${Math.min(1 + tries * 0.07, 1.45)})` }}
              onClick={() => {
                burst();
                setScreen("balloons");
              }}
            >
              Yes 💖
            </button>
            <button
              type="button"
              style={{
                transform: `translate(${noOffset.x}px, ${noOffset.y}px)`,
                transition: "transform 0.25s",
              }}
              onPointerEnter={handleDodge}
              onPointerDown={(e) => {
                e.preventDefault();
                handleDodge();
              }}
              onClick={(e) => {
                e.preventDefault();
                handleDodge();
              }}
              className="cursor-pointer rounded-full border border-rose-300 bg-white px-8 py-3 text-sm font-medium text-rose-500"
            >
              No
            </button>
          </div>
          <p className="mt-3 h-5 text-xs text-rose-500">{noMsg}</p>
        </div>
      </section>

      {/* 3. Balloons ("You are so special" — static) */}
      <section
        className={`bday-screen ${screen === "balloons" ? "active" : ""}`}
        aria-label="Pop Balloons"
      >
        <div className="bday-wrap">
          <h2 className="text-3xl font-semibold text-pink-600">
            Pop all 4 balloons
          </h2>
          <p className="mt-1 text-xs text-rose-400">Tap them one by one 🎈</p>
          <div className="mt-6 grid w-full max-w-xs grid-cols-2 gap-x-6 gap-y-4">
            {BALLOON_COLORS.map((color, i) => {
              const isPopped = poppedIndices.includes(i);
              return (
                <div key={i} className="bday-slot">
                  {isPopped ? (
                    <span className="bday-word">{BALLOON_WORDS[i]}</span>
                  ) : (
                    <button
                      type="button"
                      aria-label="Pop balloon"
                      onClick={(e) => handlePopBalloon(i, e)}
                      className="bday-balloon"
                      style={{
                        background: color,
                        animationDelay: `${-i * 0.7}s`,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setScreen("roses")}
            className={`bday-btn mt-6 ${
              poppedIndices.length === BALLOON_WORDS.length
                ? "visible"
                : "invisible"
            }`}
          >
            Continue →
          </button>
        </div>
      </section>

      {/* 4. Rose Bouquet */}
      <section
        className={`bday-screen ${screen === "roses" ? "active" : ""}`}
        aria-label="Rose Bouquet"
      >
        <div className="bday-wrap">
          <h2 className="bday-script text-4xl text-rose-700">
            Your Rose Bouquet 🌹
          </h2>
          <svg viewBox="0 0 300 360" className="mt-3 max-h-[58vh] w-72">
            <path
              d="M36 112 150 318 264 112Q220 180 150 170 80 180 36 112Z"
              fill="#fff"
              stroke="#f9a8d4"
              strokeWidth="3"
            />
            {LEAVES.map(([x, y], idx) => (
              <ellipse
                key={idx}
                cx={x}
                cy={y}
                rx="24"
                ry="11"
                fill="#4d7c0f"
                transform={`rotate(${x < 150 ? 35 : -35} ${x} ${y})`}
              />
            ))}
            {ROSES.map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <g
                  className="bday-rose"
                  style={{ ["--d" as string]: `${0.2 + i * 0.12}s` }}
                >
                  <circle r="29" fill={i % 3 ? "#e11d48" : "#f43f5e"} />
                  <path
                    d="M-22-6Q0-32 22-6M-23 6Q-14 28 10 22M23 2Q22 22 2 25"
                    fill="none"
                    stroke="#9f1239"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M-13 2C-13-16 14-16 13 1S-7 15-7 2 7-7 6 2-1 7 0 2"
                    fill="none"
                    stroke="#fecdd3"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            ))}
            <path
              d="M74 180 150 318 226 180Q190 225 150 222 110 225 74 180Z"
              fill="#fbcfe8"
            />
            <g fill="#db2777">
              <path d="M150 268C105 232 92 296 150 276ZM150 268c45-36 58 28 0 8Z" />
              <path d="m144 276-30 68 18-6 8 14 16-72ZM156 276l30 68-18-6-8 14-16-72Z" />
              <circle cx="150" cy="272" r="11" fill="#be185d" />
            </g>
          </svg>
          <p className="bday-hand text-2xl text-rose-500">
            These roses will never fade ✨
          </p>
          <button
            type="button"
            onClick={() => setScreen("moments")}
            className="bday-btn mt-4"
          >
            Continue →
          </button>
        </div>
      </section>

      {/* 5. Sweet Moments Polaroid Stack */}
      <section
        className={`bday-screen ${screen === "moments" ? "active" : ""}`}
        aria-label="Sweet Moments"
      >
        <div className="bday-wrap">
          <h2 className="bday-script text-4xl text-rose-700">
            Some Sweet Moments
          </h2>
          <p className="text-xs text-rose-400">
            {photos.length > 1
              ? "Tap or swipe the photo"
              : "A special memory for you 💗"}
          </p>

          <div
            className="bday-stack relative mt-5"
            onPointerDown={(e) => {
              pointerStartXRef.current = e.clientX;
            }}
            onPointerUp={(e) => {
              const dx = e.clientX - pointerStartXRef.current;
              nextPhoto(dx < -30 ? -1 : 1);
            }}
          >
            {photos.length === 0 ? (
              <div className="bday-card items-center justify-center p-6 text-center">
                <div className="text-6xl">📸</div>
                <p className="mt-3">Every moment with you is a treasure 💗</p>
              </div>
            ) : (
              order.map((photoIdx, pos) => {
                const photo = photos[photoIdx];
                if (!photo) return null;
                const isLeaving = leaving?.idx === photoIdx;
                const rot = [0, 5, -5, 8][pos % 4] ?? 0;
                const transform = isLeaving
                  ? `translateX(${leaving.dir * 120}%) rotate(${leaving.dir * 25}deg)`
                  : `rotate(${rot}deg) translateY(${pos * 5}px)`;
                return (
                  <div
                    key={`${photo.src}-${photoIdx}`}
                    className="bday-card"
                    style={{
                      zIndex: photos.length - pos,
                      opacity: isLeaving ? 0 : 1,
                      transform,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.src} alt={photo.caption || "Memory"} />
                    <p>{photo.caption || "Sweet moment 💗"}</p>
                  </div>
                );
              })
            )}
          </div>

          <p className="mt-4 text-xs text-rose-500">
            {photos.length > 0 ? `${order[0] + 1} / ${photos.length}` : ""}
          </p>
          <button
            type="button"
            onClick={() => setScreen("letter")}
            className={`bday-btn mt-2 ${canGoToLetter ? "visible" : "invisible"}`}
          >
            One last thing 💌
          </button>
        </div>
      </section>

      {/* 6. Letter */}
      <section
        className={`bday-screen ${screen === "letter" ? "active" : ""}`}
        aria-label="Birthday Letter"
      >
        <div className="bday-wrap">
          <h2 className="bday-script text-4xl text-rose-700">
            {data.letterTitle || "A Message From My Heart"}
          </h2>
          <button
            type="button"
            onClick={handleOpenEnvelope}
            aria-label="Open the letter"
            className={`bday-envelope mt-20 ${envelopeOpen ? "open" : ""}`}
          >
            <span className="bday-env-back" />
            <span className="bday-env-paper bday-script">
              For {data.shortName} 🌸
            </span>
            <span className="bday-env-front" />
            <span className="bday-env-flap" />
            <span className="bday-env-seal">♥</span>
          </button>
          <p
            className={`mt-8 animate-pulse text-sm text-rose-500 ${
              envelopeOpen ? "invisible" : "visible"
            }`}
          >
            Tap the envelope 👆
          </p>
        </div>
      </section>

      {/* Letter Modal */}
      {letterVisible && (
        <div className="bday-letter-modal show fixed inset-0 z-30 flex items-center justify-center bg-rose-900/30 p-4 backdrop-blur-sm">
          <article className="bday-paper relative max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-3xl px-6 py-7 shadow-2xl">
            <button
              type="button"
              onClick={handleCloseLetter}
              aria-label="Close"
              className="absolute top-3 right-4 cursor-pointer text-2xl text-rose-400"
            >
              ×
            </button>
            <h3 className="bday-script text-3xl text-pink-600">
              Dear {data.shortName},
            </h3>
            <div className="bday-hand mt-3 space-y-3 text-[1.35rem] leading-snug text-rose-900">
              {typedParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  ref={
                    idx === typedParagraphs.length - 1 ? activeParaRef : null
                  }
                >
                  {para}
                </p>
              ))}
            </div>
            <div
              ref={signRef}
              className={`mt-5 text-right transition-opacity duration-1000 ${
                showSignature ? "opacity-100" : "opacity-0"
              }`}
            >
              {data.signOff && <p className="bday-hand text-xl">{data.signOff}</p>}
              <p className="bday-script text-3xl text-pink-600">
                {data.senderName}
              </p>
              <button
                type="button"
                onClick={handleReplay}
                className="bday-btn mt-4"
              >
                Replay ↺
              </button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
