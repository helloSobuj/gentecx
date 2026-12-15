"use client";

import { motion } from "motion/react";

export function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 rounded-[2rem]"
        style={{
          background: "conic-gradient(from 200deg, #C635B8, #7C3AED, #0B1020, #C635B8)",
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-6 rounded-[1.5rem] bg-[var(--color-ink)]/90 p-6 backdrop-blur"
      >
        <p className="text-xs font-medium uppercase tracking-wide text-white/50">Campaign performance</p>
        <p className="mt-2 font-display text-4xl font-bold text-white">+85%</p>
        <p className="text-sm text-white/60">Return on ad spend, Q3</p>

        <div className="mt-6 flex h-24 items-end gap-1.5">
          {[40, 65, 45, 80, 60, 95, 70].map((h, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${h}%` }}
              transition={{ duration: 0.6, delay: 0.6 + i * 0.06, ease: "easeOut" }}
              className="flex-1 rounded-t-sm"
              style={{ background: i === 5 ? "#C635B8" : "rgba(255,255,255,0.18)" }}
            />
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.9 }}
        className="absolute -left-6 bottom-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-lg"
      >
        <p className="text-xs text-[var(--muted)]">Active clients</p>
        <p className="font-display text-lg font-bold text-[var(--fg)]">113+</p>
      </motion.div>
    </div>
  );
}
