"use client";

import { useState, useEffect } from "react";
import { useWebSocket } from "@/lib/useWebSocket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { use } from "react"; // For unwraping params in Next 15

import { saveBroadcast, getActiveQuizzes, resolveBroadcast } from "@/app/admin/actions";
export default function AdminMatchPanel({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const matchId = resolvedParams.id;
  const { sendMessage, messages } = useWebSocket("/api/ws");

  const [messageContent, setMessageContent] = useState("");
  const [quizQuestion, setQuizQuestion] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);
  const [weight, setWeight] = useState(10);
  const [timer, setTimer] = useState(30);
  const [activeQuizzes, setActiveQuizzes] = useState<any[]>([]);
  const [resolvingQuizId, setResolvingQuizId] = useState<number | null>(null);
  const [resolutionWeights, setResolutionWeights] = useState<Record<string, number>>({});

  const fetchQuizzes = async () => {
    const quizzes = await getActiveQuizzes(Number(matchId));
    setActiveQuizzes(quizzes);
  };

  useEffect(() => {
    fetchQuizzes();
  }, [matchId]);

  const handleBroadcastMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageContent) return;

    await saveBroadcast(Number(matchId), "message", messageContent);

    const payload = {
      type: "broadcast_message",
      matchId: Number(matchId),
      content: messageContent,
      timestamp: Date.now(),
    };

    sendMessage(payload);
    toast.success("Message broadcasted live!");
    setMessageContent("");
  };

  const handleBroadcastQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizQuestion) return;

    const filteredOptions = options.filter(o => o !== "");
    const correctAnswer = options[correctOptionIndex];

    const broadcastId = await saveBroadcast(Number(matchId), "quiz", quizQuestion, timer, weight, filteredOptions, correctAnswer);

    const payload = {
      type: "broadcast_quiz",
      matchId: Number(matchId),
      content: quizQuestion,
      options: filteredOptions,
      correctAnswer,
      weight,
      timer,
      timestamp: Date.now(),
      quizId: broadcastId.toString(),
    };

    sendMessage(payload);
    toast.success("Quiz broadcasted live!");
    setQuizQuestion("");
    setOptions(["", "", "", ""]);
    fetchQuizzes();
  };

  const handleResolveQuiz = async (quizId: number) => {
    await resolveBroadcast(quizId, resolutionWeights);
    toast.success("Quiz resolved and points awarded!");
    setResolvingQuizId(null);
    setResolutionWeights({});
    fetchQuizzes();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-red-500 flex items-center gap-2">
          <span className="animate-pulse w-3 h-3 bg-red-500 rounded-full inline-block"></span>
          Live Match Control
        </h2>
        <div className="text-zinc-400">Match ID: {matchId}</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Simple Message Broadcast */}
        <Card className="bg-zinc-900 border-zinc-800 text-zinc-100">
          <CardHeader>
            <CardTitle>Broadcast Message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleBroadcastMessage} className="space-y-4">
              <div className="space-y-2">
                <Label>Message Content</Label>
                <textarea
                  className="w-full min-h-[100px] rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100"
                  placeholder="e.g. Virat Kohli hits a boundary!"
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                ></textarea>
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">Send Live Message</Button>
            </form>
          </CardContent>
        </Card>

        {/* Quiz Broadcast */}
        <Card className="bg-zinc-900 border-zinc-800 text-zinc-100">
          <CardHeader>
            <CardTitle>Broadcast Live Quiz</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleBroadcastQuiz} className="space-y-4">
              <div className="space-y-2">
                <Label>Question</Label>
                <Input
                  className="bg-zinc-800 border-zinc-700 text-zinc-100"
                  placeholder="e.g. What will happen next ball?"
                  value={quizQuestion}
                  onChange={(e) => setQuizQuestion(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Options & Correct Answer</Label>
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctOption"
                      checked={correctOptionIndex === idx}
                      onChange={() => setCorrectOptionIndex(idx)}
                      className="mt-1"
                    />
                    <Input
                      className="bg-zinc-800 border-zinc-700 text-zinc-100"
                      placeholder={`Option ${idx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...options];
                        newOpts[idx] = e.target.value;
                        setOptions(newOpts);
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <div className="space-y-2 flex-1">
                  <Label>Weight (Points)</Label>
                  <Input
                    type="number"
                    className="bg-zinc-800 border-zinc-700 text-zinc-100"
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2 flex-1">
                  <Label>Timer (Seconds)</Label>
                  <Input
                    type="number"
                    className="bg-zinc-800 border-zinc-700 text-zinc-100"
                    value={timer}
                    onChange={(e) => setTimer(Number(e.target.value))}
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">Trigger Live Quiz</Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Live Feed History Preview */}
      <Card className="bg-zinc-900 border-zinc-800 text-zinc-100">
        <CardHeader>
          <CardTitle>Live Feed History (Preview)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {messages.length === 0 ? <p className="text-zinc-500">No events broadcasted yet.</p> : null}
            {messages.map((m, i) => (
              <div key={i} className="p-3 bg-zinc-800 rounded border border-zinc-700 flex flex-col">
                <span className="text-xs text-indigo-400 uppercase font-bold">{m.type}</span>
                <span className="text-zinc-200 mt-1">{m.content}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Quizzes to Resolve */}
      <Card className="bg-zinc-900 border-zinc-800 text-zinc-100 mt-6">
        <CardHeader>
          <CardTitle>Active Quizzes (Pending Resolution)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-80 overflow-y-auto">
            {activeQuizzes.filter(q => Object.keys(q.resolvedWeights || {}).length === 0).length === 0 ? (
              <p className="text-zinc-500">No active quizzes to resolve.</p>
            ) : null}
            {activeQuizzes.filter(q => Object.keys(q.resolvedWeights || {}).length === 0).map((quiz) => (
              <div key={quiz.id} className="p-4 bg-zinc-800 rounded border border-zinc-700 flex flex-col gap-3">
                <span className="text-zinc-200 font-medium">{quiz.content}</span>
                {resolvingQuizId === quiz.id ? (
                  <div className="space-y-3 mt-2">
                    <p className="text-sm text-zinc-400">Assign points based on the captain's actual decision:</p>
                    {(quiz.options as string[]).map((opt) => (
                      <div key={opt} className="flex items-center gap-4">
                        <Label className="w-1/3">{opt}</Label>
                        <Input
                          type="number"
                          placeholder="Points (e.g. 100)"
                          className="bg-zinc-700 border-zinc-600 text-zinc-100"
                          value={resolutionWeights[opt] || ""}
                          onChange={(e) => setResolutionWeights(prev => ({ ...prev, [opt]: Number(e.target.value) }))}
                        />
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Button onClick={() => handleResolveQuiz(quiz.id)} className="bg-green-600 hover:bg-green-700">Submit Resolution</Button>
                      <Button variant="outline" onClick={() => setResolvingQuizId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <Button onClick={() => setResolvingQuizId(quiz.id)} className="w-fit bg-yellow-600 hover:bg-yellow-700">Resolve Now</Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
