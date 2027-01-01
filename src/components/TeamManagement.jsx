
import { useEffect, useState } from "react";
import { initialTeams } from "../data/teams";
import PlayerRegistration from "./PlayerRegistration";

export default function TeamManagement() {
  const [selectedTeam, setSelectedTeam] = useState("warriors");

  const [players, setPlayers] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("nkv-players") || "{}"
      );
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("nkv-players", JSON.stringify(players));
  }, [players]);

  const team = initialTeams.find(t => t.id === selectedTeam);
  const teamPlayers = players[selectedTeam] || [];

  function addPlayer(player) {
    setPlayers(previous => ({
      ...previous,
      [selectedTeam]: [
        ...(previous[selectedTeam] || []),
        player,
      ],
    }));
  }

  function deletePlayer(playerId) {
    if (!window.confirm("Remove this player?")) return;

    setPlayers(previous => ({
      ...previous,
      [selectedTeam]: (
        previous[selectedTeam] || []
      ).filter(p => p.id !== playerId),
    }));
  }

  const totalPlayers = initialTeams.reduce(
    (total, t) => total + (players[t.id]?.length || 0),
    0
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <p className="text-xs font-bold tracking-widest text-yellow-500">
        TOURNAMENT ADMINISTRATION
      </p>

      <h2 className="mt-2 text-3xl font-black">
        Team Management
      </h2>

      <div className="mt-6 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-5">
        <p className="text-sm text-slate-300">
          Total registered players
        </p>
        <p className="mt-2 text-4xl font-black text-yellow-400">
          {totalPlayers}/55
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {initialTeams.map(t => (
          <button
            key={t.id}
            onClick={() => setSelectedTeam(t.id)}
            className={`rounded-lg px-4 py-3 text-sm font-bold ${
              selectedTeam === t.id
                ? "bg-yellow-500 text-slate-950"
                : "border border-white/10 bg-[#101d30] text-white"
            }`}
          >
            {t.name}
            <span className="ml-2">
              ({players[t.id]?.length || 0}/11)
            </span>
          </button>
        ))}
      </div>

      <PlayerRegistration
        team={team}
        players={teamPlayers}
        onAdd={addPlayer}
        onDelete={deletePlayer}
      />
    </section>
  );
}
