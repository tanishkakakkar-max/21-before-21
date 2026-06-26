"use client";

import { useEffect, useRef, useState } from "react";
import type { JourneyItem } from "./tracker";
import Tulip from "./tulip";

interface ItemModalProps {
  item: JourneyItem;
  photo?: string;
  locked?: boolean;
  onClose: () => void;
  onUpdate: (updates: Partial<JourneyItem>) => void;
  onToggleDone: () => void;
  onDelete: () => void;
  onSetPhoto: (dataUrl: string | null) => void;
}

function titleCase(s: string): string {
  return s.replace(/(^|\s|\()(\w)/g, (_m, prefix, letter) =>
    prefix + letter.toUpperCase(),
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    })
    .toLowerCase();
}

async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = document.createElement("img");
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxEdge = 1100;
        let { width, height } = img;
        if (width > maxEdge || height > maxEdge) {
          const scale = maxEdge / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
        let quality = 0.7;
        let result = canvas.toDataURL("image/jpeg", quality);
        while (result.length > 250_000 && quality > 0.3) {
          quality -= 0.15;
          result = canvas.toDataURL("image/jpeg", quality);
        }
        resolve(result);
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ItemModal({
  item,
  photo,
  locked = false,
  onClose,
  onUpdate,
  onToggleDone,
  onDelete,
  onSetPhoto,
}: ItemModalProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(item.title);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      onSetPhoto(compressed);
    } catch {
      /* silently fail on unsupported images */
    }
    e.target.value = "";
  };

  const saveTitle = () => {
    const trimmed = titleDraft.trim().toLowerCase();
    if (trimmed && trimmed !== item.title) {
      onUpdate({ title: trimmed });
    } else {
      setTitleDraft(item.title);
    }
    setEditingTitle(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div
        className="bg-card rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl mx-0 sm:mx-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-card rounded-t-2xl px-6 pt-5 pb-4 flex items-center justify-between border-b border-ink/8 z-10">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Tulip bloomed={item.done} />
            {editingTitle ? (
              <input
                autoFocus
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={saveTitle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") saveTitle();
                  if (e.key === "Escape") {
                    setTitleDraft(item.title);
                    setEditingTitle(false);
                  }
                }}
                className="text-xl font-display font-medium text-ink bg-transparent border-b-2 border-sage focus:outline-none min-w-0 flex-1"
              />
            ) : (
              <h2
                className="text-xl font-display font-medium text-ink cursor-pointer hover:text-sage-deep transition-colors truncate"
                onClick={() => {
                  setTitleDraft(item.title);
                  setEditingTitle(true);
                }}
                title="Click to rename"
              >
                {titleCase(item.title)}
              </h2>
            )}
          </div>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="text-ink-soft hover:text-ink transition-colors p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-sage ml-2 shrink-0"
            aria-label="close"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <line x1="5" y1="5" x2="15" y2="15" />
              <line x1="15" y1="5" x2="5" y2="15" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Done toggle */}
          <div>
            {locked ? (
              <p className="text-base text-ink-soft italic font-body">
                Complete the previous task first
              </p>
            ) : (
              <button
                onClick={onToggleDone}
                className={`px-6 py-3 rounded-full text-base tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-sage ${
                  item.done
                    ? "bg-sage text-white font-bold"
                    : "border-2 border-sage text-sage-deep hover:bg-sage hover:text-white font-bold"
                }`}
              >
                {item.done ? "Bloomed" : "Mark As Done"}
              </button>
            )}
            {item.done && item.completedDate && (
              <p className="mt-2 text-sm text-ink-soft font-body">
                {formatDate(item.completedDate)}
              </p>
            )}
          </div>

          {/* What I did */}
          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-ink-soft font-body font-bold block mb-2">
              What I Did
            </label>
            <textarea
              value={item.whatIDid}
              onChange={(e) => onUpdate({ whatIDid: e.target.value })}
              placeholder="Tell the story..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl text-base text-ink bg-paper border border-ink/10 placeholder:text-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-sage resize-none font-body"
            />
          </div>

          {/* How it felt */}
          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-ink-soft font-body font-bold block mb-2">
              How It Felt
            </label>
            <textarea
              value={item.howItFelt}
              onChange={(e) => onUpdate({ howItFelt: e.target.value })}
              placeholder="How did it feel..."
              rows={3}
              className="w-full px-4 py-3 rounded-xl text-base text-ink bg-paper border border-ink/10 placeholder:text-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-sage resize-none font-body"
            />
          </div>

          {/* Photo */}
          <div>
            <label className="text-xs tracking-[0.15em] uppercase text-ink-soft font-body font-bold block mb-2">
              Photo Of The Day
            </label>
            {photo ? (
              <div className="relative">
                <img
                  src={photo}
                  alt={`Photo from: ${item.title}`}
                  className="w-full rounded-xl"
                />
                <button
                  onClick={() => onSetPhoto(null)}
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full px-3 py-1.5 text-sm hover:bg-black/70 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                >
                  Remove
                </button>
              </div>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-8 rounded-xl border-2 border-dashed border-ink/15 text-base text-ink-soft hover:border-sage hover:text-sage-deep transition-colors focus:outline-none focus:ring-2 focus:ring-sage"
              >
                + Attach A Photo
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Delete */}
          <div className="pt-4 border-t border-ink/8">
            {showDeleteConfirm ? (
              <div className="flex items-center gap-3">
                <p className="text-base text-ink-soft flex-1">
                  Remove this item?
                </p>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-base text-ink-soft hover:text-ink transition-colors focus:outline-none focus:ring-2 focus:ring-sage rounded px-2 py-1"
                >
                  Cancel
                </button>
                <button
                  onClick={onDelete}
                  className="text-base text-rose-deep hover:underline focus:outline-none focus:ring-2 focus:ring-rose rounded px-2 py-1"
                >
                  Yes, Remove
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="text-sm text-ink-soft/60 hover:text-rose-deep transition-colors focus:outline-none focus:ring-2 focus:ring-sage rounded px-1 py-0.5"
              >
                Remove This Item
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
