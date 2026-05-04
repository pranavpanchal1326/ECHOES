import { useRoute, Link, useLocation } from "wouter";
import { useGetElder, useGetInterviewSessions, useGetPortraitChapters, useActivateGriefMode, useGetMyFamily, getListEldersQueryKey, getGetElderQueryKey } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { useAuth } from "@/components/auth-context";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

// ── Incomplete Portrait Pull ──────────────────────────────────────────────────
// The blueprint requires surfacing wisdom gaps to create urgency around capturing
// missing life chapters. Shows which topics haven't been explored yet.

const CHAPTER_PROMPTS: Record<string, string> = {
  formative:       "hasn't told you about the moments that shaped who they became",
  adversity:       "hasn't shared how they got through their hardest year yet",
  beliefs_revised: "hasn't revealed a belief they held for years — then abandoned",
  love:            "hasn't shared what marriage or love actually required of them",
  money_time:      "hasn't told you what they would trade the money for, given the chance",
  regret:          "hasn't yet shared the thing they wish they'd done differently",
  legacy:          "hasn't told you what they most want you to carry forward",
};

const CHAPTER_ORDER = ["formative", "adversity", "beliefs_revised", "love", "money_time", "regret", "legacy"];

function IncompletePortraitPull({ elderName, chapters, elderId }: {
  elderName: string;
  chapters: { chapterKey?: string | null }[];
  elderId: string;
}) {
  const captured = new Set(chapters.map(c => c.chapterKey).filter(Boolean));
  const missing = CHAPTER_ORDER.filter(k => !captured.has(k));

  if (missing.length === 0) return null;

  // Show the most important uncaptured topic
  const next = missing[0];
  const prompt = CHAPTER_PROMPTS[next];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
      className="max-w-4xl mx-auto px-6 md:px-10 mb-16"
    >
      <div
        className="portrait-card"
        style={{
          padding: "32px 36px",
          background: "linear-gradient(135deg, #FDF8F2 0%, #F5EDE0 100%)",
          borderLeft: "3px solid #C4A882",
        }}
      >
        <p className="label-overline mb-3" style={{ color: "#8B6F47" }}>
          Portrait Gap · {missing.length} chapter{missing.length !== 1 ? "s" : ""} uncaptured
        </p>
        <p className="font-serif text-foreground mb-6" style={{ fontSize: "20px", lineHeight: 1.65, fontWeight: 400 }}>
          {elderName} {prompt}.
        </p>
        <div className="flex flex-wrap gap-2 mb-6">
          {missing.map(key => (
            <span
              key={key}
              className="font-sans text-muted-foreground"
              style={{
                fontSize: "11px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "4px 10px",
                border: "1px solid rgba(196,168,130,0.5)",
                borderRadius: "2px",
              }}
            >
              {key.replace("_", " ")}
            </span>
          ))}
        </div>
        <Link href={`/interview/${elderId}`}>
          <button className="btn-primary" style={{ padding: "12px 28px" }}>
            Begin — ask {elderName.split(" ")[0]} now
          </button>
        </Link>
        <p
          className="font-sans italic text-muted-foreground mt-4"
          style={{ fontSize: "13px", lineHeight: 1.6 }}
        >
          Most families say they wished they'd started sooner.
        </p>
      </div>
    </motion.div>
  );
}

export default function ElderPage() {
  const [, params] = useRoute("/elder/:elderId");
  const elderId = params?.elderId ?? "";
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [showGriefConfirm, setShowGriefConfirm] = useState(false);
  const [passingYear, setPassingYear] = useState(new Date().getFullYear());

  const queryClient = useQueryClient();
  const { data: elder, isLoading } = useGetElder(elderId, { query: { enabled: !!elderId } as any });
  const { data: sessions } = useGetInterviewSessions(elderId, { query: { enabled: !!elderId } as any });
  const { data: chapters } = useGetPortraitChapters(elderId, { query: { enabled: !!elderId } as any });
  const { data: family } = useGetMyFamily({ query: { enabled: !!user?.familyId } as any });
  const griefMutation = useActivateGriefMode();

  const isAdmin = family?.adminUserId === user?.id;
  const activeSession = sessions?.find(s => s.status === "in_progress");
  const completedSessions = sessions?.filter(s => s.status === "completed") ?? [];
  const hasWisdom = (chapters?.length ?? 0) > 0;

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
        Elder not found.
      </div>
    );
  }

  const handleGriefMode = async () => {
    try {
      await griefMutation.mutateAsync({ data: { elderId, passingYear } });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getListEldersQueryKey() }),
        queryClient.invalidateQueries({ queryKey: getGetElderQueryKey(elderId) }),
      ]);
      toast({ title: "Memorial portal created", description: `${elder.name}'s portrait is now a memorial.` });
      setShowGriefConfirm(false);
      setLocation(`/grief/${elderId}`);
    } catch {
      toast({ variant: "destructive", title: "Failed", description: "Could not activate memorial mode." });
    }
  };

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background pb-28">
        <div className="max-w-4xl mx-auto px-6 md:px-10">

          {/* Back */}
          <div className="pt-10 pb-6">
            <Link href="/" className="link-back">← Family Home</Link>
          </div>

          {/* Elder profile */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="grid md:grid-cols-[260px_1fr] gap-10 md:gap-14 mb-16"
          >
            {/* Framed portrait photo */}
            <div>
              <div className={`${elder.isMemorial ? "portrait-card-memorial" : "portrait-card"}`}>
                <div className="aspect-[3/4] overflow-hidden" style={{ background: "#F0E9DD" }}>
                  {elder.photoUrl ? (
                    <img
                      src={elder.photoUrl}
                      alt={elder.name}
                      className="w-full h-full object-cover filter grayscale"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "#D4C8B8" }}>
                        <span className="font-serif text-3xl text-secondary-foreground">{elder.name[0]}</span>
                      </div>
                      <p className="font-serif text-sm italic text-muted-foreground">No photograph</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Info + Actions */}
            <div className="flex flex-col justify-center">
              {elder.isMemorial && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mb-3"
                >
                  <span className="label-overline" style={{ color: "#6B2D3E" }}>Memorial</span>
                </motion.div>
              )}

              {/* Blueprint: 48px elder name */}
              <h1
                className="font-serif text-foreground mb-1"
                style={{ fontSize: "48px", lineHeight: 1.05, fontWeight: 400 }}
              >
                {elder.name}
              </h1>

              {elder.isMemorial && elder.birthYear && elder.passingYear && (
                <p className="font-serif italic text-secondary-foreground mb-6" style={{ fontSize: "20px", fontWeight: 300 }}>
                  {elder.birthYear} – {elder.passingYear}
                </p>
              )}
              {!elder.isMemorial && elder.birthYear && (
                <p className="font-serif italic text-secondary-foreground mb-6" style={{ fontSize: "18px", fontWeight: 300 }}>
                  b. {elder.birthYear}
                </p>
              )}

              <div className="flex gap-8 mb-8">
                <span>
                  <strong className="font-serif text-foreground" style={{ fontSize: "22px", fontWeight: 400 }}>{completedSessions.length}</strong>
                  <span className="label-overline ml-2">sessions</span>
                </span>
                <span>
                  <strong className="font-serif text-foreground" style={{ fontSize: "22px", fontWeight: 400 }}>{chapters?.length ?? 0}</strong>
                  <span className="label-overline ml-2">chapters</span>
                </span>
              </div>

              {/* Actions */}
              <div className="space-y-3 max-w-xs">
                {elder.isMemorial ? (
                  <>
                    <Link href={`/grief/${elderId}`}>
                      <button className="btn-primary w-full">View Memorial Portal</button>
                    </Link>
                    {hasWisdom && (
                      <>
                        <Link href={`/portrait/${elderId}`}>
                          <button className="btn-secondary w-full mt-3">Wisdom Portrait</button>
                        </Link>
                        <Link href={`/ask/${elderId}`}>
                          <button className="btn-secondary w-full mt-3">Ask {elder.name}</button>
                        </Link>
                      </>
                    )}
                    <Link href={`/vault/${elderId}`}>
                      <button className="btn-secondary w-full mt-3">Memory Vault</button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href={`/interview/${elderId}`}>
                      <button className="btn-primary w-full">
                        {activeSession ? "Continue Interview" : completedSessions.length === 0 ? "Begin Interview" : "New Session"}
                      </button>
                    </Link>
                    {hasWisdom && (
                      <>
                        <Link href={`/portrait/${elderId}`}>
                          <button className="btn-secondary w-full mt-3">Wisdom Portrait</button>
                        </Link>
                        <Link href={`/ask/${elderId}`}>
                          <button className="btn-secondary w-full mt-3">Ask {elder.name}</button>
                        </Link>
                      </>
                    )}
                    <Link href={`/vault/${elderId}`}>
                      <button className="btn-secondary w-full mt-3">Memory Vault</button>
                    </Link>
                    {isAdmin && (
                      <button
                        className="btn-sacred w-full mt-3"
                        style={{ background: "transparent", color: "#6B2D3E", border: "1px solid rgba(107,45,62,0.4)" }}
                        onMouseEnter={e => {
                          (e.currentTarget as HTMLButtonElement).style.background = "#6B2D3E";
                          (e.currentTarget as HTMLButtonElement).style.color = "#fff";
                        }}
                        onMouseLeave={e => {
                          (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                          (e.currentTarget as HTMLButtonElement).style.color = "#6B2D3E";
                        }}
                        onClick={() => setShowGriefConfirm(true)}
                      >
                        Mark as Passed
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Blueprint: Incomplete Portrait Pull — gentle urgency signal for uncaptured chapters */}
        {!elder.isMemorial && (
          <IncompletePortraitPull
            elderName={elder.name}
            chapters={chapters ?? []}
            elderId={elderId}
          />
        )}

        {/* Grief confirm modal */}
        <AnimatePresence>
          {showGriefConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6"
              style={{ background: "rgba(44,41,38,0.6)" }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.4 }}
                className="bg-card border border-primary/20 p-8 max-w-sm w-full"
                style={{ borderRadius: "6px", boxShadow: "0 20px 60px rgba(44,41,38,0.25)" }}
              >
                <h2 className="font-serif text-foreground mb-3" style={{ fontSize: "24px", fontWeight: 400 }}>
                  Mark {elder.name} as Passed
                </h2>
                <p className="font-sans text-secondary-foreground mb-8" style={{ fontSize: "15px", lineHeight: 1.7 }}>
                  This will convert their profile to a memorial portal. Their wisdom portrait remains intact — permanently. This cannot be undone.
                </p>
                <div className="mb-6">
                  <label className="label-overline block mb-2">Year of Passing</label>
                  <input
                    type="number"
                    value={passingYear}
                    onChange={e => setPassingYear(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    className="btn-sacred flex-1"
                    onClick={handleGriefMode}
                    disabled={griefMutation.isPending}
                  >
                    {griefMutation.isPending ? "Saving..." : "Confirm"}
                  </button>
                  <button
                    className="btn-secondary flex-1"
                    onClick={() => setShowGriefConfirm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
