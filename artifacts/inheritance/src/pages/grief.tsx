import { useRoute, Link } from "wouter";
import { useGetElder, useGetPortraitChapters } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { motion } from "framer-motion";

const CHAPTER_ORDER = ["formative","adversity","beliefs_revised","love","money_time","regret","legacy"];

const CHAPTER_META: Record<string, { label: string; numeral: string }> = {
  formative:       { label: "Who You Became",                numeral: "I"   },
  adversity:       { label: "What Got You Through",          numeral: "II"  },
  beliefs_revised: { label: "What Changed",                  numeral: "III" },
  love:            { label: "What You Learned About People", numeral: "IV"  },
  money_time:      { label: "Money & Time",                  numeral: "V"   },
  regret:          { label: "What You'd Do Differently",     numeral: "VI"  },
  legacy:          { label: "What You Want Them to Know",    numeral: "VII" },
};

export default function GriefPage() {
  const [, params] = useRoute("/grief/:elderId");
  const elderId = params?.elderId ?? "";

  const { data: elder, isLoading } = useGetElder(elderId, { query: { enabled: !!elderId } as any });
  const { data: chapters } = useGetPortraitChapters(elderId, { query: { enabled: !!elderId } as any });

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="font-serif text-xl italic text-muted-foreground"
        >
          Loading...
        </motion.p>
      </div>
    );
  }

  if (!elder) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center font-serif text-xl text-muted-foreground">
        Not found.
      </div>
    );
  }

  return (
    <PageTransition>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="min-h-[100dvh] bg-background pb-28"
      >
        <div className="max-w-2xl mx-auto px-6 md:px-8">

          <div className="pt-10 pb-6">
            <Link href="/" className="link-back">← Family Home</Link>
          </div>

          {/* Blueprint: memorial portal — amber-bordered, sacred container */}
          <div
            className="bg-white px-8 md:px-12 pt-12 pb-14"
            style={{
              border: "1px solid rgba(196,149,106,0.4)",
              boxShadow: "0 0 0 4px rgba(196,149,106,0.06), 0 8px 40px rgba(44,41,38,0.08)",
            }}
          >
            {/* Portrait header — Blueprint: large, centered, candle-lit */}
            <div className="text-center mb-12">
              {elder.photoUrl && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.9, ease: "easeOut" }}
                  className="w-32 h-32 rounded-full overflow-hidden mx-auto mb-7"
                  style={{
                    border: "1px solid rgba(196,149,106,0.3)",
                    boxShadow: "0 2px 20px rgba(196,149,106,0.18)",
                  }}
                >
                  <img src={elder.photoUrl} alt={elder.name} className="w-full h-full object-cover filter grayscale" />
                </motion.div>
              )}

              {/* Blueprint: elder name on grief page — 56px Cormorant, weight 400 */}
              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
                className="font-serif text-foreground"
                style={{ fontSize: "56px", lineHeight: 1.05, fontWeight: 400 }}
              >
                {elder.name}
              </motion.h1>

              {elder.birthYear && elder.passingYear && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.7 }}
                  className="font-serif italic text-secondary-foreground mt-3"
                  style={{ fontSize: "20px", fontWeight: 300 }}
                >
                  {elder.birthYear} – {elder.passingYear}
                </motion.p>
              )}

              {/* Blueprint: amber divider that fades in like a candle being lit */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.8, duration: 0.7, ease: "easeOut" }}
                className="mt-8 mx-auto"
                style={{
                  height: "1px",
                  maxWidth: "80px",
                  background: "linear-gradient(90deg, transparent, #C4956A, transparent)",
                  transformOrigin: "center",
                }}
              />
            </div>

            {/* Ask button + vault — Blueprint: memorial version */}
            {chapters && chapters.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.0, duration: 0.6 }}
                className="text-center mb-12 flex justify-center gap-4"
              >
                <Link href={`/ask/${elderId}`}>
                  <button className="btn-secondary">Ask {elder.name}</button>
                </Link>
                <Link href={`/vault/${elderId}`}>
                  <button className="btn-secondary">Memory Vault</button>
                </Link>
              </motion.div>
            )}
            {(!chapters || chapters.length === 0) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.0, duration: 0.6 }}
                className="text-center mb-12"
              >
                <Link href={`/vault/${elderId}`}>
                  <button className="btn-secondary">Memory Vault</button>
                </Link>
              </motion.div>
            )}

            {/* Chapters — all open, read-only — Blueprint: grief mode, no accordion */}
            {!chapters || chapters.length === 0 ? (
              <div className="text-center py-10">
                <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "18px", fontWeight: 300 }}>
                  Their wisdom portrait is still being built.
                </p>
              </div>
            ) : (
              <div className="space-y-10">
                {[...chapters].sort((a, b) => {
                  const ai = CHAPTER_ORDER.indexOf(a.chapterKey ?? "");
                  const bi = CHAPTER_ORDER.indexOf(b.chapterKey ?? "");
                  return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
                }).map((chapter, i) => {
                  const meta = CHAPTER_META[chapter.chapterKey] ?? { label: chapter.chapterKey, numeral: String(i + 1) };
                  return (
                    <motion.div
                      key={chapter.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 + i * 0.1, duration: 0.7, ease: "easeOut" }}
                    >
                      <div className="flex gap-5">
                        <span
                          className="font-serif text-muted-foreground shrink-0 w-7 text-right"
                          style={{ fontSize: "12px", paddingTop: "4px" }}
                        >
                          {meta.numeral}
                        </span>
                        <div className="flex-1">
                          <p className="label-overline mb-2">{meta.label}</p>
                          {/* Blueprint: 32px chapter title in grief mode too */}
                          <h3
                            className="font-serif text-foreground mb-4"
                            style={{ fontSize: "32px", lineHeight: 1.2, fontWeight: 400 }}
                          >
                            {chapter.title}
                          </h3>
                          <p
                            className="font-sans text-foreground mb-5"
                            style={{ fontSize: "16px", lineHeight: 1.8 }}
                          >
                            {chapter.content}
                          </p>
                          {chapter.sourceQuotes && chapter.sourceQuotes.length > 0 && (
                            <blockquote className="source-quote">
                              "{chapter.sourceQuotes[0]}"
                            </blockquote>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Footer — Blueprint: memorial footer, always visible */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4, duration: 0.8 }}
              className="mt-14 pt-8"
              style={{ borderTop: "1px solid #D4C8B8" }}
            >
              <p className="font-serif italic text-center text-secondary-foreground" style={{ fontSize: "17px", fontWeight: 300 }}>
                Their voice is preserved here. Return whenever you need it.
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </PageTransition>
  );
}
