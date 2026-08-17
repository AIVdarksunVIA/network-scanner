from scapy.all import ARP, Ether, srp
import time
from datetime import datetime

def scan_for_ip(target_ip_range):

    # Record start time
    start_time = time.perf_counter()
    start_datetime = datetime.now()

    print("### --- Scan started at:", start_datetime.strftime("%Y-%m-%d %H:%M:%S --- ###"))
    arp_request = ARP(pdst=target_ip_range)
    broadcast = Ether(dst="ff:ff:ff:ff:ff:ff")

    packet = broadcast / arp_request

    answered, _ = srp(
        packet,
        timeout=3,
        inter=0.2,
        retry=3,
        verbose=False
    )

    devices = []

    for _, response in answered:
        devices.append({
            "ip": response.psrc,
            "mac": response.hwsrc
        })

    devices.sort(key=lambda d: tuple(map(int, d["ip"].split("."))))

    # Record end time
    end_time = time.perf_counter()
    end_datetime = datetime.now()

    print("###--- Scanfinished at:", end_datetime.strftime("%Y-%m-%d %H:%M:%S --- ###"))
    print(f"Elapsed time: {end_time - start_time:.2f} seconds")
    
    return devices

