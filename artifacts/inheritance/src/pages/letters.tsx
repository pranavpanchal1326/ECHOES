import { useListLetters, useCreateLetter, useOpenLetter, getListLettersQueryKey } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { Link } from "wouter";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-context";

function countdown(date: string): string {
  const diff = new Date(date).getTime() - Date.now();
  if (diff <= 0) return "Ready to open";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days > 365) return `${Math.floor(days / 365)} year${Math.floor(days / 365) !== 1 ? "s" : ""} from now`;
  if (days > 30) return `${Math.floor(days / 30)} month${Math.floor(days / 30) !== 1 ? "s" : ""} from now`;
  return `${days} day${days !== 1 ? "s" : ""} from now`;
}

export default function LettersPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [content, setContent] = useState("");
  const [openDate, setOpenDate] = useState("");
  const [revealLetter, setRevealLetter] = useState<{
    content: string;
    authorName: string | null;
    openDate: string;
  } | null>(null);

  const { data: letters, isLoading } = useListLetters({ query: { enabled: !!user?.familyId } as any });
  const createMutation = useCreateLetter();
  const openMutation = useOpenLetter();

  const handleCreate = async () => {
    if (!content.trim() || !openDate) return;
    try {
      await createMutation.mutateAsync({ data: { content, openDate } });
      queryClient.invalidateQueries({ queryKey: getListLettersQueryKey() });
      setContent("");
      setOpenDate("");
      setShowCreate(false);
      toast({ title: "Letter sealed", description: "It will be waiting when the time comes." });
    } catch {
      toast({ variant: "destructive", title: "Failed to create letter" });
    }
  };

  const handleOpen = async (letterId: string) => {
    try {
      const opened = await openMutation.mutateAsync({ letterId });
      if (opened.content) {
        setRevealLetter({
          content: opened.content,
          authorName: opened.authorName ?? null,
          openDate: opened.openDate,
        });
      }
      queryClient.invalidateQueries({ queryKey: getListLettersQueryKey() });
    } catch {
      toast({ variant: "destructive", title: "Cannot open this letter yet" });
    }
  };

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background pb-28">
        <div className="max-w-xl mx-auto px-6 md:px-8">

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="pt-10 pb-6 flex items-center justify-between">
              <Link href="/" className="link-back">← Home</Link>
              <button className="link-back" onClick={() => setShowCreate(!showCreate)}>
                {showCreate ? "Cancel" : "Write a Letter"}
              </button>
            </div>

            <div className="mb-12">
              <h1 className="font-serif text-foreground mb-3" style={{ fontSize: "44px", lineHeight: 1.1, fontWeight: 400 }}>
                Letters to the Future
              </h1>
              <p className="font-sans text-secondary-foreground" style={{ fontSize: "16px", lineHeight: 1.7 }}>
                Sealed messages that reveal themselves when the time comes.
              </p>
            </div>
          </motion.div>

          {/* Write form */}
          <AnimatePresence>
            {showCreate && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="bg-white portrait-card mb-10 space-y-6" style={{ padding: "32px" }}>
                  <div>
                    <label className="label-overline block mb-2">Open On</label>
                    <input
                      type="date"
                      value={openDate}
                      onChange={e => setOpenDate(e.target.value)}
                      min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-overline block mb-2">Your Letter</label>
                    <textarea
                      value={content}
                      onChange={e => setContent(e.target.value)}
                      rows={8}
                      placeholder="Dear..."
                      autoFocus
                      className="input-bare resize-none"
                      style={{ fontSize: "16px", lineHeight: 1.85 }}
                    />
                  </div>
                  <button
                    className="btn-primary"
                    onClick={handleCreate}
                    disabled={!content.trim() || !openDate || createMutation.isPending}
                  >
                    {createMutation.isPending ? "Sealing..." : "Seal Letter"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Letters list */}
          {isLoading ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="font-serif text-lg italic text-muted-foreground text-center py-16"
            >
              Loading...
            </motion.p>
          ) : !letters || letters.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-center py-24"
            >
              <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "20px", fontWeight: 300 }}>
                No letters yet. Leave something for the people who come after.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {letters.map((letter, i) => {
                const canOpen = new Date(letter.openDate) <= new Date();
                const isOpened = letter.opened;

                return (
                  <motion.div
                    key={letter.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07, duration: 0.6, ease: "easeOut" }}
                  >
                    <div className={`bg-white portrait-card ${isOpened ? "" : ""}`} style={{ padding: "28px" }}>
                      <div className="flex items-start justify-between gap-5">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-4 mb-3">
                            <span className="font-serif text-foreground" style={{ fontSize: "17px", fontWeight: 400 }}>
                              {letter.authorName ?? "Family"}
                            </span>
                            <span className="font-sans text-muted-foreground" style={{ fontSize: "12px" }}>
                              Written {new Date(letter.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                            </span>
                          </div>

                          {isOpened ? (
                            <div>
                              <p className="label-overline mb-4" style={{ color: "#8A9E8C" }}>
                                Opened {new Date(letter.openDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                              </p>
                              <p className="font-sans text-foreground whitespace-pre-wrap" style={{ fontSize: "15px", lineHeight: 1.85 }}>
                                {letter.content}
                              </p>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 rounded-full border border-muted-foreground/40 flex items-center justify-center">
                                <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
                              </div>
                              <span className="font-sans text-secondary-foreground" style={{ fontSize: "14px" }}>
                                {countdown(letter.openDate)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Blueprint: Sacred button — only for letter opening */}
                        {!isOpened && canOpen && (
                          <button
                            className="btn-sacred shrink-0"
                            style={{ padding: "8px 16px", fontSize: "12px" }}
                            onClick={() => handleOpen(letter.id)}
                            disabled={openMutation.isPending}
                          >
                            Open
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Letter reveal overlay */}
        <AnimatePresence>
          {revealLetter && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-8"
              style={{ background: "rgba(250,247,242,0.96)" }}
            >
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.7, ease: "easeOut" }}
                className="max-w-xl w-full bg-white portrait-card"
                style={{ padding: "40px" }}
              >
                <p className="label-overline mb-8">
                  From {revealLetter.authorName} · Opened {new Date(revealLetter.openDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                </p>
                <p className="font-sans text-foreground whitespace-pre-wrap" style={{ fontSize: "17px", lineHeight: 1.85 }}>
                  {revealLetter.content}
                </p>
                <button
                  onClick={() => setRevealLetter(null)}
                  className="link-back mt-10 block"
                >
                  Close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
