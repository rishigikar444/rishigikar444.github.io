"""Refresh the project index from a public GitHub profile using Python 3."""

import argparse
from datetime import date
from html import escape
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

SITE = Path(__file__).resolve().parents[1] / "index.html"
START = "<!-- Imported public GitHub repositories -->"
END = "<!-- End imported repositories -->"


def fetch_repositories(username):
    repositories = []
    page = 1
    while True:
        url = f"https://api.github.com/users/{username}/repos?per_page=100&type=owner&sort=full_name&page={page}"
        request = Request(url, headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "folio-index-static-import",
        })
        with urlopen(request, timeout=25) as response:
            batch = json.load(response)
        repositories.extend(batch)
        if len(batch) < 100:
            return repositories
        page += 1


def repository_entry(repo):
    name = escape(repo["name"])
    owner = escape(repo["owner"]["login"])
    link = f"https://github.com/{owner}/{name}"
    year = date.fromisoformat(repo["created_at"][:10]).year
    kind = "Fork" if repo["fork"] else "Repository"
    language = escape(repo.get("language") or "GitHub")
    description = escape(repo.get("description") or "")
    blurb = f'<p class="record-blurb">{description}</p>' if description else ""
    return f"""
        <article class="record repository" id="github-{repo['id']}" data-category="Projects">
          <details>
            <summary>
              <span class="repo-type mono">{kind}</span>
              <div class="record-copy">
                <p class="record-meta">{language} <span class="divider">/</span> {year}</p>
                <h4>{name}</h4>{blurb}
              </div>
              <span class="expand" aria-hidden="true"></span>
            </summary>
            <div class="record-detail">
              <div class="notes-label mono">Source</div>
              <div class="notes-body"><a class="text-link" href="{link}">View {name} on GitHub <span class="arrow northeast" aria-hidden="true"></span></a></div>
            </div>
          </details>
        </article>"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("username", help="GitHub username, without @")
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?", args.username):
        parser.error("Enter a GitHub username using letters, digits, and hyphens.")
    original = SITE.read_text(encoding="utf-8")
    before, marker, rest = original.partition(START)
    _, end_marker, after = rest.partition(END)
    if not marker or not end_marker:
        parser.exit(1, "The GitHub import markers are missing from index.html.\n")
    try:
        repos = fetch_repositories(args.username)
    except HTTPError as error:
        parser.exit(1, f"GitHub returned HTTP {error.code} for {args.username}. Check the username or rate limit.\n")
    except (URLError, TimeoutError) as error:
        parser.exit(1, f"Could not reach GitHub: {error}\n")
    entries = "".join(repository_entry(repo) for repo in repos)
    result = before + START + entries + "\n        " + END + after
    with NamedTemporaryFile(mode="w", encoding="utf-8", dir=SITE.parent, delete=False) as temporary:
        temporary.write(result)
    Path(temporary.name).replace(SITE)
    print(f"Indexed {len(repos)} public repositories for {args.username}.")


if __name__ == "__main__":
    main()
