// src/routes/admin/analysis/league/season_review/+page.server.js
// Recreates the spreadsheet's "Houston Points New" tab as a live, season-selectable review.
// Core v1 sections: regular-season standings, regular/playoff/total splits, and final
// standings (by total record). Everything is computed from the database.
//
// Conventions this relies on (verified against the data):
//   - matchups  = regular-season games; playoffs = playoff games.
//   - matchups/playoffs.team1_id/team2_id and weekly_scoring.team_id all hold MANAGER_id.
//   - team_score / *_score is points-for; points-against is the opponent's score in the game.
//   - a team's season name lives in teams.team_name (teams.manager_id + teams.season_id).
import { query } from '$lib/db';

export async function load({ url }) {
	try {
		// Seasons that actually have games, newest first — drives the dropdown.
		const seasons = (
			await query(`
				SELECT s.season_id, s.season_year
				FROM seasons s
				WHERE EXISTS (SELECT 1 FROM matchups m WHERE m.season_id = s.season_id)
				ORDER BY s.season_year DESC
			`)
		).rows;

		if (seasons.length === 0) {
			return { seasons: [], selectedSeasonId: null, teams: [] };
		}

		const requested = Number(url.searchParams.get('season_id'));
		const selectedSeasonId = seasons.some((s) => s.season_id === requested)
			? requested
			: seasons[0].season_id;
		const selectedSeasonYear = seasons.find((s) => s.season_id === selectedSeasonId)?.season_year;

		// Per-team regular / playoff / total splits, points for/against, and per-game averages.
		const teams = (
			await query(
				`
				WITH games AS (
					SELECT team1_id AS mgr, team1_score AS pf, team2_score AS pa, 'reg' AS phase FROM matchups WHERE season_id = $1
					UNION ALL SELECT team2_id, team2_score, team1_score, 'reg' FROM matchups WHERE season_id = $1
					UNION ALL SELECT team1_id, team1_score, team2_score, 'pl'  FROM playoffs WHERE season_id = $1
					UNION ALL SELECT team2_id, team2_score, team1_score, 'pl'  FROM playoffs WHERE season_id = $1
				),
				agg AS (
					SELECT mgr,
						COUNT(*) FILTER (WHERE phase='reg')                     AS reg_g,
						COUNT(*) FILTER (WHERE phase='reg' AND pf > pa)         AS reg_w,
						COUNT(*) FILTER (WHERE phase='reg' AND pf < pa)         AS reg_l,
						COUNT(*) FILTER (WHERE phase='reg' AND pf = pa)         AS reg_t,
						COALESCE(SUM(pf) FILTER (WHERE phase='reg'), 0)         AS reg_pf,
						COALESCE(SUM(pa) FILTER (WHERE phase='reg'), 0)         AS reg_pa,
						COUNT(*) FILTER (WHERE phase='pl')                      AS pl_g,
						COUNT(*) FILTER (WHERE phase='pl' AND pf > pa)          AS pl_w,
						COUNT(*) FILTER (WHERE phase='pl' AND pf < pa)          AS pl_l,
						COALESCE(SUM(pf) FILTER (WHERE phase='pl'), 0)          AS pl_pf,
						COALESCE(SUM(pa) FILTER (WHERE phase='pl'), 0)          AS pl_pa,
						COUNT(*)                                                AS tot_g,
						COUNT(*) FILTER (WHERE pf > pa)                         AS tot_w,
						COUNT(*) FILTER (WHERE pf < pa)                         AS tot_l,
						COALESCE(SUM(pf), 0)                                    AS tot_pf,
						COALESCE(SUM(pa), 0)                                    AS tot_pa
					FROM games
					GROUP BY mgr
				)
				SELECT
					t.manager_id,
					COALESCE(t.team_name, m.username) AS team_name,
					m.username,
					COALESCE(a.reg_g,0)::int  AS reg_g,
					COALESCE(a.reg_w,0)::int  AS reg_w,
					COALESCE(a.reg_l,0)::int  AS reg_l,
					COALESCE(a.reg_t,0)::int  AS reg_t,
					ROUND(COALESCE(a.reg_pf,0),2)::float AS reg_pf,
					ROUND(COALESCE(a.reg_pa,0),2)::float AS reg_pa,
					ROUND(COALESCE(a.reg_pf,0) / NULLIF(a.reg_g,0), 2)::float AS reg_avg_pf,
					ROUND(COALESCE(a.reg_pa,0) / NULLIF(a.reg_g,0), 2)::float AS reg_avg_pa,
					COALESCE(a.pl_g,0)::int   AS pl_g,
					COALESCE(a.pl_w,0)::int   AS pl_w,
					COALESCE(a.pl_l,0)::int   AS pl_l,
					ROUND(COALESCE(a.pl_pf,0),2)::float  AS pl_pf,
					ROUND(COALESCE(a.pl_pa,0),2)::float  AS pl_pa,
					COALESCE(a.tot_g,0)::int  AS tot_g,
					COALESCE(a.tot_w,0)::int  AS tot_w,
					COALESCE(a.tot_l,0)::int  AS tot_l,
					ROUND(COALESCE(a.tot_pf,0),2)::float AS tot_pf,
					ROUND(COALESCE(a.tot_pa,0),2)::float AS tot_pa,
					ROUND(COALESCE(a.tot_pf,0) / NULLIF(a.tot_g,0), 2)::float AS tot_avg_pf,
					ROUND(COALESCE(a.tot_pa,0) / NULLIF(a.tot_g,0), 2)::float AS tot_avg_pa
				FROM teams t
				JOIN managers m ON m.manager_id = t.manager_id
				LEFT JOIN agg a ON a.mgr = t.manager_id
				WHERE t.season_id = $1
				ORDER BY reg_w DESC, reg_pf DESC
			`,
				[selectedSeasonId]
			)
		).rows;

		// Per-team, per-week regular-season results (for the weekly matrices below the standings).
		const weekly = (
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

		const weeks = [...new Set(weekly.map((w) => w.week))].sort((a, b) => a - b);
		const byMgr = {};
		for (const r of weekly) {
			(byMgr[r.mgr] ??= {})[r.week] = {
				pf: r.pf,
				pa: r.pa,
				diff: Number((r.pf - r.pa).toFixed(2)),
				win: r.pf > r.pa,
				loss: r.pf < r.pa
			};
		}
		for (const t of teams) {
			const wk = byMgr[t.manager_id] || {};
			t.weekly = wk;
			const diffs = Object.values(wk).map((x) => x.diff);
			t.largest_win = diffs.length ? Math.max(...diffs) : null;
			t.largest_loss = diffs.length ? Math.min(...diffs) : null;
			const decided = t.reg_w + t.reg_l;
			t.win_pct = decided ? Math.round((t.reg_w / decided) * 100) : null;
		}

		// Bench matrices. The actual half-PPR per-player league points live in the Sleeper
		// matchup data (staging_sleeper_matchups.players_points), which reconciles exactly to the
		// team score when the `starters` are summed. Bench points = all rostered players' points
		// minus the starters' points. This only exists for Sleeper seasons (2024+).
		const benchRows = (
			await query(
				`
				WITH bench AS (
					SELECT sm.week, sm.roster_id, sm.sleeper_matchup_id, sm.points AS team_score,
						(SELECT COALESCE(SUM(v::numeric),0) FROM jsonb_each_text(sm.players_points) e(k,v))
						- (SELECT COALESCE(SUM((sm.players_points->>st)::numeric),0) FROM jsonb_array_elements_text(sm.starters) a(st))
						AS bench_pts
					FROM staging_sleeper_matchups sm
					WHERE sm.season_year = $1
				),
				mapped AS (
					SELECT b.*, t.manager_id
					FROM bench b
					JOIN teams t ON t.season_id = $2 AND t.platform_team_id = b.roster_id::text
				)
				SELECT m.manager_id, m.week,
					ROUND(m.bench_pts, 2)::float AS bench_pts,
					ROUND(o.bench_pts, 2)::float AS opp_bench,
					ROUND(100.0 * m.bench_pts / NULLIF(m.team_score, 0), 1)::float AS bench_pct
				FROM mapped m
				JOIN mapped o ON o.week = m.week AND o.sleeper_matchup_id = m.sleeper_matchup_id AND o.roster_id <> m.roster_id
			`,
				[selectedSeasonYear, selectedSeasonId]
			)
		).rows;

		const benchByMgr = {};
		for (const r of benchRows) {
			(benchByMgr[r.manager_id] ??= {})[r.week] = {
				bench: r.bench_pts,
				opp: r.opp_bench,
				pct: r.bench_pct
			};
		}
		const hasBench = benchRows.length > 0;
		for (const t of teams) {
			const bw = benchByMgr[t.manager_id] || {};
			t.bench = bw;
			const vals = Object.values(bw);
			const n = vals.length;
			t.bench_avg = n ? Number((vals.reduce((a, b) => a + b.bench, 0) / n).toFixed(2)) : null;
			t.opp_bench_avg = n ? Number((vals.reduce((a, b) => a + b.opp, 0) / n).toFixed(2)) : null;
			t.bench_pct_avg = n ? Number((vals.reduce((a, b) => a + b.pct, 0) / n).toFixed(1)) : null;
		}

		return { seasons, selectedSeasonId, teams, weeks, hasBench };
	} catch (error) {
		console.error('Error loading season review:', error);
		return { seasons: [], selectedSeasonId: null, teams: [], error: error.message };
	}
}
