"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BrainCircuit,
  Loader2,
  Mic,
  MicOff,
  MessageSquareCode,
  Volume2,
  VolumeX,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useSpeech } from "@/hooks/use-speech";
import type {
  InterviewEvaluationResult,
  InterviewQuestionPayload,
} from "@/lib/ai/types";
import type { StudentProfile } from "@/types";
import {
  getSessionStats,
  saveInterviewSession,
} from "@/lib/ai-coach-storage";

const QUESTIONS_PER_SESSION = 3;

interface MockInterviewSimulatorProps {
  profile: StudentProfile | null;
  targetRole?: string;
  compact?: boolean;
}

export default function MockInterviewSimulator({
  profile,
  targetRole = "Fullstack Engineer Intern",
  compact = false,
}: MockInterviewSimulatorProps) {
  const [questions, setQuestions] = useState<string[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] =
    useState<InterviewQuestionPayload | null>(null);
  const [previousQuestions, setPreviousQuestions] = useState<string[]>([]);
  const [evaluation, setEvaluation] =
    useState<InterviewEvaluationResult | null>(null);
  const [sessionEvaluations, setSessionEvaluations] = useState<
    InterviewEvaluationResult[]
  >([]);
  const [manualTranscript, setManualTranscript] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({ count: 0, averagePerformance: 0 });

  const {
    speak,
    stopSpeaking,
    startListening,
    stopListening,
    clearTranscript,
    isListening,
    isSpeaking,
    transcript: voiceTranscript,
    speechSupported,
  } = useSpeech();

  const answerText = manualTranscript || voiceTranscript;

  const refreshStats = useCallback(() => {
    setStats(getSessionStats());
  }, []);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  const fetchSuggestedQuestions = useCallback(async () => {
    setLoadingQuestions(true);
    try {
      const res = await fetch("/api/ai/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "questions",
          profile,
          targetRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load questions");
      setQuestions(data.interviewQuestions ?? []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load questions"
      );
    } finally {
      setLoadingQuestions(false);
    }
  }, [profile, targetRole]);

  useEffect(() => {
    if (!compact) fetchSuggestedQuestions();
  }, [compact, fetchSuggestedQuestions]);

  const loadQuestion = useCallback(
    async (index: number, prev: string[]) => {
      setIsLoading(true);
      setEvaluation(null);
      clearTranscript();
      setManualTranscript("");
      try {
        const res = await fetch("/api/ai/interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "question",
            profile,
            targetRole,
            questionIndex: index,
            previousQuestions: prev,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to get question");
        const payload = data as InterviewQuestionPayload;
        setCurrentQuestion(payload);
        speak(payload.question);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Question failed"
        );
      } finally {
        setIsLoading(false);
      }
    },
    [profile, targetRole, speak, clearTranscript]
  );

  const startSession = useCallback(async () => {
    setSessionActive(true);
    setQuestionIndex(0);
    setPreviousQuestions([]);
    setSessionEvaluations([]);
    setEvaluation(null);
    await loadQuestion(0, []);
  }, [loadQuestion]);

  const submitAnswer = useCallback(async () => {
    const answer = answerText.trim();
    if (!currentQuestion?.question) return;
    if (!answer) {
      toast.error("Record or type your answer first.");
      return;
    }

    stopListening();
    setIsLoading(true);
    try {
      const res = await fetch("/api/ai/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluate",
          profile,
          targetRole,
          question: currentQuestion.question,
          transcript: answer,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Evaluation failed");

      const evalResult = data as InterviewEvaluationResult;
      setEvaluation(evalResult);
      setSessionEvaluations((prev) => [...prev, evalResult]);
      toast.success(`Score: ${evalResult.overallScore}%`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Evaluation failed"
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    answerText,
    currentQuestion,
    profile,
    targetRole,
    stopListening,
  ]);

  const finishOrAdvance = useCallback(async () => {
    if (!currentQuestion || !evaluation) return;

    const asked = currentQuestion.question;
    const allEvals = [...sessionEvaluations];
    const nextIndex = questionIndex + 1;
    const nextPrevious = [...previousQuestions, asked];

    if (nextIndex >= QUESTIONS_PER_SESSION) {
      const avg = Math.round(
        allEvals.reduce((s, e) => s + e.overallScore, 0) / allEvals.length
      );
      saveInterviewSession({
        id: crypto.randomUUID(),
        completedAt: new Date().toISOString(),
        questionsCount: QUESTIONS_PER_SESSION,
        averageScore: avg,
        evaluations: allEvals,
      });
      refreshStats();
      setSessionActive(false);
      setCurrentQuestion(null);
      setEvaluation(null);
      setQuestionIndex(0);
      setPreviousQuestions([]);
      toast.success(`Session complete! Average: ${avg}%`);
      fetchSuggestedQuestions();
      return;
    }

    setQuestionIndex(nextIndex);
    setPreviousQuestions(nextPrevious);
    await loadQuestion(nextIndex, nextPrevious);
  }, [
    currentQuestion,
    evaluation,
    sessionEvaluations,
    questionIndex,
    previousQuestions,
    loadQuestion,
    refreshStats,
    fetchSuggestedQuestions,
  ]);

  if (compact) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-widest opacity-60 uppercase text-white">
          Session History
        </p>
        <p className="text-sm font-medium text-white">
          {stats.count} Mock Interview{stats.count !== 1 ? "s" : ""} Completed
        </p>
        <p className="text-sm font-medium text-white">
          Average Performance:{" "}
          {stats.count ? `${stats.averagePerformance}%` : "—"}
        </p>
      </div>
    );
  }

  return (
    <Card className="glass-card border-white/5 overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-3">
        <div className="p-8 bg-primary flex flex-col justify-between text-white space-y-8">
          <div>
            <MessageSquareCode size={48} className="mb-6" />
            <h3 className="text-3xl font-bold font-heading leading-tight">
              AI Interview Simulator
            </h3>
            <p className="text-white/80 mt-4">
              Voice-enabled practice: the AI reads questions aloud and scores
              your transcribed answers for clarity and technical accuracy.
            </p>
          </div>
          <MockInterviewSimulator profile={profile} compact />
          {!speechSupported && (
            <p className="text-xs text-white/70">
              Use Chrome or Edge for voice. You can still type answers below.
            </p>
          )}
        </div>

        <div className="md:col-span-2 p-8 space-y-6">
          {!sessionActive ? (
            <>
              <h4 className="text-xl font-bold">Latest AI Questions for You</h4>
              {loadingQuestions ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="animate-spin text-primary" />
                </div>
              ) : (
                <div className="space-y-4">
                  {(questions.length
                    ? questions
                    : ["Start a session to generate personalized questions."]
                  ).map((q, i) => (
                    <div
                      key={`${i}-${q.slice(0, 24)}`}
                      className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5"
                    >
                      <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center font-bold text-xs shrink-0">
                        0{i + 1}
                      </div>
                      <p className="text-sm font-medium leading-relaxed">{q}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-4">
                <Button
                  className="flex-1 bg-primary text-white rounded-xl h-12 font-bold"
                  onClick={startSession}
                  disabled={isLoading}
                >
                  <BrainCircuit className="mr-2 w-5 h-5" /> New Session
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-white/10 rounded-xl h-12 font-bold"
                  onClick={fetchSuggestedQuestions}
                  disabled={loadingQuestions}
                >
                  Refresh Questions
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <Badge variant="secondary" className="rounded-lg">
                  Question {questionIndex + 1} / {QUESTIONS_PER_SESSION}
                </Badge>
                {currentQuestion?.category && (
                  <Badge className="rounded-lg capitalize">
                    {currentQuestion.category}
                  </Badge>
                )}
              </div>

              {isLoading && !currentQuestion ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : currentQuestion ? (
                <>
                  <div className="p-6 rounded-2xl bg-white/5 border border-primary/20">
                    <p className="text-lg font-medium leading-relaxed">
                      {currentQuestion.question}
                    </p>
                    {currentQuestion.followUpHint && (
                      <p className="text-xs text-muted-foreground mt-3">
                        Tip: {currentQuestion.followUpHint}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speak(currentQuestion.question)}
                      disabled={isSpeaking}
                    >
                      <Volume2 size={16} className="mr-1" /> Replay question
                    </Button>
                    <Button variant="outline" size="sm" onClick={stopSpeaking}>
                      <VolumeX size={16} className="mr-1" /> Stop audio
                    </Button>
                    {speechSupported && (
                      <Button
                        variant={isListening ? "destructive" : "default"}
                        size="sm"
                        onClick={isListening ? stopListening : startListening}
                      >
                        {isListening ? (
                          <>
                            <MicOff size={16} className="mr-1" /> Stop mic
                          </>
                        ) : (
                          <>
                            <Mic size={16} className="mr-1" /> Record answer
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-muted-foreground">
                      Your answer (voice transcript or type)
                    </label>
                    <Textarea
                      value={answerText}
                      onChange={(e) => {
                        if (isListening) stopListening();
                        setManualTranscript(e.target.value);
                      }}
                      placeholder="Speak or type your answer..."
                      className="min-h-[100px] bg-white/5 border-white/10 rounded-xl"
                    />
                  </div>

                  {evaluation && <EvaluationPanel evaluation={evaluation} />}

                  <div className="flex gap-3">
                    {!evaluation ? (
                      <Button
                        className="flex-1 bg-primary rounded-xl h-12 font-bold"
                        onClick={submitAnswer}
                        disabled={isLoading || !answerText.trim()}
                      >
                        {isLoading && (
                          <Loader2 className="animate-spin mr-2 w-4 h-4" />
                        )}
                        Submit for AI evaluation
                      </Button>
                    ) : (
                      <Button
                        className="flex-1 bg-primary rounded-xl h-12 font-bold"
                        onClick={finishOrAdvance}
                      >
                        {questionIndex + 1 >= QUESTIONS_PER_SESSION
                          ? "Finish session"
                          : "Next question"}
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => {
                        stopListening();
                        stopSpeaking();
                        setSessionActive(false);
                        setCurrentQuestion(null);
                        setEvaluation(null);
                      }}
                    >
                      End
                    </Button>
                  </div>
                </>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function EvaluationPanel({
  evaluation,
}: {
  evaluation: InterviewEvaluationResult;
}) {
  return (
    <div className="space-y-4 p-6 rounded-2xl border border-success/20 bg-success/5">
      <p className="font-bold">AI Feedback</p>
      <p className="text-sm text-muted-foreground">{evaluation.feedback}</p>
      <div className="grid grid-cols-3 gap-4">
        <ScoreBar label="Clarity" value={evaluation.clarityScore} />
        <ScoreBar label="Technical" value={evaluation.technicalAccuracyScore} />
        <ScoreBar label="Overall" value={evaluation.overallScore} />
      </div>
      {evaluation.highlights.length > 0 && (
        <p className="text-sm">
          <span className="font-medium">Highlights: </span>
          {evaluation.highlights.join(" · ")}
        </p>
      )}
      {evaluation.improvements.length > 0 && (
        <ul className="text-sm list-disc pl-5 text-muted-foreground">
          {evaluation.improvements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span>{label}</span>
        <span className="font-bold">{value}%</span>
      </div>
      <Progress value={value} className="h-1.5" />
    </div>
  );
}
