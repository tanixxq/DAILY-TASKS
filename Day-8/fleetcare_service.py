import json
import logging
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080

logging.basicConfig(
    filename="logs/fleetcare.log",
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s"
)


class FleetCareHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            data = {
                "service": "FleetCare",
                "status": "healthy",
                "vehicle": "RJ14-AB-1234",
                "maintenance": "service_due_soon"
            }

            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(data).encode())

            logging.info("Health check successful")
        else:
            self.send_response(404)
            self.end_headers()


try:
    server = HTTPServer(("0.0.0.0", PORT), FleetCareHandler)
    logging.info("FleetCare service started on port %s", PORT)
    print(f"FleetCare service listening on port {PORT}")
    server.serve_forever()

except OSError as error:
    logging.error("Could not bind to port %s: %s", PORT, error)
    print(f"ERROR: Could not bind to port {PORT}: {error}")
    sys.exit(1)