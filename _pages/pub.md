---
title: Publications
description: Papers and research manuscripts by Minghao Liu on AI agents, world models, human–AI interaction, and computer vision.
permalink: /pub/
redirect_from: [/publications/]
---
<div class="wrap inner bibliography">
<div class="heading"><h1>Publications</h1><div class="links"><a href="{{ site.author.scholar | escape }}">Google Scholar</a><a href="{{ '/publications.bib' | relative_url }}" download>{% include icon.html name="download" %}All BibTeX</a></div></div>

<div class="filter" hidden>
<label>{% include icon.html name="search" %}<input aria-label="Search publications" placeholder="Search titles, authors, or venues" type="search" id="query"></label>
<select id="topic" aria-label="Filter by research topic"><option value="">All topics</option>{% assign groups = site.data.papers | map: "group" | uniq %}{% for g in groups %}<option>{{ g | escape }}</option>{% endfor %}</select><span id="count" role="status"></span>
</div>
<p id="empty" hidden>No matches. <button type="button" id="reset">Clear search and filters</button></p>
{% assign primary = site.data.papers | where_exp: "item", "item.secondary != true" %}
{% assign years = primary | group_by: 'year' %}
{% for year in years %}<section class="year"><h2>{{ year.name }}</h2>
{% for entry in year.items %}{% include publication.html item=entry %}{% endfor %}
</section>{% endfor %}
{% assign other = site.data.papers | where: "secondary", true %}
<details class="other" id="other-preprints">
<summary>Other preprints <span>{{ other.size }}</span></summary>
{% for entry in other %}{% include publication.html item=entry %}{% endfor %}
</details>
<dialog id="viewer" aria-labelledby="figure-label">
<div class="viewer-controls"><a href="#" class="source">View paper</a><form method="dialog"><button autofocus>Close</button></form></div>
<figure><a class="original" aria-label="Open full-resolution image"><img alt=""></a><figcaption id="figure-label"></figcaption></figure>
</dialog>
</div>
