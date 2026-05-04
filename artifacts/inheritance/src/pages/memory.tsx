import { useGetDailyMemory } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-context";
import { PageTransition } from "@/components/page-transition";
import { Link } from "wouter";
import { motion } from "framer-motion";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

function todayString() {
  const d = new Date();
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export default function MemoryPage() {
  const { user } = useAuth();
  const { data: memory, isLoading, isError } = useGetDailyMemory({
    query: { enabled: !!user?.familyId } as any,
  });

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center px-6 pb-28">

        {/* Warm ambient light */}
        <div
          className="fixed top-0 left-0 right-0 h-[60vh] pointer-events-none z-0"
          style={{ background: "linear-gradient(180deg, rgba(196,149,106,0.07) 0%, transparent 100%)" }}
        />

        <div className="relative z-10 w-full max-w-lg text-center">

          {/* Date overline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="label-overline mb-10"
          >
            {todayString()}
          </motion.p>

          {isLoading && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.6, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              className="font-serif italic text-muted-foreground"
              style={{ fontSize: "22px", fontWeight: 300 }}
            >
              Gathering your memories...
            </motion.p>
          )}

          {!isLoading && (isError || !memory) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="space-y-8"
            >
              <div className="amber-divider max-w-[64px] mx-auto" />
              <p className="font-serif italic text-muted-foreground" style={{ fontSize: "22px", lineHeight: 1.7, fontWeight: 300 }}>
                No wisdom has been captured yet.
              </p>
              <p className="font-sans text-secondary-foreground" style={{ fontSize: "15px", lineHeight: 1.75 }}>
                Daily memories appear here once an elder's wisdom portrait is complete. Begin with the first interview.
              </p>
              <div className="amber-divider max-w-[64px] mx-auto" />
              <Link href="/">
                <button className="btn-secondary">Go to the vault</button>
              </Link>
            </motion.div>
          )}

          {!isLoading && memory && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="space-y-0"
            >
              {/* Anniversary label — blueprint: surfaces on birthday / passing anniversary */}
              {(memory as { isAnniversary?: boolean }).isAnniversary && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.8 }}
                  className="label-overline mb-8"
                  style={{ color: "#C4956A" }}
                >
                  {(memory as { anniversaryType?: string }).anniversaryType === "birth"
                    ? "On this day — their birthday"
                    : "On this day — in their memory"}
                </motion.p>
              )}

              {/* Elder portrait — small circular photo */}
              {memory.photoUrl && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  className="flex justify-center mb-10"
                >
                  <div
                    className="w-20 h-20 rounded-full overflow-hidden"
                    style={{
                      border: "2px solid #D4C8B8",
                      boxShadow: "0 4px 24px rgba(44,41,38,0.12)",
                    }}
                  >
                    <img
                      src={memory.photoUrl}
                      alt={memory.elderName}
                      className="w-full h-full object-cover"
                      style={{ filter: "sepia(0.3) brightness(0.95)" }}
                    />
                  </div>
                </motion.div>
              )}

              {!memory.photoUrl && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.8 }}
                  className="flex justify-center mb-10"
                >
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center"
                    style={{
                      background: "#F0E9DD",
                      border: "2px solid #D4C8B8",
                    }}
                  >
                    <span className="font-serif text-3xl text-secondary-foreground">
                      {memory.elderName[0]}
                    </span>
                  </div>
                </motion.div>
              )}

              {/* The divider */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
                className="amber-divider mb-10"
              />

              {/* The quote — large, sacred */}
              <motion.blockquote
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 1.2, ease: "easeOut" }}
              >
                <p
                  className="font-serif italic text-foreground"
                  style={{ fontSize: "28px", lineHeight: 1.65, fontWeight: 300 }}
                >
                  "{memory.quote}"
                </p>
              </motion.blockquote>

              {/* Attribution */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.8 }}
                className="mt-8 space-y-1"
              >
                <p className="label-overline">{memory.elderName}</p>
                <p
                  className="font-serif italic text-muted-foreground"
                  style={{ fontSize: "13px" }}
                >
                  {memory.chapterTitle}
                </p>
              </motion.div>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 1, duration: 0.8, ease: "easeOut" }}
                className="amber-divider mt-10 mb-12"
              />

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1, duration: 0.8 }}
                className="flex justify-center gap-6"
              >
                <Link href={(memory as { isMemorial?: boolean }).isMemorial ? `/grief/${memory.elderId}` : `/portrait/${memory.elderId}`}>
                  <button className="btn-secondary" style={{ fontSize: "13px" }}>
                    {(memory as { isMemorial?: boolean }).isMemorial ? "Visit memorial" : "Read the portrait"}
                  </button>
                </Link>
                <Link href={`/ask/${memory.elderId}`}>
                  <button className="btn-primary" style={{ fontSize: "13px" }}>
                    Ask {memory.elderName}
                  </button>
                </Link>
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
