// src/routes/admin/analysis/league/wow_record/+page.server.js
// Recreates the spreadsheet's "Houston WoW Record" tab: week-over-week standings movement.
// Sections: Standings (each team's rank per week + draft slot baseline), WoW Change (places
// moved each week), and Largest Jump Up / Down (the biggest riser/faller each week).
//
// Regular-season weeks derive from cumulative standings (wins, then points-for as tiebreak)
// from the matchups table. Playoff weeks follow the bracket instead: each week re-ranks teams
// by their placement so far (same rules as the main site's historical_rankings), so weeks 15/16
// show the bracket climbing toward the final standings. The draft slot (round-1 pick order) is
// the week-0 baseline for week 1's movement.
import { query } from '$lib/db';

export async function load({ url }) {
	try {
		const seasons = (
			await query(`
				SELECT s.season_id, s.season_year
				FROM seasons s
				WHERE EXISTS (SELECT 1 FROM matchups m WHERE m.season_id = s.season_id)
				ORDER BY s.season_year DESC
			`)
		).rows;
		if (seasons.length === 0) return { seasons: [], selectedSeasonId: null, weeks: [], rows: [], jumpsUp: [], jumpsDown: [] };

		const requested = Number(url.searchParams.get('season_id'));
		const selectedSeasonId = seasons.some((s) => s.season_id === requested) ? requested : seasons[0].season_id;
		const seasonYear = seasons.find((s) => s.season_id === selectedSeasonId)?.season_year;

		// Regular-season games drive the cumulative standings (wins, then points-for).
		const games = (
			await query(
				`
				SELECT week, team1_id AS mgr, team1_score::float AS pf, team2_score::float AS pa FROM matchups WHERE season_id = $1
				UNION ALL
				SELECT week, team2_id AS mgr, team2_score::float AS pf, team1_score::float AS pa FROM matchups WHERE season_id = $1
				ORDER BY week
			`,
				[selectedSeasonId]
			)
		).rows;

		// Playoff games (a bracket, not cumulative standings). Each placement game decides a
		// final spot; this mirrors the main site's historical_rankings logic.
		const playoffGames = (
			await query(
				`SELECT week, bracket, round_name, team1_id, team1_score::float AS s1, team2_id, team2_score::float AS s2
				 FROM playoffs WHERE season_id = $1 ORDER BY week`,
				[selectedSeasonId]
			)
		).rows;
		const playoffWeeks = [...new Set(playoffGames.map((g) => g.week))].sort((a, b) => a - b);

		const teams = (
			await query(
				`SELECT t.manager_id, COALESCE(t.team_name, m.username) AS team_name
				 FROM teams t JOIN managers m ON m.manager_id = t.manager_id WHERE t.season_id = $1`,
				[selectedSeasonId]
			)
		).rows;

		const draftRows = (
			await query(
				`SELECT dp.manager_id, dp.pick_in_round AS slot
				 FROM draft_picks dp JOIN drafts d ON d.draft_id = dp.draft_id
				 WHERE d.season_id = $1 AND dp.round_number = 1`,
				[selectedSeasonId]
			)
		).rows;
		const slot = {};
		for (const d of draftRows) slot[d.manager_id] = d.slot;
		const hasDraft = draftRows.length > 0;

		const regWeeks = [...new Set(games.map((g) => g.week))].sort((a, b) => a - b);
		const weeks = [...new Set([...regWeeks, ...playoffWeeks])].sort((a, b) => a - b);

		// Cumulative standings rank after each REGULAR week (wins, then points-for), plus a
		// snapshot of each team's cumulative W-L at each week for the week-filtered table.
		const cum = {};
		teams.forEach((t) => (cum[t.manager_id] = { w: 0, l: 0, pf: 0 }));
		const rankByWeek = {}; // week -> { manager_id: rank }
		const recByWeek = {}; // week -> { manager_id: {w,l} }
		for (const wk of regWeeks) {
			for (const g of games) {
				if (g.week !== wk) continue;
				const c = cum[g.mgr];
				if (!c) continue;
				if (g.pf > g.pa) c.w++;
				else if (g.pf < g.pa) c.l++;
				c.pf += g.pf;
			}
			const sorted = [...teams].sort(
				(a, b) => cum[b.manager_id].w - cum[a.manager_id].w || cum[b.manager_id].pf - cum[a.manager_id].pf
			);
			rankByWeek[wk] = {};
			recByWeek[wk] = {};
			sorted.forEach((t, i) => {
				rankByWeek[wk][t.manager_id] = i + 1;
				recByWeek[wk][t.manager_id] = { w: cum[t.manager_id].w, l: cum[t.manager_id].l };
			});
		}

		// Playoff weeks follow the bracket. Seeding and records freeze at the end of the regular
		// season; each playoff week re-ranks teams by their bracket placement so far.
		const lastRegWeek = regWeeks[regWeeks.length - 1];
		const regRank = rankByWeek[lastRegWeek] ?? {}; // final regular-season seed (tiebreaker)
		const frozenRec = recByWeek[lastRegWeek] ?? {}; // record shown through the playoffs

		// 'Championship' -> 1, '3rd Place' -> 3, ... ; Semi/Quarter Finals don't decide a spot.
		const placementBase = (roundName) => {
			if (!roundName) return null;
			if (/^championship$/i.test(roundName.trim())) return 1;
			const m = roundName.trim().match(/^(\d+)\s*(?:st|nd|rd|th)\s+place$/i);
			return m ? parseInt(m[1], 10) : null;
		};

		for (const wk of playoffWeeks) {
			const decided = new Map(); // manager_id -> final placement from a played placement game
			const provisional = new Map(); // manager_id -> provisional base from an earlier bracket game
			for (const g of playoffGames) {
				if (g.week > wk) continue;
				const winner = g.s1 >= g.s2 ? g.team1_id : g.team2_id;
				const loser = g.s1 >= g.s2 ? g.team2_id : g.team1_id;
				const base = placementBase(g.round_name);
				if (base != null) {
					decided.set(winner, base);
					decided.set(loser, base + 1);
				} else {
					// Semi/quarter final: winners are headed for the top of their bracket half,
					// losers the bottom (Championship bracket ranks above Consolation).
					const wBase = g.bracket === 'Championship' ? 1 : 5;
					const lBase = g.bracket === 'Championship' ? 3 : 7;
					if (g.team1_id != null) provisional.set(winner, wBase);
					if (g.team2_id != null) provisional.set(loser, lBase);
				}
			}
			// Order every team: decided placement first, then provisional bracket position, then
			// teams who missed the playoffs — ties broken by regular-season seed.
			const MISSED = 100;
			const placeOf = (mgr) => decided.get(mgr) ?? provisional.get(mgr) ?? MISSED;
			const sorted = [...teams].sort(
				(a, b) =>
					placeOf(a.manager_id) - placeOf(b.manager_id) ||
					(regRank[a.manager_id] ?? 99) - (regRank[b.manager_id] ?? 99)
			);
			rankByWeek[wk] = {};
			recByWeek[wk] = {};
			sorted.forEach((t, i) => {
				rankByWeek[wk][t.manager_id] = i + 1;
				recByWeek[wk][t.manager_id] = frozenRec[t.manager_id] ?? { w: 0, l: 0 };
			});
		}

		const lastWeek = weeks[weeks.length - 1];
		// Per-team rows: draft slot, rank per week, WoW change per week.
		const rows = teams
			.map((t) => {
				const ranks = {};
				const changes = {};
				let prev = hasDraft ? slot[t.manager_id] ?? null : null;
				for (const wk of weeks) {
					const r = rankByWeek[wk][t.manager_id];
					ranks[wk] = r;
					changes[wk] = prev == null ? null : prev - r; // + = moved up
					prev = r;
				}
				return {
					manager_id: t.manager_id,
					team_name: t.team_name,
					draft: hasDraft ? slot[t.manager_id] ?? null : null,
					ranks,
					changes,
					final_rank: rankByWeek[lastWeek]?.[t.manager_id] ?? null
				};
			})
			.sort((a, b) => (a.final_rank ?? 99) - (b.final_rank ?? 99));

		// Largest jump up / down each week (biggest positive / negative change that week).
		const jumpsUp = [];
		const jumpsDown = [];
		for (const wk of weeks) {
			let up = null;
			let down = null;
			for (const row of rows) {
				const ch = row.changes[wk];
				if (ch == null) continue;
				const before = wk === weeks[0] ? row.draft : row.ranks[weeks[weeks.indexOf(wk) - 1]];
				const entry = { week: wk, team_name: row.team_name, change: ch, before, after: row.ranks[wk] };
				if (ch > 0 && (!up || ch > up.change)) up = entry;
				if (ch < 0 && (!down || ch < down.change)) down = entry;
			}
			if (up) jumpsUp.push(up);
			if (down) jumpsDown.push(down);
		}

		// Per-week standings snapshot (rank, team, cumulative W-L through that week, WoW change)
		// for the week-filtered table at the bottom of the page.
		const weeklyStandings = {};
		for (const wk of weeks) {
			weeklyStandings[wk] = teams
				.map((t) => {
					const row = rows.find((r) => r.manager_id === t.manager_id);
					return {
						team_name: t.team_name,
						rank: rankByWeek[wk][t.manager_id],
						wins: recByWeek[wk][t.manager_id].w,
						losses: recByWeek[wk][t.manager_id].l,
						change: row ? row.changes[wk] : null
					};
				})
				.sort((a, b) => a.rank - b.rank);
		}

		return { seasons, selectedSeasonId, seasonYear, weeks, playoffWeeks, rows, jumpsUp, jumpsDown, hasDraft, weeklyStandings };
	} catch (error) {
		console.error('Error loading WoW record:', error);
		return { seasons: [], selectedSeasonId: null, weeks: [], rows: [], jumpsUp: [], jumpsDown: [], error: error.message };
	}
}
