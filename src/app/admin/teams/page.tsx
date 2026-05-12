"use client";

import { useState, useEffect } from "react";
import { getTeams, createTeam, addPlayer } from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Define a type for the team to match the DB schema
type Player = { name: string; role: string };
type Team = { id: number; name: string; players: Player[] };

export default function AdminTeams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [newTeamName, setNewTeamName] = useState("");
  const [newPlayer, setNewPlayer] = useState({ name: "", role: "", teamId: 0 });

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    const data = await getTeams();
    // Parse the players JSONB if necessary (Drizzle usually handles it, but just cast for TS)
    setTeams(data as Team[]);
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName) return;
    await createTeam(newTeamName);
    setNewTeamName("");
    loadTeams();
  };

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayer.name || !newPlayer.role || !newPlayer.teamId) return;
    await addPlayer(newPlayer.teamId, { name: newPlayer.name, role: newPlayer.role });
    setNewPlayer({ name: "", role: "", teamId: 0 });
    loadTeams();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold">Teams & Players</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle>Create Team</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTeam} className="flex gap-4 items-end">
              <div className="space-y-2 flex-1">
                <Label htmlFor="teamName">Team Name</Label>
                <Input
                  id="teamName"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="bg-zinc-800 border-zinc-700"
                  placeholder="e.g. Mumbai Indians"
                />
              </div>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                Add Team
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader>
            <CardTitle>Add Player</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddPlayer} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="teamSelect">Select Team</Label>
                <select
                  id="teamSelect"
                  className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:outline-none"
                  value={newPlayer.teamId}
                  onChange={(e) => setNewPlayer({ ...newPlayer, teamId: Number(e.target.value) })}
                >
                  <option value={0}>-- Select Team --</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-4">
                <div className="space-y-2 flex-1">
                  <Label htmlFor="playerName">Player Name</Label>
                  <Input
                    id="playerName"
                    value={newPlayer.name}
                    onChange={(e) => setNewPlayer({ ...newPlayer, name: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                    placeholder="e.g. Virat Kohli"
                  />
                </div>
                <div className="space-y-2 flex-1">
                  <Label htmlFor="playerRole">Role</Label>
                  <Input
                    id="playerRole"
                    value={newPlayer.role}
                    onChange={(e) => setNewPlayer({ ...newPlayer, role: e.target.value })}
                    className="bg-zinc-800 border-zinc-700"
                    placeholder="Batsman, Bowler..."
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                Add Player
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 space-y-4">
        <h3 className="text-xl font-semibold">All Teams</h3>
        {teams.length === 0 && <p className="text-zinc-500">No teams created yet.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {teams.map((team) => (
            <Card key={team.id} className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle>{team.name}</CardTitle>
              </CardHeader>
              <CardContent>
                {team.players.length === 0 ? (
                  <p className="text-sm text-zinc-500 italic">No players in this team.</p>
                ) : (
                  <ul className="space-y-2">
                    {team.players.map((p, idx) => (
                      <li key={idx} className="flex justify-between items-center text-sm p-2 bg-zinc-800 rounded">
                        <span className="font-medium text-zinc-200">{p.name}</span>
                        <span className="text-zinc-400 text-xs">{p.role}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
