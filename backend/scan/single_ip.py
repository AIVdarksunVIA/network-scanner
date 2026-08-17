import time
import socket
import subprocess
import ssl
import requests
import datetime
import nmap

COMMON_PORTS = [
    21,
    22,
    23,
    25,
    53,
    80,
    110,
    139,
    143,
    443,
    445,
    554,
    631,
    1433,
    1521,
    3306,
    3389,
    5900,
    8080,
    8443
]

HTTP_PORTS = [
    80,
    443,
    8080,
    8443
]

# -------------------------
# Hostname
# -------------------------
def get_hostname(ip):
    socket.setdefaulttimeout(2)
    try:
        return socket.gethostbyaddr(ip)[0]
    except:
        return None

#-------------------------
# Ping + TTL
# -------------------------
def ping_host(ip):
    result = {
        "alive": False,
        "latency": None,
        "ttl": None
    }

    try:
        output = subprocess.check_output(
            [
                "ping",
                "-c",
                "1",
                ip
            ],
            stderr=subprocess.DEVNULL
        ).decode()

        result["alive"] = True

        for line in output.split("\n"):
            if "time=" in line:
                result["latency"] = float(
                    line.split("time=")[1].split(" ")[0]
                )
            if "ttl=" in line:
                result["ttl"] = int(
                    line.split("ttl=")[1].split(" ")[0]
                )
    except:
        pass

    return result

# -------------------------
# MAC Vendor
# -------------------------
def get_vendor(mac):
    if not mac:
        return None

    oui = mac.replace(":", "").upper()[0:6]

    try:
        r = requests.get(
            f"https://api.macvendors.com/{oui}",
            timeout=3
        )

        if r.status_code == 200:
            return r.text
    
    except:
        pass

    return None

# -------------------------
# Port scan
# -------------------------
def scan_ports(ip):
    nm = nmap.PortScanner()
    
    ports = ",".join(
        map(str, COMMON_PORTS)
    )

    nm.scan(
        ip,
        ports,
        arguments="-Pn -sV"
    )

    result = []

    if ip not in nm.all_hosts():
        return result

    host = nm[ip]

    for protocol in host.all_protocols():
        for port in host[protocol]:
            
            data = host[protocol][port]
            
            result.append({
                "port": port,
                "protocol": protocol,
                "state": data.get("state"),
                "reason": data.get("reason"),
                "service": data.get("name"),
                "product": data.get("product"),
                "version": data.get("version"),
                "extra": data.get("extrainfo"),
                "cpe": data.get("cpe")
            })

    return result

# -------------------------
# OS detection
# -------------------------
def detect_os(ip):
    nm = nmap.PortScanner()

    try:
        nm.scan(
            ip,
            arguments="-Pn -O"
        )

        matches = nm[ip]["osmatch"]

        if matches:
            return {
                "name": matches[0]["name"],
                "confidence": int(
                    matches[0]["accuracy"]
                )
            }

    except:
        pass

    return {
        "name": None,
        "confidence": 0
    }

# -------------------------
# HTTP fingerprint
# -------------------------
def scan_http(ip, ports):

    result = []

    for port in ports:
        try:
            protocol = (
                "https"
                if port in [443,8443]
                else "http"
            )

            url = (
                f"{protocol}://{ip}:{port}"
            )

            r = requests.get(
                url,
                timeout=3,
                verify=False
            )

            result.append({
                "port": port,
                "status": r.status_code,
                "server": r.headers.get(
                    "Server"
                ),
                "title":
                    get_title(r.text)
            })

        except:
            pass

    return result

def get_title(html):

    if "<title>" in html.lower():

        start = html.lower().find(
            "<title>"
        ) + 7

        end = html.lower().find(
            "</title>"
        )

        return html[start:end].strip()

    return None

# -------------------------
# SSL
# -------------------------

def scan_ssl(ip, port):

    result = None

    try:
        ctx = ssl.create_default_context()

        with ctx.wrap_socket(
            socket.socket(),
            server_hostname=ip
        ) as s:
            s.settimeout(3)
            s.connect(
                (ip,port)
            )

            cert = s.getpeercert()
            result = {
                "subject": cert.get(
                    "subject"
                ),
                
                "issuer": cert.get(
                    "issuer"
                ),

                "expire":
                    cert.get(
                        "notAfter"
                    )
            }

    except:
        pass

    return result

# -------------------------
# Device type
# -------------------------
def detect_device_type(device):

    ports = [
        x["port"]
        for x in device["ports"]
    ]

    if 3389 in ports:
        return "Windows"

    if 22 in ports and 80 in ports:
        return "Linux/Server"

    if 554 in ports:
        return "Camera/IP device"

    if 631 in ports:
        return "Printer"

    if 443 in ports:
        return "Web device"

    return "Unknown"

# -------------------------
# MAIN
# -------------------------
def scan_device(ip, mac=None):

    device = {
        "scan_time":
            datetime.datetime.utcnow().isoformat(),
        "ip": ip,
        "mac": mac,
        "hostname": None,
        "vendor": None,
        "network": {
            "alive": False,
            "latency": None,
            "ttl": None
        },
        "os": {
            "name": None,
            "confidence": 0
        },
        "ports": [],
        "http": [],
        "ssl": [],
        "device_type": None
    }
    
    # Record start time
    start_time = time.perf_counter()
    start_datetime = datetime.datetime.now()
    print("### --- Scan started at:", start_datetime.strftime("%Y-%m-%d %H:%M:%S --- ###"))

    device["hostname"] = get_hostname(ip)

    device["network"] = ping_host(ip)

    if mac:
        device["vendor"] = get_vendor(mac)

    device["os"] = detect_os(ip)

    device["ports"] = scan_ports(ip)

    http_ports = []

    for p in device["ports"]:
        if p["port"] in HTTP_PORTS:
            http_ports.append(
                p["port"]
            )

    device["http"] = scan_http(
        ip,
        http_ports
    )

    for p in http_ports:
        if p in [443,8443]:
            cert = scan_ssl(
                ip,
                p
            )
            if cert:
                device["ssl"].append({
                    "port": p,
                    "certificate": cert
                })

    device["device_type"] = detect_device_type(
        device
    )
    
    # Record end time
    end_time = time.perf_counter()
    end_datetime = datetime.datetime.now()
    print("###--- Scanfinished at:", end_datetime.strftime("%Y-%m-%d %H:%M:%S --- ###"))
    print(f"Elapsed time: {end_time - start_time:.2f} seconds")

    return device
