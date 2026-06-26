"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import confetti from "canvas-confetti";
import ItemCard from "./item-card";
import ItemModal from "./item-modal";

export interface JourneyItem {
  id: string;
  title: string;
  done: boolean;
  completedDate: string | null;
  whatIDid: string;
  howItFelt: string;
  hasPhoto: boolean;
}

const DEFAULT_TITLES = [
  "take myself to brunch",
  "take myself to a movie",
  "solo museum + architecture day",
  "matcha-and-journal café morning + my own grocery run",
  "walk a marathon across sf (the full 42k, on foot)",
  "take an overnight solo trip",
  "go to a concert or festival alone",
  "shoot content in public, alone, not caring who sees",
  "run a whole interaction in spanish",
  "get my learner's permit",
  "cook a full indian meal for myself, plated properly",
  "go to a workout class where i know no one",
  "ask a stranger for help instead of googling it",
  "spend a full day with zero plans",
  "ask a guy out",
  "do a pottery or flower-arranging workshop",
  "have a solo beach picnic",
  "go to a food festival",
  "buy a whole cake and eat it for no reason",
  "fancy dinner reservation, table for one",
  "read a short book in one sitting",
];

const STORAGE_KEY = "twenty-one-items";
const PHOTO_PREFIX = "twenty-one-photo-";
const BIRTHDAY = new Date(2026, 7, 9);
const CONFETTI_COLORS = ["#FF7A3D", "#FF6B8A", "#FFD166", "#FFAB91", "#E84D6E"];

function generateId() {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function seedItems(): JourneyItem[] {
  return DEFAULT_TITLES.map((title, i) => ({
    id: `seed-${i}`,
    title,
    done: false,
    completedDate: null,
    whatIDid: "",
    howItFelt: "",
    hasPhoto: false,
  }));
}

function celebrateBloom() {
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: CONFETTI_COLORS,
  });
  confetti({
    particleCount: 15,
    spread: 90,
    origin: { y: 0.7 },
    colors: CONFETTI_COLORS,
    scalar: 2,
    gravity: 0.5,
    shapes: ["circle"],
    drift: 0.5,
  });
}

function celebrateAllDone() {
  const end = Date.now() + 4000;
  const interval = setInterval(() => {
    if (Date.now() > end) return clearInterval(interval);
    confetti({
      particleCount: 60,
      spread: 160,
      startVelocity: 45,
      origin: { x: Math.random(), y: Math.random() * 0.4 },
      colors: CONFETTI_COLORS,
    });
  }, 300);
}

export default function Tracker() {
  const [items, setItems] = useState<JourneyItem[]>([]);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [justBloomed, setJustBloomed] = useState<string | null>(null);
  const [showAddInput, setShowAddInput] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const initialLoadRef = useRef(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    let loadedItems: JourneyItem[];
    if (stored) {
      try {
        loadedItems = JSON.parse(stored);
      } catch {
        loadedItems = seedItems();
      }
    } else {
      loadedItems = seedItems();
    }
    setItems(loadedItems);

    const loadedPhotos: Record<string, string> = {};
    for (const item of loadedItems) {
      if (item.hasPhoto) {
        const photo = localStorage.getItem(`${PHOTO_PREFIX}${item.id}`);
        if (photo) loadedPhotos[item.id] = photo;
      }
    }
    setPhotos(loadedPhotos);

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diff = Math.ceil(
      (BIRTHDAY.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    setDaysLeft(diff);

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const bloomedCount = items.filter((i) => i.done).length;
  const totalCount = items.length;
  const allDone = totalCount > 0 && bloomedCount === totalCount;

  useEffect(() => {
    if (!isLoaded) return;
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      return;
    }
    if (allDone) {
      setTimeout(celebrateAllDone, 800);
    }
  }, [allDone, isLoaded]);

  const updateItem = useCallback(
    (id: string, updates: Partial<JourneyItem>) => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item)),
      );
    },
    [],
  );

  const toggleDone = useCallback(
    (id: string) => {
      const currentItem = items.find((i) => i.id === id);
      const willBeDone = currentItem ? !currentItem.done : false;

      setItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            done: !item.done,
            completedDate: !item.done ? new Date().toISOString() : null,
          };
        }),
      );

      if (willBeDone) {
        setJustBloomed(id);
        setTimeout(() => setJustBloomed(null), 700);
        celebrateBloom();
      }
    },
    [items],
  );

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    localStorage.removeItem(`${PHOTO_PREFIX}${id}`);
    setPhotos((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setSelectedId(null);
  }, []);

  const addItem = useCallback(() => {
    if (!newItemTitle.trim()) return;
    const newItem: JourneyItem = {
      id: generateId(),
      title: newItemTitle.trim().toLowerCase(),
      done: false,
      completedDate: null,
      whatIDid: "",
      howItFelt: "",
      hasPhoto: false,
    };
    setItems((prev) => [...prev, newItem]);
    setNewItemTitle("");
    setShowAddInput(false);
  }, [newItemTitle]);

  const setPhoto = useCallback(
    (id: string, dataUrl: string | null) => {
      if (dataUrl) {
        localStorage.setItem(`${PHOTO_PREFIX}${id}`, dataUrl);
        setPhotos((prev) => ({ ...prev, [id]: dataUrl }));
        updateItem(id, { hasPhoto: true });
      } else {
        localStorage.removeItem(`${PHOTO_PREFIX}${id}`);
        setPhotos((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
        updateItem(id, { hasPhoto: false });
      }
    },
    [updateItem],
  );

  const resetAll = useCallback(() => {
    for (const item of items) {
      localStorage.removeItem(`${PHOTO_PREFIX}${item.id}`);
    }
    setItems(seedItems());
    setPhotos({});
    setShowResetConfirm(false);
    setSelectedId(null);
    initialLoadRef.current = true;
  }, [items]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="text-xl text-ink-soft/50 font-display italic">
          Loading...
        </p>
      </div>
    );
  }

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  const isUnlocked = (index: number): boolean => {
    if (items[index].done) return true;
    for (let i = 0; i < index; i++) {
      if (!items[i].done) return false;
    }
    return true;
  };

  const selectedIndex = selectedItem
    ? items.findIndex((i) => i.id === selectedItem.id)
    : -1;
  const selectedLocked = selectedIndex >= 0 ? !isUnlocked(selectedIndex) : false;

  return (
    <div className="min-h-screen bg-paper text-ink font-body">
      {/* Floating countdown */}
      {daysLeft !== null && daysLeft > 0 && (
        <div className="fixed top-4 right-4 bg-rose/15 backdrop-blur-md rounded-full px-4 py-2 shadow-lg z-40 flex items-center gap-1.5 border border-rose/30">
          <span className="text-lg font-bold text-rose-deep" style={{ fontFamily: "var(--font-pacifico)" }}>
            {daysLeft}
          </span>
          <span className="text-xs text-rose uppercase tracking-wider font-bold">
            Days
          </span>
        </div>
      )}

      {/* Hero */}
      <header className="px-6 pt-16 pb-14 max-w-3xl mx-auto text-center">
        <h1
          className="text-6xl md:text-8xl tracking-tight"
          style={{ fontFamily: "var(--font-pacifico)", color: "#FF6B8A" }}
        >
          21 Before 21
        </h1>

        {daysLeft !== null && daysLeft > 0 && (
          <div className="mt-8">
            <span
              className="text-[8rem] md:text-[12rem] leading-none"
              style={{ fontFamily: "var(--font-lobster)", color: "#FFD166" }}
            >
              {daysLeft}
            </span>
            <p className="mt-2 text-base tracking-[0.2em] uppercase text-rose font-bold">
              Days Until 21
            </p>
          </div>
        )}

        {daysLeft !== null && daysLeft <= 0 && (
          <div className="mt-8">
            <p className="text-3xl md:text-4xl font-display italic text-sage-deep font-bold">
              Today Is The Day!
            </p>
          </div>
        )}

        <p className="mt-6 text-lg md:text-xl font-display italic text-ink-soft max-w-md mx-auto">
          One Solo Thing At A Time, Before I Turn 21.
        </p>

        <div className="mt-8 flex items-center justify-center gap-6">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-display font-bold text-sage-deep">
              {bloomedCount}
            </span>
            <span className="text-sm tracking-[0.15em] uppercase font-bold text-sage">
              Bloomed
            </span>
          </div>
          <span className="text-ink/20 text-xl">·</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-display font-bold text-ink-soft">
              {totalCount}
            </span>
            <span className="text-sm tracking-[0.15em] uppercase font-bold text-violet">
              Planted
            </span>
          </div>
        </div>
      </header>

      {/* Card Grid */}
      <main className="px-6 pb-12 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map((item, i) => (
            <ItemCard
              key={item.id}
              item={item}
              number={i + 1}
              photo={photos[item.id]}
              animateBloom={justBloomed === item.id}
              locked={!isUnlocked(i)}
              onClick={() => setSelectedId(item.id)}
            />
          ))}
        </div>
      </main>

      {/* Finale surprise */}
      <section className="px-6 py-20 max-w-3xl mx-auto text-center">
        <div
          style={{
            filter: allDone ? "blur(0px)" : "blur(16px)",
            opacity: allDone ? 1 : 0.6,
            transform: allDone ? "scale(1)" : "scale(0.97)",
            transition: "all 1.2s ease-out",
            userSelect: allDone ? "auto" : "none",
          }}
        >
          <h2 className="text-5xl md:text-7xl font-display font-bold bg-gradient-to-r from-sage via-rose to-honey bg-clip-text text-transparent leading-tight">
            Finally Legal!
          </h2>
          <p className="mt-6 text-2xl md:text-3xl font-display text-sage-deep">
            Happy 21st Birthday, Tani!
          </p>
          <p className="mt-3 text-lg text-ink-soft">
            You Did All 21 Things. Incredible.
          </p>
        </div>
      </section>

      {/* Management section at the bottom */}
      <section className="px-6 pb-8 max-w-md mx-auto text-center">
        {showAddInput ? (
          <div className="flex gap-2">
            <input
              autoFocus
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addItem();
                if (e.key === "Escape") {
                  setShowAddInput(false);
                  setNewItemTitle("");
                }
              }}
              placeholder="Something new to try..."
              className="flex-1 px-4 py-3 rounded-full text-base border border-ink/12 bg-card text-ink placeholder:text-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-sage"
            />
            <button
              onClick={addItem}
              className="px-5 py-3 rounded-full text-base text-white bg-sage hover:bg-sage-deep transition-colors focus:outline-none focus:ring-2 focus:ring-sage font-bold"
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowAddInput(false);
                setNewItemTitle("");
              }}
              className="px-3 py-3 rounded-full text-base text-ink-soft hover:text-ink transition-colors focus:outline-none focus:ring-2 focus:ring-sage"
              aria-label="cancel"
            >
              ×
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAddInput(true)}
            className="px-6 py-3 rounded-full text-base tracking-wide border-2 border-sage text-sage-deep transition-colors hover:bg-sage hover:text-white focus:outline-none focus:ring-2 focus:ring-sage focus:ring-offset-2 focus:ring-offset-paper font-bold"
          >
            + Add A Thing
          </button>
        )}
      </section>

      {/* Footer */}
      <footer className="px-6 pb-12 text-center">
        <button
          onClick={() => setShowResetConfirm(true)}
          className="text-sm tracking-wide text-ink-soft/50 hover:text-ink-soft underline-offset-4 hover:underline transition-colors focus:outline-none focus:ring-2 focus:ring-sage rounded px-2 py-1"
        >
          Start Over
        </button>
      </footer>

      {/* Reset confirm */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
          onClick={() => setShowResetConfirm(false)}
        >
          <div
            className="bg-card rounded-2xl p-8 max-w-sm mx-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-display font-light text-ink">
              Start Fresh?
            </h3>
            <p className="mt-3 text-base text-ink-soft leading-relaxed">
              This will clear all your entries, photos, and notes, and reset the
              list to the original items. This can&apos;t be undone.
            </p>
            <div className="mt-6 flex gap-3 justify-end">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-5 py-2.5 rounded-full text-base text-ink-soft hover:text-ink transition-colors focus:outline-none focus:ring-2 focus:ring-sage"
              >
                Never Mind
              </button>
              <button
                onClick={resetAll}
                className="px-5 py-2.5 rounded-full text-base text-white bg-rose-deep hover:bg-rose-deep/80 transition-colors focus:outline-none focus:ring-2 focus:ring-rose font-bold"
              >
                Yes, Start Over
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Item Modal */}
      {selectedItem && (
        <ItemModal
          item={selectedItem}
          photo={photos[selectedItem.id]}
          locked={selectedLocked}
          onClose={() => setSelectedId(null)}
          onUpdate={(updates) => updateItem(selectedItem.id, updates)}
          onToggleDone={() => toggleDone(selectedItem.id)}
          onDelete={() => deleteItem(selectedItem.id)}
          onSetPhoto={(dataUrl) => setPhoto(selectedItem.id, dataUrl)}
        />
      )}
    </div>
  );
}
