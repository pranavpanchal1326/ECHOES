import { useAuth } from "@/components/auth-context";
import { PageTransition } from "@/components/page-transition";
import { motion } from "framer-motion";

export default function PendingPage() {
  const { user, logout } = useAuth();
  const adminName = (user as { adminName?: string | null })?.adminName;

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background flex items-center justify-center px-6 relative">

        <div
          className="fixed top-0 left-0 right-0 h-[40vh] pointer-events-none"
          style={{ background: "linear-gradient(180deg, rgba(196,149,106,0.05) 0%, transparent 100%)" }}
        />

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="w-full max-w-sm text-center relative z-10"
        >
          {/* Amber pulse — gentle, not urgent */}
          <motion.div
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mb-10"
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              border: "1px solid rgba(196,149,106,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: "rgba(196,149,106,0.6)",
              }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="space-y-5 mb-10"
          >
            <p className="label-overline">Access Pending</p>

            <h1
              className="font-serif text-foreground"
              style={{ fontSize: "36px", lineHeight: 1.2, fontWeight: 400 }}
            >
              {adminName
                ? `${adminName} is confirming your access`
                : "Your access is being confirmed"}
            </h1>

            <div className="amber-divider mx-auto" style={{ width: 48 }} />

            <p className="font-sans text-secondary-foreground" style={{ fontSize: "16px", lineHeight: 1.75 }}>
              This usually takes a few minutes. The family admin will confirm that you belong in this vault.
            </p>

            <p className="font-sans text-muted-foreground" style={{ fontSize: "14px", lineHeight: 1.6 }}>
              You are logged in as{" "}
              <span className="text-foreground">{user?.email}</span>.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
          >
            <button
              onClick={logout}
              className="label-overline"
              style={{ color: "#ADA39A" }}
            >
              Sign out
            </button>
          </motion.div>
        </motion.div>
      </div>
    </PageTransition>
  );
}
