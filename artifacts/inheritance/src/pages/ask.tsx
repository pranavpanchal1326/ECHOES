import { useRoute } from "wouter";
import { useGetElder, useGetAskHistory, getGetAskHistoryQueryKey } from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";

interface StreamingAnswerProps {
  text: string;
  isDone: boolean;
  sourceQuotes: string[];
  hadFallback: boolean;
}

/* Real-time: text arrives token-by-token from the OpenAI stream via SSE */
function StreamingAnswer({ text, isDone, sourceQuotes, hadFallback }: StreamingAnswerProps) {
  return (
    <div className="space-y-10">
      {hadFallback && text && (
        <p className="font-serif italic text-muted-foreground" style={{ fontSize: "16px", fontWeight: 300 }}>
          I never spoke directly about this. Here is the closest I came to it:
        </p>
      )}

      <p className="font-sans text-foreground" style={{ fontSize: "18px", lineHeight: 1.8 }}>
        {text}
        {!isDone && (
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
            style={{ display: "inline-block", marginLeft: "1px", color: "#C4956A" }}
          >
            ▌
          </motion.span>
        )}
      </p>

      <AnimatePresence>
        {isDone && sourceQuotes.length > 0 && (
          <motion.blockquote
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
            className="source-quote"
          >
            "{sourceQuotes[0]}"
          </motion.blockquote>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AskPage() {
  const [, params] = useRoute("/ask/:elderId");
  const elderId = params?.elderId ?? "";
  const queryClient = useQueryClient();

  const [question, setQuestion] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentAskedQ, setCurrentAskedQ] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [streamingMeta, setStreamingMeta] = useState<{
    sourceQuotes: string[];
    hadFallback: boolean;
  } | null>(null);
  const [isDone, setIsDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: elder } = useGetElder(elderId, { query: { enabled: !!elderId } as any });
  const { data: history } = useGetAskHistory(elderId, { query: { enabled: !!elderId } as any });

  const handleAsk = useCallback(async () => {
    if (!question.trim() || isStreaming) return;
    const q = question.trim();
    setQuestion("");
    setCurrentAskedQ(q);
    setStreamingText("");
    setStreamingMeta(null);
    setIsDone(false);
    setIsStreaming(true);

    try {
      const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, "");
      const res = await fetch(`${baseUrl}/api/ask/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ elderId, question: q }),
      });

      if (!res.ok) {
        setStreamingText("Something went wrong. Please try again.");
        setIsDone(true);
        return;
      }

      // Non-streaming fallback (server returned JSON instead of SSE)
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("text/event-stream")) {
        const data = await res.json();
        setStreamingText(data.answer ?? "Something went wrong.");
        setStreamingMeta({
          sourceQuotes: data.sourceQuotes ?? [],
          hadFallback: data.hadFallback ?? false,
        });
        setIsDone(true);
        queryClient.invalidateQueries({ queryKey: getGetAskHistoryQueryKey(elderId) });
        return;
      }

      if (!res.body) {
        setStreamingText("Stream unavailable. Please try again.");
        setIsDone(true);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;
          try {
            const data = JSON.parse(jsonStr);
            if (data.token) {
              setStreamingText((prev) => prev + data.token);
            } else if (data.done) {
              setStreamingMeta({
                sourceQuotes: data.sourceQuotes ?? [],
                hadFallback: data.hadFallback ?? false,
              });
              setIsDone(true);
              queryClient.invalidateQueries({
                queryKey: getGetAskHistoryQueryKey(elderId),
              });
            } else if (data.error) {
              setStreamingText("Something went wrong. Please try again.");
              setIsDone(true);
            }
          } catch {
            // skip malformed SSE line
          }
        }
      }
    } catch {
      setStreamingText("Something went wrong. Please try again.");
      setIsDone(true);
    } finally {
      setIsStreaming(false);
    }
  }, [question, isStreaming, elderId, queryClient]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAsk();
  };

  // Focus input after answer is done
  useEffect(() => {
    if (isDone && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 400);
    }
  }, [isDone]);

  const hasCurrent = !!currentAskedQ;
  const pastHistory = history?.filter(
    (h) => !currentAskedQ || h.question !== currentAskedQ,
  ) ?? [];

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background pb-28">
        <div className="max-w-2xl mx-auto px-6 md:px-8">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="pt-14 pb-10"
          >
            <Link
              href={elder?.isMemorial ? `/grief/${elderId}` : `/portrait/${elderId}`}
              className="link-back block mb-8"
            >
              ← {elder?.isMemorial ? elder.name : "Portrait"}
            </Link>

            {elder && (
              <div className="space-y-3">
                <p className="label-overline">Ask anything</p>
                <h1
                  className="font-serif text-foreground"
                  style={{ fontSize: "48px", lineHeight: 1.0, fontWeight: 400 }}
                >
                  {elder.name}
                </h1>
                <p className="font-sans text-muted-foreground" style={{ fontSize: "13px", lineHeight: 1.6 }}>
                  Answers drawn only from their recorded wisdom portrait
                </p>
              </div>
            )}
          </motion.div>

          {/* Question input */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mb-16"
          >
            <div
              className="flex gap-4 items-end pb-3"
              style={{ borderBottom: "1px solid #D4C8B8" }}
            >
              <input
                ref={inputRef}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={elder ? `Ask ${elder.name} something...` : "Your question..."}
                className="flex-1 bg-transparent border-0 focus:outline-none font-sans text-foreground placeholder:text-muted-foreground"
                style={{ fontSize: "17px", lineHeight: 1.6 }}
                autoFocus
                disabled={isStreaming}
              />
              <button
                className="btn-primary shrink-0"
                style={{ padding: "10px 20px" }}
                onClick={handleAsk}
                disabled={!question.trim() || isStreaming}
              >
                {isStreaming ? "..." : "Ask"}
              </button>
            </div>
          </motion.div>

          {/* Streaming answer — text appears as OpenAI generates it */}
          <AnimatePresence>
            {hasCurrent && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="mb-16 pb-16 border-b border-border"
              >
                <p
                  className="font-sans text-muted-foreground mb-8"
                  style={{ fontSize: "12px", letterSpacing: "0.16em", textTransform: "uppercase" }}
                >
                  {currentAskedQ}
                </p>

                {/* Waiting for first token */}
                {!streamingText && !isDone && (
                  <motion.p
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                    className="font-serif italic text-secondary-foreground"
                    style={{ fontSize: "22px", fontWeight: 300 }}
                  >
                    {elder?.name ?? ""}...
                  </motion.p>
                )}

                {streamingText && (
                  <StreamingAnswer
                    text={streamingText}
                    isDone={isDone}
                    sourceQuotes={streamingMeta?.sourceQuotes ?? []}
                    hadFallback={streamingMeta?.hadFallback ?? false}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Past history */}
          {pastHistory.length > 0 && (
            <div className="space-y-14">
              {[...pastHistory].reverse().map((log, i) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.5 }}
                  className="pb-14 border-b border-border last:border-0"
                >
                  <p
                    className="font-sans text-muted-foreground mb-6"
                    style={{ fontSize: "12px", letterSpacing: "0.16em", textTransform: "uppercase" }}
                  >
                    {log.question}
                  </p>
                  <p className="font-sans text-foreground mb-8" style={{ fontSize: "18px", lineHeight: 1.8 }}>
                    {log.answer}
                  </p>
                  {log.sourceQuotes && log.sourceQuotes.length > 0 && (
                    <blockquote className="source-quote">
                      "{log.sourceQuotes[0]}"
                    </blockquote>
                  )}
                </motion.div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!hasCurrent && pastHistory.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="text-center py-12"
            >
              <p className="font-serif italic text-secondary-foreground" style={{ fontSize: "20px", fontWeight: 300 }}>
                {elder ? `What would you ask ${elder.name} if you could?` : "Ask anything."}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
