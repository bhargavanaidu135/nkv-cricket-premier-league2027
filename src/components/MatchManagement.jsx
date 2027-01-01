
import { useEffect, useState } from "react";
import { initialTeams } from "../data/teams";
import { CalendarDays, Trophy, Clock } from "lucide-react";

const defaultMatches = [
  { id: 1, team1: "NKV Warriors", team2: "NKV Kings", stage: "League Match" },
  { id: 2, team1: "NKV Lions", team2: "NKV Blasters", stage: "League Match" },
  { id: 3, team1: "NKV Royals", team2: "NKV Warriors", stage: "League Match" },
  { id: 4, team1: "NKV Kings", team2: "NKV Lions", stage: "League Match" },
  { id: 5, team1: "NKV Blasters", team2: "NKV Royals", stage: "League Match" },
  { id: 6, team1: "1st Place", team2: "4th Place", stage: "Semi Final 1" },
  { id: 7, team1: "2nd Place", team2: "3rd Place", stage: "Semi Final 2" },
  { id: 8, team1: "Winner SF1", team2: "Winner SF2", stage: "Grand Final" },
];

const teamNames = initialTeams.map(team => team.name);

function loadMatches() {
  try {
    const saved = localStorage.getItem("nkv-matches");
    if (!saved) return defaultMatches.map(match => ({
      ...match,
      dateTime: "",
      status: "Upcoming",
      tossWinner: "",
      tossDecision: "",
    }));

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.length !== 8) {
      throw new Error("Invalid match data");
    }

    return parsed;
  } catch {
    return defaultMatches.map(match => ({
      ...match,
      dateTime: "",
      status: "Upcoming",
      tossWinner: "",
      tossDecision: "",
    }));
  }
}

export default function MatchManagement() {
  const [matches, setMatches] = useState(loadMatches);

  useEffect(() => {
    localStorage.setItem("nkv-matches", JSON.stringify(matches));
  }, [matches]);

  function updateMatch(id, field, value) {
    setMatches(previous =>
      previous.map(match => {
        if (match.id !== id) return match;

        const updated = { ...match, [field]: value };

        if (
          field === "team1" ||
          field === "team2"
        ) {
          if (
            updated.tossWinner !== updated.team1 &&
            updated.tossWinner !== updated.team2
          ) {
            updated.tossWinner = "";
            updated.tossDecision = "";
          }
        }

        return updated;
      })
    );
  }

  const scheduled = matches.filter(match => match.dateTime).length;
  const live = matches.filter(match => match.status === "Live").length;
  const completed = matches.filter(match => match.status === "Completed").length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">

      <p className="text-xs font-bold tracking-widest text-yellow-500">
        TOURNAMENT ADMINISTRATION
      </p>

      <h2 className="mt-2 text-3xl font-black">
        Match Management
      </h2>

      <p className="mt-2 text-sm text-slate-400">
        Schedule and manage all eight NKV Premier League matches.
      </p>

      {/* Summary */}
      <div className="mt-7 grid gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-white/10 bg-[#101d30] p-5">
          <CalendarDays className="mb-3 text-yellow-400" />
          <p className="text-3xl font-black">{scheduled}/8</p>
          <p className="text-sm text-slate-400">Scheduled matches</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#101d30] p-5">
          <Clock className="mb-3 text-emerald-400" />
          <p className="text-3xl font-black">{live}</p>
          <p className="text-sm text-slate-400">Live matches</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#101d30] p-5">
          <Trophy className="mb-3 text-yellow-400" />
          <p className="text-3xl font-black">{completed}</p>
          <p className="text-sm text-slate-400">Completed matches</p>
        </div>

      </div>

      {/* Match cards */}
      <div className="mt-9 space-y-5">

        {matches.map(match => {
          const knockout = match.id >= 6;

          return (
            <div
              key={match.id}
              className="rounded-2xl border border-white/10 bg-[#101d30] p-5 sm:p-6"
            >

              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                  <p className="text-xs font-bold tracking-widest text-yellow-500">
                    MATCH {String(match.id).padStart(2, "0")}
                  </p>

                  <h3 className="mt-1 text-lg font-black">
                    {match.stage}
                  </h3>
                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                  match.status === "Live"
                    ? "bg-red-500/20 text-red-400"
                    : match.status === "Completed"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-slate-700 text-slate-300"
                }`}>
                  {match.status}
                </span>

              </div>

              {/* Teams */}
              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">

                <select
                  value={match.team1}
                  onChange={e => updateMatch(match.id, "team1", e.target.value)}
                  className="rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                >
                  {teamNames.map(name => (
                    <option key={name}>{name}</option>
                  ))}
                  {knockout && (
                    <option value={match.team1}>{match.team1}</option>
                  )}
                </select>

                <span className="text-center font-black text-yellow-400">
                  VS
                </span>

                <select
                  value={match.team2}
                  onChange={e => updateMatch(match.id, "team2", e.target.value)}
                  className="rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                >
                  {teamNames.map(name => (
                    <option key={name}>{name}</option>
                  ))}
                  {knockout && (
                    <option value={match.team2}>{match.team2}</option>
                  )}
                </select>

              </div>

              {/* Date and time */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">

                <label className="text-xs font-bold text-slate-400">
                  MATCH DATE & TIME

                  <input
                    type="datetime-local"
                    value={match.dateTime}
                    onChange={e => updateMatch(match.id, "dateTime", e.target.value)}
                    className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                  />
                </label>

                <label className="text-xs font-bold text-slate-400">
                  MATCH STATUS

                  <select
                    value={match.status}
                    onChange={e => updateMatch(match.id, "status", e.target.value)}
                    className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                  >
                    <option>Upcoming</option>
                    <option>Live</option>
                    <option>Completed</option>
                  </select>
                </label>

              </div>

              {/* Toss */}
              <div className="mt-5 border-t border-white/10 pt-5">

                <p className="mb-3 text-xs font-bold tracking-widest text-yellow-500">
                  TOSS INFORMATION
                </p>

                <div className="grid gap-3 sm:grid-cols-2">

                  <select
                    value={match.tossWinner}
                    onChange={e => updateMatch(match.id, "tossWinner", e.target.value)}
                    className="rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                  >
                    <option value="">Select toss winner</option>
                    {[match.team1, match.team2]
                      .filter((team, index, array) => team && array.indexOf(team) === index)
                      .map(team => (
                        <option key={team} value={team}>{team}</option>
                      ))}
                  </select>

                  <select
                    value={match.tossDecision}
                    onChange={e => updateMatch(match.id, "tossDecision", e.target.value)}
                    className="rounded-lg border border-white/10 bg-slate-900 p-3 text-white"
                  >
                    <option value="">Select decision</option>
                    <option value="Bat">Bat</option>
                    <option value="Bowl">Bowl</option>
                  </select>

                </div>

              </div>

            </div>
          );
        })}

      </div>

      <p className="mt-6 text-xs text-slate-500">
        Match settings are currently saved in this browser.
        Shared tournament data will be integrated with AWS later.
      </p>

    </section>
  );
}
