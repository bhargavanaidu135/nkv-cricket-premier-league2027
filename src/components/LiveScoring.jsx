import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Undo2,
  Play,
  CheckCircle2,
  Trophy,
} from "lucide-react";

const OVERS_LIMIT = 10;

const readStorage = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

function getAllPlayers(players) {
  if (Array.isArray(players)) return players;

  if (players && typeof players === "object") {
    return Object.values(players).flatMap((value) => {
      if (Array.isArray(value)) return value;
      if (value && typeof value === "object") return [value];
      return [];
    });
  }

  return [];
}

function getPlayerName(players, id) {
  const player = getAllPlayers(players).find(
    (p) => String(p.id) === String(id)
  );
  return player?.name || "Unknown";
}

function getOvers(balls = 0) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

function emptyInnings(
  battingTeam,
  bowlingTeam,
  striker,
  nonStriker,
  bowler
) {
  return {
    battingTeam,
    bowlingTeam,
    total: 0,
    wickets: 0,
    legalBalls: 0,
    striker,
    nonStriker,
    currentBowler: bowler,
    batting: {},
    bowling: {},
    balls: [],
    completed: false,
    awaitingNextBowler: false,
  };
}

function getBattingStats(innings, id) {
  return (
    innings.batting[id] || {
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      out: false,
      dismissalType: "",
    }
  );
}

function getBowlingStats(innings, id) {
  return (
    innings.bowling[id] || {
      runs: 0,
      legalBalls: 0,
      wickets: 0,
      wides: 0,
      noBalls: 0,
      maidens: 0,
      overRuns: 0,
    }
  );
}

export default function LiveScoring() {
  const [matches] = useState(() =>
    readStorage("nkv-matches", [])
  );

  const [players] = useState(() =>
    readStorage("nkv-players", [])
  );

  const [setups] = useState(() =>
    readStorage("nkv-match-setup", {})
  );

  const [scores, setScores] = useState(() =>
    readStorage("nkv-live-scores", {})
  );

  const [selectedMatchId, setSelectedMatchId] = useState("");
  const [pendingWicket, setPendingWicket] = useState(false);
  const [nextBatter, setNextBatter] = useState("");
  const [nextBowler, setNextBowler] = useState("");
  const [dismissalType, setDismissalType] = useState("Bowled");
  const [dismissedBatter, setDismissedBatter] = useState("");

  useEffect(() => {
    localStorage.setItem("nkv-live-scores", JSON.stringify(scores));
  }, [scores]);

  const liveMatches = matches.filter(
    (item) => item.status === "Live" || scores[item.id]
  );

  const match = liveMatches.find(
    (item) => String(item.id) === String(selectedMatchId)
  );

  const setup = match ? setups[match.id] : null;
  const score = match ? scores[match.id] : null;
  const innings = score?.innings?.[score.currentInnings - 1];

  const teamPlayerIds = (teamName) => {
    if (!setup || !match) return [];

    const teamSetup =
      teamName === match.team1 ? setup.team1 : setup.team2;

    return teamSetup?.playerIds || [];
  };

  const availableBatters = useMemo(() => {
    if (!innings || !setup) return [];

    const dismissedIds = innings.balls
      .filter((ball) => ball.wicket && ball.dismissedBatter)
      .map((ball) => String(ball.dismissedBatter));

    return teamPlayerIds(innings.battingTeam).filter((id) => {
      return (
        String(id) !== String(innings.striker) &&
        String(id) !== String(innings.nonStriker) &&
        !dismissedIds.includes(String(id))
      );
    });
  }, [innings, setup, match]);

  const availableBowlers = innings
    ? teamPlayerIds(innings.bowlingTeam).filter(
        (id) => String(id) !== String(innings.currentBowler)
      )
    : [];

  function startScoring() {
    if (!match || !setup) {
      alert("Match setup not found. Please configure the match first.");
      return;
    }

    if (
      !setup.team1?.playerIds?.length ||
      !setup.team2?.playerIds?.length ||
      !setup.battingTeam ||
      !setup.bowlingTeam ||
      !setup.strikerId ||
      !setup.nonStrikerId ||
      !setup.openingBowlerId
    ) {
      alert("Match setup is incomplete. Verify both playing XIs and opening players.");
      return;
    }

    if (String(setup.strikerId) === String(setup.nonStrikerId)) {
      alert("Striker and non-striker must be different players.");
      return;
    }

    if (scores[match.id]) {
      alert("Scoring has already been started for this match.");
      return;
    }

    const firstInnings = emptyInnings(
      setup.battingTeam,
      setup.bowlingTeam,
      setup.strikerId,
      setup.nonStrikerId,
      setup.openingBowlerId
    );

    setScores((previous) => ({
      ...previous,
      [match.id]: {
        currentInnings: 1,
        innings: [firstInnings],
        history: [],
        completed: false,
      },
    }));
  }

  function saveDelivery({
    batterRuns = 0,
    extraRuns = 0,
    extraType = "",
    legal = true,
    wicket = false,
    dismissedBatter = "",
    dismissalType = "",
    completedRun = true,
  }) {
    if (!match || !innings || innings.completed) return;
    if (innings.awaitingNextBowler) return;

    const totalRuns = batterRuns + extraRuns;

    setScores((previous) => {
      const current = previous[match.id];
      if (!current) return previous;

      const oldInnings = current.innings[current.currentInnings - 1];
      if (!oldInnings || oldInnings.completed) return previous;

      const batting = { ...oldInnings.batting };
      const bowling = { ...oldInnings.bowling };

      const battingId = oldInnings.striker;
      const bowlerId = oldInnings.currentBowler;

      if (!battingId || !bowlerId) return previous;

      const batter = {
        ...getBattingStats(oldInnings, battingId),
      };

      const bowler = {
        ...getBowlingStats(oldInnings, bowlerId),
      };

      // Batter runs and balls faced.
      batter.runs += batterRuns;

      if (legal || extraType === "No ball") {
        batter.balls += 1;
      }

      if (batterRuns === 4) batter.fours += 1;
      if (batterRuns === 6) batter.sixes += 1;

// Save the striker's updated batting statistics first.
batting[String(battingId)] = batter;

// Apply dismissal after saving batter statistics.
// This prevents the dismissal from being overwritten
// when the dismissed batter is the striker.
if (wicket && dismissedBatter) {
  const dismissedId = String(dismissedBatter);

  const dismissedStats = {
    ...getBattingStats(oldInnings, dismissedId),
    out: true,
    dismissalType,
  };

  batting[dismissedId] = dismissedStats;
}

      // Bowler conceded runs exclude byes and leg byes.
      const bowlerRuns =
        extraType === "Bye" || extraType === "Leg bye"
          ? batterRuns
          : totalRuns;

      bowler.runs += bowlerRuns;

      if (legal) bowler.legalBalls += 1;
      if (extraType === "Wide") bowler.wides += extraRuns;
      if (extraType === "No ball") bowler.noBalls += 1;

      const bowlerWicket =
        wicket &&
        !["Run out", "Retired hurt", "Obstructing the field"].includes(
          dismissalType
        );

      if (bowlerWicket) bowler.wickets += 1;

      const legalBalls = oldInnings.legalBalls + (legal ? 1 : 0);
      const overFinished = legal && legalBalls % 6 === 0;

      // Track runs in the current over for maiden calculation.
      bowler.overRuns = (bowler.overRuns || 0) + bowlerRuns;

      if (overFinished) {
        const completedOverRuns = bowler.overRuns;
        if (completedOverRuns === 0) {
          bowler.maidens = (bowler.maidens || 0) + 1;
        }
        bowler.overRuns = 0;
      }

      bowling[bowlerId] = bowler;

      let striker = oldInnings.striker;
      let nonStriker = oldInnings.nonStriker;

      // Strike rotation for completed runs.
      if (completedRun && totalRuns % 2 === 1) {
        [striker, nonStriker] = [nonStriker, striker];
      }

      // End-of-over strike rotation.
      if (overFinished) {
        [striker, nonStriker] = [nonStriker, striker];
      }

      // Apply dismissal after normal strike rotation.
      if (wicket) {
        if (String(dismissedBatter) === String(striker)) {
          striker = "";
        } else if (String(dismissedBatter) === String(nonStriker)) {
          nonStriker = "";
        }
      }

      const wickets = oldInnings.wickets + (wicket ? 1 : 0);

      const ball = {
        batterRuns,
        extraRuns,
        extraType,
        totalRuns,
        legal,
        wicket,
        dismissedBatter,
        dismissalType,
        striker: battingId,
        bowler: bowlerId,
        timestamp: Date.now(),
      };

      const updatedInnings = {
        ...oldInnings,
        total: oldInnings.total + totalRuns,
        wickets,
        legalBalls,
        striker,
        nonStriker,
        batting,
        bowling,
        balls: [...oldInnings.balls, ball],
        completed:
          wickets >= 10 ||
          legalBalls >= OVERS_LIMIT * 6,
        awaitingNextBowler:
          overFinished &&
          wickets < 10 &&
          legalBalls < OVERS_LIMIT * 6,
      };

      const updatedInningsList = [...current.innings];
      updatedInningsList[current.currentInnings - 1] = updatedInnings;

      return {
        ...previous,
        [match.id]: {
          ...current,
          innings: updatedInningsList,
          history: [
            ...(current.history || []),
            {
              innings: current.innings,
              currentInnings: current.currentInnings,
              completed: current.completed || false,
            },
          ],
        },
      };
    });
  }

  function recordWicket() {
    if (!dismissedBatter) {
      alert("Select the dismissed batter.");
      return;
    }

    if (
      dismissalType === "Run out" &&
      !["striker", "nonStriker"].includes(dismissedBatter)
    ) {
      alert("Select the dismissed batter.");
      return;
    }

    saveDelivery({
      wicket: true,
      dismissedBatter,
      dismissalType,
      legal: dismissalType !== "Run out" || true,
    });

    setPendingWicket(false);
    setDismissedBatter("");
    setNextBatter("");
  }

  function addNextBatter() {
    if (!match || !nextBatter || !innings) return;

    setScores((previous) => {
      const current = previous[match.id];
      const list = [...current.innings];
      const index = current.currentInnings - 1;
      const updated = { ...list[index] };

      if (!updated.striker) {
        updated.striker = nextBatter;
      } else if (!updated.nonStriker) {
        updated.nonStriker = nextBatter;
      } else {
        return previous;
      }

      list[index] = updated;

      return {
        ...previous,
        [match.id]: {
          ...current,
          innings: list,
        },
      };
    });

    setNextBatter("");
  }

  function changeBowler() {
    if (!match || !nextBowler || !innings) return;

    setScores((previous) => {
      const current = previous[match.id];
      const list = [...current.innings];
      const index = current.currentInnings - 1;

      list[index] = {
        ...list[index],
        currentBowler: nextBowler,
        awaitingNextBowler: false,
      };

      return {
        ...previous,
        [match.id]: {
          ...current,
          innings: list,
        },
      };
    });

    setNextBowler("");
  }

  function undoLastBall() {
    if (!match || !score?.history?.length) return;

    setScores((previous) => {
      const current = previous[match.id];
      const previousState =
        current.history[current.history.length - 1];

      return {
        ...previous,
        [match.id]: {
          ...current,
          innings: previousState.innings,
          currentInnings: previousState.currentInnings,
          completed: previousState.completed,
          history: current.history.slice(0, -1),
        },
      };
    });

    setPendingWicket(false);
    setDismissedBatter("");
    setNextBatter("");
    setNextBowler("");
  }

  function startSecondInnings() {
    if (!match || !score || score.currentInnings !== 1) return;

    const first = score.innings[0];

    if (!first.completed) {
      alert("Complete the first innings before starting the second innings.");
      return;
    }

    const secondBattingTeam = first.bowlingTeam;
    const secondBowlingTeam = first.battingTeam;

    const secondBattingSetup =
      secondBattingTeam === match.team1
        ? setup.team1
        : setup.team2;

    const secondBowlingSetup =
      secondBowlingTeam === match.team1
        ? setup.team1
        : setup.team2;

    if (
      !secondBattingSetup?.playerIds?.length ||
      !secondBowlingSetup?.playerIds?.length
    ) {
      alert("Playing XI information is missing.");
      return;
    }

    const second = emptyInnings(
      secondBattingTeam,
      secondBowlingTeam,
      secondBattingSetup.playerIds[0],
      secondBattingSetup.playerIds[1],
      secondBowlingSetup.playerIds[0]
    );

    setScores((previous) => ({
      ...previous,
      [match.id]: {
        ...previous[match.id],
        currentInnings: 2,
        innings: [...previous[match.id].innings, second],
        history: [
          ...previous[match.id].history,
          {
            innings: previous[match.id].innings,
            currentInnings: 1,
            completed: false,
          },
        ],
      },
    }));
  }

  function getMatchResult() {
    if (!score || score.innings.length < 2) return "";

    const first = score.innings[0];
    const second = score.innings[1];

    if (!second.completed) return "";

    if (second.total > first.total) {
      return `${second.battingTeam} won by ${10 - second.wickets} wickets`;
    }

    if (second.total < first.total) {
      return `${first.battingTeam} won by ${first.total - second.total} runs`;
    }

    return "Match tied";
  }

  if (!selectedMatchId) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-12 text-white">
        <h2 className="text-3xl font-black">Live Scoring</h2>
        <p className="mt-2 text-slate-400">
          Select a match to open the scoring console.
        </p>

        <div className="mt-6 grid gap-3">
          {liveMatches.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedMatchId(String(item.id))}
              className="rounded-xl border border-white/10 bg-[#101d30] p-4 text-left hover:border-yellow-400"
            >
              <span className="text-xs text-yellow-400">
                MATCH {item.id} · {item.stage}
              </span>
              <p className="mt-1 font-bold">
                {item.team1} vs {item.team2}
              </p>
              <span className="text-xs text-slate-400">
                {item.status}
              </span>
            </button>
          ))}
        </div>

        {liveMatches.length === 0 && (
          <p className="mt-5 text-slate-400">
            No live matches available. Complete Match Setup and start a match first.
          </p>
        )}
      </section>
    );
  }

  if (!match || !setup) {
    return (
      <section className="p-8 text-white">
        Match setup data is missing for this match.
        <button
          className="ml-3 text-yellow-400"
          onClick={() => setSelectedMatchId("")}
        >
          Back
        </button>
      </section>
    );
  }

  const currentBatter = innings?.striker
    ? getBattingStats(innings, innings.striker)
    : null;

  const currentBowler = innings?.currentBowler
    ? getBowlingStats(innings, innings.currentBowler)
    : null;

  const result = getMatchResult();

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 text-white">
      <button
        onClick={() => setSelectedMatchId("")}
        className="mb-5 text-sm text-yellow-400"
      >
        ← All matches
      </button>

      <div className="rounded-2xl border border-white/10 bg-[#101d30] p-5 sm:p-7">
        <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-yellow-400">
          <Activity size={16} />
          NKV PREMIER LEAGUE · LIVE SCORING
        </div>

        <h2 className="mt-2 text-2xl font-black">
          {match.team1} vs {match.team2}
        </h2>

        {!score ? (
          <div className="mt-6">
            <p className="text-slate-400">
              Match setup is ready. Start the scoring console when the match begins.
            </p>
            <button
              onClick={startScoring}
              className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 font-bold text-black"
            >
              <Play size={17} /> Start Live Scoring
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 rounded-xl bg-slate-950 p-5">
              <p className="text-sm text-slate-400">
                Innings {score.currentInnings} · {innings.battingTeam} batting
              </p>

              <div className="mt-2 flex flex-wrap items-end gap-3">
                <span className="text-5xl font-black tabular-nums">
                  {innings.total}/{innings.wickets}
                </span>
                <span className="pb-1 text-slate-400">
                  ({getOvers(innings.legalBalls)} overs)
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-400">
                {innings.completed
                  ? "Innings completed"
                  : `${OVERS_LIMIT} overs per innings`}
              </p>

              {score.currentInnings === 2 && (
                <p className="mt-2 text-sm text-yellow-400">
                  Target: {score.innings[0].total + 1} · Need{" "}
                  {Math.max(0, score.innings[0].total + 1 - innings.total)} runs
                </p>
              )}
            </div>

            {result && (
              <div className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4">
                <div className="flex items-center gap-2 font-bold text-emerald-300">
                  <Trophy size={18} /> Match result
                </div>
                <p className="mt-2 text-lg font-black">{result}</p>
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-900 p-4">
                <p className="text-xs text-slate-400">STRIKER</p>
                <p className="mt-1 font-bold">
                  {getPlayerName(players, innings.striker)}
                </p>
                <p className="text-sm text-yellow-400">
                  {currentBatter?.runs || 0} runs (
                  {currentBatter?.balls || 0} balls)
                </p>
              </div>

              <div className="rounded-xl bg-slate-900 p-4">
                <p className="text-xs text-slate-400">NON-STRIKER</p>
                <p className="mt-1 font-bold">
                  {getPlayerName(players, innings.nonStriker)}
                </p>
                <p className="text-sm text-yellow-400">
                  {innings.batting[innings.nonStriker]?.runs || 0} runs
                </p>
              </div>

              <div className="rounded-xl bg-slate-900 p-4 sm:col-span-2">
                <p className="text-xs text-slate-400">CURRENT BOWLER</p>
                <p className="mt-1 font-bold">
                  {getPlayerName(players, innings.currentBowler)}
                </p>
                <p className="text-sm text-yellow-400">
                  {getOvers(currentBowler?.legalBalls || 0)} overs ·{" "}
                  {currentBowler?.runs || 0} runs ·{" "}
                  {currentBowler?.wickets || 0} wickets
                </p>
              </div>
            </div>

            {!innings.completed && !innings.awaitingNextBowler && (
              <>
                <div className="mt-7">
                  <p className="mb-3 text-xs font-bold tracking-widest text-slate-400">
                    BATSMAN RUNS
                  </p>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                    {[0, 1, 2, 3, 4, 5, 6].map((runs) => (
                      <button
                        key={runs}
                        onClick={() => saveDelivery({ batterRuns: runs })}
                        className="rounded-xl bg-slate-800 py-4 text-xl font-black hover:bg-yellow-500 hover:text-black"
                      >
                        {runs}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <p className="mb-3 text-xs font-bold tracking-widest text-slate-400">
                    EXTRAS
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <button
                      onClick={() =>
                        saveDelivery({
                          extraRuns: 1,
                          extraType: "Wide",
                          legal: false,
                          completedRun: false,
                        })
                      }
                      className="rounded-lg bg-slate-800 p-3 font-bold"
                    >
                      Wide +1
                    </button>
                    <button
                      onClick={() =>
                        saveDelivery({
                          extraRuns: 1,
                          extraType: "No ball",
                          legal: false,
                          completedRun: false,
                        })
                      }
                      className="rounded-lg bg-slate-800 p-3 font-bold"
                    >
                      No ball +1
                    </button>
                    <button
                      onClick={() =>
                        saveDelivery({
                          extraRuns: 1,
                          extraType: "Bye",
                        })
                      }
                      className="rounded-lg bg-slate-800 p-3 font-bold"
                    >
                      Bye +1
                    </button>
                    <button
                      onClick={() =>
                        saveDelivery({
                          extraRuns: 1,
                          extraType: "Leg bye",
                        })
                      }
                      className="rounded-lg bg-slate-800 p-3 font-bold"
                    >
                      Leg bye +1
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setPendingWicket(true);
                    setDismissedBatter(innings.striker);
                  }}
                  className="mt-5 w-full rounded-lg bg-red-600 p-3 font-black"
                >
                  WICKET
                </button>
              </>
            )}

            {pendingWicket && !innings.completed && (
              <div className="mt-5 rounded-xl border border-red-500/40 bg-red-950/30 p-4">
                <h3 className="font-bold text-red-300">
                  Record wicket
                </h3>

                <label className="mt-3 block text-sm text-slate-300">
                  Dismissal type
                </label>
                <select
                  value={dismissalType}
                  onChange={(e) => setDismissalType(e.target.value)}
                  className="mt-2 w-full rounded-lg bg-slate-900 p-3"
                >
                  {[
                    "Bowled",
                    "Caught",
                    "LBW",
                    "Run out",
                    "Stumped",
                    "Hit wicket",
                  ].map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                <label className="mt-3 block text-sm text-slate-300">
                  Dismissed batter
                </label>
                <select
                  value={dismissedBatter}
                  onChange={(e) => setDismissedBatter(e.target.value)}
                  className="mt-2 w-full rounded-lg bg-slate-900 p-3"
                >
                  <option value={innings.striker}>
                    Striker — {getPlayerName(players, innings.striker)}
                  </option>
                  <option value={innings.nonStriker}>
                    Non-striker — {getPlayerName(players, innings.nonStriker)}
                  </option>
                </select>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={recordWicket}
                    className="rounded-lg bg-red-600 px-5 py-3 font-bold"
                  >
                    Confirm wicket
                  </button>
                  <button
                    onClick={() => setPendingWicket(false)}
                    className="rounded-lg bg-slate-700 px-5 py-3 font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {innings.wickets < 10 &&
              ( !innings.striker || !innings.nonStriker ) &&
              !innings.completed && (
                <div className="mt-5 rounded-xl bg-slate-900 p-4">
                  <h3 className="font-bold">Select incoming batter</h3>
                  <select
                    value={nextBatter}
                    onChange={(e) => setNextBatter(e.target.value)}
                    className="mt-3 w-full rounded-lg bg-slate-800 p-3"
                  >
                    <option value="">Select batter</option>
                    {availableBatters.map((id) => (
                      <option key={id} value={id}>
                        {getPlayerName(players, id)}
                      </option>
                    ))}
                  </select>
                  <button
                    disabled={!nextBatter}
                    onClick={addNextBatter}
                    className="mt-3 rounded-lg bg-emerald-500 px-5 py-3 font-bold text-black disabled:opacity-40"
                  >
                    Add batter
                  </button>
                </div>
              )}

            {innings.awaitingNextBowler && !innings.completed && (
              <div className="mt-5 rounded-xl bg-slate-900 p-4">
                <h3 className="font-bold">
                  Over completed — select next bowler
                </h3>
                <select
                  value={nextBowler}
                  onChange={(e) => setNextBowler(e.target.value)}
                  className="mt-3 w-full rounded-lg bg-slate-800 p-3"
                >
                  <option value="">Select bowler</option>
                  {availableBowlers.map((id) => (
                    <option key={id} value={id}>
                      {getPlayerName(players, id)}
                    </option>
                  ))}
                </select>
                <button
                  onClick={changeBowler}
                  disabled={!nextBowler}
                  className="mt-3 rounded-lg bg-yellow-500 px-5 py-3 font-bold text-black disabled:opacity-40"
                >
                  Confirm bowler
                </button>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={undoLastBall}
                disabled={!score.history.length}
                className="flex items-center gap-2 rounded-lg bg-slate-700 px-4 py-3 font-bold disabled:opacity-40"
              >
                <Undo2 size={17} /> Undo last ball
              </button>

              {innings.completed && score.currentInnings === 1 && (
                <button
                  onClick={startSecondInnings}
                  className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-3 font-bold text-black"
                >
                  <Play size={17} /> Start second innings
                </button>
              )}
            </div>

            <div className="mt-7">
              <h3 className="font-black">Ball-by-ball history</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {innings.balls.map((ball, index) => (
                  <span
                    key={`${ball.timestamp}-${index}`}
                    className={`rounded-lg px-3 py-2 text-sm font-bold ${
                      ball.wicket
                        ? "bg-red-600"
                        : ball.totalRuns >= 4
                        ? "bg-emerald-600"
                        : "bg-slate-800"
                    }`}
                    title={ball.dismissalType || ball.extraType || ""}
                  >
                    {ball.wicket
                      ? "W"
                      : ball.extraType
                      ? `${ball.extraType} ${ball.totalRuns}`
                      : ball.totalRuns}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <h3 className="font-black">Batting scorecard</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-400">
                    <tr>
                      <th className="p-2">Batter</th>
                      <th className="p-2">R</th>
                      <th className="p-2">B</th>
                      <th className="p-2">4s</th>
                      <th className="p-2">6s</th>
                      <th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(innings.batting).map(([id, stats]) => (
                      <tr key={id} className="border-t border-white/10">
                        <td className="p-2">
                          {getPlayerName(players, id)}
                        </td>
                        <td className="p-2 font-bold">{stats.runs}</td>
                        <td className="p-2">{stats.balls}</td>
                        <td className="p-2">{stats.fours}</td>
                        <td className="p-2">{stats.sixes}</td>
                        <td className="p-2">
                          {stats.out ? stats.dismissalType || "Out" : "Not out"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-7">
              <h3 className="font-black">Bowling scorecard</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-slate-400">
                    <tr>
                      <th className="p-2">Bowler</th>
                      <th className="p-2">Overs</th>
                      <th className="p-2">M</th>
                      <th className="p-2">Runs</th>
                      <th className="p-2">W</th>
                      <th className="p-2">Wd</th>
                      <th className="p-2">Nb</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(innings.bowling).map(([id, stats]) => (
                      <tr key={id} className="border-t border-white/10">
                        <td className="p-2">
                          {getPlayerName(players, id)}
                        </td>
                        <td className="p-2">{getOvers(stats.legalBalls)}</td>
                        <td className="p-2">{stats.maidens || 0}</td>
                        <td className="p-2">{stats.runs}</td>
                        <td className="p-2 font-bold">{stats.wickets}</td>
                        <td className="p-2">{stats.wides || 0}</td>
                        <td className="p-2">{stats.noBalls || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
