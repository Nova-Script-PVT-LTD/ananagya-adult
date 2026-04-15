/**
 * Normalize a Google Places result into stored location fields.
 * @param {google.maps.places.PlaceResult} place
 */
export function parseGooglePlace(place) {
  if (!place) return null;
  const loc = place.geometry?.location;
  let lat;
  let lng;
  if (loc) {
    lat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
    lng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
  }
  if (lat == null || lng == null) {
    lat = 0;
    lng = 0;
  }
  let city = '';
  let country = '';
  let countryCode = '';
  for (const c of place.address_components || []) {
    if (c.types.includes('locality')) city = c.long_name;
    else if (c.types.includes('postal_town') && !city) city = c.long_name;
    else if (c.types.includes('sublocality') && !city) city = c.long_name;
    else if (c.types.includes('administrative_area_level_1') && !city) city = c.long_name;
    else if (c.types.includes('country')) {
      country = c.long_name;
      countryCode = c.short_name || '';
    }
  }
  if (!country && !city) return null;

  return {
    placeId: place.place_id || '',
    formattedAddress: place.formatted_address || '',
    city,
    country,
    countryCode,
    coordinates: [Number(lng), Number(lat)],
  };
}
