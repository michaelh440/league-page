<script>
	import { goto } from '$app/navigation';

	export let data;

	$: seasons = data.seasons ?? [];
	$: teams = data.teams ?? [];
	$: selectedSeasonId = data.selectedSeasonId;
	$: seasonYear = seasons.find((s) => s.season_id === selectedSeasonId)?.season_year;

	// Regular-season standings come pre-sorted (wins, then points-for) from the server.
	$: regular = teams;
	// Final standings = combined regular + playoff record.
	$: final = [...teams].sort(
		(a, b) => b.tot_w - a.tot_w || b.tot_pf - a.tot_pf || b.tot_avg_pf - a.tot_avg_pf
	);
	$: hasPlayoffs = teams.some((t) => t.pl_g > 0);

	// Weekly matrices (regular season): weeks + per-week league max/min/avg for highlighting.
	$: weeks = data.weeks ?? [];
	$: pfWeek = weekStats('pf', weeks, teams);
	$: paWeek = weekStats('pa', weeks, teams);
	function weekStats(key, weeks, teams) {
		const o = {};
		for (const w of weeks) {
			const vals = teams.map((t) => t.weekly?.[w]?.[key]).filter((v) => v != null);
			if (vals.length)
				o[w] = {
					max: Math.max(...vals),
					min: Math.min(...vals),
					avg: vals.reduce((a, b) => a + b, 0) / vals.length
				};
		}
		return o;
	}

	function onSeason(e) {
		goto(`?season_id=${e.target.value}`, { noScroll: true, keepFocus: true });
	}
	const rec = (w, l, t = 0) => (t ? `${w}-${l}-${t}` : `${w}-${l}`);
	const num = (n) => (n == null ? '—' : Number(n).toFixed(2));
	const pct = (n) => (n == null ? '—' : `${n}%`);
	const pct1 = (n) => (n == null ? '' : `${Number(n).toFixed(1)}%`);
	const sdiff = (n) => (n == null ? '' : (n > 0 ? '+' : '') + Number(n).toFixed(2));
	$: hasBench = data.hasBench;

	// Running win/loss streak per week (resets when the result flips), + longest W/L streaks.
	function streakOf(t) {
		let type = null,
			n = 0,
			longW = 0,
			longL = 0;
		const cells = weeks.map((w) => {
			const c = t.weekly?.[w];
			if (!c || (!c.win && !c.loss)) {
				type = null;
				n = 0;
				return c ? { t: 'T', n: 0 } : null; // tie breaks the streak; no game = blank
			}
			const r = c.win ? 'W' : 'L';
			if (type === r) n++;
			else {
				type = r;
				n = 1;
			}
			if (r === 'W') longW = Math.max(longW, n);
			else longL = Math.max(longL, n);
			return { t: r, n };
		});
		return { cells, longW, longL };
	}
	const streakLabel = (c) =>
		`${c.n} ${c.t === 'W' ? (c.n === 1 ? 'Win' : 'Wins') : c.n === 1 ? 'Loss' : 'Losses'}`;
</script>

<svelte:head><title>Season Review | Admin</title></svelte:head>

<div class="sr">
	<div class="nav"><a href="/admin/analysis" class="back">← Back to Analysis</a></div>

	<header>
		<div>
			<h1>📊 Season Review</h1>
			<p>Standings, points, and regular / playoff / total splits — the live version of the “Houston Points” tab.</p>
		</div>
		<label class="season">
			<span>Season</span>
			<select on:change={onSeason}>
				{#each seasons as s}
					<option value={s.season_id} selected={s.season_id === selectedSeasonId}>{s.season_year}</option>
				{/each}
			</select>
		</label>
	</header>

	{#if data.error}
		<div class="alert">❌ {data.error}</div>
	{:else if teams.length === 0}
		<div class="empty">No game data for this season yet.</div>
	{:else}
		<!-- 1. Regular season standings -->
		<section>
			<h2>Regular Season Standings <span class="yr">{seasonYear}</span></h2>
			<div class="scroll">
				<table>
					<thead>
						<tr>
							<th class="r">#</th><th>Team</th><th>Manager</th>
							<th class="n">W</th><th class="n">L</th>
							<th class="n">PF</th><th class="n">PA</th>
							<th class="n">Avg PF</th><th class="n">Avg PA</th>
						</tr>
					</thead>
					<tbody>
						{#each regular as t, i}
							<tr>
								<td class="r rank">{i + 1}</td>
								<td class="team">{t.team_name}</td>
								<td class="muted">{t.username}</td>
								<td class="n">{t.reg_w}</td><td class="n">{t.reg_l}</td>
								<td class="n">{num(t.reg_pf)}</td><td class="n">{num(t.reg_pa)}</td>
								<td class="n hi">{num(t.reg_avg_pf)}</td><td class="n">{num(t.reg_avg_pa)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>

		<!-- 1b. Weekly matrices (regular season) -->
		<section>
			<h2>Weekly Breakdown <span class="yr">regular season</span></h2>

			<!-- Wins / Losses -->
			<h3>Wins / Losses</h3>
			<div class="scroll">
				<table class="matrix">
					<thead>
						<tr>
							<th class="sticky">Team</th>
							{#each weeks as w}<th class="n">{w}</th>{/each}
							<th class="n sum">Win %</th><th class="n sum">W</th><th class="n sum">L</th>
						</tr>
					</thead>
					<tbody>
						{#each regular as t}
							<tr>
								<td class="team sticky">{t.team_name}</td>
								{#each weeks as w}
									{@const c = t.weekly?.[w]}
									<td class="wk {c ? (c.win ? 'win' : c.loss ? 'loss' : 'tie') : ''}">{c ? (c.win ? 'W' : c.loss ? 'L' : 'T') : ''}</td>
								{/each}
								<td class="n sum">{pct(t.win_pct)}</td>
								<td class="n sum">{t.reg_w}</td>
								<td class="n sum">{t.reg_l}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<!-- Streaks -->
			<h3>Streaks</h3>
			<div class="scroll">
				<table class="matrix">
					<thead>
						<tr>
							<th class="sticky">Team</th>
							{#each weeks as w}<th class="n">{w}</th>{/each}
							<th class="n sum">Longest W</th><th class="n sum">Longest L</th>
						</tr>
					</thead>
					<tbody>
						{#each regular as t}
							{@const sc = streakOf(t)}
							<tr>
								<td class="team sticky">{t.team_name}</td>
								{#each sc.cells as cell}
									<td class="wk streak {cell ? (cell.t === 'W' ? 'win' : cell.t === 'L' ? 'loss' : '') : ''}">{cell && cell.t !== 'T' ? streakLabel(cell) : ''}</td>
								{/each}
								<td class="n sum">{sc.longW}</td>
								<td class="n sum">{sc.longL}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<!-- Points Scored -->
			<h3>Points Scored</h3>
			<div class="scroll">
				<table class="matrix">
					<thead>
						<tr>
							<th class="sticky">Team</th>
							{#each weeks as w}<th class="n">{w}</th>{/each}
							<th class="n sum">Total</th><th class="n sum">Avg</th>
						</tr>
					</thead>
					<tbody>
						{#each regular as t}
							<tr>
								<td class="team sticky">{t.team_name}</td>
								{#each weeks as w}
									{@const c = t.weekly?.[w]}
									{@const s = pfWeek[w]}
									<td class="wk n {c && s ? (c.pf === s.max ? 'best' : c.pf === s.min ? 'worst' : '') : ''}">{c ? num(c.pf) : ''}</td>
								{/each}
								<td class="n sum">{num(t.reg_pf)}</td>
								<td class="n sum hi">{num(t.reg_avg_pf)}</td>
							</tr>
						{/each}
					</tbody>
					<tfoot>
						<tr>
							<td class="sticky foot">Average</td>
							{#each weeks as w}<td class="n foot">{pfWeek[w] ? num(pfWeek[w].avg) : ''}</td>{/each}
							<td class="foot"></td><td class="foot"></td>
						</tr>
					</tfoot>
				</table>
			</div>

			<!-- Points Against -->
			<h3>Points Against</h3>
			<div class="scroll">
				<table class="matrix">
					<thead>
						<tr>
							<th class="sticky">Team</th>
							{#each weeks as w}<th class="n">{w}</th>{/each}
							<th class="n sum">Avg</th>
						</tr>
					</thead>
					<tbody>
						{#each regular as t}
							<tr>
								<td class="team sticky">{t.team_name}</td>
								{#each weeks as w}
									{@const c = t.weekly?.[w]}
									{@const s = paWeek[w]}
									<td class="wk n {c && s ? (c.pa === s.max ? 'worst' : c.pa === s.min ? 'best' : '') : ''}">{c ? num(c.pa) : ''}</td>
								{/each}
								<td class="n sum">{num(t.reg_avg_pa)}</td>
							</tr>
						{/each}
					</tbody>
					<tfoot>
						<tr>
							<td class="sticky foot">Average</td>
							{#each weeks as w}<td class="n foot">{paWeek[w] ? num(paWeek[w].avg) : ''}</td>{/each}
							<td class="foot"></td>
						</tr>
					</tfoot>
				</table>
			</div>

			<!-- Point Differential -->
			<h3>Point Differential</h3>
			<div class="scroll">
				<table class="matrix">
					<thead>
						<tr>
							<th class="sticky">Team</th>
							{#each weeks as w}<th class="n">{w}</th>{/each}
							<th class="n sum">Avg</th><th class="n sum">Lg Win</th><th class="n sum">Lg Loss</th>
						</tr>
					</thead>
					<tbody>
						{#each regular as t}
							<tr>
								<td class="team sticky">{t.team_name}</td>
								{#each weeks as w}
									{@const c = t.weekly?.[w]}
									<td class="wk n {c ? (c.diff > 0 ? 'pos' : c.diff < 0 ? 'neg' : '') : ''}">{c ? sdiff(c.diff) : ''}</td>
								{/each}
								<td class="n sum">{t.reg_avg_pf != null && t.reg_avg_pa != null ? sdiff(t.reg_avg_pf - t.reg_avg_pa) : '—'}</td>
								<td class="n sum pos">{t.largest_win != null ? sdiff(t.largest_win) : '—'}</td>
								<td class="n sum neg">{t.largest_loss != null ? sdiff(t.largest_loss) : '—'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<!-- Points Left on the Bench -->
			<h3>Points Left on the Bench</h3>
			{#if !hasBench}
				<p class="note">Bench points come from Sleeper per-player scoring, available for 2024 onward — not recorded for this season.</p>
			{:else}
				<div class="scroll">
					<table class="matrix">
						<thead>
							<tr>
								<th class="sticky">Team</th>
								{#each weeks as w}<th class="n">{w}</th>{/each}
								<th class="n sum">Avg</th>
							</tr>
						</thead>
						<tbody>
							{#each regular as t}
								<tr>
									<td class="team sticky">{t.team_name}</td>
									{#each weeks as w}
										{@const b = t.bench?.[w]}
										<td class="wk n">{b ? num(b.bench) : ''}</td>
									{/each}
									<td class="n sum hi">{num(t.bench_avg)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>

				<!-- Points Left on the Bench By Opponent -->
				<h3>Points Left on the Bench By Opponent</h3>
				<div class="scroll">
					<table class="matrix">
						<thead>
							<tr>
								<th class="sticky">Team</th>
								{#each weeks as w}<th class="n">{w}</th>{/each}
								<th class="n sum">Avg</th>
							</tr>
						</thead>
						<tbody>
							{#each regular as t}
								<tr>
									<td class="team sticky">{t.team_name}</td>
									{#each weeks as w}
										{@const b = t.bench?.[w]}
										<td class="wk n">{b ? num(b.opp) : ''}</td>
									{/each}
									<td class="n sum">{num(t.opp_bench_avg)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>

				<!-- Bench Percentage of Points Scored -->
				<h3>Bench Percentage of Points Scored</h3>
				<div class="scroll">
					<table class="matrix">
						<thead>
							<tr>
								<th class="sticky">Team</th>
								{#each weeks as w}<th class="n">{w}</th>{/each}
								<th class="n sum">Avg</th>
							</tr>
						</thead>
						<tbody>
							{#each regular as t}
								<tr>
									<td class="team sticky">{t.team_name}</td>
									{#each weeks as w}
										{@const b = t.bench?.[w]}
										<td class="wk n">{b ? pct1(b.pct) : ''}</td>
									{/each}
									<td class="n sum">{t.bench_pct_avg != null ? pct1(t.bench_pct_avg) : '—'}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</section>

		<!-- 2. Regular / Playoff / Total splits -->
		<section>
			<h2>Regular · Playoff · Total</h2>
			{#if !hasPlayoffs}
				<p class="note">No playoff games recorded for {seasonYear} yet — playoff columns will fill in once they're loaded.</p>
			{/if}
			<div class="scroll">
				<table class="splits">
					<thead>
						<tr>
							<th rowspan="2">Team</th><th rowspan="2">Manager</th>
							<th colspan="3" class="grp">Regular</th>
							<th colspan="3" class="grp alt">Playoff</th>
							<th colspan="3" class="grp">Total</th>
						</tr>
						<tr>
							<th class="n">Rec</th><th class="n">PF</th><th class="n">PA</th>
							<th class="n alt">Rec</th><th class="n alt">PF</th><th class="n alt">PA</th>
							<th class="n">Rec</th><th class="n">PF</th><th class="n">PA</th>
						</tr>
					</thead>
					<tbody>
						{#each regular as t}
							<tr>
								<td class="team">{t.team_name}</td>
								<td class="muted">{t.username}</td>
								<td class="n mono">{rec(t.reg_w, t.reg_l, t.reg_t)}</td>
								<td class="n">{num(t.reg_pf)}</td><td class="n">{num(t.reg_pa)}</td>
								<td class="n mono alt">{rec(t.pl_w, t.pl_l)}</td>
								<td class="n alt">{num(t.pl_pf)}</td><td class="n alt">{num(t.pl_pa)}</td>
								<td class="n mono strong">{rec(t.tot_w, t.tot_l)}</td>
								<td class="n strong">{num(t.tot_pf)}</td><td class="n">{num(t.tot_pa)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>

		<!-- 3. Final standings (by total record) -->
		<section>
			<h2>Final Standings <span class="yr">by total record</span></h2>
			<div class="scroll">
				<table>
					<thead>
						<tr>
							<th class="r">#</th><th>Team</th><th>Manager</th>
							<th class="n">W</th><th class="n">L</th>
							<th class="n">PF</th><th class="n">PA</th>
							<th class="n">Avg PF</th><th class="n">Avg PA</th>
						</tr>
					</thead>
					<tbody>
						{#each final as t, i}
							<tr>
								<td class="r rank">{i + 1}</td>
								<td class="team">{t.team_name}</td>
								<td class="muted">{t.username}</td>
								<td class="n">{t.tot_w}</td><td class="n">{t.tot_l}</td>
								<td class="n">{num(t.tot_pf)}</td><td class="n">{num(t.tot_pa)}</td>
								<td class="n hi">{num(t.tot_avg_pf)}</td><td class="n">{num(t.tot_avg_pa)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p class="note">Ordered by combined regular + playoff record (then points for). True championship placement from the bracket can be layered in later.</p>
		</section>

		<p class="prov">Averages are per game played (points ÷ games). Regular-season games come from <code>matchups</code>, playoff games from <code>playoffs</code>.</p>
	{/if}
</div>

<style>
	.sr {
		--ink:#1e293b; --soft:#556; --faint:#8894a5; --line:#e2e8f0; --line2:#eef2f7;
		--surface:#fff; --head:#f7f8fb; --accent:#0056b3; --hi:#0e7a3c; --alt:#fbf6ee;
		max-width:1040px; margin:0 auto; color:var(--ink);
		font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
	}
	.nav { margin-bottom:1rem; }
	.back { color:var(--accent); text-decoration:none; font-weight:600; }
	.back:hover { text-decoration:underline; }

	header { display:flex; align-items:flex-end; justify-content:space-between; gap:1rem; flex-wrap:wrap; }
	header h1 { margin:0 0 .3rem; font-size:1.7rem; }
	header p { margin:0; color:var(--soft); max-width:60ch; font-size:.92rem; }
	.season { display:flex; flex-direction:column; gap:.25rem; font-size:.78rem; color:var(--faint); }
	.season select { padding:.4rem .6rem; border:1px solid var(--line); border-radius:8px; font-size:.95rem; background:var(--surface); color:var(--ink); }

	section { margin-top:2rem; }
	section h2 { font-size:1.15rem; margin:0 0 .7rem; display:flex; align-items:baseline; gap:.5rem; }
	.yr { font-size:.8rem; font-weight:500; color:var(--faint); }

	.scroll { overflow-x:auto; border:1px solid var(--line); border-radius:12px; }
	table { width:100%; border-collapse:collapse; font-size:.9rem; background:var(--surface); }
	thead th { background:var(--head); color:var(--soft); font-size:.72rem; text-transform:uppercase; letter-spacing:.03em;
		font-weight:700; padding:.5rem .6rem; text-align:left; white-space:nowrap; border-bottom:1px solid var(--line); }
	tbody td { padding:.5rem .6rem; border-bottom:1px solid var(--line2); white-space:nowrap; }
	tbody tr:last-child td { border-bottom:none; }
	tbody tr:hover td { background:#f9fbfe; }
	th.n, td.n { text-align:right; font-variant-numeric:tabular-nums; }
	th.r, td.r { text-align:center; }
	.rank { font-weight:700; color:var(--faint); }
	.team { font-weight:600; }
	.muted { color:var(--faint); }
	.mono { font-variant-numeric:tabular-nums; }
	.hi { color:var(--hi); font-weight:600; }
	.strong { font-weight:700; }

	/* splits grouping */
	.splits th.grp { text-align:center; border-left:1px solid var(--line); }
	.splits th.grp.alt, .splits th.n.alt, .splits td.alt { background:var(--alt); }
	.splits td.alt { border-left:1px solid var(--line2); }
	.splits th.n { border-left:1px solid var(--line2); }

	/* weekly matrices */
	section h3 { font-size:.98rem; margin:1.3rem 0 .5rem; color:var(--soft); font-weight:700; }
	.matrix td, .matrix th { padding:.35rem .5rem; }
	.matrix th.n, .matrix td.wk { text-align:center; min-width:2.4rem; }
	.matrix td.streak { min-width:4.2rem; font-size:.82rem; }
	.matrix .team { min-width:9rem; }
	.sticky { position:sticky; left:0; z-index:1; background:var(--surface); }
	thead .sticky { z-index:2; background:var(--head); }
	tbody tr:hover .sticky { background:#f9fbfe; }
	.sum { background:#fafbfd; }
	td.win { background:#d8f3e2; color:#0e7a3c; font-weight:700; text-align:center; }
	td.loss { background:#fbe0e0; color:#b3261e; font-weight:700; text-align:center; }
	td.tie { background:#f1f5f9; text-align:center; }
	td.best { background:#d8f3e2; font-weight:600; }
	td.worst { background:#fbe0e0; }
	.pos { color:#0e7a3c; }
	.neg { color:#b3261e; }
	tfoot .foot { background:var(--head); font-weight:700; color:var(--soft); border-top:2px solid var(--line); border-bottom:none; }

	.note { color:var(--faint); font-size:.82rem; margin:.6rem 0 0; }
	.prov { color:var(--faint); font-size:.8rem; margin-top:1.5rem; border-top:1px solid var(--line); padding-top:.8rem; }
	.prov code { background:#f1f5f9; padding:.05rem .3rem; border-radius:4px; font-size:.9em; }
	.alert { background:#f8d7da; color:#842029; padding:.7rem 1rem; border-radius:8px; margin-top:1rem; }
	.empty { background:#eef2f7; color:var(--soft); padding:2rem; text-align:center; border-radius:10px; margin-top:1rem; }

	@media (max-width:560px) {
		header { flex-direction:column; align-items:stretch; }
	}
</style>
