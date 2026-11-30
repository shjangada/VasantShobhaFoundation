/**
 * Coordinates for the places classes are held, as [longitude, latitude].
 * Resolved once from OpenStreetMap (Nominatim) so the live site makes no geocoding
 * calls for known places and carries no API key. A location that is not listed here is
 * geocoded on demand (see geocode.js) and, if that fails, shown in the list as "not on the map".
 */
export const KNOWN_LOCATIONS = {
  'chandrapur, mh': { lonLat: [79.2987, 19.9508], label: 'Chandrapur, Maharashtra' },
  'nagpur, mh': { lonLat: [79.0821, 21.1498], label: 'Nagpur, Maharashtra' },
  'edison, nj': { lonLat: [-74.4121, 40.5187], label: 'Edison, New Jersey' },
  'mul, mh': { lonLat: [79.6767, 20.0651], label: 'Mul, Chandrapur district, Maharashtra' },
};

export const normalizeLocation = (s = '') => s.trim().toLowerCase().replace(/\s+/g, ' ');
