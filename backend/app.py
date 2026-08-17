from flask import Flask, jsonify, request
from flask_cors import CORS
from scan.arp import scan_for_ip
from scan.single_ip import scan_device

app = Flask(__name__)
CORS(app)

@app.route("/api/scan_network", methods=["GET"])
def scan_network():
    target_ip_range = request.args.get('network')
    
    if not target_ip_range:
        return jsonify({"error": "Missing 'network' parameter"}), 400

    devices = scan_for_ip(target_ip_range) 

    return jsonify(devices)

@app.route("/api/scan_single_ip", methods=["POST"])
def scan_single_ip():
    data = request.get_json()

    ip = data["ip"]
    mac = data["mac"]

    scan_result = scan_device(ip, mac)

    return jsonify(scan_result)

if __name__ == "__main__":
    app.run(debug=True, port=5000)
