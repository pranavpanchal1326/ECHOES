import { useState } from "react";
import { useLocation } from "wouter";
import { useLoginUser, useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-context";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
});

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();

  const loginMutation = useLoginUser();
  const registerMutation = useRegisterUser();

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", name: "" },
  });

  const onLoginSubmit = async (data: z.infer<typeof loginSchema>) => {
    try {
      const res = await loginMutation.mutateAsync({ data });
      login(res.user as import("@/components/auth-context").ExtendedUser);
      setLocation((res.user as { familyId?: string | null }).familyId ? "/" : "/onboarding");
    } catch {
      toast({ variant: "destructive", title: "Login failed", description: "Please check your credentials." });
    }
  };

  const onRegisterSubmit = async (data: z.infer<typeof registerSchema>) => {
    try {
      const res = await registerMutation.mutateAsync({ data });
      login(res.user as import("@/components/auth-context").ExtendedUser);
      setLocation("/onboarding");
    } catch {
      toast({ variant: "destructive", title: "Registration failed", description: "Please try again." });
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-background relative overflow-hidden">

      {/* Atmospheric bookshelf background */}
      <div
        className="absolute inset-0 bg-cover bg-center pointer-events-none"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2000&q=80')",
          opacity: 0.09,
          mixBlendMode: "multiply",
        }}
      />

      {/* Warm amber vignette from top */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(196,149,106,0.08) 0%, transparent 70%)" }}
      />

      <div className="relative z-10 w-full max-w-sm px-6">

        {/* Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center mb-14"
        >
          {/* Blueprint: Cormorant Garamond Bold, large wordmark */}
          <h1
            className="font-serif font-bold text-foreground tracking-tight"
            style={{ fontSize: "64px", lineHeight: 1.0 }}
          >
            ECHOES
          </h1>
          <div className="amber-divider mx-auto mt-4 mb-4" style={{ width: 64 }} />
          <p className="label-overline">A private family vault.</p>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35, ease: "easeOut" }}
        >
          <AnimatePresence mode="wait">
            {isLogin ? (
              <motion.form
                key="login"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                className="space-y-6"
              >
                <div>
                  <label className="label-overline block mb-2">Email</label>
                  <input
                    type="email"
                    autoComplete="email"
                    className="input-bare"
                    placeholder="your@email.com"
                    {...loginForm.register("email")}
                  />
                  {loginForm.formState.errors.email && (
                    <p className="font-sans mt-1.5" style={{ fontSize: "12px", color: "#6B2D3E" }}>
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="label-overline block mb-2">Password</label>
                  <input
                    type="password"
                    autoComplete="current-password"
                    className="input-bare"
                    placeholder="••••••"
                    {...loginForm.register("password")}
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="btn-primary w-full"
                  >
                    {loginMutation.isPending ? "Entering..." : "Enter Vault"}
                  </button>
                </div>
              </motion.form>

            ) : (
              <motion.form
                key="register"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                className="space-y-6"
              >
                <div>
                  <label className="label-overline block mb-2">Your Name</label>
                  <input
                    type="text"
                    autoComplete="name"
                    className="input-bare"
                    placeholder="As your family knows you"
                    {...registerForm.register("name")}
                  />
                  {registerForm.formState.errors.name && (
                    <p className="font-sans mt-1.5" style={{ fontSize: "12px", color: "#6B2D3E" }}>
                      {registerForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="label-overline block mb-2">Email</label>
                  <input
                    type="email"
                    autoComplete="email"
                    className="input-bare"
                    placeholder="your@email.com"
                    {...registerForm.register("email")}
                  />
                </div>

                <div>
                  <label className="label-overline block mb-2">Password</label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    className="input-bare"
                    placeholder="••••••"
                    {...registerForm.register("password")}
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="btn-primary w-full"
                  >
                    {registerMutation.isPending ? "Creating..." : "Begin"}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-10 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="link-back"
            >
              {isLogin ? "Start your family's story" : "Already have a key — Log in"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
