import { Link, useLocation } from "wouter";
import { useGetMyFamily, useCreateElder, useInviteFamilyMember, useConfirmFamilyMember, useRemoveFamilyMember, getGetMyFamilyQueryKey, getListEldersQueryKey } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { useAuth } from "@/components/auth-context";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

function Section({ title, action, onAction, children }: {
  title: string;
  action?: string;
  onAction?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12 pb-12 border-b border-border last:border-0 last:mb-0 last:pb-0">
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="font-serif text-foreground" style={{ fontSize: "24px", fontWeight: 400 }}>{title}</h2>
        {action && onAction && (
          <button onClick={onAction} className="link-back">{action}</button>
        )}
      </div>
      {children}
    </section>
  );
}

export default function Settings() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: family, isLoading } = useGetMyFamily({ query: { enabled: !!user?.familyId } as any });
  const isAdmin = family?.adminUserId === user?.id;

  const [showAddElder, setShowAddElder] = useState(false);
  const [elderForm, setElderForm] = useState({ name: "", birthYear: "", photoUrl: "", isMemorial: false, passingYear: "" });
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const createElderMutation = useCreateElder();
  const inviteMutation = useInviteFamilyMember();
  const confirmMutation = useConfirmFamilyMember();
  const removeMutation = useRemoveFamilyMember();

  const pendingMembers = family?.members?.filter(m => !m.confirmed) ?? [];
  const confirmedMembers = family?.members?.filter(m => m.confirmed) ?? [];

  const handleAddElder = async () => {
    if (!elderForm.name.trim()) return;
    try {
      await createElderMutation.mutateAsync({
        data: {
          name: elderForm.name,
          birthYear: elderForm.birthYear ? parseInt(elderForm.birthYear) : undefined,
          photoUrl: elderForm.photoUrl || undefined,
          isMemorial: elderForm.isMemorial,
          passingYear: elderForm.isMemorial && elderForm.passingYear ? parseInt(elderForm.passingYear) : undefined,
        },
      });
      queryClient.invalidateQueries({ queryKey: getGetMyFamilyQueryKey() });
      queryClient.invalidateQueries({ queryKey: getListEldersQueryKey() });
      setElderForm({ name: "", birthYear: "", photoUrl: "", isMemorial: false, passingYear: "" });
      setShowAddElder(false);
      toast({ title: "Elder added" });
      setLocation("/");
    } catch {
      toast({ variant: "destructive", title: "Failed to add elder" });
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    try {
      const result = await inviteMutation.mutateAsync({ data: { email: inviteEmail } });
      setInviteLink(result.inviteLink ?? null);
      setInviteEmail("");
      toast({ title: "Invitation created" });
    } catch {
      toast({ variant: "destructive", title: "Failed to create invitation" });
    }
  };

  const handleConfirm = async (memberId: string) => {
    try {
      await confirmMutation.mutateAsync({ memberId });
      queryClient.invalidateQueries({ queryKey: getGetMyFamilyQueryKey() });
      toast({ title: "Member confirmed" });
    } catch {
      toast({ variant: "destructive", title: "Failed to confirm member" });
    }
  };

  const handleRemove = async (memberId: string) => {
    try {
      await removeMutation.mutateAsync({ memberId });
      queryClient.invalidateQueries({ queryKey: getGetMyFamilyQueryKey() });
      toast({ title: "Member removed" });
    } catch {
      toast({ variant: "destructive", title: "Failed to remove member" });
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/login");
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
            <div className="pt-10 pb-6">
              <Link href="/" className="link-back">← Home</Link>
            </div>

            <div className="mb-12">
              <h1 className="font-serif text-foreground" style={{ fontSize: "44px", lineHeight: 1.1, fontWeight: 400 }}>
                {family?.name ?? "Family"} Settings
              </h1>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >
            {/* Add Elder */}
            <Section
              title="Add an Elder"
              action={showAddElder ? "Cancel" : "Add Elder"}
              onAction={() => setShowAddElder(!showAddElder)}
            >
              <AnimatePresence>
                {showAddElder && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="bg-white portrait-card mb-4 space-y-5" style={{ padding: "28px" }}>
                      <div>
                        <label className="label-overline block mb-2">Name *</label>
                        <input
                          value={elderForm.name}
                          onChange={e => setElderForm(f => ({ ...f, name: e.target.value }))}
                          placeholder="Full name"
                          autoFocus
                          className="input-bare"
                        />
                      </div>
                      <div>
                        <label className="label-overline block mb-2">Birth Year</label>
                        <input
                          type="number"
                          value={elderForm.birthYear}
                          onChange={e => setElderForm(f => ({ ...f, birthYear: e.target.value }))}
                          placeholder="1940"
                          className="input-bare"
                        />
                      </div>
                      <div>
                        <label className="label-overline block mb-2">Photo URL (optional)</label>
                        <input
                          value={elderForm.photoUrl}
                          onChange={e => setElderForm(f => ({ ...f, photoUrl: e.target.value }))}
                          placeholder="https://..."
                          className="input-bare"
                        />
                      </div>

                      {/* Memorial toggle */}
                      <div
                        className="flex items-center gap-3 py-4 cursor-pointer select-none"
                        style={{ borderTop: "1px solid #E8E2DA" }}
                        onClick={() => setElderForm(f => ({ ...f, isMemorial: !f.isMemorial, passingYear: "" }))}
                      >
                        <div
                          className="w-10 h-5 rounded-full transition-colors duration-200 flex items-center"
                          style={{
                            background: elderForm.isMemorial ? "#6B2D3E" : "#D4C8B8",
                            padding: "2px",
                          }}
                        >
                          <div
                            className="w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200"
                            style={{ transform: elderForm.isMemorial ? "translateX(20px)" : "translateX(0)" }}
                          />
                        </div>
                        <span className="font-sans text-foreground" style={{ fontSize: "14px" }}>
                          This elder has passed
                        </span>
                      </div>

                      {elderForm.isMemorial && (
                        <div>
                          <label className="label-overline block mb-2">Year of Passing</label>
                          <input
                            type="number"
                            value={elderForm.passingYear}
                            onChange={e => setElderForm(f => ({ ...f, passingYear: e.target.value }))}
                            placeholder={new Date().getFullYear().toString()}
                            className="input-bare"
                          />
                        </div>
                      )}

                      <button
                        className="btn-primary"
                        onClick={handleAddElder}
                        disabled={!elderForm.name.trim() || createElderMutation.isPending}
                      >
                        {createElderMutation.isPending ? "Adding..." : "Add Elder"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {!showAddElder && (
                <p className="font-sans italic text-muted-foreground" style={{ fontSize: "15px" }}>
                  Each elder gets their own wisdom portrait, interview, and vault.
                </p>
              )}
            </Section>

            {/* Pending members (admin only) */}
            {isAdmin && pendingMembers.length > 0 && (
              <Section title="Awaiting Confirmation">
                <div className="space-y-3">
                  {pendingMembers.map(member => (
                    <div key={member.id} className="bg-white portrait-card flex items-center justify-between gap-4" style={{ padding: "20px" }}>
                      <div>
                        <p className="font-sans text-foreground" style={{ fontSize: "15px" }}>
                          {member.user?.name ?? "New member"}
                        </p>
                        <p className="font-sans text-muted-foreground mt-0.5" style={{ fontSize: "12px" }}>
                          {member.user?.email}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="btn-primary"
                          style={{ padding: "8px 16px", fontSize: "12px" }}
                          onClick={() => handleConfirm(member.id)}
                          disabled={confirmMutation.isPending}
                        >
                          Confirm
                        </button>
                        <button
                          className="btn-secondary"
                          style={{ padding: "8px 16px", fontSize: "12px" }}
                          onClick={() => handleRemove(member.id)}
                          disabled={removeMutation.isPending}
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Invite member */}
            <Section
              title="Invite Family Member"
              action={showInvite ? "Cancel" : "Invite"}
              onAction={() => setShowInvite(!showInvite)}
            >
              <AnimatePresence>
                {showInvite && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="bg-white portrait-card mb-4 space-y-4" style={{ padding: "28px" }}>
                      <div className="flex gap-3">
                        <input
                          value={inviteEmail}
                          onChange={e => setInviteEmail(e.target.value)}
                          placeholder="their@email.com"
                          type="email"
                          autoFocus
                          className="input-bare flex-1"
                        />
                        <button
                          className="btn-primary shrink-0"
                          style={{ padding: "10px 20px" }}
                          onClick={handleInvite}
                          disabled={!inviteEmail.trim() || inviteMutation.isPending}
                        >
                          {inviteMutation.isPending ? "..." : "Send"}
                        </button>
                      </div>
                      {inviteLink && (
                        <div className="p-4 space-y-3" style={{ background: "#F0E9DD" }}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="label-overline mb-2">Share this link:</p>
                              <p className="font-mono text-foreground break-all" style={{ fontSize: "12px" }}>
                                {inviteLink}
                              </p>
                            </div>
                            <button
                              className="shrink-0 btn-secondary"
                              style={{ padding: "6px 14px", fontSize: "11px", whiteSpace: "nowrap" }}
                              onClick={() => {
                                navigator.clipboard.writeText(inviteLink).then(() => {
                                  setCopied(true);
                                  setTimeout(() => setCopied(false), 2500);
                                });
                              }}
                            >
                              {copied ? "Copied!" : "Copy"}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {!showInvite && (
                <p className="font-sans italic text-muted-foreground" style={{ fontSize: "15px" }}>
                  Only family members you invite can join. They need your confirmation.
                </p>
              )}
            </Section>

            {/* Members */}
            <Section title="Family Members">
              {isLoading ? (
                <p className="font-sans italic text-muted-foreground animate-pulse" style={{ fontSize: "15px" }}>Loading...</p>
              ) : confirmedMembers.length === 0 ? (
                <p className="font-sans italic text-muted-foreground" style={{ fontSize: "15px" }}>No other members yet.</p>
              ) : (
                <div className="space-y-2">
                  {confirmedMembers.map(member => (
                    <div key={member.id} className="bg-white portrait-card flex items-center justify-between" style={{ padding: "20px" }}>
                      <div>
                        <p className="font-sans text-foreground" style={{ fontSize: "15px" }}>
                          {member.user?.name ?? "Member"}
                        </p>
                        <p className="font-sans text-muted-foreground mt-0.5" style={{ fontSize: "12px" }}>
                          {member.user?.email}
                          {member.userId === user?.id ? " · You" : ` · ${member.role}`}
                        </p>
                      </div>
                      {isAdmin && member.userId !== user?.id && (
                        <button
                          className="btn-secondary"
                          style={{ padding: "8px 14px", fontSize: "12px" }}
                          onClick={() => handleRemove(member.id)}
                          disabled={removeMutation.isPending}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Sign out */}
            <div className="pt-4">
              <button className="link-back" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
}
