/**
 * useDonorState
 *
 * Single source of truth for all donor-related state:
 *   - Eligibility (derived only from lastDonationDate)
 *   - Scheduled donation (independent from eligibility)
 *   - Camp booking
 *   - Active booking type
 *
 * KEY INVARIANTS:
 *   nextEligibleDate = lastDonationDate + COOLDOWN_DAYS
 *   isEligible       = today >= nextEligibleDate  (or never donated)
 *   scheduledDate    ≠ eligibility — they are completely separate
 *   scheduledDate becoming past → auto-cleared (treated as completed)
 */

import { useState, useEffect, useCallback } from "react";
import type { BloodType } from "@/services/mockData";

// ── Constants ────────────────────────────────────────────────────────────────

export const COOLDOWN_DAYS = 90;

// ── Storage keys ─────────────────────────────────────────────────────────────

const KEY_SCHEDULED  = "bloodsync_scheduled_donation";
const KEY_CAMP       = "bloodsync_booked_camp";
const KEY_LAST_DATE  = "bloodsync_last_donation_date";

// ── Types ────────────────────────────────────────────────────────────────────

export type BookingType = "personal" | "camp" | null;

export interface BookedCampInfo {
  campId: string;
  campName: string;
  date: string;   // ISO
  location: string;
}

export interface EligibilityInfo {
  isEligible: boolean;
  /** null = never donated → always eligible */
  nextEligibleDate: Date | null;
  /** Countdown in days (0 means today) */
  daysUntilEligible: number;
  lastDonationDate: string | null;
}

export interface DonorStateReturn {
  // Eligibility — derived from lastDonationDate only
  eligibility: EligibilityInfo;

  // Scheduled personal donation
  scheduledDate: Date | null;
  hasActiveBooking: boolean;
  bookingType: BookingType;

  // Camp booking
  bookedCamp: BookedCampInfo | null;

  // Actions
  schedulePersonal: (date: Date) => void;
  cancelPersonal: () => void;
  bookCamp: (info: BookedCampInfo) => void;
  cancelCamp: (campId: string) => void;

  /** Call when a donation is actually completed — updates lastDonationDate */
  markDonationCompleted: (date: Date) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function calculateNextEligibleDate(lastDonationDateISO: string): Date {
  const d = new Date(lastDonationDateISO);
  d.setDate(d.getDate() + COOLDOWN_DAYS);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getEligibilityInfo(lastDonationDateISO: string | null): EligibilityInfo {
  if (!lastDonationDateISO) {
    return { isEligible: true, nextEligibleDate: null, daysUntilEligible: 0, lastDonationDate: null };
  }
  const nextEligible = calculateNextEligibleDate(lastDonationDateISO);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((nextEligible.getTime() - today.getTime()) / 86_400_000);
  return {
    isEligible: today >= nextEligible,
    nextEligibleDate: nextEligible,
    daysUntilEligible: Math.max(0, diff),
    lastDonationDate: lastDonationDateISO,
  };
}

function isDateInFuture(d: Date): boolean {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return d >= today;
}

function loadDate(key: string): Date | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const d = new Date(raw);
    return isNaN(d.getTime()) ? null : d;
  } catch { return null; }
}

function saveDate(key: string, d: Date | null) {
  try {
    if (d) localStorage.setItem(key, d.toISOString());
    else    localStorage.removeItem(key);
  } catch {}
}

function loadCamp(): BookedCampInfo | null {
  try {
    const raw = localStorage.getItem(KEY_CAMP);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveCamp(info: BookedCampInfo | null) {
  try {
    if (info) localStorage.setItem(KEY_CAMP, JSON.stringify(info));
    else      localStorage.removeItem(KEY_CAMP);
  } catch {}
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useDonorState(initialLastDonationDate: string | null): DonorStateReturn {
  // lastDonationDate — can be updated when a donation is marked complete
  const [lastDonationDate, setLastDonationDate] = useState<string | null>(() => {
    // Prefer localStorage override (e.g. user just completed donation)
    const stored = localStorage.getItem(KEY_LAST_DATE);
    return stored ?? initialLastDonationDate;
  });

  // Scheduled personal donation
  const [scheduledDate, setScheduledDate] = useState<Date | null>(() => {
    const d = loadDate(KEY_SCHEDULED);
    return d && isDateInFuture(d) ? d : null;  // auto-clear if past
  });

  // Camp booking
  const [bookedCamp, setBookedCamp] = useState<BookedCampInfo | null>(() => {
    const c = loadCamp();
    // Auto-clear if camp date is in the past
    if (c && !isDateInFuture(new Date(c.date))) return null;
    return c;
  });

  // Sync to localStorage
  useEffect(() => { saveDate(KEY_SCHEDULED, scheduledDate); }, [scheduledDate]);
  useEffect(() => { saveCamp(bookedCamp); }, [bookedCamp]);
  useEffect(() => {
    if (lastDonationDate) localStorage.setItem(KEY_LAST_DATE, lastDonationDate);
  }, [lastDonationDate]);

  const eligibility = getEligibilityInfo(lastDonationDate);

  const hasActiveBooking = !!(scheduledDate || bookedCamp);
  const bookingType: BookingType = bookedCamp ? "camp" : scheduledDate ? "personal" : null;

  const schedulePersonal = useCallback((date: Date) => {
    setScheduledDate(date);
    setBookedCamp(null);  // one active booking at a time
  }, []);

  const cancelPersonal = useCallback(() => setScheduledDate(null), []);

  const bookCamp = useCallback((info: BookedCampInfo) => {
    setBookedCamp(info);
    setScheduledDate(null);  // one active booking at a time
  }, []);

  const cancelCamp = useCallback((_campId: string) => setBookedCamp(null), []);

  const markDonationCompleted = useCallback((date: Date) => {
    const iso = date.toISOString().split("T")[0];
    setLastDonationDate(iso);
    setScheduledDate(null);
    setBookedCamp(null);
  }, []);

  return {
    eligibility,
    scheduledDate,
    hasActiveBooking,
    bookingType,
    bookedCamp,
    schedulePersonal,
    cancelPersonal,
    bookCamp,
    cancelCamp,
    markDonationCompleted,
  };
}

// ── Formatting helpers (exported for components) ──────────────────────────────

export function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

export function fmtDateShort(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
