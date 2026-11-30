"use client";

import React, { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { RefreshCw, Home, AlertTriangle, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface ErrorPageProps {
  error?: Error | unknown;
  reset?: () => void;
  isNotFound?: boolean;
}

export function ErrorPage({ error, reset, isNotFound = false }: ErrorPageProps) {
  const router = useRouter();
  const [showDetails, setShowDetails] = useState(false);

  const handleRetry = () => {
    if (reset) {
      reset();
    } else {
      router.invalidate();
    }
  };

  const isDev = import.meta.env.DEV;
  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "An unexpected error occurred.";
  const errorStack = isDev && error instanceof Error ? error.stack : null;

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#0a0a0c] text-white p-4 overflow-hidden select-none">
      {/* Background Animated Gradient Mesh */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 50% 30%, rgba(255, 200, 0, 0.15), transparent 70%), radial-gradient(circle at 20% 80%, rgba(120, 50, 255, 0.1), transparent 60%)",
        }}
      />

      {/* Decorative Grid Lines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg rounded-3xl bg-[#121216]/80 backdrop-blur-2xl border border-white/10 p-6 sm:p-10 shadow-[0_0_50px_rgba(0,0,0,0.8)] text-center space-y-6"
      >
        {/* Animated Badge Icon */}
        <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/10 shadow-inner relative">
          <div className="absolute inset-0 rounded-2xl bg-[var(--y,rgba(255,200,0,0.2))] blur-md opacity-50" />
          {isNotFound ? (
            <Sparkles className="w-8 h-8 text-[var(--y,#ffc800)] relative z-10 animate-pulse" />
          ) : (
            <AlertTriangle className="w-8 h-8 text-[var(--y,#ffc800)] relative z-10" />
          )}
        </div>

        {/* Title & Description */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono text-white">
            {isNotFound ? "404 — Page Not Found" : "Oops! Something Went Wrong"}
          </h1>
          <p className="text-sm sm:text-base text-white/70 max-w-md mx-auto leading-relaxed">
            {isNotFound
              ? "The section or page you are looking for has morphed into another dimension or doesn't exist."
              : "An unexpected glitch interrupted the experience. Don't worry, we're on it."}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {!isNotFound && (
            <button
              onClick={handleRetry}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[var(--y,#ffc800)] text-black font-bold text-xs sm:text-sm tracking-wider uppercase shadow-[0_0_20px_rgba(255,200,0,0.3)] hover:shadow-[0_0_30px_rgba(255,200,0,0.6)] transition-all cursor-pointer border border-[var(--y,#ffc800)]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          )}

          <Link
            to="/"
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm tracking-wider uppercase border border-white/15 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
        </div>

        {/* Technical Error Details Accordion */}
        {!isNotFound && errorStack && (
          <div className="pt-4 border-t border-white/10 text-left">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center justify-between w-full text-xs text-white/50 hover:text-white/80 transition-colors py-1 cursor-pointer font-mono"
            >
              <span>Technical Details</span>
              {showDetails ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 p-3 rounded-xl bg-black/60 border border-white/10 overflow-x-auto max-h-48 text-[11px] font-mono text-red-300/90 whitespace-pre-wrap leading-relaxed"
              >
                <div className="font-bold text-white/70 mb-1">{errorMessage}</div>
                {errorStack}
              </motion.div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default ErrorPage;
