from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os
os.chdir(Path(__file__).parent)
class Handler(SimpleHTTPRequestHandler):
 def do_POST(self):
  if self.path == '/metrics':
   with Path('metrics.ndjson').open('ab') as out: out.write(self.rfile.read(int(self.headers['Content-Length']))+b'\n')
   self.send_response(200);self.end_headers();return
  if self.path != '/save-f-audio': self.send_error(404);return
  Path('six-seven-f.wav').write_bytes(self.rfile.read(int(self.headers['Content-Length'])))
  self.send_response(200);self.end_headers()
ThreadingHTTPServer(('0.0.0.0',65527),Handler).serve_forever()
