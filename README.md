# Minghao Liu · Research website

[Website](https://mikelmh025.github.io/Minghao-web-page/) · [Publications](https://mikelmh025.github.io/Minghao-web-page/pub/) · [Projects](https://mikelmh025.github.io/Minghao-web-page/projects/) · [Slides](https://mikelmh025.github.io/Minghao-web-page/projects/#slides) · [CV](https://mikelmh025.github.io/Minghao-web-page/cv/)

I work on self-improving AI agents, language model reasoning, and world models. This repository contains my research website and the interactive projects I build in my spare time.

## Interactive projects

The [P23 replay](https://mikelmh025.github.io/Minghao-web-page/projects/#world) shows work in progress. The [interactive demos](https://mikelmh025.github.io/Minghao-web-page/projects/#demos) are separate browser implementations created for the website. See [Publications](https://mikelmh025.github.io/Minghao-web-page/pub/) for the original research code and results. Each demo in [labs](labs/) runs in the browser. The image retrieval example uses a 13-photo gallery. The reasoning examples are synthetic. The playground compares deterministic forecasts against simulated trajectories.

[Human and AI classification errors](https://mikelmh025.github.io/Minghao-web-page/labs/human-ai-perception/) recomputes results on 10,000 held-out training images. [Study code](https://github.com/mikelmh025/human-ai-classification-errors) · [Paired votes](https://huggingface.co/datasets/mikelmh025/human-ai-classification-errors). The human annotations come from [CIFAR-N](https://github.com/UCSC-REAL/cifar-10-100n), licensed under [CC BY-NC 4.0](labs/human-ai-perception/data/CIFAR-N-LICENSE.txt). The project page credits the data sources and describes how the answers were paired. The generated vote files and conference materials retain their respective terms.

## Explore

- [Recursive Self-Improvement](https://mikelmh025.github.io/Minghao-web-page/decks/rsi.html) covers harness search, policy optimization and research infrastructure in 42 slides with 12 interactive experiments.
- [World Models](https://mikelmh025.github.io/Minghao-web-page/decks/world-models.html) includes 51 slides, 10 interactive experiments and eight videos, including my P23 simulation.
- [LLM Infrastructure](https://mikelmh025.github.io/Minghao-web-page/decks/llm-infra.html) includes 19 experiments with training memory, parallelism, and inference.
- [LLM Foundations](https://mikelmh025.github.io/Minghao-web-page/decks/llm-foundations.html) explores 45 papers through interactive examples.
- [The Arcade](https://mikelmh025.github.io/Minghao-web-page/arcade/arcade.html) is a collection of 31 games that run in a browser.

## Local development

With Ruby and Bundler installed, run the following from the repository root.

```sh
bundle install
bundle exec jekyll serve --config _config.yml,_config.dev.yml --port 4173
```

Open [the local site](http://127.0.0.1:4173/Minghao-web-page/). The public pages use the research layout in `_layouts`. The standalone decks and games keep their own styles and scripts.

- Edit the publication list in `_data/papers.json` and demo descriptions in `_data/demos.yml`.
- Add a matching entry in `_data/bibtex.yml` for each paper ID. The paper links, demos and [complete bibliography](https://mikelmh025.github.io/Minghao-web-page/publications.bib) share those entries. Use `{% include bibtex.html id="cdg" %}` to cite a paper in a Jekyll page.
- Add optional illustrations in `_data/figures.yml` using the paper ID, with image files in `assets/research/`. The preview can show a detail. Use `secondary: true` in a paper record to place it in the collapsed preprint section.
- Edit the public CV and its selected bibliography in `_tools/public_cv.tex`. Run `python3 _tools/public_cv.py` with pdfLaTeX, Source Serif Pro and Source Sans Pro installed to rebuild `files/Minghao_Liu_Public_CV.pdf`.
- Keep private CVs outside this repository. Check the generated sitemap and download links before publishing.

## Lecture media

Open **Contents** or press `/` to search a lecture. Filter by figures, labs or videos. Click a figure to enlarge it and follow its caption to the original PDF page.

The lecture figures in `decks/figures/` are excerpts from the cited papers. The P23 simulation is local. Seven other videos stream from the research teams’ project sites when their slides are viewed. The project links remain available if playback fails.

## Credits

Publication figures link to the papers they come from. The agent figure comes from the Pairwise Validator manuscript. The silent P23 clip and interactive trajectories use the same M3.2 simulation and saved forecasts. The intervention is simulated. The Physical AI diagram is a concept sketch. The comparison chart uses Table 1 of [Inference Time Optimization with Confidence Dynamics](https://arxiv.org/abs/2605.25244). Other excerpts are from [Controllable Biophysical Human Faces](https://diglib.eg.org/items/f95d7007-d09e-4302-a6db-0a9e952d6713), [GenIR](https://arxiv.org/abs/2506.06220), and [AgileAvatar](https://arxiv.org/abs/2211.07818).

This site started with [Academic Pages](https://github.com/academicpages/academicpages.github.io), based on Michael Rose’s Minimal Mistakes. See [LICENSE](LICENSE) for the original theme license.
