@echo off
rem Serve the Game Product page on localhost so YouTube videos can play inside it.
rem Close this window to stop the server.
cd /d "%~dp0"
start "" http://127.0.0.1:8771/
python -m http.server 8771 --bind 127.0.0.1
