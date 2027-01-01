
import { useState } from "react";

export default function PlayerRegistration({ team, players, onAdd, onDelete }) {
  const [name, setName] = useState("");
  const [jersey, setJersey] = useState("");
  const [role, setRole] = useState("Batsman");

  function submitPlayer(e) {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter player name");
      return;
    }

    const number = Number(jersey);

    if (!Number.isInteger(number) || number < 1 || number > 99) {
      alert("Jersey number must be between 1 and 99");
      return;
    }

    if (players.some(p => p.jersey === number)) {
      alert("This jersey number is already registered");
      return;
    }

    if (players.length >= 11) {
      alert("Maximum 11 players allowed per team");
      return;
    }

    onAdd({
      id: crypto.randomUUID(),
      name: name.trim(),
      jersey: number,
      role,
    });

    setName("");
    setJersey("");
    setRole("Batsman");
  }

  return (
    <div className="mt-6 rounded-xl border border-white/10 bg-[#101d30] p-5">
      <h3 className="text-xl font-black">{team.name}</h3>

      <p className="mt-2 text-sm text-slate-400">
        Registered players: {players.length}/11
      </p>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700">
        <div
          className="h-full rounded-full bg-yellow-500"
          style={{ width: `${players.length / 11 * 100}%` }}
        />
      </div>

      <form onSubmit={submitPlayer} className="mt-6 grid gap-3 sm:grid-cols-2">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Player full name"
          className="rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
        />

        <input
          type="number"
          min="1"
          max="99"
          value={jersey}
          onChange={e => setJersey(e.target.value)}
          placeholder="Jersey number"
          className="rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
        />

        <select
          value={role}
          onChange={e => setRole(e.target.value)}
          className="rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
        >
          <option>Batsman</option>
          <option>Bowler</option>
          <option>All-rounder</option>
          <option>Wicketkeeper</option>
        </select>

        <button
          type="submit"
          disabled={players.length >= 11}
          className="rounded-lg bg-yellow-500 p-3 font-black text-slate-950 disabled:opacity-40"
        >
          + REGISTER PLAYER
        </button>
      </form>

      <div className="mt-6 space-y-2">
        <h4 className="font-bold">Player list</h4>

        {players.length === 0 && (
          <p className="text-sm text-slate-500">
            No players registered yet.
          </p>
        )}

        {players.map(player => (
          <div
            key={player.id}
            className="flex items-center justify-between rounded-lg bg-slate-900 p-3"
          >
            <div>
              <p className="font-bold">{player.name}</p>
              <p className="text-xs text-slate-400">
                Jersey #{player.jersey} · {player.role}
              </p>
            </div>

            <button
              onClick={() => onDelete(player.id)}
              className="text-sm font-bold text-red-400"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
