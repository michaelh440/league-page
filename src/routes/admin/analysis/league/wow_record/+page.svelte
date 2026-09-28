<script>
	import { goto } from '$app/navigation';

	export let data;
	$: seasons = data.seasons ?? [];
	$: rows = data.rows ?? [];
	$: weeks = data.weeks ?? [];
	$: jumpsUp = data.jumpsUp ?? [];
	$: jumpsDown = data.jumpsDown ?? [];
	$: selectedSeasonId = data.selectedSeasonId;
	$: seasonYear = data.seasonYear;
	$: hasDraft = data.hasDraft;

	function onSeason(e) {
		goto(`?season_id=${e.target.value}`, { noScroll: true, keepFocus: true });
	}
	const sdiff = (n) => (n == null ? '' : n > 0 ? `+${n}` : `${n}`);
	const chgClass = (n) => (n == null ? '' : n > 0 ? 'pos' : n < 0 ? 'neg' : '');
</script>

<svelte:head><title>WoW Record | Admin</title></svelte:head>

<div class="wow">
	<div class="nav"><a href="/admin/analysis" class="back">← Back to Analysis</a></div>

	<header>
		<div>
			<h1>📈 Week-over-Week Record</h1>
			<p>Standings movement by week — where each team ranked, how far they moved, and the biggest risers and fallers.</p>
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
	{:else if rows.length === 0}
		<div class="empty">No standings data for this season yet.</div>
	{:else}
		<!-- 1. Standings -->
		<section>
			<h2>Standings <span class="yr">{seasonYear}</span></h2>
			<div class="scroll">
				<table class="matrix">
					<thead>
						<tr>
							<th class="r">#</th><th class="sticky">Team</th><th class="n">Draft</th>
							{#each weeks as w}<th class="n">{w}</th>{/each}
						</tr>
					</thead>
					<tbody>
						{#each rows as t, i}
							<tr>
								<td class="r rank">{i + 1}</td>
								<td class="team sticky">{t.team_name}</td>
								<td class="n draft">{t.draft ?? '—'}</td>
								{#each weeks as w}<td class="n">{t.ranks[w] ?? ''}</td>{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{#if !hasDraft}<p class="note">No draft slots recorded for {seasonYear}; week 1 movement can't be measured against a draft baseline.</p>{/if}
		</section>

		<!-- 2. WoW Change -->
		<section>
			<h2>WoW Change</h2>
			<p class="note">Places moved vs. the previous week (week 1 vs. draft slot). Positive = moved up the standings.</p>
			<div class="scroll">
				<table class="matrix">
					<thead>
						<tr><th class="sticky">Team</th>{#each weeks as w}<th class="n">{w}</th>{/each}</tr>
					</thead>
					<tbody>
						{#each rows as t}
							<tr>
								<td class="team sticky">{t.team_name}</td>
								{#each weeks as w}
									{@const c = t.changes[w]}
									<td class="n {chgClass(c)}">{c == null ? '' : sdiff(c)}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>

		<!-- 3 & 4. Largest jumps -->
		<div class="jumps">
			<section>
				<h2>Largest Jump Up <span class="yr">by week</span></h2>
				<div class="scroll">
					<table>
						<thead><tr><th class="n">Wk</th><th>Team</th><th class="n">Change</th><th class="n">Before</th><th class="n">After</th></tr></thead>
						<tbody>
							{#each jumpsUp as j}
								<tr>
									<td class="n muted">{j.week}</td><td class="team">{j.team_name}</td>
									<td class="n pos">{sdiff(j.change)}</td>
									<td class="n">{j.before ?? '—'}</td><td class="n">{j.after}</td>
								</tr>
							{:else}
								<tr><td colspan="5" class="muted center">No upward moves yet.</td></tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2>Largest Jump Down <span class="yr">by week</span></h2>
				<div class="scroll">
					<table>
						<thead><tr><th class="n">Wk</th><th>Team</th><th class="n">Change</th><th class="n">Before</th><th class="n">After</th></tr></thead>
						<tbody>
							{#each jumpsDown as j}
								<tr>
									<td class="n muted">{j.week}</td><td class="team">{j.team_name}</td>
									<td class="n neg">{sdiff(j.change)}</td>
									<td class="n">{j.before ?? '—'}</td><td class="n">{j.after}</td>
								</tr>
							{:else}
								<tr><td colspan="5" class="muted center">No downward moves yet.</td></tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>
		</div>

		<p class="prov">Ranks are cumulative regular-season standings after each week (wins, then points-for). Draft slot is the round-1 pick order.</p>
	{/if}
</div>

<style>
	.wow {
		--ink:#1e293b; --soft:#556; --faint:#8894a5; --line:#e2e8f0; --line2:#eef2f7;
		--surface:#fff; --head:#f7f8fb; --accent:#0056b3; --pos:#0e7a3c; --neg:#b3261e;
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
	section h2 { font-size:1.15rem; margin:0 0 .5rem; display:flex; align-items:baseline; gap:.5rem; }
	.yr { font-size:.8rem; font-weight:500; color:var(--faint); }

	.scroll { overflow-x:auto; border:1px solid var(--line); border-radius:12px; }
	table { width:100%; border-collapse:collapse; font-size:.9rem; background:var(--surface); }
	thead th { background:var(--head); color:var(--soft); font-size:.72rem; text-transform:uppercase; letter-spacing:.03em;
		font-weight:700; padding:.5rem .55rem; text-align:left; white-space:nowrap; border-bottom:1px solid var(--line); }
	tbody td { padding:.45rem .55rem; border-bottom:1px solid var(--line2); white-space:nowrap; }
	tbody tr:last-child td { border-bottom:none; }
	tbody tr:hover td { background:#f9fbfe; }
	th.n, td.n { text-align:right; font-variant-numeric:tabular-nums; }
	th.r, td.r { text-align:center; }
	.matrix th.n, .matrix td.n { text-align:center; min-width:2.2rem; }
	.rank { font-weight:700; color:var(--faint); }
	.team { font-weight:600; }
	.matrix .team { min-width:9rem; }
	.draft { color:var(--faint); }
	.muted { color:var(--faint); }
	.center { text-align:center; }
	.pos { color:var(--pos); font-weight:600; }
	.neg { color:var(--neg); font-weight:600; }

	.sticky { position:sticky; left:0; z-index:1; background:var(--surface); }
	thead .sticky { z-index:2; background:var(--head); }
	tbody tr:hover .sticky { background:#f9fbfe; }

	.jumps { display:grid; grid-template-columns:1fr 1fr; gap:1.2rem; }
	.jumps section { margin-top:2rem; }

	.note { color:var(--faint); font-size:.82rem; margin:.1rem 0 .6rem; }
	.prov { color:var(--faint); font-size:.8rem; margin-top:1.5rem; border-top:1px solid var(--line); padding-top:.8rem; }
	.alert { background:#f8d7da; color:#842029; padding:.7rem 1rem; border-radius:8px; margin-top:1rem; }
	.empty { background:#eef2f7; color:var(--soft); padding:2rem; text-align:center; border-radius:10px; margin-top:1rem; }

	@media (max-width:640px) {
		header { flex-direction:column; align-items:stretch; }
		.jumps { grid-template-columns:1fr; }
	}
</style>
