import { getStats, getMatches } from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function AdminDashboard() {
  const stats = await getStats();
  const matchesList = await getMatches();
  
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-400 text-sm">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-zinc-100">{stats.users}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-400 text-sm">Matches</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-zinc-100">{stats.matches}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-zinc-400 text-sm">Teams</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-zinc-100">{stats.teams}</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-4">Matches Control</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {matchesList.map((m) => (
            <Card key={m.id} className="bg-zinc-900 border-zinc-800 flex flex-col justify-between">
              <CardHeader>
                <CardTitle className="text-zinc-100">{m.title}</CardTitle>
                <p className="text-sm text-zinc-400">
                  {new Date(m.startTime).toLocaleString()}
                </p>
                <div className={`mt-2 inline-block px-2 py-1 text-xs rounded-full uppercase tracking-wider font-semibold 
                  ${m.status === 'live' ? 'bg-green-900 text-green-300' : 
                    m.status === 'completed' ? 'bg-zinc-700 text-zinc-300' : 'bg-blue-900 text-blue-300'}`}>
                  {m.status}
                </div>
              </CardHeader>
              <CardContent className="mt-auto">
                <Link href={`/admin/match/${m.id}`}>
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-700">Open Control Panel</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
          {matchesList.length === 0 && (
            <p className="text-zinc-500 italic">No matches found. Create one in the Schedule tab.</p>
          )}
        </div>
      </div>
    </div>
  );
}
