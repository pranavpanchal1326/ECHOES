import { useRoute, Link } from "wouter";
import { useGetPortrait } from "@workspace/api-client-react";
import { useGetMyFamily } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-context";
import { PageTransition } from "@/components/page-transition";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const CHAPTER_ORDER = ["formative","adversity","beliefs_revised","love","money_time","regret","legacy"];

const CHAPTER_META: Record<string, { label: string; numeral: string }> = {
  formative:       { label: "Who You Became",                  numeral: "I"    },
  adversity:       { label: "What Got You Through",            numeral: "II"   },
  beliefs_revised: { label: "What Changed",                    numeral: "III"  },
  love:            { label: "What You Learned About People",   numeral: "IV"   },
  money_time:      { label: "Money & Time",                    numeral: "V"    },
  regret:          { label: "What You'd Do Differently",       numeral: "VI"   },
  legacy:          { label: "What You Want Them to Know",      numeral: "VII"  },
};

export default function PortraitPage() {
  const [, params] = useRoute("/portrait/:elderId");
  const elderId = params?.elderId ?? "";
  const [openChapterId, setOpenChapterId] = useState<string | null>(null);
  const { user } = useAuth();
  const userId = (user as { id?: string } | null)?.id;
  const familyId = (user as { familyId?: string | null } | null)?.familyId;
  const { data: family } = useGetMyFamily({ query: { enabled: !!familyId } as any });
  const isAdmin = family?.adminUserId === userId;

  const { data: portrait, isLoading } = useGetPortrait(elderId, { query: { enabled: !!elderId } as any });

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="font-serif text-xl italic text-muted-foreground"
        >
          Loading portrait...
        </motion.p>
      </div>
    );
  }

  if (!portrait) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center font-serif text-xl text-muted-foreground">
        Portrait not found.
      </div>
    );
  }

  const { elder, chapters } = portrait;
  const sortedChapters = [...(chapters ?? [])].sort((a, b) => {
    const ai = CHAPTER_ORDER.indexOf(a.chapterKey);
    const bi = CHAPTER_ORDER.indexOf(b.chapterKey);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background pb-28">
        <div className="max-w-2xl mx-auto px-6 md:px-8">

          {/* Back — memorial elders come from /grief, living elders from /elder */}
          <div className="pt-10 pb-4">
            <Link href={elder.isMemorial ? `/grief/${elderId}` : `/elder/${elderId}`} className="link-back">← {elder.name}</Link>
          </div>

          {/* Portrait header — Blueprint: 800ms ease-out + 60px upward drift */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center mb-14 pb-10 border-b border-border"
          >
            {elder.photoUrl && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-7 border border-border"
                style={{ boxShadow: "0 2px 12px rgba(44,41,38,0.1)" }}
              >
                <img src={elder.photoUrl} alt={elder.name} className="w-full h-full object-cover filter grayscale" />
              </motion.div>
            )}

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="label-overline mb-4"
            >
              Wisdom Portrait
            </motion.p>

            {/* Blueprint: 48px Cormorant for elder name on portrait */}
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
              className="font-serif text-foreground"
              style={{ fontSize: "48px", lineHeight: 1.05, fontWeight: 400 }}
            >
              {elder.name}
            </motion.h1>

            {elder.isMemorial && elder.birthYear && elder.passingYear && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55, duration: 0.6 }}
                className="font-serif italic text-secondary-foreground mt-2"
                style={{ fontSize: "18px", fontWeight: 300 }}
              >
                {elder.birthYear} – {elder.passingYear}
              </motion.p>
            )}

            {chapters && chapters.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                className="mt-8"
              >
                <Link href={`/ask/${elderId}`}>
                  <button className="btn-primary">Ask {elder.name}</button>
                </Link>
              </motion.div>
            )}
          </motion.div>

          {/* Blueprint: Family Joining Loop — non-admin members see vault CTA */}
          {!isAdmin && chapters && chapters.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.7, ease: "easeOut" }}
              className="mb-10 px-6 py-5 text-center"
              style={{
                background: "linear-gradient(135deg, rgba(196,149,106,0.06) 0%, rgba(196,149,106,0.02) 100%)",
                border: "1px solid rgba(196,149,106,0.25)",
              }}
            >
              <p className="font-serif italic text-secondary-foreground mb-4" style={{ fontSize: "16px", lineHeight: 1.7, fontWeight: 300 }}>
                You're part of this story too.
              </p>
              <Link href={`/vault/${elderId}`}>
                <button className="btn-secondary" style={{ padding: "10px 24px", fontSize: "13px" }}>
                  Add your own memory to the vault
                </button>
              </Link>
            </motion.div>
          )}

          {/* Chapters — Blueprint: 32px Cormorant chapter titles */}
          {!chapters || chapters.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-center py-20 space-y-8"
            >
              <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "20px", fontWeight: 300 }}>
                No wisdom captured yet. Start the interview — it takes 2 hours and lasts forever.
              </p>
              <Link href={`/interview/${elderId}`}>
                <button className="btn-primary">Begin Interview</button>
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-0 pb-14">
              {sortedChapters.map((chapter, i) => {
                const meta = CHAPTER_META[chapter.chapterKey] ?? { label: chapter.chapterKey, numeral: String(i + 1) };
                const isOpen = openChapterId === chapter.id;

                return (
                  <motion.div
                    key={chapter.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + i * 0.08, duration: 0.6, ease: "easeOut" }}
                  >
                    <div
                      className={`border-b border-border cursor-pointer transition-all duration-300 ${isOpen ? "bg-white" : "hover:bg-white/70"}`}
                      onClick={() => setOpenChapterId(isOpen ? null : chapter.id)}
                    >
                      <div className="flex items-start gap-5 py-6">
                        {/* Roman numeral */}
                        <span
                          className="font-serif text-muted-foreground shrink-0 w-8 text-right"
                          style={{ fontSize: "13px", paddingTop: "6px" }}
                        >
                          {meta.numeral}
                        </span>

                        <div className="flex-1 min-w-0">
                          <p className="label-overline mb-2">{meta.label}</p>
                          {/* Blueprint: 32px chapter title in Cormorant */}
                          <h3
                            className="font-serif text-foreground pr-4"
                            style={{ fontSize: "32px", lineHeight: 1.2, fontWeight: 400 }}
                          >
                            {chapter.title}
                          </h3>
                        </div>

                        <motion.span
                          animate={{ rotate: isOpen ? 45 : 0 }}
                          transition={{ duration: 0.3 }}
                          className="text-muted-foreground shrink-0 text-xl leading-none"
                          style={{ paddingTop: "24px" }}
                        >
                          +
                        </motion.span>
                      </div>

                      {/* Blueprint: 400ms ease-in-out chapter open */}
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.4, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="pb-8" style={{ paddingLeft: "52px", paddingRight: "32px" }}>
                              <p
                                className="font-sans text-foreground mb-8"
                                style={{ fontSize: "16px", lineHeight: 1.8 }}
                              >
                                {chapter.content}
                              </p>
                              {chapter.sourceQuotes && chapter.sourceQuotes.length > 0 && (
                                <div className="space-y-5">
                                  {chapter.sourceQuotes.map((quote, qi) => (
                                    <blockquote key={qi} className="source-quote">
                                      "{quote}"
                                    </blockquote>
                                  ))}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
