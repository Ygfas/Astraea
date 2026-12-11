"use client";

import { useEffect, useRef, useState } from "react";
import { LuArrowDown, LuHistory, LuRotateCcw, LuSparkles, LuSquare } from "react-icons/lu";
import { gsap, Flip, useGSAP } from "@/lib/gsap";
import { spreadById } from "@/data/spreads.mjs";
import {
  composeReading,
  createShuffledDeck,
  drawOrientation,
  formatReading,
  restoreReading,
  serializeReading,
} from "@/lib/reading.mjs";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useLatest } from "@/hooks/useLatest";
import { saveHistoryEntry } from "@/lib/history.mjs";
import { OracleButton } from "@/components/ui/OracleButton";
import { SigilButton } from "@/components/ui/SigilButton";
import { OpeningStage } from "./OpeningStage";
import { ShuffleStage } from "./ShuffleStage";
import { DeckFan } from "./DeckFan";
import { ReadingTable } from "./ReadingTable";
import { ReadingPanel } from "./ReadingPanel";
import { StageProgress } from "./StageProgress";
import { FlightLayer } from "./FlightLayer";
import { HistoryDrawer } from "./HistoryDrawer";
import { DailyCardDialog } from "./DailyCardDialog";

const STORAGE_KEY = "astraea-reading";

function makeReadingId() {
  return `reading-${Date.now().toString(36)}`;
}

export function ReadingExperience() {
  const [stage, setStage] = useState("opening");
  const [spreadId, setSpreadId] = useState("three");
  const [session, setSession] = useState(null);
  const [reading, setReading] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [flight, setFlight] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [demo, setDemo] = useState(false);

  const stageRef = useRef(null);
  const pendingDrawRef = useRef(null);
  const copyTimerRef = useRef(null);
  const firstStageRef = useRef(true);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      try {
        const stored = window.sessionStorage.getItem(STORAGE_KEY);
        if (!stored) return;
        const restored = restoreReading(JSON.parse(stored));
        if (!restored) {
          window.sessionStorage.removeItem(STORAGE_KEY);
          return;
        }
        setReading(restored);
        setSpreadId(restored.spreadId);
        setStage("reading");
        setAnnouncement("Bacaan terakhir dipulihkan.");
      } catch {
        // A malformed stored reading should never block a fresh session.
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (stage !== "reading" || !reading) return;
    const serialized = serializeReading(reading);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch {
      // Storage may be disabled; the reading still works in this tab.
    }
    saveHistoryEntry({
      ...serialized,
      summary: reading.summary,
      cardNames: reading.entries.map((entry) => entry.card.name),
    });
  }, [stage, reading]);

  useEffect(
    () => () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (firstStageRef.current) {
      firstStageRef.current = false;
      return;
    }
    window.dispatchEvent(new Event("astraea:veil"));
  }, [stage]);

  useEffect(() => {
    if (stage !== "reading" || !reading) return;

    function onKeyDown(event) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const delta = event.key === "ArrowRight" ? 1 : -1;
        setActiveIndex((current) =>
          Math.min(
            reading.entries.length - 1,
            Math.max(0, current + delta),
          ),
        );
      }

      if (event.key === "Escape") {
        document.documentElement.dataset.focus = "false";
        window.dispatchEvent(
          new CustomEvent("astraea:focus", { detail: false }),
        );
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stage, reading]);

  useGSAP(
    () => {
      if (stage === "opening" || !stageRef.current) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          stageRef.current,
          { autoAlpha: 0, y: stage === "reading" ? 34 : 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: stage === "reading" ? 0.62 : 0.42,
            ease: "power3.out",
          },
        );
      });
      media.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(stageRef.current, { autoAlpha: 1, y: 0 });
      });
      return () => media.revert();
    },
    { scope: stageRef, dependencies: [stage] },
  );

  function beginShuffle() {
    setAnnouncement("Ngocok kartu dulu.");
    setStage("shuffle");
  }

  function handleShuffleDone() {
    const spread = spreadById[spreadId];
    if (!spread) return;

    const deck = createShuffledDeck();
    const fanSize = window.matchMedia("(max-width: 640px)").matches ? 13 : 17;
    const fan = deck.slice(0, fanSize);

    setSession({
      spread,
      fan,
      deck: deck.slice(fanSize),
      draws: [],
      createdAt: new Date().toISOString(),
    });
    setStage("fan");
    setAnnouncement(
      `Kartu siap. Pilih satu buat posisi ${spread.positions[0].label}.`,
    );
  }

  function handlePick(index, element) {
    if (busy || !session || !element) return;

    const positionIndex = session.draws.length;
    const position = session.spread.positions[positionIndex];
    const fanCard = session.fan[index];
    if (!position || !fanCard) return;

    const from = element.getBoundingClientRect();
    const slot = document.querySelector(`[data-slot="${positionIndex}"]`);
    const to = slot?.getBoundingClientRect() ?? null;

    const remainingSlots = Array.from(
      document.querySelectorAll("[data-fan-slot]"),
    ).filter((slotElement) => Number(slotElement.dataset.fanIndex) !== index);
    const flipState = Flip.getState(remainingSlots);

    const draw = {
      card: fanCard,
      orientation: drawOrientation(),
      position,
    };

    pendingDrawRef.current = draw;
    setBusy(true);
    setFlight({ draw, from, to, key: `${fanCard.id}-${Date.now()}` });
    setSession((current) => {
      if (!current) return current;
      return {
        ...current,
        fan: current.fan.filter((_, cardIndex) => cardIndex !== index),
      };
    });

    window.requestAnimationFrame(() => {
      if (flipState) {
        Flip.from(flipState, {
          duration: reduced ? 0 : 0.52,
          ease: "power3.out",
          stagger: 0.015,
        });
      }
    });
  }

  function handleRandomPick() {
    if (busy || !session || !session.fan.length) return;
    const index = Math.floor(Math.random() * session.fan.length);
    const element = document.querySelector(
      `[data-fan-card][data-fan-index="${index}"]`,
    );
    handlePick(index, element);
  }

  function handleFlightDone() {
    const draw = pendingDrawRef.current;
    pendingDrawRef.current = null;
    setFlight(null);

    if (!draw || !session) {
      setBusy(false);
      return;
    }

    const nextCount = session.draws.length + 1;
    setSession((current) => {
      if (!current) return current;
      return { ...current, draws: [...current.draws, draw] };
    });
    setBusy(false);

    if (nextCount >= session.spread.count) {
      setAnnouncement("Semua kartu udah kepilih. Buka bacaannya.");
    } else {
      setAnnouncement(
        `Kartu ${nextCount} dari ${session.spread.count} kepilih.`,
      );
    }
  }

  function handleOpenReading() {
    setAnnouncement("Oke, kita buka.");
    setStage("reveal");
  }

  function handleRevealed() {
    if (!session) return;
    const composed = composeReading({
      id: makeReadingId(),
      spreadId: session.spread.id,
      spread: session.spread,
      draws: session.draws,
      deck: session.deck,
      createdAt: session.createdAt,
    });
    setReading(composed);
    setActiveIndex(0);
    setStage("reading");
    setAnnouncement("Bacaan siap.");
  }

  function handleRestore(restored) {
    setReading(restored);
    setSpreadId(restored.spreadId);
    setActiveIndex(0);
    setStage("reading");
    setAnnouncement("Bacaan dari riwayat dibuka.");
  }

  function finishReset() {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures.
    }
    document.documentElement.dataset.focus = "false";
    window.dispatchEvent(new CustomEvent("astraea:focus", { detail: false }));
    setDemo(false);
    setReading(null);
    setSession(null);
    setFlight(null);
    setBusy(false);
    setCopied(false);
    setActiveIndex(0);
    setSpreadId("three");
    setStage("opening");
    setAnnouncement("Pilih bentangan buat bacaan baru.");
  }

  function handleReset() {
    if (!stageRef.current || reduced) {
      finishReset();
      return;
    }

    gsap.to(stageRef.current, {
      autoAlpha: 0,
      y: -8,
      duration: 0.2,
      ease: "power2.in",
      onComplete: finishReset,
    });
  }

  function startDemo() {
    setDemo(true);
    setSpreadId("three");
    setReading(null);
    setSession(null);
    setFlight(null);
    setBusy(false);
    setCopied(false);
    setActiveIndex(0);
    setStage("shuffle");
    setAnnouncement("Mode contoh. Tiga kartu akan dipilih sendiri.");
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures.
    }
  }

  function stopDemo() {
    setAnnouncement("Mode contoh dihentikan.");
    finishReset();
  }

  const handlePickRef = useLatest(handlePick);
  const handleOpenReadingRef = useLatest(handleOpenReading);
  const finishResetRef = useLatest(finishReset);

  useEffect(() => {
    if (!demo) return;
    let timer = 0;

    if (stage === "fan" && session && !busy) {
      const remaining = session.spread.count - session.draws.length;
      if (remaining > 0) {
        timer = window.setTimeout(() => {
          const count = session.fan.length;
          if (!count) return;
          const index = Math.floor(Math.random() * count);
          const element = document.querySelector(
            `[data-fan-card][data-fan-index="${index}"]`,
          );
          if (element) handlePickRef.current(index, element);
        }, 1100);
      } else {
        timer = window.setTimeout(
          () => handleOpenReadingRef.current(),
          900,
        );
      }
    }

    if (stage === "reading" && reading) {
      timer = window.setTimeout(() => {
        finishResetRef.current();
        setAnnouncement("Contoh selesai. Coba sendiri, ya.");
      }, 24000);
    }

    return () => window.clearTimeout(timer);
  }, [
    demo,
    stage,
    session,
    busy,
    reading,
    finishResetRef,
    handleOpenReadingRef,
    handlePickRef,
  ]);

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copiedWithFallback = document.execCommand("copy");
        textarea.remove();
        return copiedWithFallback;
      } catch {
        return false;
      }
    }
  }

  async function handleCopy(mode = "full") {
    if (!reading) return false;
    const success = await copyText(formatReading(reading, mode));
    if (!success) {
      setAnnouncement("Nggak bisa nyalin otomatis. Coba lagi, ya.");
      return false;
    }
    setCopied(true);
    setAnnouncement("Bacaan udah disalin.");
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1700);
    return true;
  }

  async function handleShare() {
    if (!reading) return;
    const text = formatReading(reading);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Astraea", text });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    await handleCopy();
  }

  const allPicked =
    stage === "fan" &&
    session &&
    session.draws.length >= session.spread.count;

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {stage === "opening" ? (
        <OpeningStage
          spreadId={spreadId}
          onChangeSpread={setSpreadId}
          onStart={beginShuffle}
          onDemo={startDemo}
          onOpenDaily={() => setDailyOpen(true)}
          onOpenHistory={() => setHistoryOpen(true)}
        />
      ) : (
      <div className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col px-4 pb-3 pt-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 text-[0.62rem] uppercase tracking-[0.2em]">
          <div className="flex items-center gap-4">
            <StageProgress stage={stage} />
            {demo ? (
              <span className="hidden text-[0.58rem] tracking-[0.14em] text-gold sm:inline">
                Mode contoh
              </span>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <SigilButton
              onClick={() => setHistoryOpen(true)}
              icon={<LuHistory className="h-3.5 w-3.5" />}
              className="min-h-9 !text-[0.62rem] uppercase tracking-[0.18em]"
            >
              Riwayat
            </SigilButton>
            {demo ? (
              <SigilButton
                onClick={stopDemo}
                icon={<LuSquare className="h-3.5 w-3.5" />}
                className="min-h-9 !text-[0.62rem] uppercase tracking-[0.18em]"
              >
                Berhenti
              </SigilButton>
            ) : (
              <SigilButton
                onClick={handleReset}
                icon={<LuRotateCcw className="h-3.5 w-3.5" />}
                className="min-h-9 !text-[0.62rem] uppercase tracking-[0.18em]"
              >
                Mulai ulang
              </SigilButton>
            )}
          </div>
        </div>

        <div ref={stageRef} className="mt-2 flex-1">
          {stage === "shuffle" ? (
            <ShuffleStage
              onDone={handleShuffleDone}
              spread={spreadById[spreadId]}
            />
          ) : null}

          {stage === "fan" && session ? (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between gap-3 pb-1">
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                  {session.draws.length} / {session.spread.count} dipilih
                </p>
                <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted">
                  {session.spread.name}
                </p>
              </div>

              {!allPicked ? (
                <>
                  <div className="flex-1">
                    <DeckFan
                      cards={session.fan}
                      onPick={handlePick}
                      disabled={busy || demo}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
                    <SigilButton
                      onClick={handleRandomPick}
                      disabled={busy || demo}
                      icon={<LuSparkles className="h-4 w-4 text-gold" />}
                    >
                      Pilihkan untuk saya
                    </SigilButton>
                  </div>
                </>
              ) : null}

              <div className={allPicked ? "mt-3" : "mt-1"}>
                <ReadingTable
                  entries={session.draws}
                  spread={session.spread}
                  stage="fan"
                />
              </div>

              {allPicked ? (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-6">
                  <OracleButton
                    label="Buka"
                    sub="bacaan"
                    onClick={handleOpenReading}
                  />
                  <SigilButton
                    onClick={handleReset}
                    icon={<LuRotateCcw className="h-4 w-4" />}
                  >
                    Kocok ulang
                  </SigilButton>
                </div>
              ) : null}
            </div>
          ) : null}

          {stage === "reveal" && session ? (
            <div className="flex h-full flex-col justify-center">
              <ReadingTable
                entries={session.draws}
                spread={session.spread}
                stage="reveal"
                onRevealed={handleRevealed}
              />
            </div>
          ) : null}

          {stage === "reading" && reading ? (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-8">
                <ReadingTable
                  entries={reading.entries}
                  spread={reading.spread}
                  stage="reading"
                  activeIndex={activeIndex}
                  onSelect={setActiveIndex}
                />
                <div className="mt-5 flex justify-center lg:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      const behavior = window.matchMedia(
                        "(prefers-reduced-motion: reduce)",
                      ).matches
                        ? "auto"
                        : "smooth";
                      document.getElementById("reading-panel")?.scrollIntoView({
                        behavior,
                        block: "start",
                      });
                    }}
                    className="sigil-button !text-[0.62rem] uppercase tracking-[0.14em]"
                  >
                    <LuArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    Baca arti kartu
                  </button>
                </div>
              </div>
              <ReadingPanel
                reading={reading}
                activeIndex={activeIndex}
                onSelect={setActiveIndex}
                onReset={handleReset}
                onCopy={handleCopy}
                onShare={handleShare}
                copied={copied}
              />
            </div>
          ) : null}
        </div>
      </div>
      )}

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onRestore={handleRestore}
      />
      <DailyCardDialog
        open={dailyOpen}
        onClose={() => setDailyOpen(false)}
      />
      <FlightLayer flight={flight} onDone={handleFlightDone} />
    </>
  );
}

export default ReadingExperience;
