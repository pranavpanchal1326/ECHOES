import { useLocation, useSearch } from "wouter";
import { useJoinFamily } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-context";
import { PageTransition } from "@/components/page-transition";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface InvitePreview {
  familyName: string;
  invitedByName: string | null;
  expiresAt: string;
}

export default function JoinPage() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const { user, login } = useAuth();
  const { toast } = useToast();
  const joinMutation = useJoinFamily();
  const [joined, setJoined] = useState(false);
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [previewError, setPreviewError] = useState(false);

  const params = new URLSearchParams(search);
  const token = params.get("token") ?? "";

  // Fetch invite preview (public endpoint — no auth needed)
  useEffect(() => {
    if (!token) return;
    fetch(`${import.meta.env.BASE_URL.replace(/\/$/, "")}/api/families/invite/${token}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: InvitePreview) => setPreview(data))
      .catch(() => setPreviewError(true));
  }, [token]);

  useEffect(() => {
    if (user?.familyId) {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (!token || previewError) {
    return (
      <PageTransition>
        <div className="min-h-[100dvh] bg-background flex items-center justify-center px-6">
          <div className="text-center space-y-6 max-w-sm">
            <p className="font-serif italic text-muted-foreground" style={{ fontSize: "22px" }}>
              This invitation link is invalid or has expired.
            </p>
            <button className="btn-secondary" onClick={() => setLocation("/")}>Return home</button>
          </div>
        </div>
      </PageTransition>
    );
  }

  const familyName = preview?.familyName;
  const inviterName = preview?.invitedByName;

  if (!user) {
    return (
      <PageTransition>
        <div className="min-h-[100dvh] bg-background flex items-center justify-center px-6 relative">
          <div
            className="fixed top-0 left-0 right-0 h-[40vh] pointer-events-none"
            style={{ background: "linear-gradient(180deg, rgba(196,149,106,0.07) 0%, transparent 100%)" }}
          />
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="relative z-10 text-center space-y-8 max-w-sm"
          >
            <div className="space-y-5">
              <p className="label-overline">Family invitation</p>
              {familyName ? (
                <h1 className="font-serif text-foreground" style={{ fontSize: "40px", lineHeight: 1.1, fontWeight: 400 }}>
                  {inviterName ? `${inviterName} has invited you` : "You've been invited"} to the {familyName} vault.
                </h1>
              ) : (
                <h1 className="font-serif text-foreground" style={{ fontSize: "40px", lineHeight: 1.1, fontWeight: 400 }}>
                  You've been invited to a family vault.
                </h1>
              )}
              <div className="amber-divider max-w-[64px] mx-auto" />
              <p className="font-sans text-secondary-foreground" style={{ fontSize: "15px", lineHeight: 1.8 }}>
                Sign in or create an account to accept this invitation.
              </p>
            </div>
            <button
              className="btn-primary"
              onClick={() => setLocation(`/login?redirect=/join?token=${token}`)}
            >
              Sign in to continue
            </button>
          </motion.div>
        </div>
      </PageTransition>
    );
  }

  const handleJoin = async () => {
    try {
      await joinMutation.mutateAsync({ data: { token } });
      setJoined(true);
      toast({
        title: "Welcome to the family",
        description: "You'll have full access once confirmed by the family admin.",
      });
      setTimeout(() => {
        login({ ...user, familyId: "" } as import("@/components/auth-context").ExtendedUser);
        window.location.href = import.meta.env.BASE_URL || "/";
      }, 2000);
    } catch {
      toast({ variant: "destructive", title: "Could not join", description: "This invitation may have already been used or has expired." });
    }
  };

  if (joined) {
    return (
      <PageTransition>
        <div className="min-h-[100dvh] bg-background flex items-center justify-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9 }}
            className="text-center space-y-6 max-w-sm"
          >
            <div className="amber-divider max-w-[64px] mx-auto" />
            <h2 className="font-serif text-foreground" style={{ fontSize: "36px", lineHeight: 1.15, fontWeight: 400 }}>
              You're in.
            </h2>
            <p className="font-sans text-secondary-foreground" style={{ fontSize: "15px", lineHeight: 1.8 }}>
              Your request is pending confirmation from the family admin. You'll have full access once confirmed.
            </p>
            <div className="amber-divider max-w-[64px] mx-auto" />
          </motion.div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background flex items-center justify-center px-6 relative">
        <div
          className="fixed top-0 left-0 right-0 h-[40vh] pointer-events-none"
          style={{ background: "linear-gradient(180deg, rgba(196,149,106,0.07) 0%, transparent 100%)" }}
        />
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="relative z-10 text-center space-y-10 max-w-sm"
        >
          <div className="space-y-5">
            <p className="label-overline">Family invitation</p>

            {familyName ? (
              <>
                <h1
                  className="font-serif text-foreground"
                  style={{ fontSize: "44px", lineHeight: 1.1, fontWeight: 400 }}
                >
                  Join the {familyName} vault.
                </h1>
                {inviterName && (
                  <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "16px" }}>
                    Invited by {inviterName}
                  </p>
                )}
              </>
            ) : (
              <h1
                className="font-serif text-foreground"
                style={{ fontSize: "44px", lineHeight: 1.1, fontWeight: 400 }}
              >
                You've been invited to join your family's vault.
              </h1>
            )}

            <div className="amber-divider max-w-[64px] mx-auto" />
            <p className="font-sans text-secondary-foreground" style={{ fontSize: "15px", lineHeight: 1.8 }}>
              ECHOES preserves the wisdom of the people you love — interviews, portraits, and memories that last beyond a lifetime.
            </p>
            <p className="font-sans text-secondary-foreground" style={{ fontSize: "15px", lineHeight: 1.8 }}>
              Once the family admin confirms you, you'll have full access to the vault.
            </p>
          </div>

          <div className="space-y-4">
            <button
              className="btn-primary"
              onClick={handleJoin}
              disabled={joinMutation.isPending}
            >
              {joinMutation.isPending ? "Joining..." : "Accept invitation"}
            </button>
            <div>
              <button
                className="link-back"
                onClick={() => setLocation("/")}
              >
                Cancel
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </PageTransition>
  );
}
