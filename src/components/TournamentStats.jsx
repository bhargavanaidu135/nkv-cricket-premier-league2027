
// import { useEffect, useMemo, useState } from "react";
// import { initialTeams } from "../data/teams";

// const MATCHES_KEY = "nkv-matches";
// const PLAYERS_KEY = "nkv-players";
// const SCORES_KEY = "nkv-live-scores";
// const OVERS_PER_INNINGS = 10;
// const BALLS_PER_INNINGS = OVERS_PER_INNINGS * 6;

// function readStorage(key, fallback) {
//   try {
//     const value = localStorage.getItem(key);
//     return value ? JSON.parse(value) : fallback;
//   } catch {
//     return fallback;
//   }
// }

// function getPlayers(playersData) {
//   if (Array.isArray(playersData)) return playersData;

//   if (playersData && typeof playersData === "object") {
//     return Object.values(playersData).flatMap((value) => {
//       if (Array.isArray(value)) return value;
//       if (value && typeof value === "object") return [value];
//       return [];
//     });
//   }

//   return [];
// }

// // function getTeamName(teamId) {
// //   return (
// //     initialTeams.find((team) => String(team.id) === String(teamId))?.name ||
// //     teamId ||
// //     "Unknown Team"
// //   );
// // }
// function getTeamId(teamValue) {
//   const value = String(teamValue ?? "").trim().toLowerCase();

//   const team = initialTeams.find(
//     (item) =>
//       String(item.id).toLowerCase() === value ||
//       String(item.name).toLowerCase() === value ||
//       String(item.short).toLowerCase() === value
//   );

//   return team?.id || null;
// }

// function getTeamName(teamValue) {
//   const teamId = getTeamId(teamValue);

//   return (
//     initialTeams.find((team) => team.id === teamId)?.name ||
//     teamValue ||
//     "Unknown Team"
//   );
// }
// function getPlayerName(players, playerId) {
//   return (
//     players.find((player) => String(player.id) === String(playerId))?.name ||
//     "Unknown Player"
//   );
// }

// function getLegalBalls(innings) {
//   return Number(innings?.legalBalls || 0);
// }

// function isInningsFinished(innings, firstInningsTotal = null) {
//   if (!innings) return false;
//   if (innings.completed) return true;
//   if (Number(innings.wickets || 0) >= 10) return true;
//   if (getLegalBalls(innings) >= BALLS_PER_INNINGS) return true;

//   // A chasing team has completed its innings once it passes the target.
//   if (
//     firstInningsTotal !== null &&
//     Number(innings.total || 0) > Number(firstInningsTotal)
//   ) {
//     return true;
//   }

//   return false;
// }

// function isCompletedMatch(match, score) {
//   if (!score || !Array.isArray(score.innings)) return false;
//   if (score.completed) return true;

//   const first = score.innings[0];
//   const second = score.innings[1];

//   if (!first || !second) return false;

//   const firstFinished = isInningsFinished(first);
//   const secondFinished = isInningsFinished(second, first.total);

//   return (
//     firstFinished &&
//     secondFinished &&
//     (match.status === "Completed" || secondFinished)
//   );
// }

// function getMatchResult(score) {
//   const first = score?.innings?.[0];
//   const second = score?.innings?.[1];

//   if (!first || !second) return null;

//   const firstRuns = Number(first.total || 0);
//   const secondRuns = Number(second.total || 0);

//   if (firstRuns === secondRuns) {
//     return { type: "Tie", winner: null, margin: "Scores level" };
//   }

//   if (secondRuns > firstRuns) {
//     return {
//       type: "Win",
//       winner: second.battingTeam,
//       margin: "Won by " + Math.max(0, 10 - Number(second.wickets || 0)) + " wickets",
//     };
//   }

//   return {
//     type: "Win",
//     winner: first.battingTeam,
//     margin: (firstRuns - secondRuns) + " runs",
//   };
// }

// function getNrrBalls(innings) {
//   // For NRR, an all-out innings is counted as the full 10-over quota.
//   if (Number(innings?.wickets || 0) >= 10) {
//     return BALLS_PER_INNINGS;
//   }

//   return getLegalBalls(innings);
// }

// function formatOvers(balls) {
//   const value = Number(balls || 0);
//   return `${Math.floor(value / 6)}.${value % 6}`;
// }

// function calculateNrr(runsFor, ballsFaced, runsAgainst, ballsBowled) {
//   if (!ballsFaced || !ballsBowled) return 0;

//   const scoringRate = runsFor / (ballsFaced / 6);
//   const concedingRate = runsAgainst / (ballsBowled / 6);

//   return scoringRate - concedingRate;
// }

// function formatNumber(value, digits = 2) {
//   return Number(value || 0).toFixed(digits);
// }

// function getStage(match) {
//   return String(match?.stage || "").trim().toLowerCase();
// }

// // function isLeagueMatch(match) {
// //   const stage = getStage(match);
// //   return stage === "league" || stage === "league stage";
// // }
// function isLeagueMatch(match) {
//   const stage = String(match?.stage || "")
//     .trim()
//     .toLowerCase();

//   // Explicit knockout labels must never contribute to league standings.
//   if (/(semi|final|knockout|playoff)/i.test(stage)) return false;

//   // Accept common league-stage labels used by the fixture manager.
//   if (/(league|round robin|group stage)/i.test(stage)) return true;

//   // The NKV Premier League's configured fixture IDs 1–5 are league matches;
//   // IDs 6–8 are semifinals and the final. This also supports older fixtures
//   // whose stage field is blank or uses a generic label such as "Match 1".
//   const fixtureId = Number(match?.id);
//   return Number.isInteger(fixtureId) && fixtureId >= 1 && fixtureId <= 5;
// }

// function getTeamStats(teams, completedMatches, scores) {
//   const stats = {};

//   teams.forEach((team) => {
//     stats[team.id] = {
//       id: team.id,
//       name: team.name,
//       played: 0,
//       won: 0,
//       lost: 0,
//       tied: 0,
//       points: 0,
//       runsFor: 0,
//       ballsFaced: 0,
//       runsAgainst: 0,
//       ballsBowled: 0,
//       nrr: 0,
//     };
//   });

//   completedMatches
//     .filter(({ match }) => isLeagueMatch(match))
//     .forEach(({ match, score }) => {
//       const first = score.innings[0];
//       const second = score.innings[1];

//       if (!first || !second) return;

//     //   const firstTeam = first.battingTeam;
//     //   const secondTeam = second.battingTeam;

//     //   if (!stats[firstTeam] || !stats[secondTeam]) return;
//       const firstTeam = getTeamId(first.battingTeam);
//       const secondTeam = getTeamId(second.battingTeam);

//       if (!firstTeam || !secondTeam) return;
//       if (!stats[firstTeam] || !stats[secondTeam]) return;

//       const result = getMatchResult(score);
//       if (!result) return;

//       const firstRuns = Number(first.total || 0);
//       const secondRuns = Number(second.total || 0);

//       stats[firstTeam].played += 1;
//       stats[secondTeam].played += 1;

//       stats[firstTeam].runsFor += firstRuns;
//       stats[firstTeam].ballsFaced += getNrrBalls(first);
//       stats[firstTeam].runsAgainst += secondRuns;
//       stats[firstTeam].ballsBowled += getNrrBalls(second);

//       stats[secondTeam].runsFor += secondRuns;
//       stats[secondTeam].ballsFaced += getNrrBalls(second);
//       stats[secondTeam].runsAgainst += firstRuns;
//       stats[secondTeam].ballsBowled += getNrrBalls(first);

//       if (result.type === "Tie") {
//         stats[firstTeam].tied += 1;
//         stats[secondTeam].tied += 1;
//         stats[firstTeam].points += 1;
//         stats[secondTeam].points += 1;
//       } else {
//         // Match results may store the winner as a team ID, full name, or short code.
//         // Normalize it before using it as a standings key.
//         const winnerId = getTeamId(result.winner);
//         if (!winnerId || !stats[winnerId]) return;

//         const loserId = winnerId === firstTeam ? secondTeam : firstTeam;
//         stats[winnerId].won += 1;
//         stats[winnerId].points += 2;
//         stats[loserId].lost += 1;
//       }
//     });

//   Object.values(stats).forEach((team) => {
//     team.nrr = calculateNrr(
//       team.runsFor,
//       team.ballsFaced,
//       team.runsAgainst,
//       team.ballsBowled
//     );
//   });

//   return Object.values(stats).sort(
//     (a, b) => b.points - a.points || b.nrr - a.nrr
//   );
// }

// function getPlayerStats(completedMatches, players) {
//   const batting = {};
//   const bowling = {};

//   completedMatches.forEach(({ score }) => {
//     score.innings.forEach((innings) => {
//       Object.entries(innings.batting || {}).forEach(([playerId, record]) => {
//         if (!batting[playerId]) {
//           batting[playerId] = {
//             playerId,
//             name: getPlayerName(players, playerId),
//             matches: 0,
//             innings: 0,
//             runs: 0,
//             balls: 0,
//             fours: 0,
//             sixes: 0,
//             outs: 0,
//           };
//         }

//         const item = batting[playerId];
//         item.innings += 1;
//         item.runs += Number(record.runs || 0);
//         item.balls += Number(record.balls || 0);
//         item.fours += Number(record.fours || 0);
//         item.sixes += Number(record.sixes || 0);
//         if (record.out) item.outs += 1;
//       });

//       Object.entries(innings.bowling || {}).forEach(([playerId, record]) => {
//         if (!bowling[playerId]) {
//           bowling[playerId] = {
//             playerId,
//             name: getPlayerName(players, playerId),
//             innings: 0,
//             legalBalls: 0,
//             runs: 0,
//             wickets: 0,
//           };
//         }

//         const item = bowling[playerId];
//         item.innings += 1;
//         item.legalBalls += Number(record.legalBalls || 0);
//         item.runs += Number(record.runs || 0);
//         item.wickets += Number(record.wickets || 0);
//       });
//     });
//   });

//   const battingList = Object.values(batting)
//     .map((item) => ({
//       ...item,
//       average: item.outs ? item.runs / item.outs : item.runs,
//       strikeRate: item.balls ? (item.runs / item.balls) * 100 : 0,
//     }))
//     .sort((a, b) => b.runs - a.runs);

//   const bowlingList = Object.values(bowling)
//     .map((item) => ({
//       ...item,
//       economy: item.legalBalls
//         ? item.runs / (item.legalBalls / 6)
//         : 0,
//     }))
//     .sort((a, b) => b.wickets - a.wickets || a.economy - b.economy);

//   return { battingList, bowlingList };
// }

// function StatCard({ label, value, subtitle }) {
//   return (
//     <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
//       <p className="text-sm text-slate-500">{label}</p>
//       <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
//       {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
//     </div>
//   );
// }

// export default function TournamentStats() {
//   const [data, setData] = useState({
//     matches: [],
//     players: [],
//     scores: {},
//   });
//   const [activeTab, setActiveTab] = useState("points");

//   const refreshData = () => {
//     setData({
//       matches: readStorage(MATCHES_KEY, []),
//       players: getPlayers(readStorage(PLAYERS_KEY, [])),
//       scores: readStorage(SCORES_KEY, {}),
//     });
//   };

//   useEffect(() => {
//     refreshData();

//     const handleStorage = (event) => {
//       if (
//         !event ||
//         [MATCHES_KEY, PLAYERS_KEY, SCORES_KEY].includes(event.key)
//       ) {
//         refreshData();
//       }
//     };

//     window.addEventListener("storage", handleStorage);
//     window.addEventListener("focus", refreshData);

//     return () => {
//       window.removeEventListener("storage", handleStorage);
//       window.removeEventListener("focus", refreshData);
//     };
//   }, []);

//   const completedMatches = useMemo(() => {
//     return data.matches
//       .map((match) => ({
//         match,
//         score: data.scores?.[match.id],
//       }))
//       .filter(({ match, score }) => isCompletedMatch(match, score));
//   }, [data]);

//   const leagueStats = useMemo(
//     () => getTeamStats(initialTeams, completedMatches, data.scores),
//     [completedMatches, data.scores]
//   );

//   const playerStats = useMemo(
//     () => getPlayerStats(completedMatches, data.players),
//     [completedMatches, data.players]
//   );

//   const highestScore = playerStats.battingList[0];
//   const bestBowler = playerStats.bowlingList[0];
//   const mostSixes = [...playerStats.battingList].sort(
//     (a, b) => b.sixes - a.sixes || b.runs - a.runs
//   )[0];
//   const bestEconomy = playerStats.bowlingList
//     .filter((player) => player.legalBalls >= 6)
//     .slice()
//     .sort((a, b) => a.economy - b.economy || b.wickets - a.wickets)[0];

//   const leagueMatches = data.matches.filter(isLeagueMatch);
//   const completedLeagueMatchIds = new Set(
//     completedMatches
//       .filter(({ match }) => isLeagueMatch(match))
//       .map(({ match }) => String(match.id))
//   );
//   const completedLeagueMatches = completedLeagueMatchIds.size;
//   const leagueComplete =
//     leagueMatches.length > 0 &&
//     completedLeagueMatches >= leagueMatches.length;

//   // Calculate each team's maximum possible final points from its remaining
//   // scheduled league fixtures. A win is worth 2 points.
//   const remainingMatchesByTeam = Object.fromEntries(
//     initialTeams.map((team) => [team.id, 0])
//   );

//   leagueMatches.forEach((match) => {
//     if (completedLeagueMatchIds.has(String(match.id))) return;

//     const team1 = getTeamId(match.team1);
//     const team2 = getTeamId(match.team2);

//     if (team1 && remainingMatchesByTeam[team1] !== undefined) {
//       remainingMatchesByTeam[team1] += 1;
//     }
//     if (team2 && remainingMatchesByTeam[team2] !== undefined) {
//       remainingMatchesByTeam[team2] += 1;
//     }
//   });

//   const qualificationRows = leagueStats.map((team, index) => {
//     const maximumPoints =
//       team.points + 2 * (remainingMatchesByTeam[team.id] || 0);

//     // If four opponents already have more points than this team can ever
//     // reach, this team is mathematically eliminated.
//     const opponentsAlreadyUncatchable = leagueStats.filter(
//       (opponent) =>
//         opponent.id !== team.id && opponent.points > maximumPoints
//     ).length;

//     // Treat equal possible points as a possible NRR tie-break, so qualification
//     // is only confirmed when no more than three opponents can still match or
//     // exceed this team's current points.
//     const opponentsCanMatchOrPass = leagueStats.filter((opponent) => {
//       if (opponent.id === team.id) return false;
//       const opponentMaximum =
//         opponent.points + 2 * (remainingMatchesByTeam[opponent.id] || 0);
//       return opponentMaximum >= team.points;
//     }).length;

//     let qualification = "In contention";
//     if (leagueComplete) {
//       qualification = index < 4 ? "Qualified" : "Eliminated";
//     } else if (opponentsAlreadyUncatchable >= 4) {
//       qualification = "Eliminated";
//     } else if (opponentsCanMatchOrPass <= 3) {
//       qualification = "Qualified";
//     }

//     return {
//       ...team,
//       position: index + 1,
//       maximumPoints,
//       remainingMatches: remainingMatchesByTeam[team.id] || 0,
//       qualification,
//     };
//   });

//   const awards = [
//     {
//       title: "ORANGE CAP",
//       award: "Highest run scorer",
//       player: highestScore,
//       value: highestScore ? `${highestScore.runs} runs` : "No runs yet",
//     },
//     {
//       title: "PURPLE CAP",
//       award: "Leading wicket taker",
//       player: bestBowler,
//       value: bestBowler ? `${bestBowler.wickets} wickets` : "No wickets yet",
//     },
//     {
//       title: "BEST ECONOMY",
//       award: "Minimum 1 over bowled",
//       player: bestEconomy,
//       value: bestEconomy ? `${formatNumber(bestEconomy.economy)} economy` : "Awaiting 1-over spells",
//     },
//     {
//       title: "MOST SIXES",
//       award: "Power hitter",
//       player: mostSixes,
//       value: mostSixes ? `${mostSixes.sixes} sixes` : "No sixes yet",
//     },
//   ];

//   const tabs = [
//     { id: "points", label: "Points Table" },
//     { id: "qualification", label: "Semifinal Race" },
//     { id: "rankings", label: "Player Rankings" },
//     { id: "awards", label: "Awards" },
//     { id: "batting", label: "Batting" },
//     { id: "bowling", label: "Bowling" },
//     { id: "results", label: "Match Results" },
//   ];

//   return (
//     <section className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <div>
//           <h2 className="text-2xl font-bold text-slate-900">
//             Tournament Statistics
//           </h2>
//           <p className="mt-1 text-sm text-slate-500">
//             NKV Premier League
//           </p>
//         </div>

//         <button
//           onClick={refreshData}
//           className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
//         >
//           Refresh Statistics
//         </button>
//       </div>

//       <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
//         <StatCard
//           label="Completed Matches"
//           value={completedMatches.length}
//         />
//         <StatCard
//           label="Highest Run Scorer"
//           value={highestScore?.name || "-"}
//           subtitle={highestScore ? `${highestScore.runs} runs` : "No batting data"}
//         />
//         <StatCard
//           label="Leading Wicket Taker"
//           value={bestBowler?.name || "-"}
//           subtitle={bestBowler ? `${bestBowler.wickets} wickets` : "No bowling data"}
//         />
//       </div>

//       <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
//         {tabs.map((tab) => (
//           <button
//             key={tab.id}
//             onClick={() => setActiveTab(tab.id)}
//             className={`rounded-lg px-4 py-2 text-sm font-semibold ${
//               activeTab === tab.id
//                 ? "bg-blue-600 text-white"
//                 : "bg-white text-slate-700 hover:bg-slate-100"
//             }`}
//           >
//             {tab.label}
//           </button>
//         ))}
//       </div>

//       {activeTab === "points" && (
//         <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
//           <table className="w-full min-w-[720px] text-left text-sm">
//             <thead className="bg-slate-100 text-slate-600">
//               <tr>
//                 {["Pos", "Team", "P", "W", "L", "T", "Pts", "NRR"].map((heading) => (
//                   <th key={heading} className="px-4 py-3 font-semibold">
//                     {heading}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody className="text-slate-900">
//               {leagueStats.map((team, index) => (
//                 <tr key={team.id} className="border-t border-slate-100">
//                   <td className="px-4 py-3 font-bold">{index + 1}</td>
//                   <td className="px-4 py-3 font-semibold text-slate-900">
//                     {team.name}
//                   </td>
//                   <td className="px-4 py-3">{team.played}</td>
//                   <td className="px-4 py-3">{team.won}</td>
//                   <td className="px-4 py-3">{team.lost}</td>
//                   <td className="px-4 py-3">{team.tied}</td>
//                   <td className="px-4 py-3 font-bold">{team.points}</td>
//                   <td className="px-4 py-3 font-semibold">
//                     {team.nrr > 0 ? "+" : ""}
//                     {formatNumber(team.nrr)}
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//           <p className="px-4 py-3 text-xs text-slate-500">
//             Points: Win = 2, Tie = 1, Loss = 0. Ranking: points, then NRR.
//             NRR is calculated from completed league matches only.
//           </p>
//         </div>
//       )}

//       {activeTab === "qualification" && (
//         <div className="mt-5 space-y-4">
//           <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
//             <p className="font-bold text-blue-900">Semifinal qualification</p>
//             <p className="mt-1 text-sm text-blue-800">
//               {leagueComplete
//                 ? "League stage completed. The top four teams qualify for the semifinals."
//                 : `${completedLeagueMatches} of ${leagueMatches.length} league matches completed. Status is calculated from current points and each team's remaining fixtures.`}
//             </p>
//           </div>
//           <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
//             <table className="w-full min-w-[650px] text-left text-sm">
//               <thead className="bg-slate-100 text-slate-600">
//                 <tr>
//                   {["Pos", "Team", "Played", "Points", "NRR", "Status"].map((heading) => (
//                     <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody className="text-slate-900">
//                 {qualificationRows.map((team) => (
//                   <tr key={team.id} className="border-t border-slate-100">
//                     <td className="px-4 py-3 font-bold">{team.position}</td>
//                     <td className="px-4 py-3 font-semibold text-slate-900">{team.name}</td>
//                     <td className="px-4 py-3">{team.played}</td>
//                     <td className="px-4 py-3 font-bold">{team.points}</td>
//                     <td className="px-4 py-3">{formatNumber(team.nrr)}</td>
//                     <td className="px-4 py-3 font-bold">
//                       <span className={team.qualification === "Qualified" ? "text-emerald-700" : team.qualification === "Eliminated" ? "text-red-700" : "text-amber-700"}>
//                         {team.qualification}
//                       </span>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//           <div className="grid gap-3 sm:grid-cols-2">
//             <div className="rounded-xl border border-slate-200 bg-white p-4">
//               <p className="text-xs font-bold tracking-wider text-slate-500">SEMI-FINAL 1</p>
//               <p className="mt-2 font-bold text-slate-900">1st Place vs 4th Place</p>
//               <p className="mt-1 text-xs text-slate-500">Top-ranked team faces fourth-ranked team.</p>
//             </div>
//             <div className="rounded-xl border border-slate-200 bg-white p-4">
//               <p className="text-xs font-bold tracking-wider text-slate-500">SEMI-FINAL 2</p>
//               <p className="mt-2 font-bold text-slate-900">2nd Place vs 3rd Place</p>
//               <p className="mt-1 text-xs text-slate-500">Second-ranked team faces third-ranked team.</p>
//             </div>
//           </div>
//         </div>
//       )}

//       {activeTab === "rankings" && (
//         <div className="mt-5 grid gap-4 lg:grid-cols-2">
//           <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
//             <h3 className="px-4 pt-4 font-bold text-slate-900">Batting rankings</h3>
//             <table className="w-full min-w-[420px] text-left text-sm">
//               <thead className="text-slate-500"><tr>{["Rank", "Player", "Runs", "Avg", "SR"].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead>
//               <tbody>
//                 {playerStats.battingList.map((player, index) => (
//                   <tr key={player.playerId} className="border-t border-slate-100 text-slate-800">
//                     <td className="px-3 py-3">{index + 1}</td><td className="px-3 py-3 font-semibold">{player.name}</td><td className="px-3 py-3 font-bold">{player.runs}</td><td className="px-3 py-3">{formatNumber(player.average)}</td><td className="px-3 py-3">{formatNumber(player.strikeRate)}</td>
//                   </tr>
//                 ))}
//                 {playerStats.battingList.length === 0 && <tr><td colSpan="5" className="px-3 py-6 text-center text-slate-500">No batting rankings yet.</td></tr>}
//               </tbody>
//             </table>
//           </div>
//           <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
//             <h3 className="px-4 pt-4 font-bold text-slate-900">Bowling rankings</h3>
//             <table className="w-full min-w-[420px] text-left text-sm">
//               <thead className="text-slate-500"><tr>{["Rank", "Player", "Wickets", "Overs", "Economy"].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead>
//               <tbody>
//                 {playerStats.bowlingList.map((player, index) => (
//                   <tr key={player.playerId} className="border-t border-slate-100 text-slate-800">
//                     <td className="px-3 py-3">{index + 1}</td><td className="px-3 py-3 font-semibold">{player.name}</td><td className="px-3 py-3 font-bold">{player.wickets}</td><td className="px-3 py-3">{formatOvers(player.legalBalls)}</td><td className="px-3 py-3">{formatNumber(player.economy)}</td>
//                   </tr>
//                 ))}
//                 {playerStats.bowlingList.length === 0 && <tr><td colSpan="5" className="px-3 py-6 text-center text-slate-500">No bowling rankings yet.</td></tr>}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       )}

//       {activeTab === "awards" && (
//         <div className="mt-5 grid gap-3 sm:grid-cols-2">
//           {awards.map((award) => (
//             <div key={award.title} className="rounded-xl border border-slate-200 bg-white p-5">
//               <p className="text-xs font-black tracking-widest text-amber-600">{award.title}</p>
//               <h3 className="mt-2 text-lg font-bold text-slate-900">{award.player?.name || "To be decided"}</h3>
//               <p className="mt-1 text-sm font-semibold text-slate-700">{award.value}</p>
//               <p className="mt-2 text-xs text-slate-500">{award.award}</p>
//             </div>
//           ))}
//           <p className="sm:col-span-2 text-xs text-slate-500">Awards are provisional leaders based on completed matches and update when statistics are refreshed.</p>
//         </div>
//       )}

//       {activeTab === "batting" && (
//         <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
//           <table className="w-full min-w-[760px] text-left text-sm">
//             <thead className="bg-slate-100 text-slate-600">
//               <tr>
//                 {["Pos", "Player", "Inns", "Runs", "Balls", "4s", "6s", "Avg", "SR"].map((heading) => (
//                   <th key={heading} className="px-3 py-3 font-semibold">{heading}</th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {playerStats.battingList.map((player, index) => (
//                 <tr
//   key={player.playerId}
//   className="border-t border-slate-100 text-slate-900"
// >
//                   <td className="px-3 py-3">{index + 1}</td>
//                   <td className="px-3 py-3 font-semibold">{player.name}</td>
//                   <td className="px-3 py-3">{player.innings}</td>
//                   <td className="px-3 py-3 font-bold">{player.runs}</td>
//                   <td className="px-3 py-3">{player.balls}</td>
//                   <td className="px-3 py-3">{player.fours}</td>
//                   <td className="px-3 py-3">{player.sixes}</td>
//                   <td className="px-3 py-3">{formatNumber(player.average)}</td>
//                   <td className="px-3 py-3">{formatNumber(player.strikeRate)}</td>
//                 </tr>
//               ))}
//               {playerStats.battingList.length === 0 && (
//                 <tr><td colSpan="9" className="px-4 py-8 text-center text-slate-500">No completed match batting statistics available.</td></tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {activeTab === "bowling" && (
//         <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
//           <table className="w-full min-w-[680px] text-left text-sm">
//             <thead className="bg-slate-100 text-slate-600">
//               <tr>
//                 {["Pos", "Player", "Inns", "Overs", "Runs", "Wkts", "Economy"].map((heading) => (
//                   <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {playerStats.bowlingList.map((player, index) => (
//                 <tr
//   key={player.playerId}
//   className="border-t border-slate-100 text-slate-900"
// >
//                   <td className="px-4 py-3">{index + 1}</td>
//                   <td className="px-4 py-3 font-semibold">{player.name}</td>
//                   <td className="px-4 py-3">{player.innings}</td>
//                   <td className="px-4 py-3">{formatOvers(player.legalBalls)}</td>
//                   <td className="px-4 py-3">{player.runs}</td>
//                   <td className="px-4 py-3 font-bold">{player.wickets}</td>
//                   <td className="px-4 py-3">{formatNumber(player.economy)}</td>
//                 </tr>
//               ))}
//               {playerStats.bowlingList.length === 0 && (
//                 <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-500">No completed match bowling statistics available.</td></tr>
//               )}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {activeTab === "results" && (
//         <div className="mt-5 space-y-3">
//           {completedMatches.length === 0 && (
//             <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500">
//               No completed matches available yet.
//             </div>
//           )}

//           {completedMatches.map(({ match, score }) => {
//             const result = getMatchResult(score);
//             const first = score.innings[0];
//             const second = score.innings[1];

//             return (
//               <div key={match.id} className="rounded-xl border border-slate-200 bg-white p-4">
//                 <div className="flex flex-wrap justify-between gap-2">
//                   <p className="font-bold text-slate-900">
//                     {getTeamName(first.battingTeam)} vs {getTeamName(second.battingTeam)}
//                   </p>
//                   <span className="text-xs font-semibold text-slate-500">
//                     {match.stage || "Match"}
//                   </span>
//                 </div>

//                 <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
//                   {[first, second].map((innings, index) => (
//                     <div key={index} className="rounded-lg bg-slate-50 p-3">
//                       <p className="text-sm font-medium text-slate-700">
//                         {getTeamName(innings.battingTeam)}
//                       </p>
//                       <p className="mt-1 text-xl font-bold text-slate-900">
//                         {innings.total}/{innings.wickets}
//                       </p>
//                       <p className="text-xs text-slate-500">
//                         Overs: {formatOvers(innings.legalBalls)}
//                       </p>
//                     </div>
//                   ))}
//                 </div>

//                 <p className="mt-3 text-sm font-semibold text-blue-700">
//                   {result?.type === "Tie"
//                     ? "Match tied"
//                     : `${getTeamName(result?.winner)} won (${result?.margin})`}
//                 </p>
//               </div>
//             );
//           })}
//         </div>
//       )}
//     </section>
//   );
// }


import { useEffect, useMemo, useState } from "react";
import { initialTeams } from "../data/teams";

const MATCHES_KEY = "nkv-matches";
const PLAYERS_KEY = "nkv-players";
const SCORES_KEY = "nkv-live-scores";
const OVERS_PER_INNINGS = 10;
const BALLS_PER_INNINGS = OVERS_PER_INNINGS * 6;

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getPlayers(playersData) {
  if (Array.isArray(playersData)) return playersData;

  if (playersData && typeof playersData === "object") {
    return Object.values(playersData).flatMap((value) => {
      if (Array.isArray(value)) return value;
      if (value && typeof value === "object") return [value];
      return [];
    });
  }

  return [];
}

// function getTeamName(teamId) {
//   return (
//     initialTeams.find((team) => String(team.id) === String(teamId))?.name ||
//     teamId ||
//     "Unknown Team"
//   );
// }
function getTeamId(teamValue) {
  const value = String(teamValue ?? "").trim().toLowerCase();

  const team = initialTeams.find(
    (item) =>
      String(item.id).toLowerCase() === value ||
      String(item.name).toLowerCase() === value ||
      String(item.short).toLowerCase() === value
  );

  return team?.id || null;
}

function getTeamName(teamValue) {
  const teamId = getTeamId(teamValue);

  return (
    initialTeams.find((team) => team.id === teamId)?.name ||
    teamValue ||
    "Unknown Team"
  );
}
function getPlayerName(players, playerId) {
  return (
    players.find((player) => String(player.id) === String(playerId))?.name ||
    "Unknown Player"
  );
}

function getLegalBalls(innings) {
  return Number(innings?.legalBalls || 0);
}

function isInningsFinished(innings, firstInningsTotal = null) {
  if (!innings) return false;
  if (innings.completed) return true;
  if (Number(innings.wickets || 0) >= 10) return true;
  if (getLegalBalls(innings) >= BALLS_PER_INNINGS) return true;

  // A chasing team has completed its innings once it passes the target.
  if (
    firstInningsTotal !== null &&
    Number(innings.total || 0) > Number(firstInningsTotal)
  ) {
    return true;
  }

  return false;
}

function isCompletedMatch(match, score) {
  if (!score || !Array.isArray(score.innings)) return false;
  if (score.completed) return true;

  const first = score.innings[0];
  const second = score.innings[1];

  if (!first || !second) return false;

  const firstFinished = isInningsFinished(first);
  const secondFinished = isInningsFinished(second, first.total);

  return (
    firstFinished &&
    secondFinished &&
    (match.status === "Completed" || secondFinished)
  );
}

function getMatchResult(score) {
  const first = score?.innings?.[0];
  const second = score?.innings?.[1];

  if (!first || !second) return null;

  const firstRuns = Number(first.total || 0);
  const secondRuns = Number(second.total || 0);

  if (firstRuns === secondRuns) {
    return { type: "Tie", winner: null, margin: "Scores level" };
  }

  if (secondRuns > firstRuns) {
    return {
      type: "Win",
      winner: second.battingTeam,
      margin: "Won by " + Math.max(0, 10 - Number(second.wickets || 0)) + " wickets",
    };
  }

  return {
    type: "Win",
    winner: first.battingTeam,
    margin: (firstRuns - secondRuns) + " runs",
  };
}

function getNrrBalls(innings) {
  // For NRR, an all-out innings is counted as the full 10-over quota.
  if (Number(innings?.wickets || 0) >= 10) {
    return BALLS_PER_INNINGS;
  }

  return getLegalBalls(innings);
}

function formatOvers(balls) {
  const value = Number(balls || 0);
  return `${Math.floor(value / 6)}.${value % 6}`;
}

function calculateNrr(runsFor, ballsFaced, runsAgainst, ballsBowled) {
  if (!ballsFaced || !ballsBowled) return 0;

  const scoringRate = runsFor / (ballsFaced / 6);
  const concedingRate = runsAgainst / (ballsBowled / 6);

  return scoringRate - concedingRate;
}

function formatNumber(value, digits = 2) {
  return Number(value || 0).toFixed(digits);
}

function getStage(match) {
  return String(match?.stage || "").trim().toLowerCase();
}

// function isLeagueMatch(match) {
//   const stage = getStage(match);
//   return stage === "league" || stage === "league stage";
// }
function isLeagueMatch(match) {
  const stage = String(match?.stage || "")
    .trim()
    .toLowerCase();

  // Explicit knockout labels must never contribute to league standings.
  if (/(semi|final|knockout|playoff)/i.test(stage)) return false;

  // Accept common league-stage labels used by the fixture manager.
  if (/(league|round robin|group stage)/i.test(stage)) return true;

  // The NKV Premier League's configured fixture IDs 1–5 are league matches;
  // IDs 6–8 are semifinals and the final. This also supports older fixtures
  // whose stage field is blank or uses a generic label such as "Match 1".
  const fixtureId = Number(match?.id);
  return Number.isInteger(fixtureId) && fixtureId >= 1 && fixtureId <= 5;
}

function getTeamStats(teams, completedMatches, scores) {
  const stats = {};

  teams.forEach((team) => {
    stats[team.id] = {
      id: team.id,
      name: team.name,
      played: 0,
      won: 0,
      lost: 0,
      tied: 0,
      points: 0,
      runsFor: 0,
      ballsFaced: 0,
      runsAgainst: 0,
      ballsBowled: 0,
      nrr: 0,
    };
  });

  completedMatches
    .filter(({ match }) => isLeagueMatch(match))
    .forEach(({ match, score }) => {
      const first = score.innings[0];
      const second = score.innings[1];

      if (!first || !second) return;

    //   const firstTeam = first.battingTeam;
    //   const secondTeam = second.battingTeam;

    //   if (!stats[firstTeam] || !stats[secondTeam]) return;
      const firstTeam = getTeamId(first.battingTeam);
      const secondTeam = getTeamId(second.battingTeam);

      if (!firstTeam || !secondTeam) return;
      if (!stats[firstTeam] || !stats[secondTeam]) return;

      const result = getMatchResult(score);
      if (!result) return;

      const firstRuns = Number(first.total || 0);
      const secondRuns = Number(second.total || 0);

      stats[firstTeam].played += 1;
      stats[secondTeam].played += 1;

      stats[firstTeam].runsFor += firstRuns;
      stats[firstTeam].ballsFaced += getNrrBalls(first);
      stats[firstTeam].runsAgainst += secondRuns;
      stats[firstTeam].ballsBowled += getNrrBalls(second);

      stats[secondTeam].runsFor += secondRuns;
      stats[secondTeam].ballsFaced += getNrrBalls(second);
      stats[secondTeam].runsAgainst += firstRuns;
      stats[secondTeam].ballsBowled += getNrrBalls(first);

      if (result.type === "Tie") {
        stats[firstTeam].tied += 1;
        stats[secondTeam].tied += 1;
        stats[firstTeam].points += 1;
        stats[secondTeam].points += 1;
      } else {
        // Match results may store the winner as a team ID, full name, or short code.
        // Normalize it before using it as a standings key.
        const winnerId = getTeamId(result.winner);
        if (!winnerId || !stats[winnerId]) return;

        const loserId = winnerId === firstTeam ? secondTeam : firstTeam;
        stats[winnerId].won += 1;
        stats[winnerId].points += 2;
        stats[loserId].lost += 1;
      }
    });

  Object.values(stats).forEach((team) => {
    team.nrr = calculateNrr(
      team.runsFor,
      team.ballsFaced,
      team.runsAgainst,
      team.ballsBowled
    );
  });

  return Object.values(stats).sort(
    (a, b) => b.points - a.points || b.nrr - a.nrr
  );
}

function getPlayerStats(completedMatches, players) {
  const batting = {};
  const bowling = {};

  completedMatches.forEach(({ score }) => {
    score.innings.forEach((innings) => {
      Object.entries(innings.batting || {}).forEach(([playerId, record]) => {
        if (!batting[playerId]) {
          batting[playerId] = {
            playerId,
            name: getPlayerName(players, playerId),
            matches: 0,
            innings: 0,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            outs: 0,
          };
        }

        const item = batting[playerId];
        item.innings += 1;
        item.runs += Number(record.runs || 0);
        item.balls += Number(record.balls || 0);
        item.fours += Number(record.fours || 0);
        item.sixes += Number(record.sixes || 0);
        if (record.out) item.outs += 1;
      });

      Object.entries(innings.bowling || {}).forEach(([playerId, record]) => {
        if (!bowling[playerId]) {
          bowling[playerId] = {
            playerId,
            name: getPlayerName(players, playerId),
            innings: 0,
            legalBalls: 0,
            runs: 0,
            wickets: 0,
          };
        }

        const item = bowling[playerId];
        item.innings += 1;
        item.legalBalls += Number(record.legalBalls || 0);
        item.runs += Number(record.runs || 0);
        item.wickets += Number(record.wickets || 0);
      });
    });
  });

  const battingList = Object.values(batting)
    .map((item) => ({
      ...item,
      average: item.outs ? item.runs / item.outs : item.runs,
      strikeRate: item.balls ? (item.runs / item.balls) * 100 : 0,
    }))
    .sort((a, b) => b.runs - a.runs);

  const bowlingList = Object.values(bowling)
    .map((item) => ({
      ...item,
      economy: item.legalBalls
        ? item.runs / (item.legalBalls / 6)
        : 0,
    }))
    .sort((a, b) => b.wickets - a.wickets || a.economy - b.economy);

  const battingById = Object.fromEntries(
    battingList.map((player) => [String(player.playerId), player])
  );
  const bowlingById = Object.fromEntries(
    bowlingList.map((player) => [String(player.playerId), player])
  );

  const allPlayerIds = new Set([
    ...Object.keys(battingById),
    ...Object.keys(bowlingById),
  ]);

  // Transparent all-rounder index: 1 point per run + 20 points per wicket.
  const allRounderList = [...allPlayerIds]
    .map((playerId) => {
      const bat = battingById[playerId];
      const bowl = bowlingById[playerId];
      return {
        playerId,
        name: bat?.name || bowl?.name || "Unknown",
        runs: bat?.runs || 0,
        wickets: bowl?.wickets || 0,
        legalBalls: bowl?.legalBalls || 0,
        index: (bat?.runs || 0) + 20 * (bowl?.wickets || 0),
      };
    })
    .filter((player) => player.runs > 0 && player.wickets > 0)
    .sort((a, b) => b.index - a.index || b.wickets - a.wickets || b.runs - a.runs);

  return { battingList, bowlingList, allRounderList };
}

function StatCard({ label, value, subtitle }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}

export default function TournamentStats() {
  const [data, setData] = useState({
    matches: [],
    players: [],
    scores: {},
  });
  const [activeTab, setActiveTab] = useState("points");

  const refreshData = () => {
    setData({
      matches: readStorage(MATCHES_KEY, []),
      players: getPlayers(readStorage(PLAYERS_KEY, [])),
      scores: readStorage(SCORES_KEY, {}),
    });
  };

  useEffect(() => {
    refreshData();

    const handleStorage = (event) => {
      if (
        !event ||
        [MATCHES_KEY, PLAYERS_KEY, SCORES_KEY].includes(event.key)
      ) {
        refreshData();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", refreshData);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", refreshData);
    };
  }, []);

  const completedMatches = useMemo(() => {
    return data.matches
      .map((match) => ({
        match,
        score: data.scores?.[match.id],
      }))
      .filter(({ match, score }) => isCompletedMatch(match, score));
  }, [data]);

  const leagueStats = useMemo(
    () => getTeamStats(initialTeams, completedMatches, data.scores),
    [completedMatches, data.scores]
  );

  const playerStats = useMemo(
    () => getPlayerStats(completedMatches, data.players),
    [completedMatches, data.players]
  );

  const highestScore = playerStats.battingList[0];
  const bestBowler = playerStats.bowlingList[0];
  const mostSixes = [...playerStats.battingList].sort(
    (a, b) => b.sixes - a.sixes || b.runs - a.runs
  )[0];
  // Award qualification thresholds for this 10-over tournament:
  // batting: at least 10 balls faced; bowling: at least 12 legal balls bowled.
  const bestEconomy = playerStats.bowlingList
    .filter((player) => player.legalBalls >= 12)
    .slice()
    .sort((a, b) => a.economy - b.economy || b.wickets - a.wickets)[0];
  const bestStrikeRate = playerStats.battingList
    .filter((player) => player.balls >= 10)
    .slice()
    .sort((a, b) => b.strikeRate - a.strikeRate || b.runs - a.runs)[0];
  const bestAllRounder = playerStats.allRounderList[0];

  const leagueMatches = data.matches.filter(isLeagueMatch);
  const completedLeagueMatchIds = new Set(
    completedMatches
      .filter(({ match }) => isLeagueMatch(match))
      .map(({ match }) => String(match.id))
  );
  const completedLeagueMatches = completedLeagueMatchIds.size;
  const leagueComplete =
    leagueMatches.length > 0 &&
    completedLeagueMatches >= leagueMatches.length;

  // Calculate each team's maximum possible final points from its remaining
  // scheduled league fixtures. A win is worth 2 points.
  const remainingMatchesByTeam = Object.fromEntries(
    initialTeams.map((team) => [team.id, 0])
  );

  leagueMatches.forEach((match) => {
    if (completedLeagueMatchIds.has(String(match.id))) return;

    const team1 = getTeamId(match.team1);
    const team2 = getTeamId(match.team2);

    if (team1 && remainingMatchesByTeam[team1] !== undefined) {
      remainingMatchesByTeam[team1] += 1;
    }
    if (team2 && remainingMatchesByTeam[team2] !== undefined) {
      remainingMatchesByTeam[team2] += 1;
    }
  });

  const qualificationRows = leagueStats.map((team, index) => {
    const maximumPoints =
      team.points + 2 * (remainingMatchesByTeam[team.id] || 0);

    // If four opponents already have more points than this team can ever
    // reach, this team is mathematically eliminated.
    const opponentsAlreadyUncatchable = leagueStats.filter(
      (opponent) =>
        opponent.id !== team.id && opponent.points > maximumPoints
    ).length;

    // Treat equal possible points as a possible NRR tie-break, so qualification
    // is only confirmed when no more than three opponents can still match or
    // exceed this team's current points.
    const opponentsCanMatchOrPass = leagueStats.filter((opponent) => {
      if (opponent.id === team.id) return false;
      const opponentMaximum =
        opponent.points + 2 * (remainingMatchesByTeam[opponent.id] || 0);
      return opponentMaximum >= team.points;
    }).length;

    let qualification = "In contention";
    if (leagueComplete) {
      qualification = index < 4 ? "Qualified" : "Eliminated";
    } else if (opponentsAlreadyUncatchable >= 4) {
      qualification = "Eliminated";
    } else if (opponentsCanMatchOrPass <= 3) {
      qualification = "Qualified";
    }

    return {
      ...team,
      position: index + 1,
      maximumPoints,
      remainingMatches: remainingMatchesByTeam[team.id] || 0,
      qualification,
    };
  });

  const awards = [
    {
      title: "ORANGE CAP",
      award: "Highest run scorer",
      player: highestScore,
      value: highestScore ? `${highestScore.runs} runs` : "No runs yet",
    },
    {
      title: "PURPLE CAP",
      award: "Leading wicket taker",
      player: bestBowler,
      value: bestBowler ? `${bestBowler.wickets} wickets` : "No wickets yet",
    },
    {
      title: "BEST ECONOMY",
      award: "Minimum 1 over bowled",
      player: bestEconomy,
      value: bestEconomy ? `${formatNumber(bestEconomy.economy)} economy` : "Awaiting 1-over spells",
    },
    {
      title: "MOST SIXES",
      award: "Power hitter",
      player: mostSixes,
      value: mostSixes ? `${mostSixes.sixes} sixes` : "No sixes yet",
    },
    {
      title: "BEST STRIKE RATE",
      award: "Minimum 10 balls faced",
      player: bestStrikeRate,
      value: bestStrikeRate
        ? `${formatNumber(bestStrikeRate.strikeRate)} strike rate`
        : "Awaiting 10-ball qualification",
    },
    {
      title: "BEST ALL-ROUNDER",
      award: "Runs + (20 × wickets)",
      player: bestAllRounder,
      value: bestAllRounder
        ? `${bestAllRounder.runs} runs, ${bestAllRounder.wickets} wickets`
        : "Awaiting batting and bowling contributions",
    },
  ];

  const tabs = [
    { id: "points", label: "Points Table" },
    { id: "qualification", label: "Semifinal Race" },
    { id: "rankings", label: "Player Rankings" },
    { id: "awards", label: "Awards" },
    { id: "batting", label: "Batting" },
    { id: "bowling", label: "Bowling" },
    { id: "results", label: "Match Results" },
  ];

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Tournament Statistics
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            NKV Premier League
          </p>
        </div>

        <button
          onClick={refreshData}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
        >
          Refresh Statistics
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Completed Matches"
          value={completedMatches.length}
        />
        <StatCard
          label="Highest Run Scorer"
          value={highestScore?.name || "-"}
          subtitle={highestScore ? `${highestScore.runs} runs` : "No batting data"}
        />
        <StatCard
          label="Leading Wicket Taker"
          value={bestBowler?.name || "-"}
          subtitle={bestBowler ? `${bestBowler.wickets} wickets` : "No bowling data"}
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              activeTab === tab.id
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "points" && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                {["Pos", "Team", "P", "W", "L", "T", "Pts", "NRR"].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-slate-900">
              {leagueStats.map((team, index) => (
                <tr key={team.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-bold">{index + 1}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {team.name}
                  </td>
                  <td className="px-4 py-3">{team.played}</td>
                  <td className="px-4 py-3">{team.won}</td>
                  <td className="px-4 py-3">{team.lost}</td>
                  <td className="px-4 py-3">{team.tied}</td>
                  <td className="px-4 py-3 font-bold">{team.points}</td>
                  <td className="px-4 py-3 font-semibold">
                    {team.nrr > 0 ? "+" : ""}
                    {formatNumber(team.nrr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-4 py-3 text-xs text-slate-500">
            Points: Win = 2, Tie = 1, Loss = 0. Ranking: points, then NRR.
            NRR is calculated from completed league matches only.
          </p>
        </div>
      )}

      {activeTab === "qualification" && (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="font-bold text-blue-900">Semifinal qualification</p>
            <p className="mt-1 text-sm text-blue-800">
              {leagueComplete
                ? "League stage completed. The top four teams qualify for the semifinals."
                : `${completedLeagueMatches} of ${leagueMatches.length} league matches completed. Status is calculated from current points and each team's remaining fixtures.`}
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  {["Pos", "Team", "Played", "Points", "NRR", "Status"].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-slate-900">
                {qualificationRows.map((team) => (
                  <tr key={team.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-bold">{team.position}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{team.name}</td>
                    <td className="px-4 py-3">{team.played}</td>
                    <td className="px-4 py-3 font-bold">{team.points}</td>
                    <td className="px-4 py-3">{formatNumber(team.nrr)}</td>
                    <td className="px-4 py-3 font-bold">
                      <span className={team.qualification === "Qualified" ? "text-emerald-700" : team.qualification === "Eliminated" ? "text-red-700" : "text-amber-700"}>
                        {team.qualification}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold tracking-wider text-slate-500">SEMI-FINAL 1</p>
              <p className="mt-2 font-bold text-slate-900">1st Place vs 4th Place</p>
              <p className="mt-1 text-xs text-slate-500">Top-ranked team faces fourth-ranked team.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-bold tracking-wider text-slate-500">SEMI-FINAL 2</p>
              <p className="mt-2 font-bold text-slate-900">2nd Place vs 3rd Place</p>
              <p className="mt-1 text-xs text-slate-500">Second-ranked team faces third-ranked team.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "rankings" && (
        <div className="mt-5 space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <h3 className="px-4 pt-4 font-bold text-slate-900">Batting rankings</h3>
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="text-slate-500"><tr>{["Rank", "Player", "Runs", "Avg", "SR"].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead>
              <tbody>
                {playerStats.battingList.map((player, index) => (
                  <tr key={player.playerId} className="border-t border-slate-100 text-slate-800">
                    <td className="px-3 py-3">{index + 1}</td><td className="px-3 py-3 font-semibold">{player.name}</td><td className="px-3 py-3 font-bold">{player.runs}</td><td className="px-3 py-3">{formatNumber(player.average)}</td><td className="px-3 py-3">{formatNumber(player.strikeRate)}</td>
                  </tr>
                ))}
                {playerStats.battingList.length === 0 && <tr><td colSpan="5" className="px-3 py-6 text-center text-slate-500">No batting rankings yet.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <h3 className="px-4 pt-4 font-bold text-slate-900">Bowling rankings</h3>
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="text-slate-500"><tr>{["Rank", "Player", "Wickets", "Overs", "Economy"].map((h) => <th key={h} className="px-3 py-3">{h}</th>)}</tr></thead>
              <tbody>
                {playerStats.bowlingList.map((player, index) => (
                  <tr key={player.playerId} className="border-t border-slate-100 text-slate-800">
                    <td className="px-3 py-3">{index + 1}</td><td className="px-3 py-3 font-semibold">{player.name}</td><td className="px-3 py-3 font-bold">{player.wickets}</td><td className="px-3 py-3">{formatOvers(player.legalBalls)}</td><td className="px-3 py-3">{formatNumber(player.economy)}</td>
                  </tr>
                ))}
                {playerStats.bowlingList.length === 0 && <tr><td colSpan="5" className="px-3 py-6 text-center text-slate-500">No bowling rankings yet.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <h3 className="px-4 pt-4 font-bold text-slate-900">All-rounder rankings</h3>
            <p className="px-4 pt-1 text-xs text-slate-500">
              Ranking index = runs + (20 × wickets). Players must have scored runs and taken at least one wicket.
            </p>
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  {["Rank", "Player", "Runs", "Wickets", "Index"].map((heading) => (
                    <th key={heading} className="px-3 py-3 font-semibold">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-slate-900">
                {playerStats.allRounderList.map((player, index) => (
                  <tr key={player.playerId} className="border-t border-slate-100">
                    <td className="px-3 py-3">{index + 1}</td>
                    <td className="px-3 py-3 font-semibold">{player.name}</td>
                    <td className="px-3 py-3">{player.runs}</td>
                    <td className="px-3 py-3 font-bold">{player.wickets}</td>
                    <td className="px-3 py-3 font-bold">{player.index}</td>
                  </tr>
                ))}
                {playerStats.allRounderList.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-3 py-6 text-center text-slate-500">
                      All-rounder rankings will appear when a player has both batting and bowling contributions.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
     </div>
      )}

      {activeTab === "awards" && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {awards.map((award) => (
            <div key={award.title} className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-black tracking-widest text-amber-600">{award.title}</p>
              <h3 className="mt-2 text-lg font-bold text-slate-900">{award.player?.name || "To be decided"}</h3>
              <p className="mt-1 text-sm font-semibold text-slate-700">{award.value}</p>
              <p className="mt-2 text-xs text-slate-500">{award.award}</p>
            </div>
          ))}
          <p className="sm:col-span-2 text-xs text-slate-500">Awards are provisional leaders based on completed matches. Best Economy requires at least 2 overs bowled; Best Strike Rate requires at least 10 balls faced. All-rounder index = runs + (20 × wickets).</p>
        </div>
      )}

      {activeTab === "batting" && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                {["Pos", "Player", "Inns", "Runs", "Balls", "4s", "6s", "Avg", "SR"].map((heading) => (
                  <th key={heading} className="px-3 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {playerStats.battingList.map((player, index) => (
                <tr
  key={player.playerId}
  className="border-t border-slate-100 text-slate-900"
>
                  <td className="px-3 py-3">{index + 1}</td>
                  <td className="px-3 py-3 font-semibold">{player.name}</td>
                  <td className="px-3 py-3">{player.innings}</td>
                  <td className="px-3 py-3 font-bold">{player.runs}</td>
                  <td className="px-3 py-3">{player.balls}</td>
                  <td className="px-3 py-3">{player.fours}</td>
                  <td className="px-3 py-3">{player.sixes}</td>
                  <td className="px-3 py-3">{formatNumber(player.average)}</td>
                  <td className="px-3 py-3">{formatNumber(player.strikeRate)}</td>
                </tr>
              ))}
              {playerStats.battingList.length === 0 && (
                <tr><td colSpan="9" className="px-4 py-8 text-center text-slate-500">No completed match batting statistics available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "bowling" && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                {["Pos", "Player", "Inns", "Overs", "Runs", "Wkts", "Economy"].map((heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {playerStats.bowlingList.map((player, index) => (
                <tr
  key={player.playerId}
  className="border-t border-slate-100 text-slate-900"
>
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3 font-semibold">{player.name}</td>
                  <td className="px-4 py-3">{player.innings}</td>
                  <td className="px-4 py-3">{formatOvers(player.legalBalls)}</td>
                  <td className="px-4 py-3">{player.runs}</td>
                  <td className="px-4 py-3 font-bold">{player.wickets}</td>
                  <td className="px-4 py-3">{formatNumber(player.economy)}</td>
                </tr>
              ))}
              {playerStats.bowlingList.length === 0 && (
                <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-500">No completed match bowling statistics available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === "results" && (
        <div className="mt-5 space-y-3">
          {completedMatches.length === 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-slate-500">
              No completed matches available yet.
            </div>
          )}

          {completedMatches.map(({ match, score }) => {
            const result = getMatchResult(score);
            const first = score.innings[0];
            const second = score.innings[1];

            return (
              <div key={match.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-bold text-slate-900">
                    {getTeamName(first.battingTeam)} vs {getTeamName(second.battingTeam)}
                  </p>
                  <span className="text-xs font-semibold text-slate-500">
                    {match.stage || "Match"}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[first, second].map((innings, index) => (
                    <div key={index} className="rounded-lg bg-slate-50 p-3">
                      <p className="text-sm font-medium text-slate-700">
                        {getTeamName(innings.battingTeam)}
                      </p>
                      <p className="mt-1 text-xl font-bold text-slate-900">
                        {innings.total}/{innings.wickets}
                      </p>
                      <p className="text-xs text-slate-500">
                        Overs: {formatOvers(innings.legalBalls)}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-3 text-sm font-semibold text-blue-700">
                  {result?.type === "Tie"
                    ? "Match tied"
                    : `${getTeamName(result?.winner)} won (${result?.margin})`}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}