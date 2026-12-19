---
permalink: /sitemap/
title: Sitemap
---
<div class="wrap inner cv"><h1>Sitemap</h1><h2>Research and background</h2><ul>
{% for pair in site.data.navigation %}<li><a href="{{ pair[1] | relative_url }}">{{ pair[0] }}</a></li>{% endfor %}</ul>
<h2>Projects</h2><ul>
<li><a href="{{ '/projects/' | relative_url }}#ongoing">Work in progress</a></li>
<li><a href="{{ '/projects/' | relative_url }}#demos">Interactive demos</a></li>
<li><a href="{{ '/projects/' | relative_url }}#slides">Slides</a></li>
<li><a href="{{ '/projects/' | relative_url }}#independent">Earlier projects</a></li>
<li><a href="{{ '/projects/' | relative_url }}#games">Games</a></li>
</ul>
<h2>Slide decks and arcade</h2><ul>{% for item in site.data.demos %}<li><a href="{{ item.path | relative_url }}">{{ item.title }}</a></li>{% endfor %}</ul>
<p><a href="{{ '/sitemap.xml' | relative_url }}">XML sitemap</a></p></div>
