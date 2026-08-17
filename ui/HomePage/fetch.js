import { API_BASE_URL } from '../config.js';

const STORAGE_KEY = 'network_scan_result';

export async function scanNetwork(targetIp) {

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/scan_network?network=${encodeURIComponent(targetIp)}`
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

export function getSavedNetworkScan() {
    try {
        const savedData = sessionStorage.getItem(STORAGE_KEY);
        return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
        console.error('[Storage Layer] Failed to parse network scan from sessionStorage:', error);
        return null;
    }
}
