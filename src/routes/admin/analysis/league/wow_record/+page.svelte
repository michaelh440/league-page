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

	// Week-filtered standings table (client-side filter over all weeks' snapshots).
	$: weeklyStandings = data.weeklyStandings ?? {};
	$: playoffWeeks = data.playoffWeeks ?? [];
	let filterWeek;
	$: if (weeks.length && (filterWeek == null || !weeks.includes(filterWeek))) filterWeek = weeks[weeks.length - 1];
	$: weekStandings = weeklyStandings[filterWeek] ?? [];
	$: isPlayoffWeek = playoffWeeks.includes(filterWeek);

	// Generate the styled standings graphic (same look as the Standings Image tool) for the
	// selected week and open it in a new tab, ready to screenshot.
	const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	const STANDINGS_CSS = `
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'Arial Black','Arial Bold',Arial,sans-serif;background:linear-gradient(135deg,#1e3c72 0%,#2a5298 50%,#7e22ce 100%);display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:100vh;padding:40px;}
.container{background:rgba(0,0,0,0.85);border-radius:20px;padding:50px;box-shadow:0 20px 60px rgba(0,0,0,0.5);max-width:1400px;width:100%;border:3px solid #fbbf24;}
.header{text-align:center;margin-bottom:40px;padding-bottom:30px;border-bottom:4px solid #fbbf24;}
.title{font-size:64px;color:#fbbf24;text-transform:uppercase;letter-spacing:3px;text-shadow:3px 3px 6px rgba(0,0,0,0.8);}
.standings-table{width:100%;}
.standings-row{display:flex;align-items:center;padding:20px 30px;margin-bottom:12px;background:linear-gradient(90deg,rgba(59,130,246,0.2) 0%,rgba(59,130,246,0.05) 100%);border-left:5px solid #3b82f6;border-radius:10px;}
.standings-row.top4{background:linear-gradient(90deg,rgba(251,191,36,0.25) 0%,rgba(251,191,36,0.05) 100%);border-left:5px solid #fbbf24;}
.rank{font-size:48px;color:#fbbf24;font-weight:bold;width:100px;text-align:center;text-shadow:2px 2px 4px rgba(0,0,0,0.8);}
.team-name{flex:1;font-size:36px;color:#fff;font-weight:bold;text-shadow:2px 2px 4px rgba(0,0,0,0.8);}
.rank-change{font-size:32px;font-weight:bold;min-width:120px;text-align:center;text-shadow:2px 2px 4px rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;gap:8px;}
.rank-change.positive{color:#10b981;}
.rank-change.negative{color:#ef4444;}
.rank-change.neutral{color:#6b7280;}
.arrow{font-size:28px;}
.record{font-size:42px;font-weight:bold;min-width:200px;text-align:right;text-shadow:2px 2px 4px rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:flex-end;gap:10px;}
.wins{color:#10b981;}
.losses{color:#ef4444;}
.separator{color:#6b7280;}
.trophy{font-size:40px;margin-right:20px;}`;

	function standingsDocHtml(teams, title) {
		const trophies = ['🏆', '🥈', '🥉', '🎖️'];
		const rows = teams
			.map((t, i) => {
				const top4 = i < 4;
				const trophy = top4 ? `<div class="trophy">${trophies[i]}</div>` : '';
				const ch = t.change ?? 0;
				let changeHTML;
				if (ch > 0) changeHTML = `<div class="rank-change positive"><span class="arrow">▲</span><span>${ch}</span></div>`;
				else if (ch < 0) changeHTML = `<div class="rank-change negative"><span class="arrow">▼</span><span>${Math.abs(ch)}</span></div>`;
				else changeHTML = `<div class="rank-change neutral"><span>—</span></div>`;
				return `<div class="standings-row${top4 ? ' top4' : ''}"><div class="rank">${t.rank}</div>${trophy}<div class="team-name">${esc(t.team_name)}</div>${changeHTML}<div class="record"><span class="wins">${t.wins}</span><span class="separator">-</span><span class="losses">${t.losses}</span></div></div>`;
			})
			.join('');
		return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${esc(title)}</title><style>${STANDINGS_CSS}</style></head><body><div class="container"><div class="header"><div class="title">${esc(title)}</div></div><div class="standings-table">${rows}</div></div></body></html>`;
	}

	function generateStandingsImage() {
		if (!weekStandings.length) return;
		const win = window.open('', '_blank');
		if (!win) {
			alert('Allow pop-ups to open the standings graphic.');
			return;
		}
		win.document.open();
		const title = isPlayoffWeek
			? `${seasonYear} · Week ${filterWeek} Standings (Playoffs)`
			: `${seasonYear} · Week ${filterWeek} Standings`;
		win.document.write(standingsDocHtml(weekStandings, title));
		win.document.close();
	}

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
							{#each weeks as w}<th class="n" class:po={playoffWeeks.includes(w)} title={playoffWeeks.includes(w) ? `Week ${w} · Playoffs` : ''}>{w}</th>{/each}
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
						<tr><th class="sticky">Team</th>{#each weeks as w}<th class="n" class:po={playoffWeeks.includes(w)} title={playoffWeeks.includes(w) ? `Week ${w} · Playoffs` : ''}>{w}</th>{/each}</tr>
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

		<!-- Week-filtered standings -->
		<section>
			<h2>
				Standings by Week
				<label class="wkfilter"><span>Week</span>
					<select bind:value={filterWeek}>
						{#each weeks as w}<option value={w}>{w}{playoffWeeks.includes(w) ? ' · Playoffs' : ''}</option>{/each}
					</select>
				</label>
				<button class="genbtn" on:click={generateStandingsImage} disabled={!weekStandings.length}>🖼️ Generate Standings Image</button>
			</h2>
			<p class="note">{isPlayoffWeek ? "Playoff week — rank follows the bracket placement so far (record frozen at the regular-season total)." : "Standings as of the selected week — rank, cumulative record, and that week's movement."}</p>
			<div class="scroll">
				<table>
					<thead>
						<tr><th class="r">#</th><th>Team</th><th class="n">WoW Change</th><th class="n">W</th><th class="n">L</th></tr>
					</thead>
					<tbody>
						{#each weekStandings as s}
							<tr>
								<td class="r rank">{s.rank}</td>
								<td class="team">{s.team_name}</td>
								<td class="n {chgClass(s.change)}">{s.change == null ? '—' : sdiff(s.change)}</td>
								<td class="n">{s.wins}</td>
								<td class="n">{s.losses}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>

		<p class="prov">Regular-season ranks are cumulative standings after each week (wins, then points-for). Playoff weeks (shaded columns) follow the bracket — each week ranks teams by placement so far, converging on the final standings. Draft slot is the round-1 pick order.</p>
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
	.wkfilter { display:inline-flex; align-items:center; gap:.4rem; font-size:.75rem; font-weight:500; color:var(--faint); margin-left:.6rem; }
	.wkfilter select { padding:.2rem .5rem; border:1px solid var(--line); border-radius:6px; font-size:.9rem; background:var(--surface); color:var(--ink); }
	.genbtn { margin-left:.6rem; border:none; background:linear-gradient(135deg,#10b981,#059669); color:#fff; border-radius:8px; padding:.4rem .8rem; font-size:.82rem; font-weight:600; cursor:pointer; }
	.genbtn:hover { filter:brightness(1.05); }
	.genbtn:disabled { opacity:.5; cursor:default; }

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
	.matrix th.po { background:#eef1fb; color:#4a3f8a; }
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
