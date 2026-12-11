"use client";

import { useEffect, useRef, useState } from "react";
import { LuCheck, LuPenLine } from "react-icons/lu";
import { SigilButton } from "@/components/ui/SigilButton";

export function ReadingNote({ readingId }) {
  const [note, setNote] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const savedTimerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      try {
        setNote(
          window.localStorage.getItem(`astraea-note-${readingId}`) ?? "",
        );
      } catch {
        setNote("");
      }
      setLoaded(true);
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [readingId]);

  useEffect(
    () => () => {
      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
    },
    [],
  );

  function saveNote() {
    try {
      window.localStorage.setItem(`astraea-note-${readingId}`, note);
      setSaved(true);
      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
      savedTimerRef.current = window.setTimeout(() => setSaved(false), 1600);
    } catch {
      setSaved(false);
    }
  }

  return (
    <div className="mt-8">
      <label
        htmlFor="reading-note"
        className="text-[0.6rem] uppercase tracking-[0.18em] text-muted"
      >
        Catatan
      </label>
      <textarea
        id="reading-note"
        value={loaded ? note : ""}
        onChange={(event) => setNote(event.target.value)}
        rows={3}
        placeholder="Satu hal yang pengin kamu inget..."
        className="mt-2 w-full resize-none border-0 border-b border-line bg-transparent py-2 text-sm leading-6 text-ink placeholder:text-muted/85 focus:border-gold focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className="text-[0.6rem] text-muted">
          {saved ? "Tersimpan di perangkat ini" : "Hanya di perangkat ini"}
        </span>
        <SigilButton
          onClick={saveNote}
          icon={
            saved ? (
              <LuCheck className="h-3.5 w-3.5 text-gold" />
            ) : (
              <LuPenLine className="h-3.5 w-3.5" />
            )
          }
          className="!text-[0.65rem] uppercase tracking-[0.14em]"
        >
          {saved ? "Tersimpan" : "Simpan"}
        </SigilButton>
      </div>
    </div>
  );
}

export default ReadingNote;
