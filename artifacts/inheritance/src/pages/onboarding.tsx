import { useLocation } from "wouter";
import { useCreateFamily } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-context";
import { PageTransition } from "@/components/page-transition";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { user, login } = useAuth();
  const { toast } = useToast();
  const createFamily = useCreateFamily();
  const [name, setName] = useState("");
  const [created, setCreated] = useState(false);

  useEffect(() => {
    if (user?.familyId) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const family = await createFamily.mutateAsync({ data: { name: name.trim() } });
      if (user) {
        login({ ...user, familyId: family.id });
      }
      setCreated(true);
      // Brief pause to show urgency signal, then redirect
      setTimeout(() => setLocation("/"), 3200);
    } catch {
      toast({ variant: "destructive", title: "Failed to create family", description: "Please try again." });
    }
  };

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background flex items-center justify-center px-6 relative">

        {/* Warm top light */}
        <div
          className="fixed top-0 left-0 right-0 h-[40vh] pointer-events-none"
          style={{ background: "linear-gradient(180deg, rgba(196,149,106,0.06) 0%, transparent 100%)" }}
        />

        <AnimatePresence mode="wait">
          {/* Blueprint: "Before it's Too Late" urgency signal — shown once after family creation */}
          {created ? (
            <motion.div
              key="urgency"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="w-full max-w-sm text-center relative z-10"
            >
              <div className="amber-divider mx-auto mb-8" style={{ width: 48 }} />
              <h2
                className="font-serif text-foreground mb-5"
                style={{ fontSize: "36px", lineHeight: 1.2, fontWeight: 400 }}
              >
                The vault is ready.
              </h2>
              <p className="font-sans text-secondary-foreground" style={{ fontSize: "16px", lineHeight: 1.8 }}>
                The average wisdom portrait takes 2 hours to record.
              </p>
              <p className="font-sans text-secondary-foreground mt-2" style={{ fontSize: "16px", lineHeight: 1.8 }}>
                Most families say they wish they'd started sooner.
              </p>
              <div className="amber-divider mx-auto mt-8" style={{ width: 48 }} />
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="w-full max-w-sm text-center relative z-10"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="mb-12 space-y-5"
              >
                <p className="label-overline">
                  Welcome, {user?.name?.split(" ")[0] ?? ""}
                </p>
                <h1
                  className="font-serif font-bold text-foreground"
                  style={{ fontSize: "48px", lineHeight: 1.1 }}
                >
                  Name Your<br />Family's Space
                </h1>
                <div className="amber-divider mx-auto" style={{ width: 64 }} />
                <p className="font-sans text-secondary-foreground" style={{ fontSize: "16px", lineHeight: 1.75 }}>
                  This is where your family's wisdom will live. A private sanctuary for the people who come after you.
                </p>
              </motion.div>

              <motion.form
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.7 }}
                onSubmit={handleSubmit}
                className="space-y-8"
              >
                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="The Smith Family"
                  autoFocus
                  className="w-full bg-transparent border-0 border-b border-border focus:outline-none text-center font-serif text-foreground placeholder:text-muted-foreground pb-3 transition-colors"
                  style={{
                    fontSize: "28px",
                    borderBottomColor: name ? "#C4956A" : "#D4C8B8",
                  }}
                  onFocus={e => (e.currentTarget.style.borderBottomColor = "#C4956A")}
                  onBlur={e => (e.currentTarget.style.borderBottomColor = name ? "#C4956A" : "#D4C8B8")}
                />
                <button
                  type="submit"
                  disabled={!name.trim() || createFamily.isPending}
                  className="btn-primary w-full"
                >
                  {createFamily.isPending ? "Creating..." : "Establish Foundation"}
                </button>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
