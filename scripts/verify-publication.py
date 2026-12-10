"""Compare deployed public documents with the exact build that produced them."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import time
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlsplit
from urllib.request import Request, urlopen

ORIGIN = "https://ilstarno.github.io"
ENDPOINTS = (
    "sitemap.xml", "sitemap.txt", "sitemap-index.xml", "robots.txt",
    "agent-manifest.json", "agent-catalog.json", "llms.txt", "llms-full.txt",
    "feed.xml", "agent-profile.json", "agent-index.json", "agent-graph.json",
    "openapi.json", "agent-client.mjs", "webmcp.js",
)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def build_manifest(root):
    catalog = json.loads((root / "agent-catalog.json").read_text())
    files = {}

    def add(url, relative):
        assert url.startswith(ORIGIN + "/"), url
        path = root / relative
        assert path.is_file(), path
        data = path.read_bytes()
        assert data, path
        entry = {"sha256": digest(data), "bytes": len(data)}
        assert url not in files or files[url] == entry, url
        files[url] = entry

    seen = set()
    for doc in catalog:
        url = doc["url"]
        assert url not in seen and url.endswith("/"), url
        seen.add(url)
        page = urlsplit(url)
        md = urlsplit(doc["markdown"])
        for parsed in (page, md):
            assert parsed.scheme == "https" and parsed.netloc == urlsplit(ORIGIN).netloc
            assert not parsed.query and not parsed.fragment
            assert "_editorial" not in parsed.path and ".." not in parsed.path.split("/")
        add(url, page.path.lstrip("/") + "index.html")
        add(doc["markdown"], md.path.lstrip("/"))
        if doc["id"].startswith("blog/"):
            slug = doc["id"][len("blog/"):]
            assert slug and "/" not in slug and slug not in (".", ".."), slug
            relative = "agent-sections/" + slug + ".json"
            add(ORIGIN + "/" + quote(relative, safe="/"), relative)
    assert seen, "Empty catalog"
    # Include non-catalog HTML as well, particularly legacy redirects.
    for path in sorted(root.rglob("*.html")):
        rel = path.relative_to(root).as_posix()
        url_path = rel[:-len("index.html")] if rel.endswith("/index.html") or rel == "index.html" else rel
        add(ORIGIN + "/" + quote(url_path, safe="/"), rel)
    for name in ENDPOINTS:
        add(ORIGIN + "/" + name, name)
    assert not (root / "_editorial").exists()
    return {"catalog_documents": len(seen), "files": files}


def fetch(url, timeout=25):
    request = Request(url, headers={
        "User-Agent": "PublicationIntegrityCheck/1.0",
        "Cache-Control": "no-cache",
        "Accept-Encoding": "identity",
    })
    with urlopen(request, timeout=timeout) as response:
        assert response.status == 200 and response.url == url, (response.status, response.url, url)
        return response.read()


def check_entry(item):
    url, expected = item
    assert url.startswith(ORIGIN + "/"), url
    error = None
    for attempt in range(6):
        try:
            actual = fetch(url)
            if len(actual) != expected["bytes"] or digest(actual) != expected["sha256"]:
                raise ValueError("body differs from the deployed build artifact")
            return url, None
        except (OSError, URLError, ValueError, AssertionError) as exc:
            error = str(exc)
            if attempt < 5:
                time.sleep(min(2 ** attempt, 15))
    return url, error


def check_private_route():
    url = ORIGIN + "/_editorial/review.md"
    try:
        fetch(url)
    except HTTPError as exc:
        if exc.code in (404, 410):
            return
        raise
    raise AssertionError("Internal editorial route is publicly reachable: " + url)


def verify(manifest):
    files = manifest["files"]
    assert manifest["catalog_documents"] > 0 and len(files) >= 2 * manifest["catalog_documents"]
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(check_entry, sorted(files.items())))
    failures = [(url, error) for url, error in results if error is not None]
    for url, error in failures:
        print("FAIL", url, error, flush=True)
    print(f"Verified {len(files) - len(failures)}/{len(files)} public artifacts; "
          f"{manifest['catalog_documents']} catalog documents", flush=True)
    if failures:
        raise SystemExit(1)
    check_private_route()
    print("Internal editorial route is not served.", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("build", "verify"))
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--root", type=Path, default=Path("dist"))
    args = parser.parse_args()
    if args.mode == "build":
        manifest = build_manifest(args.root)
        args.manifest.write_text(json.dumps(manifest, sort_keys=True) + "\n")
        print(f"Recorded {len(manifest['files'])} public artifacts from "
              f"{manifest['catalog_documents']} catalog documents.")
    else:
        verify(json.loads(args.manifest.read_text()))


if __name__ == "__main__":
    main()
