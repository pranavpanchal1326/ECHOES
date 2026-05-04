import { useListJournalEntries, useAddJournalEntry, getListJournalEntriesQueryKey } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { Link } from "wouter";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-context";

export default function JournalPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [showForm, setShowForm] = useState(false);

  const { data: entries, isLoading } = useListJournalEntries({ query: { enabled: !!user?.familyId } as any });
  const addMutation = useAddJournalEntry();

  const handleAdd = async () => {
    if (!content.trim()) return;
    try {
      await addMutation.mutateAsync({ data: { content } });
      queryClient.invalidateQueries({ queryKey: getListJournalEntriesQueryKey() });
      setContent("");
      setShowForm(false);
      toast({ title: "Entry added" });
    } catch {
      toast({ variant: "destructive", title: "Failed to add entry" });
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
              <button className="link-back" onClick={() => setShowForm(!showForm)}>
                {showForm ? "Cancel" : "Leave a Note"}
              </button>
            </div>

            <div className="mb-12">
              <h1 className="font-serif text-foreground mb-3" style={{ fontSize: "44px", lineHeight: 1.1, fontWeight: 400 }}>
                Family Journal
              </h1>
              <p className="font-sans text-secondary-foreground" style={{ fontSize: "16px", lineHeight: 1.7 }}>
                A private shared space. Not real-time. Just words left by people who love the same person.
              </p>
            </div>
          </motion.div>

          {/* Write form */}
          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="bg-white portrait-card mb-10 space-y-6" style={{ padding: "32px" }}>
                  <textarea
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    rows={7}
                    placeholder="Leave something for your family..."
                    autoFocus
                    className="input-bare resize-none"
                    style={{ fontSize: "16px", lineHeight: 1.85 }}
                  />
                  <button
                    className="btn-primary"
                    onClick={handleAdd}
                    disabled={!content.trim() || addMutation.isPending}
                  >
                    {addMutation.isPending ? "Saving..." : "Leave Note"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Entries */}
          {isLoading ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="font-serif text-lg italic text-muted-foreground text-center py-16"
            >
              Loading...
            </motion.p>
          ) : !entries || entries.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-center py-24"
            >
              <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "20px", fontWeight: 300 }}>
                Nothing shared yet. Leave a note for your family.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-10">
              {[...entries].reverse().map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.6, ease: "easeOut" }}
                  className="pb-10 border-b border-border last:border-0"
                >
                  <div className="flex items-baseline gap-4 mb-5">
                    <span className="font-serif text-foreground" style={{ fontSize: "17px", fontWeight: 400 }}>
                      {entry.authorName ?? "Family"}
                    </span>
                    <span className="font-sans text-muted-foreground" style={{ fontSize: "12px" }}>
                      {new Date(entry.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                    </span>
                  </div>
                  <p className="font-sans text-foreground whitespace-pre-wrap" style={{ fontSize: "16px", lineHeight: 1.85 }}>
                    {entry.content}
                  </p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
