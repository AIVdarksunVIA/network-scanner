# Network & IP Scanner Web Application

A full-stack web application designed for local network discovery, active host detection, and detailed security auditing of target IP addresses.

## Features

* **Local Network Discovery (ARP Scan):** Rapidly scans the local network subnet to discover active devices using Scapy.
* **In-Depth Device Audit (Single IP Scan):**
  * **Network Status:** Verifies host reachability via ICMP Ping, measuring latency and TTL.
  * **Hostname & Vendor Resolution:** Resolves network hostnames and identifies NIC hardware vendors via the MacVendors OUI API.
  * **Port Scanning:** Audits common ports and identifies running services/versions using Nmap integration.
  * **OS Fingerprinting:** Performs OS detection to infer the target operating system.
  * **HTTP Fingerprinting:** Extracts HTTP `Server` response headers and HTML `<title>` tags from active web services.
  * **SSL/TLS Inspection:** Inspects SSL/TLS certificates (Subject, Issuer, Expiration date).
  * **Automated Device Classification:** Categorizes devices based on open port signatures (e.g., Windows, Linux/Server, IP Camera, Printer).

## Prerequisites

Before running the project, make sure the following are installed and configured:
* **Python 3.8+**
* **Nmap system utility** (must be installed and accessible in system `PATH`).
* **Superuser / Root privileges** (or Administrator mode on Windows) — required for raw socket access used by Scapy ARP scanning and Nmap OS detection (`-O`).

## Installation & Setup
Create and activate a virtual environment:

```bash
python3 -m venv venv
source venv/bin/activate  # On Linux/macOS
# venv\Scripts\activate   # On Windows

Install dependencies:
pip install -r requirements.txt
Run the API server (with elevated privileges):

sudo venv/bin/python app.py
The API server will start on http://127.0.0.1:5000.

Launch the Web UI via HTTP Server:
Serve the frontend directory using Python's built-in HTTP server or Node.js:

# Using Python
python3 -m http.server 8000 --directory scanner/ui

# Or using Node.js (npx)
npx http-server scanner/ui -p 8000
Open http://localhost:8000 in your web browser.
