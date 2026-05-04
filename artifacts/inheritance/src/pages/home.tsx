import { useEffect } from "react";
import { useGetMyFamily, useGetFamilyStats, useListElders, useGetDailyMemory } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-context";
import { PageTransition } from "@/components/page-transition";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: family, isLoading: familyLoading } = useGetMyFamily({ query: { enabled: !!user?.familyId } as any });
  const { data: stats } = useGetFamilyStats({ query: { enabled: !!user?.familyId } as any });
  const { data: elders } = useListElders({ query: { enabled: !!user?.familyId } as any });
  const { data: dailyMemory } = useGetDailyMemory({ query: { enabled: !!user?.familyId } as any });

  useEffect(() => {
    if (!familyLoading && !family && user) {
      setLocation("/onboarding");
    }
  }, [familyLoading, family, user, setLocation]);

  if (familyLoading) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="font-serif text-2xl text-muted-foreground italic"
        >
          Opening the vault...
        </motion.p>
      </div>
    );
  }

  if (!family) {
    return null;
  }

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background pb-28">

        {/* Golden-hour light from above */}
        <div
          className="fixed top-0 left-0 right-0 h-[50vh] pointer-events-none z-0"
          style={{ background: "linear-gradient(180deg, rgba(196,149,106,0.06) 0%, transparent 100%)" }}
        />

        {/* Family name — Blueprint: 72px Cormorant Bold, top of the wall */}
        <motion.header
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="relative z-10 pt-14 pb-8 text-center px-4"
        >
          <h1
            className="font-serif font-bold text-foreground tracking-tight"
            style={{ fontSize: "72px", lineHeight: 1.0 }}
          >
            {family.name}
          </h1>

          {stats && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="mt-4 flex justify-center items-center gap-5"
            >
              <span className="label-overline">{stats.elderCount} {stats.elderCount === 1 ? "Elder" : "Elders"}</span>
              <span className="w-1 h-1 rounded-full bg-border inline-block" />
              <span className="label-overline">{stats.chapterCount} {stats.chapterCount === 1 ? "Chapter" : "Chapters"}</span>
              <span className="w-1 h-1 rounded-full bg-border inline-block" />
              <span className="label-overline">{stats.clipCount} {stats.clipCount === 1 ? "Clip" : "Clips"}</span>
            </motion.div>
          )}
        </motion.header>

        {/* Daily memory — a quote that arrived this morning — click to go to full memory page */}
        {dailyMemory && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8, ease: "easeOut" }}
            className="relative z-10 max-w-xl mx-auto px-8 mb-14 text-center"
          >
            <Link href="/memory" className="block group">
              <div className="amber-divider mb-6" />
              {(dailyMemory as { isAnniversary?: boolean }).isAnniversary && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                  className="label-overline mb-2"
                  style={{ color: "#C4956A" }}
                >
                  {(dailyMemory as { anniversaryType?: string }).anniversaryType === "birth"
                    ? "On this day — their birthday"
                    : "On this day — in their memory"}
                </motion.p>
              )}
              <p className="label-overline mb-3" style={{ opacity: 0.6 }}>
                Something {dailyMemory.elderName} said
              </p>
              <p
                className="font-serif italic text-foreground transition-colors duration-200 group-hover:text-primary"
                style={{ fontSize: "20px", lineHeight: 1.7, fontWeight: 300 }}
              >
                "{dailyMemory.quote}"
              </p>
              <p className="mt-4 label-overline">
                {dailyMemory.chapterTitle}
              </p>
              <div className="amber-divider mt-6" />
            </Link>
          </motion.div>
        )}

        {/* Portrait Wall */}
        <main className="relative z-10 max-w-5xl mx-auto px-6 md:px-10">
          {!elders || elders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-center py-28 space-y-8"
            >
              <p className="font-serif italic text-muted-foreground" style={{ fontSize: "22px", fontWeight: 300 }}>
                Your family's story starts here.<br />Begin with someone you love.
              </p>
              <Link href="/settings">
                <button className="btn-secondary">Add an elder</button>
              </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {elders.map((elder, i) => {
                const isMemorial = elder.isMemorial;
                const hasWisdom = (elder.chapterCount ?? 0) > 0;

                return (
                  <motion.div
                    key={elder.id}
                    initial={{ opacity: 0, y: 60 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.12, duration: 0.8, ease: "easeOut" }}
                  >
                    <Link href={isMemorial ? `/grief/${elder.id}` : `/elder/${elder.id}`} className="group block">
                      {/* Blueprint: framed photograph — white mat + warm deep shadow */}
                      <div className={`transition-all duration-500 ${isMemorial ? "portrait-card-memorial" : "portrait-card"} group-hover:portrait-card-hover`}>

                        {/* Photo — 3:4 ratio, like a portrait photograph */}
                        <div className="aspect-[3/4] overflow-hidden relative" style={{ background: "#F0E9DD" }}>
                          {elder.photoUrl ? (
                            <img
                              src={elder.photoUrl}
                              alt={elder.name}
                              className="w-full h-full object-cover transition-all duration-700 filter grayscale group-hover:grayscale-0 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                              <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "#D4C8B8" }}>
                                <span className="font-serif text-3xl text-secondary-foreground">{elder.name[0]}</span>
                              </div>
                              <p className="font-serif text-sm italic text-muted-foreground">No photograph</p>
                            </div>
                          )}

                          {/* Status indicator */}
                          <div className="absolute top-3 right-3">
                            {isMemorial && <span className="w-2.5 h-2.5 rounded-full block shadow-sm" style={{ background: "#6B2D3E" }} />}
                            {!isMemorial && hasWisdom && <span className="w-2.5 h-2.5 rounded-full block shadow-sm" style={{ background: "#8A9E8C" }} />}
                            {!isMemorial && !hasWisdom && <span className="w-2.5 h-2.5 rounded-full block" style={{ border: "1px solid #ADA39A" }} />}
                          </div>

                          {/* Memorial warm wash */}
                          {isMemorial && (
                            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 60%, rgba(196,149,106,0.12) 100%)" }} />
                          )}
                        </div>

                        {/* Name plate — below the mat, below the photo */}
                        <div className="text-center py-5">
                          <h2
                            className="font-serif text-foreground leading-tight"
                            style={{ fontSize: "22px", fontWeight: 400 }}
                          >
                            {elder.name}
                          </h2>
                          {isMemorial && elder.birthYear && (
                            <p className="font-serif italic text-secondary-foreground mt-1" style={{ fontSize: "14px", fontWeight: 300 }}>
                              {elder.birthYear} – {elder.passingYear ?? ""}
                            </p>
                          )}
                          {!isMemorial && elder.birthYear && (
                            <p className="font-serif italic text-muted-foreground mt-1" style={{ fontSize: "13px", fontWeight: 300 }}>
                              b. {elder.birthYear}
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}

              {/* Add elder card */}
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: elders.length * 0.12, duration: 0.8, ease: "easeOut" }}
              >
                <Link href="/settings" className="group block">
                  <div className="portrait-card transition-all duration-500">
                    <div
                      className="aspect-[3/4] flex flex-col items-center justify-center gap-4"
                      style={{ background: "#F0E9DD", border: "1px dashed #D4C8B8", borderRadius: "1px" }}
                    >
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center transition-colors duration-200 group-hover:border-primary"
                        style={{ border: "1px solid #D4C8B8" }}
                      >
                        <span className="text-muted-foreground group-hover:text-primary transition-colors leading-none text-2xl" style={{ marginBottom: "2px" }}>+</span>
                      </div>
                    </div>
                    <div className="text-center py-5">
                      <p className="font-serif italic text-muted-foreground" style={{ fontSize: "16px", fontWeight: 300 }}>
                        Add an elder
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            </div>
          )}
        </main>
      </div>
    </PageTransition>
  );
}
