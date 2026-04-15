'use client';

import { useEffect, useRef, useState } from 'react';
import { parseGooglePlace } from '@/lib/places';

function useLatest(fn) {
  const ref = useRef(fn);
  ref.current = fn;
  return ref;
}

const MAPS_ID = 'google-maps-js';

function loadMapsScript(apiKey) {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.google?.maps?.places) {
      resolve();
      return;
    }
    const existing = document.getElementById(MAPS_ID);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', reject);
      return;
    }
    const s = document.createElement('script');
    s.id = MAPS_ID;
    s.async = true;
    s.defer = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    s.onload = () => resolve();
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

/**
 * City / town autocomplete. Falls back to manual city + country when no API key.
 */
export default function PlacesAutocomplete({
  apiKey,
  value,
  onChange,
  onPlaceSelected,
  manualCity,
  manualCountry,
  onManualCityChange,
  onManualCountryChange,
  placeholder = 'Search for your town or city…',
  disabled,
}) {
  const inputRef = useRef(null);
  const acRef = useRef(null);
  const onPlaceRef = useLatest(onPlaceSelected);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [manualFallback, setManualFallback] = useState(false);

  useEffect(() => {
    if (!apiKey) {
      setReady(true);
      return;
    }
    let cancelled = false;
    loadMapsScript(apiKey)
      .then(() => {
        if (cancelled || !inputRef.current) return;
        const ac = new window.google.maps.places.Autocomplete(inputRef.current, {
          types: ['(cities)'],
          fields: ['place_id', 'formatted_address', 'geometry', 'address_components'],
        });
        ac.addListener('place_changed', () => {
          const place = ac.getPlace();
          const parsed = parseGooglePlace(place);
          if (parsed) onPlaceRef.current?.(parsed);
        });
        acRef.current = ac;
        setReady(true);
      })
      .catch(() => {
        setLoadError('Could not load Google Maps. Enter your city and country below.');
        setManualFallback(true);
        setReady(true);
      });
    return () => {
      cancelled = true;
      if (window.google?.maps?.event && acRef.current) {
        window.google.maps.event.clearInstanceListeners(acRef.current);
      }
    };
  }, [apiKey, onPlaceRef]);

  if (!apiKey || manualFallback) {
    return (
      <div className="space-y-3">
        {!apiKey && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Add your API key in <code className="text-[11px]">config/maps.js</code> (<code className="text-[11px]">GOOGLE_MAPS_API_KEY</code>) to enable Google Places search. You can still enter location manually.
          </p>
        )}
        {apiKey && loadError && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{loadError}</p>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">City or area</label>
          <input
            value={manualCity || ''}
            onChange={(e) => onManualCityChange?.(e.target.value)}
            disabled={disabled}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-300"
            placeholder="e.g. Colombo"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
          <input
            value={manualCountry || ''}
            onChange={(e) => onManualCountryChange?.(e.target.value)}
            disabled={disabled}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-300"
            placeholder="e.g. Sri Lanka"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {loadError && (
        <p className="text-xs text-amber-700">{loadError}</p>
      )}
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled || !ready}
        autoComplete="off"
        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-300"
        placeholder={placeholder}
      />
      <p className="text-xs text-gray-500">Pick a suggestion so we can save your country and map position.</p>
    </div>
  );
}
