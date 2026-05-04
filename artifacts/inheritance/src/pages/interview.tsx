import { useRoute, useLocation } from "wouter";
import {
  useGetElder,
  useGetInterviewSessions,
  useStartInterview,
  useCompleteInterview,
  getGetPortraitQueryKey,
  getGetPortraitChaptersQueryKey,
  getListEldersQueryKey,
  getGetInterviewSessionsQueryKey,
  getGetDailyMemoryQueryKey,
} from "@workspace/api-client-react";
import { PageTransition } from "@/components/page-transition";
import { useState, useRef, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

function MicIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? "#C4956A" : "currentColor"}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  );
}

export default function InterviewPage() {
  const [, params] = useRoute("/interview/:elderId");
  const elderId = params?.elderId ?? "";
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [response, setResponse] = useState("");
  const [isCompleting, setIsCompleting] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);
  const [followUpLabel, setFollowUpLabel] = useState(false);

  // Real-time streaming state for questions
  const [isRespondStreaming, setIsRespondStreaming] = useState(false);
  const [streamingQuestion, setStreamingQuestion] = useState("");
  const [isFollowUpStreaming, setIsFollowUpStreaming] = useState(false);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: elder } = useGetElder(elderId, { query: { enabled: !!elderId } as any });
  const { data: sessions } = useGetInterviewSessions(elderId, { query: { enabled: !!elderId } as any });
  const startMutation = useStartInterview();
  const completeMutation = useCompleteInterview();

  // Guard: memorial elders cannot be interviewed
  useEffect(() => {
    if (elder?.isMemorial) {
      setLocation(`/grief/${elderId}`);
    }
  }, [elder, elderId, setLocation]);

  useEffect(() => {
    if (sessions && sessions.length > 0) {
      const active = sessions.find((s) => s.status === "in_progress");
      if (active && active.currentQuestion) {
        setSessionId(active.id);
        setCurrentQuestion(active.currentQuestion);
        setQuestionCount(active.questionCount ?? 0);
      }
    }
  }, [sessions]);

  useEffect(() => {
    if (textareaRef.current && currentQuestion && !isRespondStreaming) {
      setTimeout(() => textareaRef.current?.focus(), 900);
    }
  }, [currentQuestion, isRespondStreaming]);

  const handleStart = async () => {
    try {
      const session = await startMutation.mutateAsync({ data: { elderId } });
      setSessionId(session.id);
      setCurrentQuestion(session.currentQuestion ?? null);
      setQuestionCount(1);
    } catch {
      toast({ variant: "destructive", title: "Could not start session" });
    }
  };

  // Real-time streaming respond — follow-up questions appear word-by-word
  const handleRespond = useCallback(async () => {
    if (!sessionId || !response.trim() || isRespondStreaming) return;
    const savedResponse = response.trim();
    setResponse("");
    setIsRespondStreaming(true);
    setStreamingQuestion("");
    setIsFollowUpStreaming(false);

    try {
      const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, "");
      const res = await fetch(`${baseUrl}/api/interview/respond/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ sessionId, responseText: savedResponse }),
      });

      if (!res.ok) {
        toast({ variant: "destructive", title: "Failed to save response" });
        setIsRespondStreaming(false);
        return;
      }

      // Non-streaming fallback
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("text/event-stream")) {
        const data = await res.json();
        setQuestionKey((k) => k + 1);
        setFollowUpLabel(!!data.followUp);
        if (data.nextQuestion) {
          setCurrentQuestion(data.nextQuestion);
          setQuestionCount(data.questionCount ?? questionCount + 1);
        } else {
          setCurrentQuestion(null);
        }
        setIsRespondStreaming(false);
        return;
      }

      if (!res.body) {
        toast({ variant: "destructive", title: "Stream unavailable" });
        setIsRespondStreaming(false);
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
            if (data.type === "token") {
              // Follow-up question streaming in word-by-word
              setIsFollowUpStreaming(true);
              setStreamingQuestion((prev) => prev + data.token);
            } else if (data.type === "base_question") {
              // Base question arrives instantly
              setStreamingQuestion(data.question);
            } else if (data.type === "done") {
              // Transition streaming question → displayed question
              setQuestionKey((k) => k + 1);
              setFollowUpLabel(data.isFollowUp ?? false);
              if (data.nextQuestion) {
                setCurrentQuestion(data.nextQuestion);
                setQuestionCount(data.questionCount ?? questionCount + 1);
              } else {
                setCurrentQuestion(null);
              }
              setStreamingQuestion("");
              setIsFollowUpStreaming(false);
            }
          } catch {
            // skip malformed SSE line
          }
        }
      }
    } catch {
      toast({ variant: "destructive", title: "Failed to save response" });
    } finally {
      setIsRespondStreaming(false);
    }
  }, [sessionId, response, isRespondStreaming, questionCount, toast]);

  const handleComplete = async () => {
    if (!sessionId) return;
    setIsCompleting(true);
    try {
      const result = await completeMutation.mutateAsync({ data: { sessionId } });
      // Invalidate all portrait/elder queries so portrait page loads fresh data immediately
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetPortraitQueryKey(elderId) }),
        queryClient.invalidateQueries({ queryKey: getGetPortraitChaptersQueryKey(elderId) }),
        queryClient.invalidateQueries({ queryKey: getGetInterviewSessionsQueryKey(elderId) }),
        queryClient.invalidateQueries({ queryKey: getListEldersQueryKey() }),
        queryClient.invalidateQueries({ queryKey: getGetDailyMemoryQueryKey() }),
      ]);
      toast({
        title: "Portrait being built",
        description: `${result.chapterCount} wisdom chapter${result.chapterCount !== 1 ? "s" : ""} captured.`,
      });
      setLocation(`/portrait/${elderId}`);
    } catch {
      toast({ variant: "destructive", title: "Failed to complete interview" });
    } finally {
      setIsCompleting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleRespond();
    }
  };

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 1000) return;
        setIsTranscribing(true);
        try {
          const formData = new FormData();
          formData.append(
            "audio",
            blob,
            `recording.${mimeType.includes("webm") ? "webm" : "mp4"}`,
          );
          const res = await fetch(
            `${import.meta.env.BASE_URL.replace(/\/$/, "")}/api/interview/transcribe`,
            { method: "POST", body: formData, credentials: "include" },
          );
          if (res.ok) {
            const { text } = await res.json();
            if (text) setResponse((prev) => (prev ? prev + " " + text : text));
          }
        } catch {
          toast({
            variant: "destructive",
            title: "Transcription failed",
            description: "Please type your answer instead.",
          });
        } finally {
          setIsTranscribing(false);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      toast({ variant: "destructive", title: "Microphone access denied" });
    }
  }, [toast]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
      setIsRecording(false);
    }
  }, [isRecording]);

  if (!elder) {
    return (
      <div className="min-h-[100dvh] bg-background flex items-center justify-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="font-serif text-xl italic text-muted-foreground"
        >
          Loading...
        </motion.p>
      </div>
    );
  }

  const hasActiveSession = !!sessionId;
  const displayQuestion = isRespondStreaming ? streamingQuestion : currentQuestion;
  const showStreamingCursor = isRespondStreaming && isFollowUpStreaming && !!streamingQuestion;

  return (
    <PageTransition>
      <div className="min-h-[100dvh] bg-background flex flex-col">

        {/* Minimal header */}
        <div
          className="flex items-center justify-between px-6 md:px-10 py-5"
          style={{ borderBottom: "1px solid #D4C8B8" }}
        >
          <button
            onClick={() => setLocation(`/elder/${elderId}`)}
            className="link-back"
          >
            ← {elder.name}
          </button>

          {hasActiveSession && (
            <span className="font-serif italic text-muted-foreground" style={{ fontSize: "14px" }}>
              {questionCount > 0 ? `Question ${questionCount}` : "In progress"}
            </span>
          )}

          {hasActiveSession ? (
            <button
              className="link-back"
              onClick={handleComplete}
              disabled={isCompleting || isRespondStreaming}
            >
              {isCompleting ? "Building portrait..." : "Finish & Build Portrait"}
            </button>
          ) : (
            <div />
          )}
        </div>

        {/* Main */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 max-w-2xl mx-auto w-full">

          {!hasActiveSession ? (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-center space-y-10"
            >
              <div className="space-y-6">
                <p className="label-overline">Wisdom Interview</p>
                <h1 className="font-serif text-foreground" style={{ fontSize: "48px", lineHeight: 1.1, fontWeight: 400 }}>
                  An interview with<br />{elder.name}
                </h1>
                <div className="amber-divider max-w-[80px] mx-auto" />
                <p className="font-sans text-secondary-foreground max-w-sm mx-auto" style={{ fontSize: "16px", lineHeight: 1.75 }}>
                  A guided conversation to unlock wisdom that doesn't come out in ordinary talk. Take your time. There are no right answers. Only honest ones.
                </p>
                <p className="font-sans text-muted-foreground max-w-sm mx-auto" style={{ fontSize: "14px", lineHeight: 1.7 }}>
                  You can type answers or use the microphone to speak.
                </p>
              </div>
              <button
                className="btn-primary"
                onClick={handleStart}
                disabled={startMutation.isPending}
              >
                {startMutation.isPending ? "Beginning..." : "Begin"}
              </button>
            </motion.div>

          ) : displayQuestion || isRespondStreaming ? (
            <div className="w-full space-y-12">

              {/* Question — streams in token-by-token for AI follow-ups, pops in for base questions */}
              <div>
                {isRespondStreaming && isFollowUpStreaming && (
                  <p className="label-overline mb-4" style={{ color: "#C4956A" }}>
                    Follow-up · Generating
                  </p>
                )}

                {isRespondStreaming && !streamingQuestion ? (
                  // Waiting for first token
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <p
                      className="font-serif text-secondary-foreground"
                      style={{ fontSize: "36px", lineHeight: 1.35, fontWeight: 400 }}
                    >
                      ...
                    </p>
                  </motion.div>
                ) : isRespondStreaming && streamingQuestion ? (
                  // Streaming question text
                  <p
                    className="font-serif text-foreground"
                    style={{ fontSize: "36px", lineHeight: 1.35, fontWeight: 400 }}
                  >
                    {streamingQuestion}
                    {showStreamingCursor && (
                      <motion.span
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{ duration: 0.7, repeat: Infinity }}
                        style={{ color: "#C4956A", display: "inline-block", marginLeft: "2px" }}
                      >
                        ▌
                      </motion.span>
                    )}
                  </p>
                ) : (
                  // Normal question display with animation
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={questionKey}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -16 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                      {followUpLabel && (
                        <p className="label-overline mb-4" style={{ color: "#C4956A" }}>
                          Follow-up · AI-generated
                        </p>
                      )}
                      <p
                        className="font-serif text-foreground"
                        style={{ fontSize: "36px", lineHeight: 1.35, fontWeight: 400 }}
                      >
                        {currentQuestion}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: isRespondStreaming ? 0.4 : 1 }}
                transition={{ delay: isRespondStreaming ? 0 : 0.5, duration: 0.5 }}
                className="space-y-6"
              >
                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      isTranscribing
                        ? "Transcribing..."
                        : isRecording
                          ? "Recording... speak now"
                          : isRespondStreaming
                            ? "Generating next question..."
                            : `${elder.name}'s answer...`
                    }
                    rows={5}
                    disabled={isTranscribing || isRespondStreaming}
                    className="w-full bg-transparent focus:outline-none resize-none font-sans text-foreground placeholder:text-muted-foreground pb-4 transition-colors"
                    style={{
                      border: "none",
                      borderBottom: "1px solid #D4C8B8",
                      fontSize: "16px",
                      lineHeight: 1.8,
                      opacity: isTranscribing || isRespondStreaming ? 0.5 : 1,
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderBottomColor = "#C4956A")}
                    onBlur={(e) => (e.currentTarget.style.borderBottomColor = "#D4C8B8")}
                  />
                  {isTranscribing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <motion.p
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="font-serif italic text-secondary-foreground"
                        style={{ fontSize: "15px" }}
                      >
                        Transcribing...
                      </motion.p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-4">
                    <span className="label-overline">⌘ Enter to continue</span>

                    <button
                      type="button"
                      onMouseDown={startRecording}
                      onMouseUp={stopRecording}
                      onTouchStart={startRecording}
                      onTouchEnd={stopRecording}
                      disabled={isTranscribing || isRespondStreaming}
                      title={isRecording ? "Release to transcribe" : "Hold to speak"}
                      className="flex items-center gap-2 transition-all duration-200"
                      style={{
                        color: isRecording ? "#C4956A" : "#ADA39A",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        background: isRecording ? "rgba(196,149,106,0.08)" : "transparent",
                        border: isRecording ? "1px solid rgba(196,149,106,0.3)" : "1px solid transparent",
                        cursor: isTranscribing || isRespondStreaming ? "not-allowed" : "pointer",
                      }}
                    >
                      <MicIcon active={isRecording} />
                      <span style={{ fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "Inter, sans-serif" }}>
                        {isRecording ? "Recording" : "Hold to speak"}
                      </span>
                    </button>
                  </div>

                  <button
                    className="btn-primary"
                    onClick={handleRespond}
                    disabled={!response.trim() || isRespondStreaming || isRecording || isTranscribing}
                  >
                    {isRespondStreaming ? "Saving..." : "Continue"}
                  </button>
                </div>
              </motion.div>
            </div>

          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center space-y-8"
            >
              <div className="space-y-5">
                <p className="label-overline">Session complete</p>
                <h2 className="font-serif text-foreground" style={{ fontSize: "40px", lineHeight: 1.15, fontWeight: 400 }}>
                  All questions answered.
                </h2>
                <p className="font-sans text-secondary-foreground max-w-sm mx-auto" style={{ fontSize: "16px", lineHeight: 1.75 }}>
                  Ready to build the wisdom portrait. AI will distill everything said into chapters that will last beyond a lifetime.
                </p>
              </div>
              <button
                className="btn-primary"
                onClick={handleComplete}
                disabled={isCompleting}
              >
                {isCompleting ? "Building portrait..." : "Generate Wisdom Portrait"}
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
