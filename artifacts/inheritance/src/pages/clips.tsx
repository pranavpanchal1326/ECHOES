import { useListElders, useListClips, useCreateClip, useReleaseClip, getListClipsQueryKey, MemoryClip } from "@workspace/api-client-react";
import { useGetMyFamily } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth-context";

/* Blueprint: ClipReveal — full-screen fade to warm black + amber border */
function ClipReveal({ clip, elderName, isMemorial, birthYear, passingYear, onClose }: {
  clip: { title: string; content?: string | null; mediaUrl?: string | null };
  elderName: string;
  isMemorial: boolean;
  birthYear?: number | null;
  passingYear?: number | null;
  onClose: () => void;
}) {
  const [showContent, setShowContent] = useState(false);
  const [showClose, setShowClose] = useState(false);

  useEffect(() => {
    /* Blueprint: elder name appears ~1.6s, then 1000ms pause → content at ~2.6s */
    const t1 = setTimeout(() => setShowContent(true), 2600);
    const t2 = setTimeout(() => setShowClose(true), 5200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      /* Blueprint: 800ms ease-in fade to warm black */
      transition={{ duration: 0.8, ease: "easeIn" }}
      className="fixed inset-0 z-50 flex items-center justify-center p-8"
      style={{ background: "#1A1410" }}
    >
      {/* Blueprint: amber border fades in around the frame */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="w-full max-w-xl text-center"
        style={{
          border: "1px solid rgba(196,149,106,0.45)",
          padding: "56px 48px",
        }}
      >
        {/* Blueprint: elder's name in Cormorant Garamond, large, centered */}
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.7, ease: "easeOut" }}
          className="font-serif text-primary"
          style={{ fontSize: "48px", lineHeight: 1.05, fontWeight: 400 }}
        >
          {elderName}
        </motion.h2>

        {/* Blueprint: birth–death years below name */}
        {isMemorial && birthYear && passingYear && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="font-serif italic mt-2"
            style={{ fontSize: "18px", fontWeight: 300, color: "rgba(196,149,106,0.7)" }}
          >
            {birthYear} – {passingYear}
          </motion.p>
        )}

        {/* Blueprint: after 1000ms pause — content begins, no UI chrome for first 3s */}
        <AnimatePresence>
          {showContent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="pt-8 space-y-5"
            >
              <div style={{ height: "1px", background: "linear-gradient(90deg, transparent, rgba(196,149,106,0.4), transparent)" }} />
              <h3 className="font-serif" style={{ fontSize: "22px", color: "rgba(255,255,255,0.88)" }}>
                {clip.title}
              </h3>
              {clip.content && (
                <p className="font-sans" style={{ fontSize: "16px", lineHeight: 1.85, color: "rgba(255,255,255,0.60)" }}>
                  {clip.content}
                </p>
              )}
              {clip.mediaUrl && (
                <a
                  href={clip.mediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block font-sans text-sm text-primary underline underline-offset-4"
                >
                  View media
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showClose && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="pt-10"
            >
              <button
                onClick={onClose}
                className="label-overline"
                style={{ color: "rgba(255,255,255,0.28)" }}
                onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.60)")}
                onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.28)")}
              >
                Close
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

function ElderClips({ elderId, elder, isAdmin }: {
  elderId: string;
  elder: { name: string; isMemorial: boolean; birthYear?: number | null; passingYear?: number | null };
  isAdmin: boolean;
}) {
  const { data: clips, isLoading } = useListClips(elderId, { query: { enabled: !!elderId } as any });
  const releaseMutation = useReleaseClip();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [revealClip, setRevealClip] = useState<MemoryClip | null>(null);

  const handleRelease = async (clipId: string) => {
    try {
      await releaseMutation.mutateAsync({ clipId });
      queryClient.invalidateQueries({ queryKey: getListClipsQueryKey(elderId) });
      toast({ title: "Clip released" });
    } catch {
      toast({ variant: "destructive", title: "Failed to release clip" });
    }
  };

  if (isLoading || !clips || clips.length === 0) return null;

  return (
    <div className="mb-12">
      <h2 className="font-serif text-foreground mb-5" style={{ fontSize: "24px", fontWeight: 400 }}>
        {elder.name}
      </h2>
      <div className="space-y-3">
        {clips.map((clip, i) => (
          <motion.div
            key={clip.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.5 }}
            className="bg-white flex items-center justify-between gap-5 px-6 py-5 portrait-card transition-all"
          >
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-foreground leading-tight" style={{ fontSize: "18px" }}>
                {clip.title}
              </h3>
              <div className="flex items-center gap-3 mt-2">
                <span className="label-overline">{clip.clipType}</span>
                {clip.releaseDate && (
                  <span className="font-sans text-muted-foreground" style={{ fontSize: "12px" }}>
                    {clip.released
                      ? "Released"
                      : `Opens ${new Date(clip.releaseDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}
                  </span>
                )}
              </div>
            </div>

            <div className="shrink-0">
              {clip.released && (clip.content || clip.mediaUrl) && (
                <button
                  className="btn-secondary"
                  style={{ padding: "8px 18px", fontSize: "12px" }}
                  onClick={() => setRevealClip(clip)}
                >
                  Open
                </button>
              )}
              {!clip.released && isAdmin && (
                /* Blueprint: Sacred (Burgundy) button — only for clip release */
                <button
                  className="btn-sacred"
                  style={{ padding: "8px 18px", fontSize: "12px" }}
                  onClick={() => handleRelease(clip.id)}
                  disabled={releaseMutation.isPending}
                >
                  Release Now
                </button>
              )}
              {!clip.released && !isAdmin && (
                <span className="font-sans italic text-muted-foreground" style={{ fontSize: "12px" }}>Locked</span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {revealClip && (
          <ClipReveal
            clip={revealClip}
            elderName={elder.name}
            isMemorial={elder.isMemorial}
            birthYear={elder.birthYear}
            passingYear={elder.passingYear}
            onClose={() => setRevealClip(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ClipsPage() {
  const { user } = useAuth();
  const { data: family } = useGetMyFamily({ query: { enabled: !!user?.familyId } as any });
  const { data: elders } = useListElders({ query: { enabled: !!user?.familyId } as any });
  const isAdmin = family?.adminUserId === user?.id;

  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    elderId: "", title: "", content: "", clipType: "message", releaseDate: "", releaseCondition: "date_trigger",
  });
  const createMutation = useCreateClip();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleCreate = async () => {
    if (!form.elderId || !form.title) return;
    try {
      await createMutation.mutateAsync({
        data: {
          elderId: form.elderId,
          title: form.title,
          content: form.content || undefined,
          clipType: form.clipType,
          releaseDate: form.releaseDate || undefined,
          releaseCondition: form.releaseCondition,
        },
      });
      queryClient.invalidateQueries({ queryKey: getListClipsQueryKey(form.elderId) });
      setShowCreate(false);
      setForm({ elderId: "", title: "", content: "", clipType: "message", releaseDate: "", releaseCondition: "date_trigger" });
      toast({ title: "Clip created", description: "It will be waiting when the time comes." });
    } catch {
      toast({ variant: "destructive", title: "Failed to create clip" });
    }
  };

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background pb-28">
        <div className="max-w-2xl mx-auto px-6 md:px-8">

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="pt-10 pb-6 flex items-center justify-between">
              <Link href="/" className="link-back">← Home</Link>
              <button className="link-back" onClick={() => setShowCreate(!showCreate)}>
                {showCreate ? "Cancel" : "New Clip"}
              </button>
            </div>

            <div className="mb-12">
              <h1 className="font-serif text-foreground mb-2" style={{ fontSize: "44px", lineHeight: 1.1, fontWeight: 400 }}>
                Scheduled Clips
              </h1>
              <p className="font-sans text-secondary-foreground" style={{ fontSize: "16px", lineHeight: 1.7 }}>
                Messages set to arrive in the future. Unlocked by a date, or by your hand.
              </p>
            </div>
          </motion.div>

          {/* Create form */}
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
                  <h3 className="font-serif text-foreground" style={{ fontSize: "22px", fontWeight: 400 }}>
                    Create a Memory Clip
                  </h3>

                  <div>
                    <label className="label-overline block mb-2">For Elder</label>
                    <select
                      value={form.elderId}
                      onChange={e => setForm(f => ({ ...f, elderId: e.target.value }))}
                      className="input-field"
                    >
                      <option value="">Select elder...</option>
                      {elders?.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="label-overline block mb-2">Title</label>
                    <input
                      value={form.title}
                      onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                      placeholder="For my granddaughter's wedding..."
                      className="input-bare"
                    />
                  </div>

                  <div>
                    <label className="label-overline block mb-2">Type</label>
                    <select
                      value={form.clipType}
                      onChange={e => setForm(f => ({ ...f, clipType: e.target.value }))}
                      className="input-field"
                    >
                      <option value="message">Written Message</option>
                      <option value="video">Video Recording</option>
                      <option value="audio">Voice Note</option>
                      <option value="photo">Photo</option>
                    </select>
                  </div>

                  <div>
                    <label className="label-overline block mb-2">Message</label>
                    <textarea
                      value={form.content}
                      onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                      rows={4}
                      placeholder="What you want them to know..."
                      className="input-bare resize-none"
                      style={{ lineHeight: 1.75 }}
                    />
                  </div>

                  <div>
                    <label className="label-overline block mb-2">Release Date (optional)</label>
                    <input
                      type="date"
                      value={form.releaseDate}
                      onChange={e => setForm(f => ({ ...f, releaseDate: e.target.value }))}
                      className="input-field"
                    />
                  </div>

                  <button
                    className="btn-primary"
                    onClick={handleCreate}
                    disabled={!form.elderId || !form.title || createMutation.isPending}
                  >
                    {createMutation.isPending ? "Saving..." : "Create Clip"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Elder clip lists */}
          {!elders || elders.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "20px", fontWeight: 300 }}>
                No scheduled messages. Record something for the people who come after.
              </p>
            </div>
          ) : (
            elders.map(elder => (
              <ElderClips
                key={elder.id}
                elderId={elder.id}
                elder={{ name: elder.name, isMemorial: elder.isMemorial, birthYear: elder.birthYear, passingYear: elder.passingYear }}
                isAdmin={isAdmin}
              />
            ))
          )}
        </div>
      </div>
    </PageTransition>
  );
}
