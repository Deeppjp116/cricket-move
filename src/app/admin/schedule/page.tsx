"use client";

import { useState, useEffect } from "react";
import { getMatches, createMatch, updateMatchStatus } from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Match = { id: number; title: string; startTime: Date; status: string };

export default function AdminSchedule() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    const data = await getMatches();
    setMatches(data as Match[]);
  };

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time) return;
    
    const dateTimeString = `${date}T${time}`;
    const startTime = new Date(dateTimeString);
    
    await createMatch(title, startTime);
    setTitle("");
    setDate("");
    setTime("");
    loadMatches();
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    await updateMatchStatus(id, status);
    loadMatches();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Match Schedule</h2>

      <Card className="bg-zinc-900 border-zinc-800 max-w-xl">
        <CardHeader>
          <CardTitle>Schedule a New Match</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreateMatch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Match Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
                placeholder="e.g. India vs Australia - Final"
              />
            </div>
            <div className="flex gap-4">
              <div className="space-y-2 flex-1">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-zinc-800 border-zinc-700 block w-full"
                  style={{ colorScheme: 'dark' }}
                />
              </div>
              <div className="space-y-2 flex-1">
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-zinc-800 border-zinc-700 block w-full"
                  style={{ colorScheme: 'dark' }}
                />
              </div>
            </div>
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
              Create Match
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-8 space-y-4">
        <h3 className="text-xl font-semibold">Scheduled Matches</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                <th className="p-3 rounded-tl-lg">Title</th>
                <th className="p-3">Start Time</th>
                <th className="p-3">Status</th>
                <th className="p-3 rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {matches.map((m) => (
                <tr key={m.id} className="hover:bg-zinc-800/50">
                  <td className="p-3 font-medium text-zinc-100">{m.title}</td>
                  <td className="p-3 text-zinc-300">{new Date(m.startTime).toLocaleString()}</td>
                  <td className="p-3">
                    <span className={`inline-block px-2 py-1 text-xs rounded-full uppercase tracking-wider font-semibold 
                      ${m.status === 'live' ? 'bg-green-900 text-green-300' : 
                        m.status === 'completed' ? 'bg-zinc-700 text-zinc-300' : 'bg-blue-900 text-blue-300'}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <select 
                      className="rounded border border-zinc-700 bg-zinc-800 px-2 py-1 text-sm focus:outline-none"
                      value={m.status}
                      onChange={(e) => handleUpdateStatus(m.id, e.target.value)}
                    >
                      <option value="scheduled">Scheduled</option>
                      <option value="live">Live</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
              {matches.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-zinc-500">No matches found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
