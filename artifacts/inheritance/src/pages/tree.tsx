import { Link } from "wouter";
import { useListElders, useGetMyFamily } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { useAuth } from "@/components/auth-context";
import { motion } from "framer-motion";

export default function Tree() {
  const { user } = useAuth();
  const familyId = (user as { familyId?: string | null } | null)?.familyId;
  const { data: elders, isLoading } = useListElders({ query: { enabled: !!familyId } as any });
  const { data: family } = useGetMyFamily({ query: { enabled: !!familyId } as any });

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background pb-28">
        <div className="max-w-5xl mx-auto px-6 md:px-10">

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="pt-10 pb-6">
              <Link href="/" className="link-back">← Home</Link>
            </div>

            <div className="mb-10">
              <h1 className="font-serif text-foreground" style={{ fontSize: "48px", lineHeight: 1.1, fontWeight: 400 }}>
                {family?.name ?? "Family"} Tree
              </h1>
              <p className="font-sans text-secondary-foreground mt-3" style={{ fontSize: "16px", lineHeight: 1.7 }}>
                Every elder whose wisdom you've chosen to preserve.
              </p>
            </div>

            {/* Legend */}
            <div className="flex gap-8 mb-12">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: "#8A9E8C" }} />
                <span className="label-overline">Wisdom preserved</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full border border-muted-foreground/40 inline-block" />
                <span className="label-overline">Not started</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: "#6B2D3E" }} />
                <span className="label-overline">Memorial</span>
              </span>
            </div>
          </motion.div>

          {isLoading ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="font-serif text-lg italic text-muted-foreground text-center py-16"
            >
              Loading...
            </motion.p>
          ) : !elders || elders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-center py-24 space-y-6"
            >
              <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "22px", fontWeight: 300 }}>
                Just you for now. Invite your family to begin.
              </p>
              <Link href="/settings">
                <button className="btn-secondary">Manage family members</button>
              </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {elders.map((elder, i) => (
                <motion.div
                  key={elder.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.7, ease: "easeOut" }}
                >
                  <Link href={elder.isMemorial ? `/grief/${elder.id}` : `/elder/${elder.id}`} className="group block">
                    <div className={`bg-white transition-all duration-400 ${elder.isMemorial ? "portrait-card-memorial" : "portrait-card"}`}
                      style={{ padding: "20px" }}
                    >
                      <div className="flex items-start gap-4">
                        {/* Small portrait thumbnail */}
                        <div
                          className="w-16 h-16 overflow-hidden flex-shrink-0"
                          style={{
                            background: "#F0E9DD",
                            boxShadow: elder.isMemorial
                              ? "0 0 0 1px rgba(196,149,106,0.3)"
                              : "0 1px 4px rgba(44,41,38,0.06)",
                          }}
                        >
                          {elder.photoUrl ? (
                            <img
                              src={elder.photoUrl}
                              alt={elder.name}
                              className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="font-serif text-2xl text-secondary-foreground">{elder.name[0]}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-serif text-foreground leading-tight" style={{ fontSize: "20px", fontWeight: 400 }}>
                            {elder.name}
                          </h3>
                          {elder.isMemorial && elder.birthYear && (
                            <p className="font-serif italic text-secondary-foreground mt-0.5" style={{ fontSize: "14px", fontWeight: 300 }}>
                              {elder.birthYear}{elder.passingYear ? ` – ${elder.passingYear}` : ""}
                            </p>
                          )}
                          {!elder.isMemorial && elder.birthYear && (
                            <p className="font-serif italic text-muted-foreground mt-0.5" style={{ fontSize: "13px", fontWeight: 300 }}>
                              b. {elder.birthYear}
                            </p>
                          )}

                          <div className="flex items-center gap-2 mt-3">
                            {elder.isMemorial && (
                              <>
                                <span className="w-2 h-2 rounded-full" style={{ background: "#6B2D3E" }} />
                                <span className="label-overline" style={{ color: "#6B2D3E" }}>Memorial</span>
                                {(elder.chapterCount ?? 0) > 0 && (
                                  <span className="label-overline" style={{ color: "#ADA39A" }}>
                                    · {elder.chapterCount} chapter{elder.chapterCount !== 1 ? "s" : ""}
                                  </span>
                                )}
                              </>
                            )}
                            {!elder.isMemorial && (elder.chapterCount ?? 0) > 0 && (
                              <>
                                <span className="w-2 h-2 rounded-full" style={{ background: "#8A9E8C" }} />
                                <span className="label-overline" style={{ color: "#8A9E8C" }}>
                                  {elder.chapterCount} chapter{elder.chapterCount !== 1 ? "s" : ""}
                                </span>
                              </>
                            )}
                            {!elder.isMemorial && (elder.chapterCount ?? 0) === 0 && (
                              <>
                                <span className="w-2 h-2 rounded-full border border-muted-foreground/40" />
                                <span className="label-overline">Not started</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
