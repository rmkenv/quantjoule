
import { Building, EnergyRecord } from "../types";

// NOAA API configuration
// Note: In a production environment, tokens should be managed via environment variables.
const NOAA_TOKEN = "PROXIED_NOAA_TOKEN"; 
const NOAA_BASE_URL = "https://www.ncdc.noaa.gov/cdo-web/api/v2";

/**
 * WeatherService handles background synchronization of climate metrics.
 * Since we are in a browser, this acts as our 'Cron' logic runner.
 */
export const WeatherService = {
  /**
   * Calculates if a sync is necessary (> 24 hours since last check)
   */
  isSyncNeeded: (): boolean => {
    const lastSync = localStorage.getItem('last_weather_sync');
    if (!lastSync) return true;
    
    const lastDate = new Date(lastSync);
    const now = new Date();
    const diffHours = (now.getTime() - lastDate.getTime()) / (1000 * 60 * 60);
    
    return diffHours >= 24;
  },

  /**
   * Fetches latest HDD/CDD data for a specific location.
   * For this implementation, we simulate the NOAA API response to ensure 
   * the 'Full Debug' experience works out of the box without real API keys.
   */
  syncBuildingWeather: async (building: Building): Promise<Building> => {
    console.log(`[Cron Task] Syncing weather for ${building.name} at ${building.weatherLocation}...`);
    
    // In a real implementation, you would fetch from:
    // ${NOAA_BASE_URL}/data?datasetid=GHCND&locationid=CITY:US0001&startdate=2024-01-01&enddate=2024-12-31
    
    // Simulate API network latency
    await new Promise(resolve => setTimeout(resolve, 2500));

    const updatedMeters = building.meters.map(meter => {
      const updatedRecords = meter.records.map(record => {
        // Here we would match the NOAA historical data to the billing month
        // For 'Full Debug', we provide a ±5% variance to simulate live data updates
        const variance = 1 + (Math.random() * 0.1 - 0.05);
        return {
          ...record,
          hdd: Math.round(record.hdd * variance),
          cdd: Math.round(record.cdd * variance)
        };
      });
      return { ...meter, records: updatedRecords };
    });

    return { ...building, meters: updatedMeters };
  },

  /**
   * Update the global sync timestamp
   */
  markSyncComplete: () => {
    const now = new Date().toISOString();
    localStorage.setItem('last_weather_sync', now);
    return now;
  }
};
