
import { useEffect, useState } from "react";
import { initialTeams } from "../data/teams";
import { ShieldCheck, Users, Trophy } from "lucide-react";

function getSavedMatches() {
  try {
    return JSON.parse(localStorage.getItem("nkv-matches") || "[]");
  } catch {
    return [];
  }
}

function getSavedPlayers() {
  try {
    return JSON.parse(localStorage.getItem("nkv-players") || "{}");
  } catch {
    return {};
  }
}

function getSavedSetups() {
  try {
    return JSON.parse(localStorage.getItem("nkv-match-setup") || "{}");
  } catch {
    return {};
  }
}

function emptySide() {
  return {
    playerIds: [],
    captainId: "",
    wicketkeeperId: "",
  };
}

function emptySetup() {
  return {
    team1: emptySide(),
    team2: emptySide(),
    strikerId: "",
    nonStrikerId: "",
    openingBowlerId: "",
    started: false,
  };
}

function TeamXI({ team, players, side, data, onChange }) {
  const selectedPlayers = players.filter(
    player => data.playerIds.includes(player.id)
  );

  function togglePlayer(id) {
    const exists = data.playerIds.includes(id);

    if (!exists && data.playerIds.length >= 11) {
      alert("Maximum 11 players allowed in the playing XI.");
      return;
    }

    const nextIds = exists
      ? data.playerIds.filter(playerId => playerId !== id)
      : [...data.playerIds, id];

    onChange({
      ...data,
      playerIds: nextIds,
      captainId: nextIds.includes(data.captainId) ? data.captainId : "",
      wicketkeeperId: nextIds.includes(data.wicketkeeperId)
        ? data.wicketkeeperId
        : "",
    });
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#101d30] p-5">

      <h3 className="text-xl font-black">{team}</h3>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm text-slate-400">Playing XI</span>
        <span className="font-black text-yellow-400">
          {data.playerIds.length}/11
        </span>
      </div>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700">
        <div
          className="h-full rounded-full bg-yellow-500"
          style={{ width: `${data.playerIds.length / 11 * 100}%` }}
        />
      </div>

      <div className="mt-5 max-h-80 space-y-2 overflow-y-auto">

        {players.length === 0 && (
          <p className="text-sm text-red-400">
            No registered players available.
          </p>
        )}

        {players.map(player => (
          <label
            key={player.id}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/5 bg-slate-900 p-3 hover:border-yellow-500/40"
          >
            <input
              type="checkbox"
              checked={data.playerIds.includes(player.id)}
              onChange={() => togglePlayer(player.id)}
              disabled={
                !data.playerIds.includes(player.id) &&
                data.playerIds.length >= 11
              }
              className="h-4 w-4 accent-yellow-500"
            />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">{player.name}</p>
              <p className="text-xs text-slate-400">
                #{player.jersey} · {player.role}
              </p>
            </div>
          </label>
        ))}

      </div>

      <div className="mt-5 space-y-3 border-t border-white/10 pt-5">

        <label className="block text-xs font-bold text-slate-400">
          TEAM CAPTAIN

          <select
            value={data.captainId}
            onChange={e => onChange({
              ...data,
              captainId: e.target.value,
            })}
            className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
          >
            <option value="">Select captain</option>
            {selectedPlayers.map(player => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-bold text-slate-400">
          WICKETKEEPER

          <select
            value={data.wicketkeeperId}
            onChange={e => onChange({
              ...data,
              wicketkeeperId: e.target.value,
            })}
            className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
          >
            <option value="">Select wicketkeeper</option>
            {selectedPlayers.map(player => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
        </label>

      </div>

    </div>
  );
}

export default function MatchSetup() {
  const [matches, setMatches] = useState(getSavedMatches);
  const [players] = useState(getSavedPlayers);
  const [setups, setSetups] = useState(getSavedSetups);
  const [selectedMatchId, setSelectedMatchId] = useState("1");

  const match = matches.find(
    item => String(item.id) === selectedMatchId
  );

  const setup = setups[selectedMatchId] || emptySetup();

  useEffect(() => {
    localStorage.setItem("nkv-match-setup", JSON.stringify(setups));
  }, [setups]);

  function updateSetup(updated) {
    setSetups(previous => ({
      ...previous,
      [selectedMatchId]: updated,
    }));
  }

  function updateSide(side, data) {
    updateSetup({
      ...setup,
      [side]: data,
      started: false,
    });
  }

  if (!match) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-3xl font-black">Playing XI & Match Setup</h2>
        <p className="mt-4 text-slate-400">
          No matches found. Configure your fixtures first.
        </p>
      </section>
    );
  }

  const team1 = match.team1;
  const team2 = match.team2;

  const validTeam1 = initialTeams.some(t => t.name === team1);
  const validTeam2 = initialTeams.some(t => t.name === team2);

  const team1Players = players[
    initialTeams.find(t => t.name === team1)?.id
  ] || [];

  const team2Players = players[
    initialTeams.find(t => t.name === team2)?.id
  ] || [];

  const tossWinner = match.tossWinner;
  const tossDecision = match.tossDecision;

  let battingTeam = "";

  if (tossWinner && tossDecision) {
    battingTeam = tossDecision === "Bat"
      ? tossWinner
      : tossWinner === team1 ? team2 : team1;
  }

  const bowlingTeam = battingTeam === team1 ? team2 : team1;

  const battingSide = battingTeam === team1 ? setup.team1 : setup.team2;
  const bowlingSide = battingTeam === team1 ? setup.team2 : setup.team1;

  const battingPlayers = battingTeam === team1
    ? team1Players
    : team2Players;

  const bowlingPlayers = bowlingTeam === team1
    ? team1Players
    : team2Players;

  const selectedBatters = battingPlayers.filter(
    p => battingSide.playerIds.includes(p.id)
  );

  const selectedBowlers = bowlingPlayers.filter(
    p => bowlingSide.playerIds.includes(p.id)
  );

  function startMatch() {
    const errors = [];

    if (!match.dateTime) errors.push("Set match date and time.");
    if (!tossWinner || !tossDecision) errors.push("Complete toss information.");

    if (setup.team1.playerIds.length !== 11) {
      errors.push(`${team1} must have exactly 11 players.`);
    }

    if (setup.team2.playerIds.length !== 11) {
      errors.push(`${team2} must have exactly 11 players.`);
    }

    if (!setup.team1.captainId || !setup.team2.captainId) {
      errors.push("Select both team captains.");
    }

    if (!setup.team1.wicketkeeperId || !setup.team2.wicketkeeperId) {
      errors.push("Select both wicketkeepers.");
    }

    if (!setup.strikerId || !setup.nonStrikerId) {
      errors.push("Select both opening batsmen.");
    }

    if (setup.strikerId === setup.nonStrikerId) {
      errors.push("Opening batsmen must be different players.");
    }

    if (!setup.openingBowlerId) {
      errors.push("Select an opening bowler.");
    }

    if (
      !selectedBatters.some(p => p.id === setup.strikerId) ||
      !selectedBatters.some(p => p.id === setup.nonStrikerId)
    ) {
      errors.push("Both opening batsmen must belong to the batting XI.");
    }

    if (!selectedBowlers.some(p => p.id === setup.openingBowlerId)) {
      errors.push("Opening bowler must belong to the bowling XI.");
    }

    if (match.status === "Completed") {
      errors.push("Completed matches cannot be started again.");
    }

    if (match.status === "Live" && !setup.started) {
      errors.push("This match is already marked Live. Verify its existing setup.");
    }

    if (errors.length) {
      alert(errors.join("\n"));
      return;
    }

    const updatedSetup = {
      ...setup,
      started: true,
      battingTeam,
      bowlingTeam,
      startedAt: new Date().toISOString(),
    };

    const updatedMatches = matches.map(item =>
      item.id === match.id
        ? { ...item, status: "Live" }
        : item
    );

    setSetups(previous => ({
      ...previous,
      [selectedMatchId]: updatedSetup,
    }));

    setMatches(updatedMatches);
    localStorage.setItem("nkv-matches", JSON.stringify(updatedMatches));

    alert("Match setup completed! Match is ready for live scoring.");
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">

      <p className="text-xs font-bold tracking-widest text-yellow-500">
        MATCH CENTRE
      </p>

      <h2 className="mt-2 text-3xl font-black">
        Playing XI & Match Setup
      </h2>

      <p className="mt-2 text-sm text-slate-400">
        Configure both teams before starting the match.
      </p>

      <div className="mt-7 rounded-xl border border-white/10 bg-[#101d30] p-5">

        <label className="text-xs font-bold text-slate-400">
          SELECT MATCH

          <select
            value={selectedMatchId}
            onChange={e => setSelectedMatchId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
          >
            {matches.map(item => (
              <option key={item.id} value={item.id}>
                Match {item.id}: {item.team1} vs {item.team2}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">

          <div className="rounded-lg bg-slate-900 p-4">
            <p className="text-xs text-slate-400">TEAM 1</p>
            <p className="mt-1 font-black">{team1}</p>
          </div>

          <div className="rounded-lg bg-slate-900 p-4">
            <p className="text-xs text-slate-400">TEAM 2</p>
            <p className="mt-1 font-black">{team2}</p>
          </div>

        </div>

        {!validTeam1 || !validTeam2 ? (
          <p className="mt-5 rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
            Assign actual teams to this knockout match in Match Management before configuring its Playing XI.
          </p>
        ) : (
          <>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">

              <TeamXI
                team={team1}
                players={team1Players}
                side="team1"
                data={setup.team1}
                onChange={data => updateSide("team1", data)}
              />

              <TeamXI
                team={team2}
                players={team2Players}
                side="team2"
                data={setup.team2}
                onChange={data => updateSide("team2", data)}
              />

            </div>

            <div className="mt-8 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-5">

              <h3 className="text-lg font-black text-yellow-400">
                Opening match configuration
              </h3>

              {!battingTeam ? (
                <p className="mt-3 text-sm text-amber-300">
                  Please configure the toss winner and decision in Match Management first.
                </p>
              ) : (
                <>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">

                    <div className="rounded-lg bg-slate-900 p-3">
                      <p className="text-xs text-slate-400">BATTING TEAM</p>
                      <p className="mt-1 font-black">{battingTeam}</p>
                    </div>

                    <div className="rounded-lg bg-slate-900 p-3">
                      <p className="text-xs text-slate-400">BOWLING TEAM</p>
                      <p className="mt-1 font-black">{bowlingTeam}</p>
                    </div>

                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">

                    <label className="text-xs font-bold text-slate-400">
                      OPENING STRIKER

                      <select
                        value={setup.strikerId}
                        onChange={e => updateSetup({
                          ...setup,
                          strikerId: e.target.value,
                          started: false,
                        })}
                        className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                      >
                        <option value="">Select striker</option>
                        {selectedBatters.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </label>

                    <label className="text-xs font-bold text-slate-400">
                      NON-STRIKER

                      <select
                        value={setup.nonStrikerId}
                        onChange={e => updateSetup({
                          ...setup,
                          nonStrikerId: e.target.value,
                          started: false,
                        })}
                        className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                      >
                        <option value="">Select non-striker</option>
                        {selectedBatters.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </label>

                    <label className="text-xs font-bold text-slate-400 sm:col-span-2">
                      OPENING BOWLER

                      <select
                        value={setup.openingBowlerId}
                        onChange={e => updateSetup({
                          ...setup,
                          openingBowlerId: e.target.value,
                          started: false,
                        })}
                        className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                      >
                        <option value="">Select opening bowler</option>
                        {selectedBowlers.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </label>

                  </div>
                </>
              )}

            </div>

            <button
              onClick={startMatch}
              disabled={setup.started}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-500 p-4 font-black text-slate-950 hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShieldCheck size={20} />
              {setup.started ? "MATCH SETUP COMPLETED" : "VALIDATE & START MATCH"}
            </button>

            {setup.started && (
              <div className="mt-4 rounded-lg bg-emerald-500/10 p-4 text-sm text-emerald-400">
                Match setup saved. The match is marked Live and ready for the scoring module.
              </div>
            )}

          </>
        )}

      </div>
    </section>
  );
}
