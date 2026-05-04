import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { ReactNode } from "react";

export function PageTransition({ children, routeKey }: { children: ReactNode, routeKey?: string }) {
  const [location] = useLocation();
  const key = routeKey || location;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        className="min-h-[100dvh] w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
