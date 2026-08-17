import { scanSingleIp, getSavedDeviceScan } from "./fetch.js";

const form = document.getElementById("scanForm");
const input = document.getElementById("targetInput");
const button = document.getElementById("scanButton");
const container = document.getElementById("deviceContainer");
const error = document.getElementById("errorMessage");

let isScanning = false;

document.addEventListener("DOMContentLoaded", async () => {
    const savedIp = sessionStorage.getItem("Ip");
    const savedMac = sessionStorage.getItem("Mac");
    const savedScanData = getSavedDeviceScan();

    if (savedIp) {
        input.value = savedIp;
    }

    if (savedIp) {
        await startScan(savedIp, savedMac);
        
        sessionStorage.removeItem("Ip");
        sessionStorage.removeItem("Mac");
    } 
    else if (savedScanData) {
        renderDevice(savedScanData);
    }
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (isScanning) return;

    const ip = input.value.trim();

    if (!ip) {
        error.textContent = "Enter IP address";
        return;
    }

    error.textContent = "";

    await startScan(ip, null);
});

async function startScan(ip, mac) {
    if (isScanning) return;

    isScanning = true;
    setLoading(true);

    try {
        const device = await scanSingleIp(ip, mac);
        renderDevice(device);
    } catch (err) {
        console.error(err);
        container.innerHTML = `
            <div class="empty-state">
                Scan failed
            </div>
        `;
    } finally {
        isScanning = false;
        setLoading(false);
    }
}

function setLoading(loading) {
    button.disabled = loading;
    input.disabled = loading;

    if (loading) {
        button.textContent = "SCANNING...";
        container.innerHTML = `
            <div class="loading">
                Scanning...
            </div>
        `;
    } else {
        button.textContent = "SCAN";
    }
}

const menuButton = document.getElementById("menuButton");
const dropdownMenu = document.getElementById("dropdownMenu");
const backToScanner = document.getElementById("backToScanner");

if (menuButton && dropdownMenu) {
    menuButton.addEventListener("click", (e) => {
        e.stopPropagation();

        dropdownMenu.style.display =
            dropdownMenu.style.display === "block" ? "none" : "block";
    });

    document.addEventListener("click", (e) => {
        if (
            !dropdownMenu.contains(e.target) &&
            !menuButton.contains(e.target)
        ) {
            dropdownMenu.style.display = "none";
        }
    });
}

if (backToScanner) {
    backToScanner.addEventListener("click", () => {
        window.location.href = "/HomePage/";  
    });
}

function renderDevice(device) {
    const escapeHtml = (value) => {
        if (value === null || value === undefined) {
            return "-";
        }

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    };

    const ports = device.ports || [];
    const http = device.http || [];
    const ssl = device.ssl || [];

    container.innerHTML = `
        <div class="device-info">

            <!-- ========================= -->
            <!-- DEVICE HEADER -->
            <!-- ========================= -->

            <div class="device-header">
                <div>
                    <h2>
                        ${escapeHtml(device.hostname || "Unknown Host")}
                    </h2>

                    <div class="device-subtitle">
                        ${escapeHtml(device.ip)}
                    </div>
                </div>

                <div class="device-status ${device.network?.alive ? "online" : "offline"}">
                    <span class="status-dot"></span>
                    ${device.network?.alive ? "ONLINE" : "OFFLINE"}
                </div>
            </div>


            <!-- ========================= -->
            <!-- DEVICE INFORMATION -->
            <!-- ========================= -->

            <div class="section">
                <h3>Device Information</h3>

                <div class="info-grid">

                    <div class="info-card">
                        <span class="info-label">IP Address</span>
                        <span class="info-value">
                            ${escapeHtml(device.ip)}
                        </span>
                    </div>

                    <div class="info-card">
                        <span class="info-label">MAC Address</span>
                        <span class="info-value">
                            ${escapeHtml(device.mac)}
                        </span>
                    </div>

                    <div class="info-card">
                        <span class="info-label">Vendor</span>
                        <span class="info-value">
                            ${escapeHtml(device.vendor)}
                        </span>
                    </div>

                    <div class="info-card">
                        <span class="info-label">Hostname</span>
                        <span class="info-value">
                            ${escapeHtml(device.hostname)}
                        </span>
                    </div>

                    <div class="info-card">
                        <span class="info-label">Device Type</span>
                        <span class="info-value">
                            ${escapeHtml(device.device_type)}
                        </span>
                    </div>

                    <div class="info-card">
                        <span class="info-label">Scan Time</span>
                        <span class="info-value">
                            ${escapeHtml(device.scan_time)}
                        </span>
                    </div>

                </div>
            </div>


            <!-- ========================= -->
            <!-- NETWORK -->
            <!-- ========================= -->

            <div class="section">
                <h3>Network</h3>

                <div class="info-grid">

                    <div class="info-card">
                        <span class="info-label">Alive</span>
                        <span class="info-value">
                            <span class="badge ${
                                device.network?.alive
                                    ? "badge-success"
                                    : "badge-danger"
                            }">
                                ${
                                    device.network?.alive
                                        ? "Yes"
                                        : "No"
                                }
                            </span>
                        </span>
                    </div>

                    <div class="info-card">
                        <span class="info-label">Latency</span>
                        <span class="info-value">
                            ${
                                device.network?.latency !== null &&
                                device.network?.latency !== undefined
                                    ? `${escapeHtml(device.network.latency)} ms`
                                    : "-"
                            }
                        </span>
                    </div>

                    <div class="info-card">
                        <span class="info-label">TTL</span>
                        <span class="info-value">
                            ${escapeHtml(device.network?.ttl)}
                        </span>
                    </div>

                </div>
            </div>


            <!-- ========================= -->
            <!-- OPERATING SYSTEM -->
            <!-- ========================= -->

            <div class="section">
                <h3>Operating System</h3>

                <div class="os-card">

                    <div class="os-name">
                        ${escapeHtml(device.os?.name || "Unknown")}
                    </div>

                    <div class="os-confidence">
                        Detection confidence:
                        <strong>
                            ${escapeHtml(device.os?.confidence ?? 0)}%
                        </strong>
                    </div>

                    <div class="confidence-bar">
                        <div
                            class="confidence-fill"
                            style="width: ${Math.min(
                                Number(device.os?.confidence || 0),
                                100
                            )}%"
                        ></div>
                    </div>

                </div>
            </div>


            <!-- ========================= -->
            <!-- PORTS -->
            <!-- ========================= -->

            <div class="section ports-section">

                <div class="section-title-row">
                    <div class="section-heading">
                        <h3>Ports</h3>
                        <span class="section-description">
                            Detected network services
                        </span>
                    </div>

                    <span class="section-count">
                        ${ports.length} detected
                    </span>
                </div>

                ${
                    ports.length
                        ? `
                            <div class="ports-table-wrapper">
                                <table class="ports-table">
                                    <thead>
                                        <tr>
                                            <th>Port</th>
                                            <th>State</th>
                                            <th>Service</th>
                                            <th>Product / Version</th>
                                            <th>Details (Reason/Extra/CPE)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${ports.map(port => {
                                            const state = String(port.state || "unknown").toLowerCase();
                                            const proto = escapeHtml(port.protocol || "tcp");
                                            const portNum = escapeHtml(port.port);
                                            
                                            const product = escapeHtml(port.product || "");
                                            const version = escapeHtml(port.version || "");
                                            const productInfo = product || version 
                                                ? `${product} ${version ? `<span class="product-version">${version}</span>` : ""}`
                                                : '<span class="empty-value">—</span>';

                                            const details = [];
                                            if (port.reason) details.push(`<span>Reason:</span> <strong>${escapeHtml(port.reason)}</strong>`);
                                            if (port.extra) details.push(`<span>Extra:</span> <strong>${escapeHtml(port.extra)}</strong>`);
                                            if (port.cpe) details.push(`<span class="cpe">CPE: ${escapeHtml(port.cpe)}</span>`);
                                            const detailsHTML = details.length ? details.join(" • ") : '<span class="empty-value">—</span>';

                                            return `
                                                <tr>
                                                    <td>
                                                        <div class="port-number">
                                                            <span class="port-value">${portNum}</span>
                                                            <span class="port-protocol">/${proto}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div class="port-state-wrapper">
                                                            <span class="port-state ${state}">${escapeHtml(state)}</span>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span class="service-name">${escapeHtml(port.service || "unknown")}</span>
                                                    </td>
                                                    <td>
                                                        ${productInfo}
                                                    </td>
                                                    <td>
                                                        <div class="port-detail-text">
                                                            ${detailsHTML}
                                                        </div>
                                                    </td>
                                                </tr>
                                            `;
                                        }).join("")}
                                    </tbody>
                                </table>
                            </div>
                        `
                        : `
                            <div class="empty-result">
                                No ports detected
                            </div>
                        `
                }

            </div>
            
            <!-- ========================= -->
            <!-- HTTP -->
            <!-- ========================= -->

            <div class="section">

                <div class="section-title-row">
                    <h3>HTTP Services</h3>

                    <span class="section-count">
                        ${http.length} detected
                    </span>
                </div>

                ${
                    http.length
                        ? `
                            <div class="http-grid">

                                ${http.map(item => `

                                    <div class="http-card">

                                        <div class="http-header">

                                            <div class="http-port">
                                                Port ${escapeHtml(item.port)}
                                            </div>

                                            <div class="http-status ${
                                                item.status >= 200 &&
                                                item.status < 400
                                                    ? "success"
                                                    : "warning"
                                            }">
                                                HTTP ${escapeHtml(
                                                    item.status
                                                )}
                                            </div>

                                        </div>

                                        <div class="http-details">

                                            <div>
                                                <span>Server</span>
                                                <strong>
                                                    ${escapeHtml(
                                                        item.server
                                                    )}
                                                </strong>
                                            </div>

                                            <div>
                                                <span>Title</span>
                                                <strong>
                                                    ${escapeHtml(
                                                        item.title
                                                    )}
                                                </strong>
                                            </div>

                                        </div>

                                    </div>

                                `).join("")}

                            </div>
                        `
                        : `
                            <div class="empty-result">
                                No HTTP services detected
                            </div>
                        `
                }

            </div>


            <!-- ========================= -->
            <!-- SSL -->
            <!-- ========================= -->

            <div class="section">

                <div class="section-title-row">
                    <h3>SSL / TLS</h3>

                    <span class="section-count">
                        ${ssl.length} certificate(s)
                    </span>
                </div>

                ${
                    ssl.length
                        ? `
                            <div class="ssl-grid">

                                ${ssl.map(item => {

                                    const cert = item.certificate || {};

                                    return `
                                        <div class="ssl-card">

                                            <div class="ssl-header">

                                                <div>
                                                    TLS Certificate
                                                </div>

                                                <span>
                                                    Port ${escapeHtml(
                                                        item.port
                                                    )}
                                                </span>

                                            </div>

                                            <div class="ssl-details">

                                                <div class="ssl-field">
                                                    <span>Subject</span>
                                                    <strong>
                                                        ${escapeHtml(
                                                            JSON.stringify(
                                                                cert.subject
                                                            )
                                                        )}
                                                    </strong>
                                                </div>

                                                <div class="ssl-field">
                                                    <span>Issuer</span>
                                                    <strong>
                                                        ${escapeHtml(
                                                            JSON.stringify(
                                                                cert.issuer
                                                            )
                                                        )}
                                                    </strong>
                                                </div>

                                                <div class="ssl-field">
                                                    <span>Expires</span>
                                                    <strong>
                                                        ${escapeHtml(
                                                            cert.expire
                                                        )}
                                                    </strong>
                                                </div>

                                            </div>

                                        </div>
                                    `;

                                }).join("")}

                            </div>
                        `
                        : `
                            <div class="empty-result">
                                No SSL/TLS certificates detected
                            </div>
                        `
                }

            </div>

        </div>
    `;
}
