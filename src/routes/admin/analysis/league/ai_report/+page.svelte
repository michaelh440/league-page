<script>
	import { goto } from '$app/navigation';

	export let data;
	$: seasons = data.seasons ?? [];
	$: weeks = data.weeks ?? [];
	$: playoffWeeks = data.playoffWeeks ?? [];
	$: selectedSeasonId = data.selectedSeasonId;
	$: week = data.week;
	$: report = data.report;
	$: seasonYear = data.seasonYear;

	let copied = false;
	function onSeason(e) {
		goto(`?season_id=${e.target.value}`, { noScroll: true, keepFocus: true });
	}
	function onWeek(e) {
		goto(`?season_id=${selectedSeasonId}&week=${e.target.value}`, { noScroll: true, keepFocus: true });
	}
	async function copy() {
		try {
			await navigator.clipboard.writeText(report);
			copied = true;
			setTimeout(() => (copied = false), 1800);
		} catch (e) {
			copied = false;
		}
	}
</script>

<svelte:head><title>Weekly AI Report | Admin</title></svelte:head>

<div class="rep">
	<div class="nav"><a href="/admin/analysis" class="back">← Back to Analysis</a></div>

	<header>
		<div>
			<h1>📝 Weekly AI Report</h1>
			<p>Assembles the context document for the AI summary generator — the previous week's summary, this week's results, standings movement, and streaks. Copy it into the summary generator.</p>
		</div>
		<div class="controls">
			<label>
				<span>Season</span>
				<select on:change={onSeason}>
					{#each seasons as s}
						<option value={s.season_id} selected={s.season_id === selectedSeasonId}>{s.season_year}</option>
					{/each}
				</select>
			</label>
			<label>
				<span>Week</span>
				<select on:change={onWeek}>
					{#each weeks as w}
						<option value={w} selected={w === week}>{w}{playoffWeeks.includes(w) ? ' · Playoffs' : ''}</option>
					{/each}
				</select>
			</label>
		</div>
	</header>

	{#if data.error}
		<div class="alert">❌ {data.error}</div>
	{:else if !report}
		<div class="empty">No matchup data for this season yet.</div>
	{:else}
		{#if data.prevSummaryMissing}
			<div class="warn">⚠️ No written summary is saved for the previous week — that section will say so. Add it on the <a href="/admin/weekly_summary">Weekly Summary</a> page for richer context.</div>
		{/if}
		<div class="bar">
			<span class="muted">Report for <strong>{seasonYear} · Week {week}</strong></span>
			<button class="btn" on:click={copy}>{copied ? '✓ Copied' : '📋 Copy report'}</button>
		</div>
		<textarea class="report" readonly rows="30">{report}</textarea>
	{/if}
</div>

<style>
	.rep {
		--ink:#1e293b; --soft:#556; --faint:#8894a5; --line:#e2e8f0; --surface:#fff; --accent:#0056b3;
		max-width:900px; margin:0 auto; color:var(--ink);
		font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
	}
	.nav { margin-bottom:1rem; }
	.back { color:var(--accent); text-decoration:none; font-weight:600; }
	.back:hover { text-decoration:underline; }
	header { display:flex; align-items:flex-end; justify-content:space-between; gap:1rem; flex-wrap:wrap; }
	header h1 { margin:0 0 .3rem; font-size:1.7rem; }
	header p { margin:0; color:var(--soft); max-width:62ch; font-size:.92rem; }
	.controls { display:flex; gap:.7rem; }
	.controls label { display:flex; flex-direction:column; gap:.25rem; font-size:.78rem; color:var(--faint); }
	.controls select { padding:.4rem .6rem; border:1px solid var(--line); border-radius:8px; font-size:.95rem; background:var(--surface); color:var(--ink); }

	.bar { display:flex; align-items:center; justify-content:space-between; margin:1.4rem 0 .5rem; }
	.muted { color:var(--soft); font-size:.9rem; }
	.btn { border:1px solid var(--accent); background:var(--accent); color:#fff; border-radius:8px; padding:.45rem .9rem; font-size:.9rem; font-weight:600; cursor:pointer; }
	.btn:hover { filter:brightness(1.05); }

	.report {
		width:100%; box-sizing:border-box; border:1px solid var(--line); border-radius:12px; padding:1rem 1.1rem;
		font-family:ui-monospace, "SF Mono", Menlo, Consolas, monospace; font-size:.85rem; line-height:1.5;
		color:var(--ink); background:#fbfcfe; resize:vertical; white-space:pre; overflow:auto;
	}
	.warn { background:#fff4e5; color:#8a5300; border:1px solid #ffcc80; padding:.7rem 1rem; border-radius:8px; margin-top:1rem; font-size:.9rem; }
	.warn a { color:#8a5300; font-weight:600; }
	.alert { background:#f8d7da; color:#842029; padding:.7rem 1rem; border-radius:8px; margin-top:1rem; }
	.empty { background:#eef2f7; color:var(--soft); padding:2rem; text-align:center; border-radius:10px; margin-top:1rem; }

	@media (max-width:560px) { header { flex-direction:column; align-items:stretch; } }
</style>
