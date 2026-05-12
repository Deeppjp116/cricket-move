import { getLeaderboard } from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function LeaderboardPage() {
  const leaders = await getLeaderboard();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center p-4 md:p-10">
      <div className="w-full max-w-3xl space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-indigo-400">Leaderboard</h1>
          <Link href="/play">
            <Button variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white hover:bg-zinc-800">
              Back to Game
            </Button>
          </Link>
        </div>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle>Top Predictors</CardTitle>
          </CardHeader>
          <CardContent>
            {leaders.length === 0 ? (
              <p className="text-zinc-500 text-center py-8">No correct answers submitted yet. Be the first!</p>
            ) : (
              <div className="space-y-3">
                {leaders.map((leader, index) => (
                  <div 
                    key={leader.id} 
                    className="flex items-center justify-between p-4 bg-zinc-800 rounded-lg border border-zinc-700 hover:border-indigo-500/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold
                        ${index === 0 ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500' : 
                          index === 1 ? 'bg-zinc-300/20 text-zinc-300 border border-zinc-400' : 
                          index === 2 ? 'bg-amber-700/20 text-amber-500 border border-amber-700' : 
                          'bg-zinc-900 text-zinc-500'}`}
                      >
                        {index + 1}
                      </div>
                      <span className="font-semibold text-lg">{leader.nickname}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-2xl font-bold text-indigo-400">{leader.correctAnswers * 10}</span>
                      <span className="text-xs text-zinc-500">Points ({leader.correctAnswers} correct answers)</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
