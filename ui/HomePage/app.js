import { scanNetwork, getSavedNetworkScan } from './fetch.js';

const menuButton = document.getElementById("menuButton");
const dropdownMenu = document.getElementById("dropdownMenu");

const scanForm = document.getElementById("scanForm");
const targetInput = document.getElementById("targetInput");
const scanButton = document.getElementById("scanButton");

const devicesTable = document.getElementById("devicesTable");
const errorMessage = document.getElementById("errorMessage");

const singleIpScan = document.getElementById("singleIpScan");

let isScanning = false;

document.addEventListener("DOMContentLoaded", () => {
    const savedDevices = getSavedNetworkScan();
    if (savedDevices) {
        renderDevices(savedDevices);
    }
});

menuButton.addEventListener("click", () => {
    dropdownMenu.style.display =
        dropdownMenu.style.display === "block" ? "none" : "block";
});

singleIpScan.addEventListener("click", () => {
    window.location.href = "/SingleIpScanPage/";
});

devicesTable.addEventListener("click", (event) => {
    const button = event.target.closest(".instant-scan");

    if (!button) return;

    const row = button.closest("tr");
    const ip = row.querySelector(".ip").textContent.trim();
    const mac = row.querySelector(".mac").textContent.trim();

    sessionStorage.setItem("Ip", ip);
    sessionStorage.setItem("Mac", mac);

    window.location.href = "/SingleIpScanPage/";
});

scanForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const target = targetInput.value.trim();

    if (!target || isScanning) return;

    isScanning = true;

    scanButton.disabled = true;
    targetInput.disabled = true;

    scanButton.textContent = "SCANNING...";
    devicesTable.innerHTML = "";
    errorMessage.textContent = "";

    try {
        const devices = await scanNetwork(target);
        renderDevices(devices);
    } catch (error) {
        errorMessage.textContent = error.message;
    } finally {
        isScanning = false;

        scanButton.disabled = false;
        targetInput.disabled = false;

        scanButton.textContent = "SCAN";
    }
});

function renderDevices(devices) {
    if (!devices || devices.length === 0) {
        devicesTable.innerHTML = `
            <tr>
                <td colspan="3" class="empty-state">
                    NO DEVICES FOUND
                </td>
            </tr>
        `;
        return;
    }

    devicesTable.innerHTML = devices
        .map(device => `
            <tr>
                <td class="ip">${device.ip}</td>
                <td class="mac">${device.mac}</td>
                <td>
                    <button class="scan-button instant-scan">
                        Single IP Scan
                    </button>
                </td>
            </tr>
        `)
        .join("");
}
