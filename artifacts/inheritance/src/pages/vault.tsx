import { useRoute, Link } from "wouter";
import { useGetElder, useListVaultMedia, useAddVaultMedia, getListVaultMediaQueryKey } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function VaultPage() {
  const [, params] = useRoute("/vault/:elderId");
  const elderId = params?.elderId ?? "";
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [showUpload, setShowUpload] = useState(false);
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"photo" | "video" | "audio" | "document" | "note">("note");
  const [caption, setCaption] = useState("");
  const [noteText, setNoteText] = useState("");

  const { data: elder } = useGetElder(elderId, { query: { enabled: !!elderId } as any });
  const { data: media, isLoading } = useListVaultMedia(elderId, { query: { enabled: !!elderId } as any });
  const addMutation = useAddVaultMedia();

  const handleAdd = async () => {
    const isNote = mediaType === "note";
    if (isNote && !noteText.trim()) return;
    if (!isNote && !mediaUrl.trim()) return;
    try {
      await addMutation.mutateAsync({
        elderId,
        data: {
          mediaUrl: isNote ? null : mediaUrl,
          mediaType: isNote ? "note" : mediaType,
          caption: isNote ? noteText : (caption || undefined),
        } as any,
      });
      queryClient.invalidateQueries({ queryKey: getListVaultMediaQueryKey(elderId) });
      setMediaUrl("");
      setCaption("");
      setNoteText("");
      setShowUpload(false);
      toast({ title: "Added to vault" });
    } catch {
      toast({ variant: "destructive", title: "Failed to add media" });
    }
  };

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background pb-28">
        <div className="max-w-5xl mx-auto px-6 md:px-10">

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="pt-10 pb-6 flex items-center justify-between">
              <Link href={elder?.isMemorial ? `/grief/${elderId}` : `/elder/${elderId}`} className="link-back">
                ← {elder?.name ?? "Elder"}
              </Link>
              <button className="link-back" onClick={() => setShowUpload(!showUpload)}>
                {showUpload ? "Cancel" : "Add Memory"}
              </button>
            </div>

            <div className="mb-10">
              {/* Blueprint: elder name 48px Cormorant */}
              <h1 className="font-serif text-foreground mb-2" style={{ fontSize: "48px", lineHeight: 1.05, fontWeight: 400 }}>
                {elder ? `${elder.name}'s Vault` : "Memory Vault"}
              </h1>
              <p className="font-sans text-secondary-foreground" style={{ fontSize: "16px", lineHeight: 1.7 }}>
                A private archive. No algorithm. Just what was put here.
              </p>
            </div>
          </motion.div>

          {/* Upload form */}
          <AnimatePresence>
            {showUpload && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="bg-white portrait-card mb-10 space-y-5" style={{ padding: "32px" }}>
                  <h3 className="font-serif text-foreground" style={{ fontSize: "22px", fontWeight: 400 }}>
                    Add to Vault
                  </h3>

                  <div>
                    <label className="label-overline block mb-2">Type</label>
                    <select
                      value={mediaType}
                      onChange={e => { setMediaType(e.target.value as typeof mediaType); setMediaUrl(""); setNoteText(""); setCaption(""); }}
                      className="input-field"
                    >
                      <option value="note">Written Note</option>
                      <option value="photo">Photo (URL)</option>
                      <option value="video">Video (URL)</option>
                      <option value="audio">Voice Note (URL)</option>
                      <option value="document">Document (URL)</option>
                    </select>
                  </div>

                  {mediaType === "note" ? (
                    <div>
                      <label className="label-overline block mb-2">Memory</label>
                      <textarea
                        value={noteText}
                        onChange={e => setNoteText(e.target.value)}
                        rows={5}
                        placeholder="A memory, a story, something you want to preserve..."
                        autoFocus
                        className="input-bare resize-none"
                        style={{ fontSize: "15px", lineHeight: 1.85 }}
                      />
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="label-overline block mb-2">URL</label>
                        <input
                          value={mediaUrl}
                          onChange={e => setMediaUrl(e.target.value)}
                          placeholder="https://..."
                          className="input-bare"
                        />
                      </div>
                      <div>
                        <label className="label-overline block mb-2">Caption (optional)</label>
                        <input
                          value={caption}
                          onChange={e => setCaption(e.target.value)}
                          placeholder="A note about this memory..."
                          className="input-bare"
                        />
                      </div>
                    </>
                  )}

                  <button
                    className="btn-primary"
                    onClick={handleAdd}
                    disabled={(mediaType === "note" ? !noteText.trim() : !mediaUrl.trim()) || addMutation.isPending}
                  >
                    {addMutation.isPending ? "Adding..." : "Add to Vault"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Media grid — Blueprint: chronological, like opening a drawer of letters from the attic */}
          {isLoading ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="font-serif text-lg italic text-muted-foreground text-center py-16"
            >
              Loading...
            </motion.p>
          ) : !media || media.length === 0 ? (
            <div className="text-center py-24">
              <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "20px", fontWeight: 300 }}>
                No memories yet. Leave a note, add a photo, or link to a voice recording.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {media.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.5 }}
                  className="group portrait-card overflow-hidden"
                  style={{ padding: "0" }}
                >
                  {item.mediaType === "photo" && (
                    <div className="aspect-square overflow-hidden" style={{ background: "#F0E9DD" }}>
                      <img
                        src={item.mediaUrl}
                        alt={item.caption ?? "Memory"}
                        className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-700"
                      />
                    </div>
                  )}
                  {item.mediaType === "video" && (
                    <div className="aspect-square flex items-center justify-center" style={{ background: "#F0E9DD" }}>
                      <span className="text-3xl text-muted-foreground">▶</span>
                    </div>
                  )}
                  {item.mediaType === "audio" && (
                    <div className="aspect-square flex items-center justify-center" style={{ background: "#F0E9DD" }}>
                      <span className="font-serif italic text-muted-foreground text-sm">Voice</span>
                    </div>
                  )}
                  {item.mediaType === "document" && (
                    <div className="aspect-square flex items-center justify-center" style={{ background: "#F0E9DD" }}>
                      <span className="font-serif italic text-muted-foreground text-sm">Document</span>
                    </div>
                  )}
                  {item.mediaType === "note" && (
                    <div className="aspect-square flex flex-col justify-end p-4" style={{ background: "#F5EDE0" }}>
                      <p
                        className="font-sans text-secondary-foreground"
                        style={{
                          fontSize: "12px",
                          lineHeight: 1.65,
                          display: "-webkit-box",
                          WebkitLineClamp: 5,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {item.caption}
                      </p>
                    </div>
                  )}
                  {item.mediaType !== "note" && item.caption && (
                    <div className="px-3 py-2.5">
                      <p className="font-sans text-secondary-foreground truncate" style={{ fontSize: "12px" }}>
                        {item.caption}
                      </p>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
