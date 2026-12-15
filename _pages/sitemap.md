---
permalink: /sitemap/
title: Sitemap
---
<div class="wrap inner cv"><h1>Sitemap</h1><h2>Research and background</h2><ul>
{% for pair in site.data.navigation %}<li><a href="{{ pair[1] | relative_url }}">{{ pair[0] }}</a></li>{% endfor %}</ul>
<h2>Interactive projects</h2><ul>{% for item in site.data.demos %}<li><a href="{{ item.path | relative_url }}">{{ item.title }}</a></li>{% endfor %}</ul>
<p><a href="{{ '/sitemap.xml' | relative_url }}">XML sitemap</a></p></div>
