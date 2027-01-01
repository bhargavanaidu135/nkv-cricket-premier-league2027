import TeamManagement from "./components/TeamManagement";
import MatchManagement from "./components/MatchManagement";
import MatchSetup from "./components/MatchSetup";
import LiveScoring from "./components/LiveScoring";
import TournamentStats from "./components/TournamentStats";
import {
  Trophy,
  CalendarDays,
  Users,
  Activity,
  ChevronRight,
  ArrowUpRight,
  Medal,
  ShieldCheck,
  Menu,
  Target,
} from 'lucide-react'

const teams = [
  { name: 'NKV Warriors', color: 'from-blue-600 to-blue-900', short: 'WAR' },
  { name: 'NKV Kings', color: 'from-red-600 to-red-900', short: 'KIN' },
  { name: 'NKV Lions', color: 'from-emerald-600 to-emerald-900', short: 'LIO' },
  { name: 'NKV Blasters', color: 'from-purple-600 to-purple-900', short: 'BLA' },
  { name: 'NKV Royals', color: 'from-amber-500 to-orange-700', short: 'ROY' },
]

const fixtures = [
  { match: 1, team1: 'NKV Warriors', team2: 'NKV Kings', type: 'LEAGUE' },
  { match: 2, team1: 'NKV Lions', team2: 'NKV Blasters', type: 'LEAGUE' },
  { match: 3, team1: 'NKV Royals', team2: 'NKV Warriors', type: 'LEAGUE' },
  { match: 4, team1: 'NKV Kings', team2: 'NKV Lions', type: 'LEAGUE' },
  { match: 5, team1: 'NKV Blasters', team2: 'NKV Royals', type: 'LEAGUE' },
  { match: 6, team1: '1st Place', team2: '4th Place', type: 'SEMI FINAL 1' },
  { match: 7, team1: '2nd Place', team2: '3rd Place', type: 'SEMI FINAL 2' },
  { match: 8, team1: 'Winner SF1', team2: 'Winner SF2', type: 'GRAND FINAL' },
]

// const points = teams.map((team, index) => ({
//   ...team,
//   position: index + 1,
//   played: 0,
//   won: 0,
//   lost: 0,
//   tied: 0,
//   points: 0,
//   nrr: '-',
// }))

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-7">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-yellow-500">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 text-sm text-slate-400">{description}</p>
      )}
    </div>
  )
}

function App() {
  return (
    <div className="min-h-screen bg-[#07111f] text-white">

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07111f]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

          <a href="#home" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-500 text-slate-950">
              <Trophy size={25} />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-wide">
                NKV <span className="text-yellow-400">PREMIER LEAGUE</span>
              </h1>
              <p className="text-[10px] tracking-[0.2em] text-slate-400">
                PLAY • COMPETE • WIN
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-300 md:flex">
            <a href="#home" className="hover:text-yellow-400">Home</a>
            <a href="#teams" className="hover:text-yellow-400">Teams</a>
            <a href="#fixtures" className="hover:text-yellow-400">Fixtures</a>
            <a href="#points" className="hover:text-yellow-400">Points Table</a>
            <a href="#statistics" className="hover:text-yellow-400">Statistics</a>
          </nav>

          <a
            href="#admin"
            className="hidden rounded-lg bg-yellow-500 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-yellow-400 sm:block"
          >
            ADMIN PANEL
          </a>

          <button className="rounded-lg border border-white/10 p-2 md:hidden" aria-label="Menu">
            <Menu size={22} />
          </button>
        </div>
      </header>

      {/* Hero */}
      <main id="home">
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(234,179,8,0.17),transparent_45%),radial-gradient(ellipse_at_bottom_left,rgba(37,99,235,0.17),transparent_50%)]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28 lg:px-8">

            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-yellow-500/30 bg-yellow-500/10 px-4 py-2 text-xs font-bold tracking-widest text-yellow-400">
                <Trophy size={15} />
                VILLAGE CRICKET CHAMPIONSHIP
              </div>

              <h1 className="text-5xl font-black leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
                NKV
                <span className="block text-yellow-400">PREMIER</span>
                <span className="block">LEAGUE</span>
              </h1>

              <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
                Five teams. One trophy. One champion.
                Celebrate the spirit of cricket, competition
                and village unity.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <a
                  href="#fixtures"
                  className="inline-flex items-center gap-2 rounded-lg bg-yellow-500 px-6 py-3 font-black text-slate-950 hover:bg-yellow-400"
                >
                  EXPLORE FIXTURES <ChevronRight size={18} />
                </a>
                <a
                  href="#points"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-6 py-3 font-bold hover:border-yellow-400 hover:text-yellow-400"
                >
                  POINTS TABLE
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-yellow-500/10 blur-3xl" />
              <div className="relative rounded-3xl border border-yellow-500/20 bg-gradient-to-br from-slate-800 to-[#0b1627] p-7 shadow-2xl sm:p-10">
                <div className="mb-7 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.25em] text-yellow-400">
                    TOURNAMENT OVERVIEW
                  </span>
                  <Trophy className="text-yellow-400" size={26} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { value: '05', label: 'TEAMS', icon: Users },
                    { value: '08', label: 'MATCHES', icon: CalendarDays },
                    { value: '10', label: 'OVERS', icon: Activity },
                    { value: '01', label: 'CHAMPION', icon: Medal },
                  ].map((stat) => {
                    const Icon = stat.icon
                    return (
                      <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                        <Icon className="mb-3 text-yellow-400" size={22} />
                        <div className="text-4xl font-black">{stat.value}</div>
                        <div className="mt-1 text-[11px] font-bold tracking-widest text-slate-400">
                          {stat.label}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-6 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-center">
                  <p className="text-sm font-bold tracking-widest text-yellow-400">
                    PLAY • COMPETE • WIN
                  </p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Teams */}
        <section id="teams" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="THE COMPETITORS"
            title="Meet the five teams"
            description="Five teams competing for the NKV Premier League championship."
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {teams.map((team, index) => (
              <div key={team.name} className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101d30] transition hover:-translate-y-1 hover:border-yellow-500/40">
                <div className={`flex h-32 items-center justify-center bg-gradient-to-br ${team.color}`}>
                  <div className="text-5xl font-black text-white/90">
                    {team.short}
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold text-yellow-500">TEAM 0{index + 1}</p>
                  <h3 className="mt-2 text-lg font-black">{team.name}</h3>
                  <p className="mt-2 text-xs text-slate-500">11 players</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Fixtures */}
        <section id="fixtures" className="border-y border-white/10 bg-[#0b1728]">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="MATCH CENTRE"
              title="Tournament fixtures"
              description="Five league matches, two semi-finals and one grand final."
            />

            <div className="grid gap-4 md:grid-cols-2">
              {fixtures.map((fixture) => (
                <div key={fixture.match} className="rounded-xl border border-white/10 bg-[#101d30] p-5 transition hover:border-yellow-500/40">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-xs font-bold tracking-widest text-yellow-500">
                      MATCH {String(fixture.match).padStart(2, '0')}
                    </span>
                    <span className="rounded-full bg-white/5 px-3 py-1 text-[10px] font-bold text-slate-400">
                      {fixture.type}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="flex-1 text-sm font-extrabold sm:text-base">
                      {fixture.team1}
                    </span>
                    <span className="text-sm font-black text-yellow-400">VS</span>
                    <span className="flex-1 text-right text-sm font-extrabold sm:text-base">
                      {fixture.team2}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="flex items-center gap-2 text-xs text-slate-500">
                      <CalendarDays size={14} /> Date: TBD
                    </span>
                    <span className="text-xs font-bold text-slate-400">
                      10 OVERS
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Points table */}
        {/* <section id="points" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="LEAGUE STANDINGS"
            title="Points table"
            description="Team standings will update automatically after each completed match."
          />

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#101d30]">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-white/[0.04] text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  {['Pos', 'Team', 'P', 'W', 'L', 'Pts', 'NRR'].map((heading) => (
                    <th key={heading} className="px-5 py-4">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {points.map((team) => (
                  <tr key={team.name} className="border-t border-white/10 hover:bg-white/[0.03]">
                    <td className="px-5 py-5 font-bold text-yellow-400">
                      {team.position}
                    </td>
                    <td className="px-5 py-5 font-bold">{team.name}</td>
                    <td className="px-5 py-5 text-slate-400">{team.played}</td>
                    <td className="px-5 py-5 text-emerald-400">{team.won}</td>
                    <td className="px-5 py-5 text-red-400">{team.lost}</td>
                    <td className="px-5 py-5 font-black text-yellow-400">{team.points}</td>
                    <td className="px-5 py-5 text-slate-400">{team.nrr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            P: Played | W: Won | L: Lost | Pts: Points | NRR: Net Run Rate
          </p>
        </section> */}
{/* Live Points Table and Tournament Statistics */}
<section id="points" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
  <TournamentStats />
</section>

        {/* Statistics */}
        <section id="statistics" className="border-y border-white/10 bg-[#0b1728]">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="PLAYER PERFORMANCE"
              title="Tournament statistics"
              description="Player leaderboards will populate as match results are recorded."
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: 'MOST RUNS', subtitle: 'Orange Cap', icon: Target },
                { title: 'MOST WICKETS', subtitle: 'Purple Cap', icon: Trophy },
                { title: 'BEST ECONOMY', subtitle: 'Bowling Leader', icon: Activity },
                { title: 'MOST SIXES', subtitle: 'Power Hitter', icon: Medal },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="rounded-xl border border-white/10 bg-[#101d30] p-6">
                    <Icon size={27} className="mb-5 text-yellow-400" />
                    <p className="text-xs font-bold tracking-widest text-slate-400">{item.title}</p>
                    <h3 className="mt-2 text-xl font-black">TBD</h3>
                    <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {<section id="admin">
           <TeamManagement />
           <MatchManagement />
           <MatchSetup />
           <LiveScoring />
         </section>}
        <section id="admin-info" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-yellow-500/20 bg-gradient-to-r from-yellow-500/10 to-slate-900 p-8 sm:p-12">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 flex items-center gap-2 text-yellow-400">
                  <ShieldCheck size={20} />
                  <span className="text-xs font-bold tracking-widest">ADMINISTRATION</span>
                </div>
                <h2 className="text-2xl font-black sm:text-3xl">Manage the tournament</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Team management, player registration and live match scoring.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-lg border border-yellow-500/30 px-5 py-3 text-sm font-bold text-yellow-400">
                Admin module – coming next <ArrowUpRight size={17} />
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#050c16]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-center sm:flex-row sm:px-6 lg:px-8">
          <p className="font-black tracking-wider">
            NKV <span className="text-yellow-400">PREMIER LEAGUE</span>
          </p>
          <p className="text-xs text-slate-500">
            Play • Compete • Win | Powered by NKV
          </p>
        </div>
      </footer>

    </div>
  )
}

export default App