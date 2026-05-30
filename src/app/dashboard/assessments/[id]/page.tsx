"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Timer, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Award,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppStore } from "@/store/use-app-store";
import { submitAssessmentResult } from "@/lib/firestore";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const MOCK_QUESTIONS = [
  {
    id: 1,
    question: "What is the primary purpose of the 'useEffect' hook in React?",
    options: [
      "To manage local state in a component",
      "To perform side effects in functional components",
      "To optimize rendering performance",
      "To create reusable UI components"
    ],
    correct: 1
  },
  {
    id: 2,
    question: "Which of the following is NOT a characteristic of a pure function?",
    options: [
      "It always returns the same output for the same input",
      "It has no side effects",
      "It depends on external state that might change",
      "It is predictable and easy to test"
    ],
    correct: 2
  },
  {
    id: 3,
    question: "In Next.js 15, what is the default behavior of components in the App Router?",
    options: [
      "They are Client Components",
      "They are Server Components",
      "They are Hybrid Components",
      "They are Static Components"
    ],
    correct: 1
  },
  {
    id: 4,
    question: "What does the 'zod' library primarily help with?",
    options: [
      "State management",
      "UI styling",
      "Schema validation and type inference",
      "API fetching"
    ],
    correct: 2
  }
];

export default function AssessmentQuiz() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAppStore();
  const queryClient = useQueryClient();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (timeLeft > 0 && !isFinished) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      handleFinish();
    }
  }, [timeLeft, isFinished]);

  const mutation = useMutation({
    mutationFn: (score: number) => 
      submitAssessmentResult(user?.id as string, id as string, score, "React"), // Mocking skill name for now
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student-profile", user?.id] });
    },
  });

  const handleFinish = () => {
    setIsFinished(true);
    let correctCount = 0;
    MOCK_QUESTIONS.forEach(q => {
      if (answers[q.id] === q.correct) correctCount++;
    });
    const score = Math.round((correctCount / MOCK_QUESTIONS.length) * 100);
    mutation.mutate(score);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isFinished) {
    let correctCount = 0;
    MOCK_QUESTIONS.forEach(q => {
      if (answers[q.id] === q.correct) correctCount++;
    });
    const score = (correctCount / MOCK_QUESTIONS.length) * 100;
    const passed = score >= 70;

    return (
      <div className="max-w-2xl mx-auto py-20 px-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-8"
        >
          <div className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center shadow-2xl ${passed ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
            {passed ? <Award size={48} /> : <AlertCircle size={48} />}
          </div>
          
          <div className="space-y-2">
            <h1 className="text-4xl font-bold font-heading">{passed ? 'Assessment Passed!' : 'Assessment Failed'}</h1>
            <p className="text-muted-foreground text-lg">You scored {score}% on the React Engineering test.</p>
          </div>

          <Card className="glass-card border-white/5 bg-white/2">
            <CardContent className="p-8 space-y-6">
              <div className="flex justify-between items-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
                <span>Verification Status</span>
                <span className={passed ? 'text-success' : 'text-danger'}>{passed ? 'VERIFIED' : 'NOT VERIFIED'}</span>
              </div>
              <Progress value={score} className={`h-3 ${passed ? 'bg-success/10' : 'bg-danger/10'}`} />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {passed 
                  ? "Congratulations! This skill has been added to your Skill Passport and your IRS has been updated." 
                  : "You need at least 70% to verify this skill. You can retake this assessment in 24 hours."}
              </p>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button variant="outline" className="flex-1 rounded-xl h-12" onClick={() => router.push('/dashboard/assessments')}>
              Back to Assessments
            </Button>
            <Button className="flex-1 bg-primary rounded-xl h-12" onClick={() => router.push('/dashboard')}>
              Go to Dashboard
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentQuestion = MOCK_QUESTIONS[currentStep];
  const progress = ((currentStep + 1) / MOCK_QUESTIONS.length) * 100;

  return (
    <div className="max-w-3xl mx-auto py-12 px-6 space-y-10">
      <div className="flex justify-between items-center bg-surface border border-white/5 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <h2 className="text-xl font-bold font-heading">React Engineering</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Question {currentStep + 1} of {MOCK_QUESTIONS.length}</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
          <Timer size={18} className={timeLeft < 60 ? 'text-danger animate-pulse' : 'text-primary'} />
          <span className={`font-mono font-bold ${timeLeft < 60 ? 'text-danger' : ''}`}>{formatTime(timeLeft)}</span>
        </div>
      </div>

      <Progress value={progress} className="h-1.5 bg-white/5" />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="glass-card border-white/5 p-8 md:p-12 space-y-10">
            <h3 className="text-2xl font-bold leading-tight">{currentQuestion.question}</h3>
            
            <div className="grid grid-cols-1 gap-4">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => setAnswers({ ...answers, [currentQuestion.id]: idx })}
                  className={`w-full text-left p-6 rounded-2xl border transition-all text-sm md:text-base font-medium flex justify-between items-center group ${
                    answers[currentQuestion.id] === idx 
                    ? 'bg-primary/10 border-primary text-white shadow-lg' 
                    : 'bg-white/2 border-white/5 hover:border-white/20 hover:bg-white/5 text-muted-foreground'
                  }`}
                >
                  {option}
                  {answers[currentQuestion.id] === idx && <CheckCircle2 size={20} className="text-primary" />}
                </button>
              ))}
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between items-center pt-6">
        <Button 
          variant="ghost" 
          disabled={currentStep === 0}
          onClick={() => setCurrentStep(prev => prev - 1)}
          className="rounded-xl h-12 px-6"
        >
          <ChevronLeft className="mr-2" size={18} /> Previous
        </Button>
        
        {currentStep === MOCK_QUESTIONS.length - 1 ? (
          <Button 
            className="bg-success hover:bg-success/90 text-white rounded-xl h-12 px-10 font-bold shadow-xl shadow-success/20"
            disabled={answers[currentQuestion.id] === undefined}
            onClick={handleFinish}
          >
            Submit Assessment <ArrowRight className="ml-2" size={18} />
          </Button>
        ) : (
          <Button 
            className="bg-primary hover:bg-primary/90 text-white rounded-xl h-12 px-10 font-bold shadow-xl shadow-primary/20"
            disabled={answers[currentQuestion.id] === undefined}
            onClick={() => setCurrentStep(prev => prev + 1)}
          >
            Next Question <ChevronRight className="ml-2" size={18} />
          </Button>
        )}
      </div>
    </div>
  );
}
