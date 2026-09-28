// src/routes/admin/analysis/league/ai_report/+page.server.js
// Assembles the "Weekly Standings Doc For AI Summary" context document for a given week:
//   - the previous week's written summary (weekly_summaries, week N-1)
//   - this week's matchup results + weekly high/low (matchups, week N)
//   - standings after week N with week-over-week movement (cumulative standings ranks)
//   - biggest riser/faller this week, current win/loss streaks, and weekly high/low counts
// The output is a plain-text report the admin copies into the AI summary generator.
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
		if (seasons.length === 0) return { seasons: [], selectedSeasonId: null, weeks: [], report: null };

		const requestedSeason = Number(url.searchParams.get('season_id'));
		const selectedSeasonId = seasons.some((s) => s.season_id === requestedSeason) ? requestedSeason : seasons[0].season_id;
		const seasonYear = seasons.find((s) => s.season_id === selectedSeasonId)?.season_year;

		// Matchups for the season (used for both the matchup list and cumulative standings).
		const rawMatchups = (
			await query(
				`SELECT week, team1_id, team2_id, team1_score::float AS s1, team2_score::float AS s2
				 FROM matchups WHERE season_id = $1 ORDER BY week`,
				[selectedSeasonId]
			)
		).rows;
		const allWeeks = [...new Set(rawMatchups.map((m) => m.week))].sort((a, b) => a - b);
		if (allWeeks.length === 0) return { seasons, selectedSeasonId, seasonYear, weeks: [], report: null };

		const requestedWeek = Number(url.searchParams.get('week'));
		const week = allWeeks.includes(requestedWeek) ? requestedWeek : allWeeks[allWeeks.length - 1];
		const weeksThrough = allWeeks.filter((w) => w <= week);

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

		// Per-team weekly results (win/loss + points) up to the target week.
		const wk = {}; // manager_id -> { week -> {pf,pa,win} }
		teams.forEach((t) => (wk[t.manager_id] = {}));
		for (const m of rawMatchups) {
			if (m.week > week) continue;
			wk[m.team1_id] && (wk[m.team1_id][m.week] = { pf: m.s1, pa: m.s2, win: m.s1 > m.s2 });
			wk[m.team2_id] && (wk[m.team2_id][m.week] = { pf: m.s2, pa: m.s1, win: m.s2 > m.s1 });
		}

		// Cumulative standings rank after each week (wins, then PF).
		const cum = {};
		teams.forEach((t) => (cum[t.manager_id] = { w: 0, l: 0, pf: 0 }));
		const rankByWeek = {};
		for (const w of weeksThrough) {
			for (const t of teams) {
				const g = wk[t.manager_id][w];
				if (!g) continue;
				if (g.pf > g.pa) cum[t.manager_id].w++;
				else if (g.pf < g.pa) cum[t.manager_id].l++;
				cum[t.manager_id].pf += g.pf;
			}
			const sorted = [...teams].sort((a, b) => cum[b.manager_id].w - cum[a.manager_id].w || cum[b.manager_id].pf - cum[a.manager_id].pf);
			rankByWeek[w] = {};
			sorted.forEach((t, i) => (rankByWeek[w][t.manager_id] = i + 1));
		}
		const prevWeek = weeksThrough.length > 1 ? weeksThrough[weeksThrough.length - 2] : null;

		// Standings rows after target week, with WoW change.
		const standings = teams
			.map((t) => {
				const rank = rankByWeek[week][t.manager_id];
				const prevRank = prevWeek ? rankByWeek[prevWeek][t.manager_id] : hasDraft ? slot[t.manager_id] ?? null : null;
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
			.sort((a, b) => a.rank - b.rank);

		// This week's matchups + high/low.
		const thisWeek = rawMatchups.filter((m) => m.week === week);
		const games = thisWeek.map((m) => {
			const t1 = { name: name[m.team1_id], score: m.s1 };
			const t2 = { name: name[m.team2_id], score: m.s2 };
			const [winner, loser] = m.s1 >= m.s2 ? [t1, t2] : [t2, t1];
			return { winner, loser };
		});
		const weekScores = thisWeek.flatMap((m) => [
			{ name: name[m.team1_id], score: m.s1 },
			{ name: name[m.team2_id], score: m.s2 }
		]);
		const high = weekScores.reduce((a, b) => (b.score > a.score ? b : a), weekScores[0] || null);
		const low = weekScores.reduce((a, b) => (b.score < a.score ? b : a), weekScores[0] || null);

		// Biggest riser / faller this week.
		let up = null, down = null;
		if (prevRank_exists(standings)) {
			for (const s of standings) {
				if (s.change == null) continue;
				if (s.change > 0 && (!up || s.change > up.change)) up = { name: s.name, change: s.change, before: s.prevRank, after: s.rank };
				if (s.change < 0 && (!down || s.change < down.change)) down = { name: s.name, change: s.change, before: s.prevRank, after: s.rank };
			}
		}

		// Current win/loss streak after target week (in-season).
		const streaks = teams
			.map((t) => {
				let type = null, len = 0;
				for (const w of weeksThrough) {
					const g = wk[t.manager_id][w];
					if (!g) continue;
					const r = g.win ? 'W' : g.pf < g.pa ? 'L' : 'T';
					if (r === 'T') { type = null; len = 0; continue; }
					if (r === type) len++;
					else { type = r; len = 1; }
				}
				return { name: t.name, type, len };
			})
			.filter((s) => s.len >= 2)
			.sort((a, b) => b.len - a.len);

		// Weekly high/low counts (season to date through target week).
		const highCount = {}, lowCount = {};
		for (const w of weeksThrough) {
			const scores = teams.map((t) => ({ id: t.manager_id, s: wk[t.manager_id][w]?.pf })).filter((x) => x.s != null);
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

		const report = buildReport({ week, seasonYear, prevWeek, prevSummary, games, high, low, standings, up, down, streaks, highList, lowList, hasDraft });

		return { seasons, selectedSeasonId, seasonYear, weeks: allWeeks, week, report, prevSummaryMissing: !!prevWeek && !prevSummary };
	} catch (error) {
		console.error('Error building AI report:', error);
		return { seasons: [], selectedSeasonId: null, weeks: [], report: null, error: error.message };
	}
}

function prevRank_exists(standings) {
	return standings.some((s) => s.change != null);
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
	L.push(`Week ${d.week}:`);
	L.push('');
	L.push('Previous Summary');
	L.push(d.prevSummary ? d.prevSummary.trim() : d.prevWeek ? `(No written summary saved for Week ${d.prevWeek}.)` : '(No previous week — this is the first week.)');
	L.push('');
	L.push(`This Week's Results (Week ${d.week})`);
	for (const g of d.games) L.push(`${g.winner.name} (${f2(g.winner.score)}) def. ${g.loser.name} (${f2(g.loser.score)})`);
	if (d.high) L.push(`Weekly High: ${d.high.name} (${f2(d.high.score)})`);
	if (d.low) L.push(`Weekly Low: ${d.low.name} (${f2(d.low.score)})`);
	L.push('');
	L.push(`Standings After Week ${d.week}`);
	for (const s of d.standings) {
		const mv = moveNote(s);
		L.push(`${s.rank}. ${s.name} (${s.w}-${s.l}, ${f2(s.pf)} PF)${mv ? ` — ${mv}` : ''}`);
	}
	L.push('');
	L.push(`Week-over-Week Movement (Week ${d.week})`);
	L.push(d.up ? `Largest Jump Up: ${d.up.name} (+${d.up.change}, ${d.up.before} → ${d.up.after})` : 'Largest Jump Up: —');
	L.push(d.down ? `Largest Jump Down: ${d.down.name} (${d.down.change}, ${d.down.before} → ${d.down.after})` : 'Largest Jump Down: —');
	L.push('');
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
