import { API_BASE_URL } from '../config.js';

const STORAGE_KEY = 'device_scan_result';

export async function scanSingleIp(targetIp, targetMac) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/scan_single_ip`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ip: targetIp,
                    mac: targetMac
                })
            }
        );

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        
        const data = await response.json()
        
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
            
        return data;


    } catch(error) {
        console.error('[API Layer] Network scan failed:', error);
        throw error;
    }
}

export function getSavedDeviceScan() {
    try {
        const savedData = sessionStorage.getItem(STORAGE_KEY);
        return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
        console.error('[Storage Layer] Failed to parse network scan from sessionStorage:', error);
        return null;
    }
}
