from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/__previous-sw.js':
            source = b"""self.addEventListener('install',event=>event.waitUntil(caches.open('afterfile:' + self.registration.scope + ':previous').then(cache=>cache.addAll(['./','./index.html','./app.js'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));"""
            self.send_response(200)
            self.send_header('Content-Type', 'application/javascript')
            self.send_header('Content-Length', str(len(source)))
            self.end_headers()
            self.wfile.write(source)
            return
        super().do_GET()

ThreadingHTTPServer(('127.0.0.1', 8765), Handler).serve_forever()
