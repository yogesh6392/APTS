"""
Vercel Serverless Function entrypoint for APTS
Directly interfaces with APTSRequestHandler from server.py
"""
import os
import sys
import traceback
import json
import urllib.parse

# Ensure project root is in sys.path
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from server import APTSRequestHandler, init_db

# Initialize database on cold start
try:
    init_db()
except Exception as e:
    print(f"[VERCEL COLD START] init_db exception: {e}")

class handler(APTSRequestHandler):
    def __init__(self, *args, **kwargs):
        # Prevent any duplicate directory keyword arguments
        kwargs.pop('directory', None)
        super().__init__(*args, **kwargs)

    def _normalize_path(self):
        """
        Extract the canonical API path whether rewritten by Vercel via
        query parameter (__path__), headers, or path string directly.
        """
        raw_path = self.path or "/"
        parsed = urllib.parse.urlparse(raw_path)
        qs = urllib.parse.parse_qs(parsed.query)

        # 1. Deterministic query param passed from vercel.json rewrite: /api/index.py?__path__=$1
        if '__path__' in qs:
            clean_path = '/api/' + qs['__path__'][0].lstrip('/')
            # Reconstruct query without __path__
            remaining_qs = {k: v for k, v in qs.items() if k != '__path__'}
            new_query = urllib.parse.urlencode(remaining_qs, doseq=True)
            self.path = f"{clean_path}?{new_query}" if new_query else clean_path
            return

        # 2. Check headers for original client URI (ignoring internal script name)
        for h in ('x-forwarded-uri', 'x-matched-path', 'x-original-uri', 'x-real-path'):
            hdr_val = self.headers.get(h)
            if hdr_val and not hdr_val.endswith('.py') and '/api/' in hdr_val:
                self.path = hdr_val
                return

        # 3. Direct path fallback
        if parsed.path == '/api' or parsed.path.endswith('/index.py'):
            if 'path' in qs:
                self.path = '/api/' + qs['path'][0].lstrip('/')

    def do_GET(self):
        try:
            self._normalize_path()
            super().do_GET()
        except Exception as e:
            self._send_server_error(e)

    def do_POST(self):
        try:
            self._normalize_path()
            super().do_POST()
        except Exception as e:
            self._send_server_error(e)

    def do_PUT(self):
        try:
            self._normalize_path()
            super().do_PUT()
        except Exception as e:
            self._send_server_error(e)

    def do_OPTIONS(self):
        try:
            self._normalize_path()
            super().do_OPTIONS()
        except Exception as e:
            self._send_server_error(e)

    def _send_server_error(self, exc):
        tb = traceback.format_exc()
        print(f"[VERCEL ERROR] {exc}\n{tb}")
        try:
            body = json.dumps({
                "success": False,
                "error": f"Server Error: {str(exc)}"
            }).encode('utf-8')
            self.send_response(500)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
            self.end_headers()
            self.wfile.write(body)
        except Exception:
            pass
