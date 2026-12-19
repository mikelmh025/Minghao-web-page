---
permalink: /
title: Minghao Liu
redirect_from: [/about/, /about.html]
---
<section class="hero">
<div class="wrap intro">
<div class="bio">
<h1>Minghao Liu</h1>
<p class="position">Research Scientist Manager at <a href="https://www.accenture.com/">Accenture</a></p>
<p>I lead a research team working on self-improving agents, LLM reasoning, and world models. I’m interested in how agents judge their own progress and decide what to try next.</p>
<p>I earned my PhD at UC Santa Cruz and did research internships at Meta Reality Labs and ByteDance.</p>
{% include contact.html %}
</div>
<div class="portrait"><img src="{{ '/assets/site/minghao.jpg' | relative_url }}" alt="Minghao Liu" width="280" height="280" fetchpriority="high"></div>
</div></section>
<section class="wrap band">
<div class="heading"><h2>Selected papers</h2><a href="{{ '/pub/' | relative_url }}">All publications {% include icon.html name="arrow" %}</a></div>
{% include cards.html %}
</section>
<section class="wrap band rule">
<div class="heading"><h2>Work in progress</h2><a href="{{ '/projects/' | relative_url }}">All projects {% include icon.html name="arrow" %}</a></div>
<article class="work"><a class="plate" href="{{ '/projects/' | relative_url }}#world"><img src="{{ '/assets/research/p23-poster.png' | relative_url }}" alt="P23 original and shifted barrier forecasts"></a>
<div><h3><a href="{{ '/projects/' | relative_url }}#world">Predicting motion after a barrier moves</a></h3>
<p>With the same initial motion, a ball can bounce or miss the barrier entirely. Compare my program’s forecasts with both simulated paths.</p>
<div class="links"><a href="{{ '/projects/' | relative_url }}#world">Replay P23 {% include icon.html name="arrow" %}</a><a href="{{ '/projects/' | relative_url }}#slides">Slides</a><a href="{{ '/projects/' | relative_url }}#independent">Earlier projects</a></div></div></article>
</section>
<section class="wrap band rule">
<div class="heading"><h2>Experience</h2><a href="{{ '/cv/' | relative_url }}">Full CV {% include icon.html name="arrow" %}</a></div>
{% include experience.html %}
</section>
