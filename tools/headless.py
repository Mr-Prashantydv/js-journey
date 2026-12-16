"""
Runs a page in headless Microsoft Edge / Chrome and collects the JSON
the page POSTs back to /__results.

The page is served from a tiny local web server (so Web Workers and
iframes behave exactly like in a normal browser), and any extra
"virtual" files (like freshly built lesson data) can be served from memory.
"""
import http.server
import json
import os
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time

BROWSER_CANDIDATES = [
    os.environ.get("JSJ_BROWSER", ""),
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/microsoft-edge",
]


def find_browser():
    for p in BROWSER_CANDIDATES:
        if p and os.path.isfile(p):
            return p
    return None


class _Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def run_page(root, page_path, virtual_files=None, timeout=900, on_progress=None):
    """Serve `root`, open `page_path` (e.g. 'tools/check.html') headless,
    and return the JSON object the page POSTs to /__results."""
    browser = find_browser()
    if not browser:
        raise RuntimeError("No Edge/Chrome browser found. Set JSJ_BROWSER to the browser .exe path.")
    virtual_files = virtual_files or {}
    result = {}
    done = threading.Event()

    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=root, **kw)

        def log_message(self, *args):  # keep the console quiet
            pass

        def end_headers(self):
            self.send_header("Cache-Control", "no-store")
            super().end_headers()

        def do_GET(self):
            path = self.path.split("?")[0]
            if path in virtual_files:
                body = virtual_files[path].encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/javascript; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return
            return super().do_GET()

        def do_POST(self):
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8")
            path = self.path.split("?")[0]
            if path == "/__progress":
                if on_progress:
                    try:
                        on_progress(json.loads(raw))
                    except Exception:
                        pass
            elif path == "/__results":
                try:
                    result["data"] = json.loads(raw)
                except Exception as e:  # pragma: no cover
                    result["data"] = {"error": "bad json: %s" % e}
                done.set()
            self.send_response(204)
            self.end_headers()

    server = _Server(("127.0.0.1", 0), Handler)
    port = server.server_address[1]
    t = threading.Thread(target=server.serve_forever, daemon=True)
    t.start()

    profile = tempfile.mkdtemp(prefix="jsj-headless-")
    url = "http://127.0.0.1:%d/%s" % (port, page_path.lstrip("/"))
    args = [
        browser,
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-extensions",
        "--disable-background-timer-throttling",
        "--disable-renderer-backgrounding",
        "--disable-backgrounding-occluded-windows",
        "--mute-audio",
        "--user-data-dir=" + profile,
        url,
    ]
    proc = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        ok = done.wait(timeout)
        if not ok:
            raise RuntimeError("The headless browser did not report results within %d seconds." % timeout)
        return result.get("data")
    finally:
        _kill(proc)
        server.shutdown()
        for _ in range(10):
            try:
                shutil.rmtree(profile)
                break
            except Exception:
                time.sleep(0.3)


def _kill(proc):
    if proc.poll() is not None:
        return
    if sys.platform.startswith("win"):
        subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        proc.kill()
    try:
        proc.wait(5)
    except Exception:
        pass
