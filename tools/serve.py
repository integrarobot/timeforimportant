#!/usr/bin/env python3
"""Local preview with a queue sized for the illustration-heavy catalogue."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path

class PreviewServer(ThreadingHTTPServer):
    request_queue_size=128
    daemon_threads=True

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port',type=int,default=8097)
    parser.add_argument('--directory',default=str(Path(__file__).resolve().parents[1]/'dist'))
    args=parser.parse_args()
    directory=Path(args.directory).resolve()
    if not directory.is_dir():parser.error('Build the site first: directory does not exist')
    handler=partial(SimpleHTTPRequestHandler,directory=str(directory))
    with PreviewServer(('127.0.0.1',args.port),handler) as server:
        print('Preview: http://127.0.0.1:%d/'%args.port,flush=True)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
