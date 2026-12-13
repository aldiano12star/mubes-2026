"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MessageSquare, Shield, Radio, Sparkles } from "lucide-react";

export interface PublicMessageItem {
  id: string;
  fullName: string;
  division: string;
  generation: string;
  message: string | null;
  isAnonymous: boolean;
  createdAt: string | Date;
}

interface WallOfMessagesProps {
  messages: PublicMessageItem[];
}

export function WallOfMessages({ messages }: WallOfMessagesProps) {
  const [selectedGen, setSelectedGen] = useState<string>("Semua");
  const messagesSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !messagesSectionRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".messages-wipe-reveal",
        { clipPath: "inset(0 0 12% 0)", y: 24, opacity: 0 },
        {
          clipPath: "inset(0 0 0% 0)",
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: messagesSectionRef.current,
            start: "top 82%",
          },
        }
      );
    }, messagesSectionRef);

    return () => ctx.revert();
  }, []);

  // Ekstrak generasi unik yang benar-benar memiliki pesan tampil (non-anonim), urut terbesar -> terkecil
  const filterTabs = useMemo(() => {
    const uniqueGens = Array.from(
      new Set(
        messages
          .filter((item) => !item.isAnonymous && item.generation.trim().length > 0)
          .map((item) => item.generation.trim())
      )
    );

    uniqueGens.sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)?.[0] ?? "0", 10);
      const numB = parseInt(b.match(/\d+/)?.[0] ?? "0", 10);
      if (numB !== numA) return numB - numA;
      return a.localeCompare(b);
    });

    return ["Semua", ...uniqueGens];
  }, [messages]);

  const activeTab = filterTabs.includes(selectedGen) ? selectedGen : "Semua";

  // Derived state murni tanpa duplikasi ke useState terpisah
  const filteredMessages = useMemo(() => {
    if (activeTab === "Semua") {
      return messages;
    }
    return messages.filter(
      (item) => !item.isAnonymous && item.generation.trim() === activeTab
    );
  }, [messages, activeTab]);

  const formatDate = (dateInput: string | Date) => {
    try {
      const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
      return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(d);
    } catch {
      return "";
    }
  };

  return (
    <section
      id="messages-section"
      ref={messagesSectionRef}
      className="relative bg-[#111A24] text-white py-16 sm:py-24 scroll-mt-20 border-t border-edge/80"
    >
      <div className="messages-wipe-reveal max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex items-center gap-3">
          <span className="w-8 h-[2px] bg-[#FF4655]" />
          <h2 className="font-condensed font-bold text-xs tracking-[0.22em] text-[#FF4655] uppercase">
            PESAN & HARAPAN
          </h2>
          <span className="h-px flex-1 bg-edge/60" />
        </div>

        <div className="border border-edge bg-[#14202C]/90 p-6 sm:p-10 valo-chamfer space-y-8 shadow-2xl">
          {/* Header Seksi */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-edge/80 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-brand" />
                <h3 className="font-display font-bold uppercase text-2xl sm:text-3xl text-white tracking-wide">
                  WALL OF MESSAGES
                </h3>
              </div>
              <p className="font-sans text-xs sm:text-sm text-ink-muted">
                Pesan dan harapan dari rekan-rekan anggota aktif serta alumni Saba ExploIT lintas generasi.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto font-mono text-xs text-ink-subtle bg-[#0F1923] px-3.5 py-2 border border-edge">
              <span>TOTAL PESAN:</span>
              <span className="text-brand font-bold tabular-nums">
                {messages.length}
              </span>
            </div>
          </div>

          {/* Tab Filter Generasi (hanya tampil jika ada pesan masuk) */}
          {messages.length > 0 && (
            <div className="space-y-2">
              <span className="font-condensed font-bold text-[11px] tracking-[0.2em] text-ink-subtle uppercase block">
                FILTER GENERASI
              </span>
              <div
                role="tablist"
                aria-label="Filter Wall of Messages"
                className="flex flex-wrap items-center gap-2"
              >
                {filterTabs.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <motion.button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      whileTap={{ scale: 0.96 }}
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                      onClick={() => setSelectedGen(tab)}
                      className={`min-h-[44px] px-4 py-2 text-xs font-condensed uppercase tracking-wider whitespace-nowrap valo-chamfer-sm border transition-colors cursor-pointer flex items-center gap-1.5 ${
                        isActive
                          ? "bg-brand text-white border-brand font-bold shadow-xs"
                          : "bg-[#0F1923] border-edge text-ink-muted hover:text-white hover:border-edge-strong"
                      }`}
                    >
                      <span>{tab}</span>
                      {tab === "Semua" && messages.length > 0 && (
                        <span className="font-mono text-[11px] tabular-nums opacity-85">
                          ({messages.length})
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Daftar Pesan Grid */}
          {filteredMessages.length > 0 ? (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              <AnimatePresence mode="popLayout">
                {filteredMessages.map((item) => {
                  const displayName = item.isAnonymous
                    ? "AGENT RAHASIA"
                    : item.fullName;
                  const isGen21 = item.generation === "Gen 21";

                  return (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.22 }}
                      className={`border border-edge bg-[#0F1923]/90 p-5 flex flex-col justify-between space-y-4 hover:border-edge-strong transition-colors ${
                        item.isAnonymous
                          ? "border-l-4 border-l-[#00E5FF]"
                          : isGen21
                          ? "border-l-4 border-l-[#FF4655]"
                          : "border-l-4 border-l-[#ECE8E1]"
                      }`}
                    >
                      {/* Bagian Atas: Metadata Identitas */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 border-b border-edge/60 pb-2.5">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              {item.isAnonymous ? (
                                <Shield className="h-4 w-4 text-[#00E5FF] shrink-0" />
                              ) : (
                                <span className={`h-2 w-2 rounded-full shrink-0 ${isGen21 ? "bg-[#FF4655]" : "bg-[#ECE8E1]"}`} />
                              )}
                              <span className="font-condensed font-bold uppercase text-sm sm:text-base text-white tracking-wide truncate block">
                                {displayName}
                              </span>
                            </div>
                          </div>
                          <span className="font-mono text-[10px] text-ink-subtle shrink-0 tabular-nums">
                            {formatDate(item.createdAt)}
                          </span>
                        </div>

                        {/* Baris Metadata Horizontal */}
                        {item.isAnonymous ? (
                          <div className="min-w-0 flex-1 flex flex-row items-center gap-2 whitespace-nowrap truncate font-mono text-[11px] text-[#00E5FF]">
                            <span className="font-semibold uppercase tracking-wider">
                              IDENTITAS DIRAHASIAKAN
                            </span>
                            <span className="text-ink-subtle">•</span>
                            <span className="text-ink-subtle tracking-widest">
                              ANONIM
                            </span>
                          </div>
                        ) : (
                          <div className="min-w-0 flex-1 flex flex-row items-center gap-2 whitespace-nowrap truncate font-mono text-[11px] text-ink-muted">
                            <span className={`font-semibold shrink-0 ${isGen21 ? "text-brand" : "text-[#ECE8E1]"}`}>
                              {item.generation}
                            </span>
                            <span className="text-ink-subtle shrink-0">•</span>
                            <span className="truncate">{item.division}</span>
                          </div>
                        )}
                      </div>

                      {/* Isi Pesan */}
                      <div className="flex-1">
                        <p className="font-sans text-xs sm:text-sm text-ink-muted leading-relaxed italic">
                          &ldquo;{item.message}&rdquo;
                        </p>
                      </div>

                      {/* Footer Kartu Pesan */}
                      <div className="border-t border-edge/40 pt-2 flex items-center justify-between font-mono text-[10px] text-ink-subtle">
                        <span>TERVERIFIKASI</span>
                        <MessageSquare className="h-3 w-3 text-ink-subtle" />
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="border border-edge/70 bg-[#0F1923]/60 p-8 text-center space-y-3">
              <div className="flex justify-center">
                <Sparkles className="h-8 w-8 text-ink-subtle" />
              </div>
              <h4 className="font-display font-bold uppercase text-base text-white tracking-wide">
                BELUM ADA PESAN
              </h4>
              <p className="font-sans text-xs text-ink-muted max-w-md mx-auto leading-relaxed">
                {messages.length === 0 ? (
                  <>
                    Belum ada pesan masuk. Jadilah yang pertama mengirimkan pesan dan harapan untuk Mubes Saba ExploIT 2026 melalui formulir di atas!
                  </>
                ) : (
                  <>
                    Belum ada pesan untuk generasi{" "}
                    <strong className="text-brand">{activeTab}</strong>. Kirimkan pesan Anda melalui formulir di atas!
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
