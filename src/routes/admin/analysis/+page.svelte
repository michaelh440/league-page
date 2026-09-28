<script>
	// Analysis hub. Add new analyses by dropping an entry into the right group — a card
	// with an `href` links out; one without renders as "Planned" so the roadmap is visible.
	const groups = [
		{
			key: 'manager',
			title: 'Manager Analysis',
			icon: '🧑‍💼',
			blurb: 'Per-manager performance, tendencies, and history.',
			items: [
				{
					icon: '📊',
					title: 'Manager Stats',
					desc: 'Season-by-season records, scoring, and rankings for a single manager.',
					href: '/admin/analysis/manager/manager_stats'
				},
				{ icon: '🤝', title: 'Head-to-Head', desc: 'Rivalry breakdowns and matchup dominance between any two managers.' },
				{ icon: '🎯', title: 'Draft vs. Result', desc: 'How each manager’s draft slot and picks translated into finishes.' }
			]
		},
		{
			key: 'drafts',
			title: 'Draft Analysis',
			icon: '🎟️',
			blurb: 'Draft-day decisions and how they played out.',
			items: [
				{
					icon: '🎓',
					title: '2026 Draft Report Card',
					desc: 'Every manager’s 2026 draft graded and ranked vs. ADP — steals, reaches, and a value leaderboard.',
					href: '/admin/analysis/drafts/report_card'
				},
				{
					icon: '🏈',
					title: 'Draft Pick Performance',
					desc: 'Points returned by each pick vs. its draft position for the current season.',
					href: '/admin/analysis/drafts/current_season/performance'
				},
				{
					icon: '📈',
					title: 'Draft Performance Tracking',
					desc: 'Track how the current draft class is performing week over week.',
					href: '/admin/analysis/drafts/current_season/performance_tracking'
				},
				{ icon: '💎', title: 'Value & Busts', desc: 'Best-value picks and biggest busts by round, across seasons.' },
				{ icon: '📍', title: 'Draft Slot Trends', desc: 'Does draft position correlate with final standing over league history?' }
			]
		},
		{
			key: 'league',
			title: 'League Analysis',
			icon: '🏆',
			blurb: 'League-wide trends, records, and competitiveness.',
			items: [
				{
					icon: '📊',
					title: 'Season Review',
					desc: 'Standings, points for/against, and regular / playoff / total splits by season — the live “Houston Points” tab.',
					href: '/admin/analysis/league/season_review'
				},
				{
					icon: '📈',
					title: 'Week-over-Week Record',
					desc: 'Standings movement by week — ranks, places moved, and the biggest risers and fallers.',
					href: '/admin/analysis/league/wow_record'
				},
				{
					icon: '📝',
					title: 'Weekly AI Report',
					desc: 'Assembles the AI-summary context doc: previous week’s summary, this week’s results, standings movement, and streaks.',
					href: '/admin/analysis/league/ai_report'
				},
				{ icon: '📉', title: 'Parity & Competitiveness', desc: 'Score spread, blowouts, and how close the league is year to year.' },
				{ icon: '🔥', title: 'Scoring Trends', desc: 'League-wide scoring by week, season, and position over time.' },
				{ icon: '🥇', title: 'Dynasty Index', desc: 'All-time standings weighting championships, finishes, and longevity.' }
			]
		}
	];
</script>

<svelte:head><title>Analysis | Admin</title></svelte:head>

<div class="wrap">
	<div class="nav"><a href="/admin" class="back">← Back to Dashboard</a></div>

	<header>
		<h1>📊 Analysis</h1>
		<p>A home for the manager, draft, and league deep-dives. Live analyses are linked; the rest are on the roadmap.</p>
	</header>

	{#each groups as group}
		<section>
			<h2><span class="ghead-icon">{group.icon}</span> {group.title}</h2>
			<p class="ghead-blurb">{group.blurb}</p>
			<div class="grid">
				{#each group.items as item}
					{#if item.href}
						<a class="card" href={item.href}>
							<div class="card-icon">{item.icon}</div>
							<div class="card-title">{item.title}</div>
							<div class="card-desc">{item.desc}</div>
							<div class="card-cta">Open →</div>
						</a>
					{:else}
						<div class="card planned">
							<div class="card-icon">{item.icon}</div>
							<div class="card-title">{item.title}</div>
							<div class="card-desc">{item.desc}</div>
							<div class="card-cta planned-badge">Planned</div>
						</div>
					{/if}
				{/each}
			</div>
		</section>
	{/each}
</div>

<style>
	.wrap { max-width: 1000px; margin: 0 auto; padding: 1.5rem; color: #1e293b; }
	.nav { margin-bottom: 1rem; }
	.back { color: #0056b3; text-decoration: none; font-weight: 600; }
	.back:hover { text-decoration: underline; }

	header h1 { margin: 0 0 0.35rem; font-size: 1.9rem; }
	header p { color: #556; max-width: 65ch; margin: 0; }

	section { margin-top: 2.25rem; }
	section h2 { font-size: 1.25rem; margin: 0 0 0.15rem; display: flex; align-items: center; gap: 0.5rem; }
	.ghead-icon { font-size: 1.1rem; }
	.ghead-blurb { color: #778; margin: 0 0 0.9rem; font-size: 0.92rem; }

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 1rem;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		padding: 1.1rem;
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		background: #fff;
		text-decoration: none;
		color: inherit;
		box-shadow: 0 1px 3px rgba(0,0,0,0.04);
		transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
	}
	a.card:hover {
		transform: translateY(-2px);
		box-shadow: 0 6px 16px rgba(0,0,0,0.10);
		border-color: #99c2ff;
	}
	.card-icon { font-size: 1.6rem; }
	.card-title { font-weight: 700; font-size: 1.02rem; }
	.card-desc { color: #667; font-size: 0.86rem; line-height: 1.4; flex: 1; }
	.card-cta { margin-top: 0.5rem; font-weight: 600; font-size: 0.85rem; color: #0056b3; }

	.card.planned { background: #f8fafc; border-style: dashed; opacity: 0.85; }
	.card.planned .card-title, .card.planned .card-icon { color: #64748b; }
	.planned-badge {
		align-self: flex-start;
		color: #8a5300;
		background: #fff4e5;
		border: 1px solid #ffcc80;
		padding: 0.1rem 0.55rem;
		border-radius: 999px;
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	@media (max-width: 560px) {
		.grid { grid-template-columns: 1fr; }
	}
</style>
