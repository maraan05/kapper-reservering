export const SHOP_NAME = "Andrea's Barbershop";

const DEFAULT_SHOP_ADDRESS = 'Wilhelminasingel 38, 6524 AN Nijmegen, Netherlands';
const DEFAULT_SHOP_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Wilhelminasingel+38%2C+6524+AN+Nijmegen%2C+Netherlands';

export const SHOP_ADDRESS =
  import.meta.env.VITE_SHOP_LOCATION?.trim() || DEFAULT_SHOP_ADDRESS;

export const SHOP_MAPS_URL =
  import.meta.env.VITE_SHOP_MAPS_URL?.trim() || DEFAULT_SHOP_MAPS_URL;

// Verified coordinates for Wilhelminasingel 38, 6524 AN Nijmegen
export const SHOP_COORDS: [number, number] = [51.8402723, 5.8639419];
