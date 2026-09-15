<script>
	// 2026 Draft Report Card — a static, editorial snapshot. All 150 picks were graded against
	// 2026 PPR ADP (see the footer for method and ADP source); the letter grades, rankings, and
	// verdicts are hand-authored, not computed live. Ported from the standalone report so it lives
	// in the analysis hub. Styles are scoped to .rc-scope and use their own palette + fonts.
</script>

<svelte:head>
	<title>2026 Draft Report Card | Admin</title>
	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap"
	/>
</svelte:head>

<div class="rc-scope">
	<div class="nav"><a href="/admin/analysis" class="back">← Back to Analysis</a></div>

	<header class="hero">
		<div class="eyebrow">2026 Snake Draft · 10-Team PPR · Graded vs ADP</div>
		<h1>Draft <span class="thin">Report Card</span></h1>
		<p class="subline">All 150 picks scored against 2026 PPR average draft position — reward for value, penalty for reaching — then weighed for roster balance and raw talent. Ten managers, ranked and graded.</p>
		<div class="topstats">
			<div class="tstat"><div class="k">Most efficient board</div><div class="v" style="color:var(--steal)">Hyland · Jose <small>+37 vs ADP</small></div></div>
			<div class="tstat"><div class="k">Steal of the draft</div><div class="v">Drake London <small>ADP 11 → pick 34 (Jimmy)</small></div></div>
			<div class="tstat"><div class="k">Biggest reach</div><div class="v" style="color:var(--reach)">Dalton Kincaid <small>ADP 148 → pick 71 (Lance)</small></div></div>
		</div>
	</header>

	<!-- ===== RANKED GRADES ===== -->
	<section>
		<div class="sec-head"><span class="num">01</span><h2>The rankings</h2><p>Best draft to worst</p></div>
		<div class="cards">

			<!-- 1 Bailey -->
			<div class="card">
				<div class="gradecol g-A"><span class="rank">#1</span><span class="grade g-A">A-</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Bailey</span><span class="slot">HTownCoogs · slot 2</span></div>
					<p class="verdict"><b>The most complete roster in the league.</b> An elite RB duo, an elite TE, a WR1 bought at a discount, and a top QB in the double-digit rounds — every core position covered with a real starter.</p>
					<div class="pl">
						<span class="chip"><span class="pos RB">RB</span>Bijan Robinson</span><span class="chip"><span class="pos RB">RB</span>Ashton Jeanty</span>
						<span class="chip"><span class="pos TE">TE</span>Brock Bowers</span><span class="chip"><span class="pos WR">WR</span>Rashee Rice</span>
						<span class="chip"><span class="pos QB">QB</span>P. Mahomes</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Steal</span><span class="val"><b>Rashee Rice</b> at 39 <span class="delta s">+24</span> — a top-15 ADP WR in round 4.</span></div>
						<div class="row"><span class="lab r">Nitpick</span><span class="val">Reached ~1 round on <b>Bowers</b> <span class="delta r">-13</span>, but he's a positional cheat code.</span></div>
					</div>
				</div>
			</div>

			<!-- 2 Hyland -->
			<div class="card you">
				<div class="gradecol g-B"><span class="rank">#2</span><span class="grade g-B">B+</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Hyland</span><span class="slot">Hyland440 · slot 6</span><span class="youtag">← YOU</span></div>
					<p class="verdict"><b>The cleanest value board in the room.</b> Elite RB duo, a top-3 TE, a QB steal, and a WR corps assembled entirely under market. No true WR1 is the only thing separating this from an A.</p>
					<div class="pl">
						<span class="chip"><span class="pos RB">RB</span>Jonathan Taylor</span><span class="chip"><span class="pos RB">RB</span>De'Von Achane</span>
						<span class="chip"><span class="pos TE">TE</span>Trey McBride</span><span class="chip"><span class="pos QB">QB</span>Jayden Daniels</span>
						<span class="chip"><span class="pos WR">WR</span>Olave / Waddle / McLaurin</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Steal</span><span class="val"><b>Jameson Williams</b> at 75 <span class="delta s">+30</span>; <b>McLaurin</b> <span class="delta s">+18</span>; <b>Olave</b> <span class="delta s">+16</span>.</span></div>
						<div class="row"><span class="lab r">Reach</span><span class="val">Bumped <b>J. Daniels</b> <span class="delta r">-16</span> and <b>J. Dart</b> <span class="delta r">-23</span> up a round — QB value plays.</span></div>
					</div>
				</div>
			</div>

			<!-- 3 Jimmy -->
			<div class="card">
				<div class="gradecol g-B"><span class="rank">#3</span><span class="grade g-B">B+</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Jimmy</span><span class="slot">Javelgon · slot 7</span></div>
					<p class="verdict"><b>Cornered the receiver market.</b> Puka, A.J. Brown, Drake London and Brian Thomas is the deepest WR room in the league — and he landed the single best value pick of the whole draft.</p>
					<div class="pl">
						<span class="chip"><span class="pos WR">WR</span>Puka Nacua</span><span class="chip"><span class="pos WR">WR</span>A.J. Brown</span>
						<span class="chip"><span class="pos WR">WR</span>Drake London</span><span class="chip"><span class="pos RB">RB</span>Saquon Barkley</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Steal</span><span class="val"><b>Drake London</b> at 34 <span class="delta s">+23</span> — a top-12 ADP WR in round 4.</span></div>
						<div class="row"><span class="lab r">Risk</span><span class="val">RB depth is thin behind Saquon; a Barkley injury gets scary fast.</span></div>
					</div>
				</div>
			</div>

			<!-- 4 Jacoby -->
			<div class="card">
				<div class="gradecol g-B"><span class="rank">#4</span><span class="grade g-B">B+</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Jacoby</span><span class="slot">Obi1Jacoby · slot 5</span></div>
					<p class="verdict"><b>Paid up for his QB, then rebuilt the value.</b> Josh Allen went 18 picks early, but a JSN anchor and a run of WR steals (Garrett Wilson, Michael Wilson) dragged the board back into the black.</p>
					<div class="pl">
						<span class="chip"><span class="pos QB">QB</span>Josh Allen</span><span class="chip"><span class="pos WR">WR</span>J. Smith-Njigba</span>
						<span class="chip"><span class="pos WR">WR</span>Garrett Wilson</span><span class="chip"><span class="pos TE">TE</span>Tyler Warren</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Steal</span><span class="val"><b>Garrett Wilson</b> <span class="delta s">+19</span>; <b>Michael Wilson</b> <span class="delta s">+20</span>.</span></div>
						<div class="row"><span class="lab r">Reach</span><span class="val"><b>Josh Allen</b> <span class="delta r">-18</span> &amp; <b>Javonte</b> <span class="delta r">-12</span> early; RB depth is thin behind them.</span></div>
					</div>
				</div>
			</div>

			<!-- 5 Jose -->
			<div class="card">
				<div class="gradecol g-B"><span class="rank">#5</span><span class="grade g-B">B</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Jose</span><span class="slot">UnstoppaJoe · slot 1</span></div>
					<p class="verdict"><b>Gibbs at 1.01 and a receiver army</b> — the joint-most efficient board (+37 vs ADP) with excellent WR depth. Held back by one glaring roster hole.</p>
					<div class="pl">
						<span class="chip"><span class="pos RB">RB</span>Jahmyr Gibbs</span><span class="chip"><span class="pos WR">WR</span>Malik Nabers</span>
						<span class="chip"><span class="pos WR">WR</span>Christian Watson</span><span class="chip"><span class="pos QB">QB</span>J. Herbert</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Steal</span><span class="val"><b>Christian Watson</b> <span class="delta s">+21</span>, <b>Chris Godwin</b> <span class="delta s">+20</span>, <b>DeVonta Smith</b> <span class="delta s">+10</span>.</span></div>
						<div class="row"><span class="lab r">Hole</span><span class="val">TE is <b>Isaiah Likely</b> and nothing else; reached on <b>Herbert</b> <span class="delta r">-24</span>.</span></div>
					</div>
				</div>
			</div>

			<!-- 6 Sheff -->
			<div class="card">
				<div class="gradecol g-B"><span class="rank">#6</span><span class="grade g-B">B-</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Sheff</span><span class="slot">SheffSheff4U · slot 3</span></div>
					<p class="verdict"><b>The disciplined, low-variance draft.</b> Ja'Marr Chase to anchor and a deep, balanced RB room, built with small steals and no early reaches — just no home-run swing.</p>
					<div class="pl">
						<span class="chip"><span class="pos WR">WR</span>Ja'Marr Chase</span><span class="chip"><span class="pos RB">RB</span>O. Hampton</span>
						<span class="chip"><span class="pos RB">RB</span>Breece Hall</span><span class="chip"><span class="pos QB">QB</span>Caleb Williams</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Plus</span><span class="val">No reach through nine rounds; small steals throughout (DJ Moore, Etienne, Burden).</span></div>
						<div class="row"><span class="lab r">Minus</span><span class="val">Late reach on <b>Blake Corum</b> <span class="delta r">-25</span>; TE (Harold Fannin) is thin.</span></div>
					</div>
				</div>
			</div>

			<!-- 7 Neil -->
			<div class="card">
				<div class="gradecol g-C"><span class="rank">#7</span><span class="grade g-C">C+</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Neil</span><span class="slot">SpartanBuzz · slot 4 · rookie mgr</span></div>
					<p class="verdict"><b>A strong top three, then a rookie mistake.</b> McCaffrey, Jefferson and Lamar is a genuine contender's spine — but he spent three picks on quarterbacks in a one-QB league.</p>
					<div class="pl">
						<span class="chip"><span class="pos RB">RB</span>C. McCaffrey</span><span class="chip"><span class="pos WR">WR</span>J. Jefferson</span>
						<span class="chip"><span class="pos QB">QB</span>Lamar Jackson</span><span class="chip"><span class="pos QB">QB</span>Dak</span><span class="chip"><span class="pos QB">QB</span>Bo Nix</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Steal</span><span class="val"><b>C. Sutton</b> <span class="delta s">+43</span>, <b>Davante Adams</b> <span class="delta s">+22</span>, <b>Zay Flowers</b> <span class="delta s">+18</span>.</span></div>
						<div class="row"><span class="lab r">Reach</span><span class="val">Three QBs (<b>Lamar</b> <span class="delta r">-33</span>, Dak, Nix) in a 1-QB league. Found real value otherwise — good debut.</span></div>
					</div>
				</div>
			</div>

			<!-- 8 Tony -->
			<div class="card">
				<div class="gradecol g-C"><span class="rank">#8</span><span class="grade g-C">C+</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Tony</span><span class="slot">AntonioRangel · slot 8</span></div>
					<p class="verdict"><b>Good names, premium prices.</b> James Cook, Nico Collins and Jalen Hurts are fine building blocks — but he paid above market for most of them, over and over.</p>
					<div class="pl">
						<span class="chip"><span class="pos RB">RB</span>James Cook</span><span class="chip"><span class="pos WR">WR</span>Nico Collins</span>
						<span class="chip"><span class="pos QB">QB</span>Jalen Hurts</span><span class="chip"><span class="pos WR">WR</span>Mike Evans</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Steal</span><span class="val"><b>T. McMillan</b> <span class="delta s">+17</span>, <b>Mike Evans</b> <span class="delta s">+13</span>, <b>Rhamondre</b> <span class="delta s">+10</span>.</span></div>
						<div class="row"><span class="lab r">Reach</span><span class="val"><b>C. Loveland</b> <span class="delta r">-28</span> &amp; <b>Hurts</b> <span class="delta r">-25</span> — paid a premium up top.</span></div>
					</div>
				</div>
			</div>

			<!-- 9 Zu -->
			<div class="card">
				<div class="gradecol g-C"><span class="rank">#9</span><span class="grade g-C">C+</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Zu</span><span class="slot">ZuHtx · slot 9</span></div>
					<p class="verdict"><b>Strong skill talent, shaky method.</b> CeeDee, Henry, Egbuka and Marvin Harrison is a good corps — but he reached repeatedly and left himself one fragile QB.</p>
					<div class="pl">
						<span class="chip"><span class="pos WR">WR</span>CeeDee Lamb</span><span class="chip"><span class="pos RB">RB</span>Derrick Henry</span>
						<span class="chip"><span class="pos WR">WR</span>M. Harrison</span><span class="chip"><span class="pos QB">QB</span>Drake Maye</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Plus</span><span class="val">CeeDee at 1.09 and Henry are legit anchors.</span></div>
						<div class="row"><span class="lab r">Reach</span><span class="val"><b>Sam LaPorta</b> <span class="delta r">-66</span> (the draft's biggest); only <b>Drake Maye</b> at QB.</span></div>
					</div>
				</div>
			</div>

			<!-- 10 Lance -->
			<div class="card">
				<div class="gradecol g-C"><span class="rank">#10</span><span class="grade g-C">C</span></div>
				<div class="cbody">
					<div class="head"><span class="name">Lance</span><span class="slot">Litizzle05 · slot 10</span></div>
					<p class="verdict"><b>Most reaches in the draft.</b> Amon-Ra and a fine WR group, but he burned back-to-back picks on two tight ends he could've had rounds later, and never solved QB.</p>
					<div class="pl">
						<span class="chip"><span class="pos WR">WR</span>Amon-Ra St. Brown</span><span class="chip"><span class="pos WR">WR</span>Tee Higgins</span>
						<span class="chip"><span class="pos TE">TE</span>Kittle</span><span class="chip"><span class="pos TE">TE</span>Kincaid</span><span class="chip"><span class="pos QB">QB</span>Goff</span>
					</div>
					<div class="kv">
						<div class="row"><span class="lab s">Plus</span><span class="val">Amon-Ra is a target monster; DK + Tee round out a deep WR room.</span></div>
						<div class="row"><span class="lab r">Reach</span><span class="val"><b>Kincaid</b> <span class="delta r">-77</span> &amp; <b>Kittle</b> <span class="delta r">-54</span> — two reached TEs, plus a weak QB room.</span></div>
					</div>
				</div>
			</div>

		</div>
	</section>

	<!-- ===== EFFICIENCY LEADERBOARD ===== -->
	<section>
		<div class="sec-head"><span class="num">02</span><h2>Value vs ADP</h2><p>Net points over/under market, rounds 1–10 (capped)</p></div>
		<div class="lb">
			<div class="lrow you"><span class="nm">Hyland</span><div class="bar"><div class="fill s" style="width:12.3%"></div></div><span class="amt s">+37</span></div>
			<div class="lrow"><span class="nm">Jose</span><div class="bar"><div class="fill s" style="width:12.2%"></div></div><span class="amt s">+37</span></div>
			<div class="lrow"><span class="nm">Jacoby</span><div class="bar"><div class="fill s" style="width:6.0%"></div></div><span class="amt s">+18</span></div>
			<div class="lrow"><span class="nm">Bailey</span><div class="bar"><div class="fill s" style="width:5.4%"></div></div><span class="amt s">+16</span></div>
			<div class="lrow"><span class="nm">Jimmy</span><div class="bar"><div class="fill s" style="width:0.5%"></div></div><span class="amt s">0</span></div>
			<div class="lrow"><span class="nm">Sheff</span><div class="bar"><div class="fill r" style="width:2.6%"></div></div><span class="amt r">-8</span></div>
			<div class="lrow"><span class="nm">Neil</span><div class="bar"><div class="fill r" style="width:3.1%"></div></div><span class="amt r">-9</span></div>
			<div class="lrow"><span class="nm">Tony</span><div class="bar"><div class="fill r" style="width:13.8%"></div></div><span class="amt r">-42</span></div>
			<div class="lrow"><span class="nm">Zu</span><div class="bar"><div class="fill r" style="width:39%"></div></div><span class="amt r">-117</span></div>
			<div class="lrow"><span class="nm">Lance</span><div class="bar"><div class="fill r" style="width:50%"></div></div><span class="amt r">-150</span></div>
		</div>
		<div class="callout">
			<b>Reading the turn:</b> Zu and Lance drafted 9th–10th, where you wait ~18 picks between selections — so they grabbed players early to be safe. That's why they "reached" most. It isn't disqualifying, but it means they paid retail where others found bargains — most glaringly on tight ends who were sitting several rounds later.
		</div>
	</section>

	<!-- ===== STEALS & REACHES ===== -->
	<section>
		<div class="sec-head"><span class="num">03</span><h2>Steals &amp; reaches</h2><p>Where the market was beaten — and abandoned</p></div>
		<div class="two">
			<div class="lane s">
				<h3>💎 Best values</h3>
				<ul>
					<li><span class="p"><span class="pos WR">WR</span> Jameson Williams <span class="who">· Hyland · ADP 45 → pick 75</span></span><span class="d">+30</span></li>
					<li><span class="p"><span class="pos WR">WR</span> Rashee Rice <span class="who">· Bailey · ADP 15 → pick 39</span></span><span class="d">+24</span></li>
					<li><span class="p"><span class="pos WR">WR</span> Drake London <span class="who">· Jimmy · ADP 11 → pick 34</span></span><span class="d">+23</span></li>
					<li><span class="p"><span class="pos WR">WR</span> Davante Adams <span class="who">· Neil · ADP 42 → pick 64</span></span><span class="d">+22</span></li>
					<li><span class="p"><span class="pos WR">WR</span> Christian Watson <span class="who">· Jose · ADP 59 → pick 80</span></span><span class="d">+21</span></li>
					<li><span class="p"><span class="pos WR">WR</span> Garrett Wilson <span class="who">· Jacoby · ADP 26 → pick 45</span></span><span class="d">+19</span></li>
					<li><span class="p"><span class="pos WR">WR</span> Terry McLaurin <span class="who">· Hyland · ADP 48 → pick 66</span></span><span class="d">+18</span></li>
					<li><span class="p"><span class="pos WR">WR</span> Zay Flowers <span class="who">· Neil · ADP 27 → pick 44</span></span><span class="d">+18</span></li>
				</ul>
			</div>
			<div class="lane r">
				<h3>📈 Biggest reaches</h3>
				<ul>
					<li><span class="p"><span class="pos TE">TE</span> Dalton Kincaid <span class="who">· Lance · ADP 148 → pick 71</span></span><span class="d">-77</span></li>
					<li><span class="p"><span class="pos TE">TE</span> Sam LaPorta <span class="who">· Zu · ADP 118 → pick 52</span></span><span class="d">-66</span></li>
					<li><span class="p"><span class="pos TE">TE</span> George Kittle <span class="who">· Lance · ADP 105 → pick 51</span></span><span class="d">-54</span></li>
					<li><span class="p"><span class="pos RB">RB</span> RJ Harvey <span class="who">· Lance · ADP 93 → pick 50</span></span><span class="d">-43</span></li>
					<li><span class="p"><span class="pos QB">QB</span> Lamar Jackson <span class="who">· Neil · ADP 57 → pick 24</span></span><span class="d">-33</span></li>
					<li><span class="p"><span class="pos TE">TE</span> Colston Loveland <span class="who">· Tony · ADP 56 → pick 28</span></span><span class="d">-28</span></li>
					<li><span class="p"><span class="pos RB">RB</span> David Montgomery <span class="who">· Lance · ADP 58 → pick 30</span></span><span class="d">-28</span></li>
					<li><span class="p"><span class="pos QB">QB</span> Jalen Hurts <span class="who">· Tony · ADP 78 → pick 53</span></span><span class="d">-25</span></li>
				</ul>
			</div>
		</div>
		<p class="fine">Note: several reaches are elite players a manager simply wanted badly (Lamar, Hurts) — a defensible bet, just an inefficient one. Late-round fliers are excluded; ADP is only meaningful through the mid-rounds.</p>
	</section>

	<footer>
		<div class="prov">
			<div>
				<h3>How grades were built</h3>
				<ul>
					<li><b>Draft results</b> — the live 2026 Sleeper draft (all 150 picks), read from the league's development database.</li>
					<li><b>Value</b> = pick number − ADP. Positive = got the player later than the market (steal); negative = took them early (reach). Scored over rounds 1–10, where ADP is reliable; late-round fliers excluded.</li>
					<li><b>Grade</b> blends value efficiency with roster construction (balance, starter quality, positional holes) and raw talent — not value alone.</li>
				</ul>
			</div>
			<div>
				<h3>On the ADP source</h3>
				<ul>
					<li>Sleeper's own per-platform ADP feed isn't publicly accessible (it's gated behind login/JavaScript on every source).</li>
					<li>Used instead: the <b>10-team PPR ADP consensus</b> — your exact league format, and 2026 public PPR ADP is Sleeper-dominated — cross-checked against a second consensus source, which aligned closely.</li>
					<li>Treat single-pick deltas as directional, not exact; the rankings hold under either board.</li>
				</ul>
			</div>
		</div>
	</footer>
</div>

<style>
	.rc-scope {
		/* palette (light-only, to sit inside the light admin chrome) */
		--paper:#e9edf3; --surface:#ffffff; --surface-2:#f4f6fa; --sunken:#eef1f6;
		--ink:#171a21; --ink-soft:#454b58; --ink-faint:#78818f;
		--line:#dbe1ea; --line-strong:#c4ccd8;
		--accent:#c56a15; --accent-soft:#f5e6d4; --accent-ink:#a4560d;
		--steal:#178a4c; --steal-soft:#dbf2e4; --reach:#c33; --reach-soft:#fbe0e0;
		--gA:#0e7a3c; --gA-bg:#d8f3e2; --gB:#1f4fc0; --gB-bg:#dbe6ff;
		--gC:#a4560d; --gC-bg:#f7e6cf; --gD:#bd2f39; --gD-bg:#ffdedf;
		--rb-bg:#d8f3e2; --rb-fg:#0e7a3c; --wr-bg:#dbe6ff; --wr-fg:#1f4fc0;
		--qb-bg:#ffdedf; --qb-fg:#bd2f39; --te-bg:#eddffb; --te-fg:#7638bf;
		--k-bg:#e3edef; --k-fg:#476870; --def-bg:#eae2d8; --def-fg:#7a5a37;
		--shadow:0 1px 2px rgba(20,28,45,.06), 0 3px 12px rgba(20,28,45,.05);
		max-width:1060px; margin:0 auto;
		color:var(--ink); font-family:"IBM Plex Sans", system-ui, sans-serif; font-size:16px; line-height:1.6;
		-webkit-font-smoothing:antialiased;
	}
	.rc-scope, .rc-scope * { box-sizing:border-box; }
	.rc-scope h1, .rc-scope h2, .rc-scope h3 { font-family:"Saira Condensed","Arial Narrow",sans-serif; margin:0; line-height:1.03; text-wrap:balance; }

	.nav { margin-bottom:1rem; }
	.back { color:var(--accent-ink); text-decoration:none; font-weight:600; }
	.back:hover { text-decoration:underline; }

	header.hero { border:1px solid var(--line); border-radius:16px;
		background:linear-gradient(160deg,var(--surface),var(--surface-2)); padding:clamp(1.25rem,3vw,2rem); box-shadow:var(--shadow); }
	.eyebrow { font-family:"IBM Plex Mono",monospace; font-size:.74rem; letter-spacing:.22em; text-transform:uppercase;
		color:var(--accent-ink); font-weight:600; display:flex; align-items:center; gap:.6rem; flex-wrap:wrap; }
	.eyebrow::before { content:""; width:26px; height:2px; background:var(--accent); display:inline-block; }
	header.hero h1 { font-size:clamp(2.4rem,6.5vw,4rem); font-weight:700; letter-spacing:-.01em; margin:.5rem 0 .4rem; text-transform:uppercase; }
	header.hero h1 .thin { font-weight:500; color:var(--ink-soft); }
	.subline { color:var(--ink-soft); max-width:64ch; }

	.topstats { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:.9rem; margin-top:1.3rem; }
	.tstat { background:var(--surface); border:1px solid var(--line); border-radius:12px; padding:.9rem 1rem; box-shadow:var(--shadow); }
	.tstat .k { font-size:.72rem; letter-spacing:.1em; text-transform:uppercase; color:var(--ink-faint); font-family:"IBM Plex Mono",monospace; }
	.tstat .v { font-family:"Saira Condensed",sans-serif; font-weight:700; font-size:1.5rem; margin-top:.15rem; }
	.tstat .v small { font-family:"IBM Plex Sans"; font-size:.8rem; color:var(--ink-faint); font-weight:500; }

	section { margin-top:clamp(2rem,5vw,3rem); }
	.sec-head { display:flex; align-items:baseline; gap:.8rem; margin-bottom:1.1rem; flex-wrap:wrap; }
	.sec-head .num { font-family:"IBM Plex Mono",monospace; font-size:.8rem; color:var(--accent-ink);
		border:1px solid var(--line-strong); border-radius:6px; padding:.15rem .45rem; font-weight:600; }
	.sec-head h2 { font-size:clamp(1.4rem,3vw,2rem); font-weight:700; text-transform:uppercase; }
	.sec-head p { margin:0; color:var(--ink-faint); font-size:.9rem; }

	.pos { font-family:"IBM Plex Mono",monospace; font-weight:600; font-size:.66rem; letter-spacing:.04em;
		padding:.1rem .38rem; border-radius:5px; text-transform:uppercase; }
	.pos.RB{background:var(--rb-bg);color:var(--rb-fg);} .pos.WR{background:var(--wr-bg);color:var(--wr-fg);}
	.pos.QB{background:var(--qb-bg);color:var(--qb-fg);} .pos.TE{background:var(--te-bg);color:var(--te-fg);}

	/* grade cards */
	.cards { display:flex; flex-direction:column; gap:1rem; }
	.card { background:var(--surface); border:1px solid var(--line); border-radius:14px; box-shadow:var(--shadow); overflow:hidden;
		display:grid; grid-template-columns:auto 1fr; }
	.card.you { border-color:var(--accent); box-shadow:0 0 0 1px var(--accent), var(--shadow); }
	.gradecol { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.15rem;
		padding:1.1rem 1.2rem; min-width:6.6rem; border-right:1px solid var(--line); }
	.gradecol .rank { font-family:"IBM Plex Mono",monospace; font-size:.72rem; color:var(--ink-faint); letter-spacing:.05em; }
	.gradecol .grade { font-family:"Saira Condensed",sans-serif; font-weight:700; font-size:3rem; line-height:.85; }
	.g-A{color:var(--gA);} .gradecol.g-A{background:var(--gA-bg);}
	.g-B{color:var(--gB);} .gradecol.g-B{background:var(--gB-bg);}
	.g-C{color:var(--gC);} .gradecol.g-C{background:var(--gC-bg);}
	.cbody { padding:1rem 1.15rem 1.1rem; min-width:0; }
	.cbody .head { display:flex; align-items:center; gap:.55rem; flex-wrap:wrap; }
	.cbody .name { font-family:"Saira Condensed",sans-serif; font-weight:700; font-size:1.55rem; letter-spacing:.01em; }
	.cbody .slot { font-family:"IBM Plex Mono",monospace; font-size:.72rem; color:var(--ink-faint);
		border:1px solid var(--line); border-radius:5px; padding:.08rem .4rem; }
	.youtag { font-family:"IBM Plex Mono",monospace; font-size:.64rem; letter-spacing:.12em; color:var(--accent-ink); font-weight:600; }
	.verdict { font-size:.96rem; color:var(--ink-soft); margin:.35rem 0 .7rem; }
	.verdict b { color:var(--ink); font-weight:600; }
	.pl { display:flex; flex-wrap:wrap; gap:.35rem; margin-bottom:.6rem; }
	.chip { display:inline-flex; align-items:center; gap:.32rem; font-size:.8rem; background:var(--sunken);
		border:1px solid var(--line); border-radius:7px; padding:.12rem .45rem; }
	.kv { display:grid; grid-template-columns:repeat(auto-fit,minmax(210px,1fr)); gap:.4rem .9rem; font-size:.85rem; }
	.kv .row { display:flex; gap:.4rem; align-items:baseline; }
	.kv .lab { font-family:"IBM Plex Mono",monospace; font-size:.66rem; letter-spacing:.06em; text-transform:uppercase; flex:none; width:3.1rem; }
	.kv .lab.s { color:var(--steal); } .kv .lab.r { color:var(--reach); }
	.kv .val { color:var(--ink-soft); }
	.kv .val b { color:var(--ink); font-weight:600; }
	.delta { font-family:"IBM Plex Mono",monospace; font-weight:600; font-size:.78rem; padding:0 .3rem; border-radius:4px; }
	.delta.s { color:var(--steal); background:var(--steal-soft); } .delta.r { color:var(--reach); background:var(--reach-soft); }

	/* efficiency leaderboard */
	.lb { background:var(--surface); border:1px solid var(--line); border-radius:13px; box-shadow:var(--shadow); padding:.4rem .2rem; }
	.lrow { display:grid; grid-template-columns:5.5rem 1fr 4rem; align-items:center; gap:.6rem; padding:.4rem .9rem; }
	.lrow .nm { font-weight:600; font-size:.9rem; }
	.lrow.you .nm { color:var(--accent-ink); }
	.bar { position:relative; height:20px; background:linear-gradient(90deg,transparent 49.6%,var(--line-strong) 49.6%,var(--line-strong) 50.4%,transparent 50.4%); border-radius:4px; }
	.bar .fill { position:absolute; top:2px; height:16px; border-radius:3px; }
	.bar .fill.s { left:50%; background:var(--steal); }
	.bar .fill.r { right:50%; background:var(--reach); }
	.lrow .amt { font-family:"IBM Plex Mono",monospace; font-size:.82rem; text-align:right; font-weight:600; }
	.amt.s{color:var(--steal);} .amt.r{color:var(--reach);}

	/* steals & reaches columns */
	.two { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
	.lane { background:var(--surface); border:1px solid var(--line); border-radius:13px; overflow:hidden; box-shadow:var(--shadow); }
	.lane h3 { font-size:1.05rem; text-transform:uppercase; letter-spacing:.02em; padding:.7rem .95rem; border-bottom:1px solid var(--line); }
	.lane.s h3 { color:var(--steal); background:var(--steal-soft); }
	.lane.r h3 { color:var(--reach); background:var(--reach-soft); }
	.lane ul { list-style:none; margin:0; padding:.5rem .5rem; display:flex; flex-direction:column; }
	.lane li { display:grid; grid-template-columns:1fr auto; gap:.5rem; align-items:center; padding:.4rem .5rem; border-radius:8px; }
	.lane li:nth-child(odd){ background:var(--sunken); }
	.lane li .p { font-size:.88rem; }
	.lane li .p .who { color:var(--ink-faint); font-size:.78rem; }
	.lane li .d { font-family:"IBM Plex Mono",monospace; font-weight:600; font-size:.82rem; }
	.lane.s .d{color:var(--steal);} .lane.r .d{color:var(--reach);}

	.callout { border-left:3px solid var(--accent); background:var(--surface-2); border-radius:0 10px 10px 0; padding:.85rem 1.1rem; font-size:.92rem; color:var(--ink-soft); margin-top:1.1rem; }
	.callout b{color:var(--ink);}
	.fine { color:var(--ink-faint); font-size:.82rem; margin-top:.7rem; }

	footer { margin-top:3rem; border-top:1px solid var(--line); padding-top:1.3rem; color:var(--ink-faint); font-size:.83rem; }
	footer h3 { font-size:1.05rem; text-transform:uppercase; color:var(--ink-soft); margin-bottom:.5rem; }
	footer ul { margin:.3rem 0 0; padding-left:1.1rem; display:flex; flex-direction:column; gap:.35rem; }
	footer .prov { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:1.2rem; }

	@media (max-width:600px){
		.card { grid-template-columns:1fr; }
		.gradecol { flex-direction:row; justify-content:flex-start; gap:.7rem; border-right:none; border-bottom:1px solid var(--line); }
		.gradecol .grade{ font-size:2.2rem; }
		.two { grid-template-columns:1fr; }
	}
</style>
