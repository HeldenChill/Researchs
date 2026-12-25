@echo off
rem Serve the Game Product page on localhost so YouTube videos can play inside it.
rem Close this window to stop the server.
cd /d "%~dp0"
start "" http://127.0.0.1:8771/
rem no-cache: the browser asks for a newer file each time, so an edited page never runs with old scripts
python -c "import http.server as h; H=h.SimpleHTTPRequestHandler; e=H.end_headers; H.end_headers=lambda s:(s.send_header('Cache-Control','no-cache'),e(s))[1]; h.test(H,h.ThreadingHTTPServer,port=8771,bind='127.0.0.1')"
