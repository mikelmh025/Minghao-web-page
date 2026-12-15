"""Compile the public CV with pdfLaTeX, keeping build files outside the site."""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

source = Path(__file__).resolve().with_suffix(".tex")
target = source.parents[1] / "files" / "Minghao_Liu_Public_CV.pdf"


def main():
    with TemporaryDirectory() as build:
        for _ in range(2):
            subprocess.run(
                ["pdflatex", "-no-shell-escape", "-halt-on-error", "-interaction=nonstopmode",
                 f"-output-directory={build}", source.name],
                cwd=source.parent, check=True,
            )
        target.write_bytes((Path(build) / source.with_suffix(".pdf").name).read_bytes())


if __name__ == "__main__":
    main()
