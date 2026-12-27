// src/routes/admin/analysis/league/ai_report/+page.server.js
// Assembles the "Weekly Standings Doc For AI Summary" context document for a given week:
//   - the previous week's written summary (weekly_summaries, week N-1)
//   - this week's results + weekly high/low (regular season = matchups, playoffs = playoffs)
//   - standings with week-over-week movement (regular season), or final seeding (playoffs)
//   - biggest riser/faller, current win/loss streaks, and weekly high/low counts
// Regular-season weeks come from `matchups`; playoff weeks (15+) come from `playoffs`, which
// carries bracket/round_name. The output is plain text the admin copies into the generator.
import { query } from '$lib/db';

export async function load({ url }) {
	try {
		const seasons = (
			await query(`
				SELECT s.season_id, s.season_year
				FROM seasons s WHERE EXISTS (SELECT 1 FROM matchups m WHERE m.season_id = s.season_id)
				ORDER BY s.season_year DESC
			`)
		).rows;
		if (seasons.length === 0) return { seasons: [], selectedSeasonId: null, weeks: [], playoffWeeks: [], report: null };

		const requestedSeason = Number(url.searchParams.get('season_id'));
		const selectedSeasonId = seasons.some((s) => s.season_id === requestedSeason) ? requestedSeason : seasons[0].season_id;
		const seasonYear = seasons.find((s) => s.season_id === selectedSeasonId)?.season_year;

		// Regular-season matchups + playoff games for the season.
		const rawMatchups = (
			await query(
				`SELECT week, team1_id, team2_id, team1_score::float AS s1, team2_score::float AS s2
				 FROM matchups WHERE season_id = $1 ORDER BY week`,
				[selectedSeasonId]
			)
		).rows;
		const rawPlayoffs = (
			await query(
				`SELECT week, team1_id, team2_id, team1_score::float AS s1, team2_score::float AS s2, bracket, round_name
				 FROM playoffs WHERE season_id = $1 ORDER BY week`,
				[selectedSeasonId]
			)
		).rows;

		const regWeeks = [...new Set(rawMatchups.map((m) => m.week))].sort((a, b) => a - b);
		const playoffWeeks = [...new Set(rawPlayoffs.map((m) => m.week))].sort((a, b) => a - b);
		const allWeeks = [...new Set([...regWeeks, ...playoffWeeks])].sort((a, b) => a - b);
		if (allWeeks.length === 0) return { seasons, selectedSeasonId, seasonYear, weeks: [], playoffWeeks: [], report: null };

		const requestedWeek = Number(url.searchParams.get('week'));
		const week = allWeeks.includes(requestedWeek) ? requestedWeek : allWeeks[allWeeks.length - 1];
		const isPlayoff = playoffWeeks.includes(week) && !regWeeks.includes(week);
		const lastRegWeek = regWeeks.length ? regWeeks[regWeeks.length - 1] : null;
		// Standings freeze at the end of the regular season; through which week do we tally them?
		const standingsThroughWeek = isPlayoff ? lastRegWeek : week;
		const regWeeksThrough = regWeeks.filter((w) => w <= standingsThroughWeek);
		const prevWeek = allWeeks.filter((w) => w < week).slice(-1)[0] ?? null;

		// Names + draft slots.
		const teams = (
			await query(
				`SELECT t.manager_id, COALESCE(t.team_name, m.username) AS name
				 FROM teams t JOIN managers m ON m.manager_id = t.manager_id WHERE t.season_id = $1`,
				[selectedSeasonId]
			)
		).rows;
		const name = {};
		teams.forEach((t) => (name[t.manager_id] = t.name));
		const draftRows = (
			await query(
				`SELECT dp.manager_id, dp.pick_in_round AS slot FROM draft_picks dp
				 JOIN drafts d ON d.draft_id = dp.draft_id WHERE d.season_id = $1 AND dp.round_number = 1`,
				[selectedSeasonId]
			)
		).rows;
		const slot = {};
		draftRows.forEach((d) => (slot[d.manager_id] = d.slot));
		const hasDraft = draftRows.length > 0;

		// Per-team weekly results from BOTH tables (for streaks + weekly high/low counts).
		const wkAll = {}; // manager_id -> { week -> {pf,pa,win} }
		teams.forEach((t) => (wkAll[t.manager_id] = {}));
		const addGame = (mgr, pf, pa, w) => {
			if (wkAll[mgr]) wkAll[mgr][w] = { pf, pa, win: pf > pa };
		};
		for (const m of [...rawMatchups, ...rawPlayoffs]) {
			if (m.week > week) continue;
			addGame(m.team1_id, m.s1, m.s2, m.week);
			addGame(m.team2_id, m.s2, m.s1, m.week);
		}

		// Cumulative regular-season standings through the regular-season weeks only.
		const cum = {};
		teams.forEach((t) => (cum[t.manager_id] = { w: 0, l: 0, pf: 0 }));
		const rankByWeek = {};
		for (const w of regWeeksThrough) {
			for (const m of rawMatchups) {
				if (m.week !== w) continue;
				if (cum[m.team1_id]) { if (m.s1 > m.s2) cum[m.team1_id].w++; else if (m.s1 < m.s2) cum[m.team1_id].l++; cum[m.team1_id].pf += m.s1; }
				if (cum[m.team2_id]) { if (m.s2 > m.s1) cum[m.team2_id].w++; else if (m.s2 < m.s1) cum[m.team2_id].l++; cum[m.team2_id].pf += m.s2; }
			}
			const sorted = [...teams].sort((a, b) => cum[b.manager_id].w - cum[a.manager_id].w || cum[b.manager_id].pf - cum[a.manager_id].pf);
			rankByWeek[w] = {};
			sorted.forEach((t, i) => (rankByWeek[w][t.manager_id] = i + 1));
		}
		// Week whose ranks the standings movement compares against (regular season only).
		const standingsPrevWeek = !isPlayoff ? regWeeksThrough.slice(-2)[0] ?? null : null;

		const standings = regWeeksThrough.length
			? teams
					.map((t) => {
						const rank = rankByWeek[standingsThroughWeek][t.manager_id];
						const prevRank = standingsPrevWeek
							? rankByWeek[standingsPrevWeek][t.manager_id]
							: !isPlayoff && hasDraft
								? slot[t.manager_id] ?? null
								: null;
						return {
							name: t.name,
							rank,
							prevRank,
							change: prevRank == null ? null : prevRank - rank,
							w: cum[t.manager_id].w,
							l: cum[t.manager_id].l,
							pf: Number(cum[t.manager_id].pf.toFixed(2))
						};
					})
					.sort((a, b) => a.rank - b.rank)
			: [];

		// This week's results + high/low (from the right table).
		const source = isPlayoff ? rawPlayoffs : rawMatchups;
		const thisWeek = source.filter((m) => m.week === week);
		const games = thisWeek.map((m) => {
			const t1 = { name: name[m.team1_id], score: m.s1 };
			const t2 = { name: name[m.team2_id], score: m.s2 };
			const [winner, loser] = m.s1 >= m.s2 ? [t1, t2] : [t2, t1];
			const round = [m.bracket, m.round_name].filter(Boolean).join(' ') || null;
			return { winner, loser, round };
		});
		const weekScores = thisWeek.flatMap((m) => [
			{ name: name[m.team1_id], score: m.s1 },
			{ name: name[m.team2_id], score: m.s2 }
		]);
		const high = weekScores.length ? weekScores.reduce((a, b) => (b.score > a.score ? b : a)) : null;
		const low = weekScores.length ? weekScores.reduce((a, b) => (b.score < a.score ? b : a)) : null;

		// Biggest riser / faller this week (regular season only).
		let up = null, down = null;
		if (!isPlayoff) {
			for (const s of standings) {
				if (s.change == null) continue;
				if (s.change > 0 && (!up || s.change > up.change)) up = { name: s.name, change: s.change, before: s.prevRank, after: s.rank };
				if (s.change < 0 && (!down || s.change < down.change)) down = { name: s.name, change: s.change, before: s.prevRank, after: s.rank };
			}
		}

		// Current win/loss streak through the target week (spans regular season into playoffs).
		const weeksForStreak = allWeeks.filter((w) => w <= week);
		const streaks = teams
			.map((t) => {
				let type = null, len = 0;
				for (const w of weeksForStreak) {
					const g = wkAll[t.manager_id][w];
					if (!g) continue;
					const r = g.pf > g.pa ? 'W' : g.pf < g.pa ? 'L' : 'T';
					if (r === 'T') { type = null; len = 0; continue; }
					if (r === type) len++;
					else { type = r; len = 1; }
				}
				return { name: t.name, type, len };
			})
			.filter((s) => s.len >= 2)
			.sort((a, b) => b.len - a.len);

		// Weekly high/low counts (season to date through the target week).
		const highCount = {}, lowCount = {};
		for (const w of weeksForStreak) {
			const scores = teams.map((t) => ({ id: t.manager_id, s: wkAll[t.manager_id][w]?.pf })).filter((x) => x.s != null);
			if (!scores.length) continue;
			const hi = scores.reduce((a, b) => (b.s > a.s ? b : a));
			const lo = scores.reduce((a, b) => (b.s < a.s ? b : a));
			highCount[hi.id] = (highCount[hi.id] || 0) + 1;
			lowCount[lo.id] = (lowCount[lo.id] || 0) + 1;
		}
		const highList = Object.entries(highCount).map(([id, c]) => ({ name: name[id], count: c })).sort((a, b) => b.count - a.count);
		const lowList = Object.entries(lowCount).map(([id, c]) => ({ name: name[id], count: c })).sort((a, b) => b.count - a.count);

		// Previous week's written summary.
		let prevSummary = null;
		if (prevWeek) {
			const r = (
				await query(`SELECT summary_text FROM weekly_summaries WHERE season_id = $1 AND week = $2`, [selectedSeasonId, prevWeek])
			).rows;
			prevSummary = r[0]?.summary_text ?? null;
		}

		const report = buildReport({
			week, seasonYear, prevWeek, prevSummary, games, high, low, standings, up, down, streaks, highList, lowList,
			isPlayoff, standingsThroughWeek
		});

		return {
			seasons, selectedSeasonId, seasonYear, weeks: allWeeks, playoffWeeks, week, isPlayoff, report,
			prevSummaryMissing: !!prevWeek && !prevSummary
		};
	} catch (error) {
		console.error('Error building AI report:', error);
		return { seasons: [], selectedSeasonId: null, weeks: [], playoffWeeks: [], report: null, error: error.message };
	}
}

const f2 = (n) => Number(n).toFixed(2);
const moveNote = (s) => {
	if (s.change == null) return '';
	if (s.change > 0) return `up ${s.change}`;
	if (s.change < 0) return `down ${-s.change}`;
	return 'no change';
};

function buildReport(d) {
	const L = [];
	L.push(d.isPlayoff ? `Week ${d.week} (Playoffs):` : `Week ${d.week}:`);
	L.push('');
	L.push('Previous Summary');
	L.push(d.prevSummary ? d.prevSummary.trim() : d.prevWeek ? `(No written summary saved for Week ${d.prevWeek}.)` : '(No previous week — this is the first week.)');
	L.push('');
	L.push(d.isPlayoff ? `This Week's Playoff Results (Week ${d.week})` : `This Week's Results (Week ${d.week})`);
	for (const g of d.games) {
		const tag = d.isPlayoff && g.round ? ` — ${g.round}` : '';
		L.push(`${g.winner.name} (${f2(g.winner.score)}) def. ${g.loser.name} (${f2(g.loser.score)})${tag}`);
	}
	if (d.high) L.push(`Weekly High: ${d.high.name} (${f2(d.high.score)})`);
	if (d.low) L.push(`Weekly Low: ${d.low.name} (${f2(d.low.score)})`);
	L.push('');
	if (d.standings.length) {
		L.push(d.isPlayoff ? `Final Regular-Season Standings (playoff seeding)` : `Standings After Week ${d.week}`);
		for (const s of d.standings) {
			const mv = d.isPlayoff ? '' : moveNote(s);
			L.push(`${s.rank}. ${s.name} (${s.w}-${s.l}, ${f2(s.pf)} PF)${mv ? ` — ${mv}` : ''}`);
		}
		L.push('');
	}
	if (!d.isPlayoff) {
		L.push(`Week-over-Week Movement (Week ${d.week})`);
		L.push(d.up ? `Largest Jump Up: ${d.up.name} (+${d.up.change}, ${d.up.before} → ${d.up.after})` : 'Largest Jump Up: —');
		L.push(d.down ? `Largest Jump Down: ${d.down.name} (${d.down.change}, ${d.down.before} → ${d.down.after})` : 'Largest Jump Down: —');
		L.push('');
	}
	L.push('Streaks of Note');
	if (d.streaks.length) {
		for (const s of d.streaks) L.push(`${s.name}: ${s.len}-week ${s.type === 'W' ? 'winning' : 'losing'} streak`);
	} else {
		L.push('(No active 2+ game streaks.)');
	}
	L.push('');
	L.push('Most Points in a Week (season to date)');
	for (const h of d.highList) L.push(`${h.name}: ${h.count} time${h.count === 1 ? '' : 's'}`);
	if (d.high) L.push(`This week's high: ${d.high.name} (${f2(d.high.score)})`);
	L.push('');
	L.push('Fewest Points in a Week (season to date)');
	for (const lo of d.lowList) L.push(`${lo.name}: ${lo.count} time${lo.count === 1 ? '' : 's'}`);
	if (d.low) L.push(`This week's low: ${d.low.name} (${f2(d.low.score)})`);
	return L.join('\n');
}
