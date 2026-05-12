"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWebSocket } from "@/lib/useWebSocket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { saveUserAnswer } from "./actions";
import Link from "next/link";

type User = { id: number; email: string; nickname: string };
type Quiz = { quizId: string; content: string; options: string[]; timer: number; correctAnswer: string; weight: number };

export default function PlayArea() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const { messages, sendMessage } = useWebSocket("/api/ws");

  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");

  useEffect(() => {
    const cachedUser = localStorage.getItem("cric_user");
    if (!cachedUser) {
      router.push("/");
    } else {
      setUser(JSON.parse(cachedUser));
    }
  }, [router]);

  // Handle incoming WebSocket messages
  useEffect(() => {
    if (messages.length === 0) return;
    const latestMessage = messages[messages.length - 1];

    if (latestMessage.type === "broadcast_quiz") {
      setActiveQuiz(latestMessage as Quiz);
      setTimeLeft(latestMessage.timer);
      setSelectedOption("");
    }
  }, [messages]);

  // Timer logic for Quiz
  useEffect(() => {
    if (!activeQuiz || timeLeft <= 0) return;

    const timerId = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerId);
          handleQuizTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [activeQuiz, timeLeft]);

  const handleQuizTimeout = () => {
    toast.error("Time is up!");
    setActiveQuiz(null);
  };

  const submitAnswer = async () => {
    if (!activeQuiz || !user) return;
    
    const isCorrect = selectedOption === activeQuiz.correctAnswer;
    if (isCorrect) {
      toast.success(`Correct! You earned ${activeQuiz.weight} points!`);
    } else {
      toast.error(`Wrong! The correct answer was ${activeQuiz.correctAnswer}`);
    }

    // Call server action to save answer
    await saveUserAnswer(user.id, 0, activeQuiz.quizId, selectedOption, isCorrect, activeQuiz.weight);
    
    setActiveQuiz(null);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="bg-zinc-900 border-b border-zinc-800 p-4 flex justify-between items-center">
        <div>
          <h1 className="font-bold text-xl text-indigo-400">Live Match Area</h1>
          <p className="text-sm text-zinc-400">Playing as: <span className="text-white font-medium">{user.nickname}</span></p>
        </div>
        <Link href="/leaderboard">
          <Button variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800">
            Leaderboard
          </Button>
        </Link>
      </header>

      <main className="flex-1 p-4 md:p-8 max-w-4xl mx-auto w-full flex flex-col-reverse justify-start overflow-y-auto gap-4">
        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-zinc-500 italic">
            Waiting for live match updates...
          </div>
        )}

        {/* We reverse the mapping to show latest at bottom or top depending on preference. 
            flex-col-reverse makes items flow from bottom to top. */}
        {messages.map((m, idx) => {
          if (m.type === "broadcast_message") {
            return (
              <div key={idx} className="p-4 bg-zinc-900 border border-zinc-800 rounded-lg shadow-sm animate-in fade-in slide-in-from-bottom-2">
                <p className="text-zinc-200">{m.content}</p>
                <span className="text-xs text-zinc-500 mt-2 block">
                  {new Date(m.timestamp).toLocaleTimeString()}
                </span>
              </div>
            );
          }
          if (m.type === "broadcast_quiz") {
             return (
              <div key={idx} className="p-4 bg-indigo-950/30 border border-indigo-900/50 rounded-lg shadow-sm">
                <span className="text-xs text-indigo-400 uppercase font-bold mb-2 block">Quiz Ended</span>
                <p className="text-zinc-200">{m.content}</p>
              </div>
            );
          }
          return null;
        })}
      </main>

      {/* Active Quiz Modal/Overlay */}
      {activeQuiz && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-in fade-in">
          <Card className="w-full max-w-lg bg-zinc-900 border-indigo-500 border-2 shadow-2xl shadow-indigo-500/20">
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 bg-zinc-950 border-4 border-indigo-500 text-indigo-400 rounded-full flex items-center justify-center mx-auto text-2xl font-bold mb-4 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                {timeLeft}
              </div>
              <CardTitle className="text-2xl text-white">{activeQuiz.content}</CardTitle>
              <p className="text-indigo-400 text-sm font-medium">Points: {activeQuiz.weight}</p>
            </CardHeader>
            <CardContent className="space-y-3 mt-4">
              {activeQuiz.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedOption(opt)}
                  className={`w-full p-4 rounded-lg text-left transition-all border ${
                    selectedOption === opt 
                      ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg scale-[1.02]' 
                      : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:border-zinc-500'
                  }`}
                >
                  <span className="font-bold mr-3 opacity-50">{String.fromCharCode(65 + i)}.</span>
                  {opt}
                </button>
              ))}
              
              <Button 
                onClick={submitAnswer}
                disabled={!selectedOption}
                className="w-full mt-6 bg-red-600 hover:bg-red-700 text-white py-6 text-lg font-bold disabled:opacity-50"
              >
                Submit Answer
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
