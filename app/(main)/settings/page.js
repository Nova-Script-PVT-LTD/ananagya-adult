'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import useAuthStore from '@/store/authStore';
import { Camera, Save, CheckCircle, AlertCircle, Plus, X, Trash2, Images, MapPin } from 'lucide-react';
import PlacesAutocomplete from '@/components/PlacesAutocomplete';
import { GOOGLE_MAPS_API_KEY } from '@/config/maps';

const GOOGLE_KEY = GOOGLE_MAPS_API_KEY || '';

export default function SettingsPage() {
  const router = useRouter();
  const { user, accessToken, setAuth } = useAuthStore();
  const [form, setForm] = useState({
    displayName: '', bio: '', lookingFor: '', interests: '', profileHeadline: '',
    agePreferenceMin: 18, agePreferenceMax: 99, turnOns: '', relationshipGoals: '',
    sexuality: '', genderExpression: '', ethnicity: '', personalityType: '',
    relationshipStatus: '', job: '', starSign: '', nationality: '', pronouns: '',
    smoking: '', drinking: '', drugs: '', diet: '', exercise: '', meetAt: '',
    safeSex: '', bodyType: '', height: '', tattoos: '', piercings: '',
    eyeColor: '', hairColor: '', bodyHair: '',
  });
  const [locInput, setLocInput] = useState('');
  const [locationDraft, setLocationDraft] = useState(null);
  const [manualCity, setManualCity] = useState('');
  const [manualCountry, setManualCountry] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  // Gallery state
  const [photos, setPhotos] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [lightbox, setLightbox] = useState(null);

  const applyUserToForm = useCallback((d) => {
    setForm({
      displayName: d.displayName || '',
      bio: d.bio || '',
      lookingFor: d.lookingFor || '',
      interests: (d.interests || []).join(', '),
      profileHeadline: d.profileHeadline || '',
      agePreferenceMin: d.agePreferenceMin ?? 18,
      agePreferenceMax: d.agePreferenceMax ?? 99,
      turnOns: (d.turnOns || []).join(', '),
      relationshipGoals: (d.relationshipGoals || []).join(', '),
      sexuality: d.sexuality || '',
      genderExpression: d.genderExpression || '',
      ethnicity: d.ethnicity || '',
      personalityType: d.personalityType || '',
      relationshipStatus: d.relationshipStatus || '',
      job: d.job || '',
      starSign: d.starSign || '',
      nationality: d.nationality || '',
      pronouns: d.pronouns || '',
      smoking: d.smoking || '',
      drinking: d.drinking || '',
      drugs: d.drugs || '',
      diet: d.diet || '',
      exercise: d.exercise || '',
      meetAt: d.meetAt || '',
      safeSex: d.safeSex || '',
      bodyType: d.bodyType || '',
      height: d.height || '',
      tattoos: d.tattoos || '',
      piercings: d.piercings || '',
      eyeColor: d.eyeColor || '',
      hairColor: d.hairColor || '',
      bodyHair: d.bodyHair || '',
    });
    const L = d.location;
    if (L && (L.country || L.city)) {
      setLocationDraft({
        city: L.city || '',
        country: L.country || '',
        countryCode: L.countryCode || '',
        placeId: L.placeId || '',
        formattedAddress: L.formattedAddress || '',
        coordinates: Array.isArray(L.coordinates) && L.coordinates.length === 2 ? L.coordinates : [0, 0],
      });
      setLocInput(L.formattedAddress || [L.city, L.country].filter(Boolean).join(', '));
      setManualCity(L.city || '');
      setManualCountry(L.country || '');
    } else {
      setLocationDraft(null);
      setLocInput('');
      setManualCity('');
      setManualCountry('');
    }
  }, []);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    applyUserToForm(user);
    fetch(`/api/users/${user.id}`, { headers: { Authorization: `Bearer ${accessToken}` } })
      .then((r) => r.json())
      .then((d) => {
        applyUserToForm(d);
        if (Array.isArray(d.photos)) setPhotos(d.photos);
      })
      .catch(() => {});
  }, [user, router, accessToken, applyUserToForm]);

  const onPlaceSelected = useCallback((parsed) => {
    setLocationDraft(parsed);
    setLocInput(parsed.formattedAddress || [parsed.city, parsed.country].filter(Boolean).join(', '));
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('displayName', form.displayName);
      fd.append('bio', form.bio);
      fd.append('lookingFor', form.lookingFor);
      fd.append('interests', form.interests);
      fd.append('profileHeadline', form.profileHeadline);
      fd.append('agePreferenceMin', String(form.agePreferenceMin));
      fd.append('agePreferenceMax', String(form.agePreferenceMax));
      fd.append('turnOns', form.turnOns);
      fd.append('relationshipGoals', form.relationshipGoals);
      fd.append('sexuality', form.sexuality);
      fd.append('genderExpression', form.genderExpression);
      fd.append('ethnicity', form.ethnicity);
      fd.append('personalityType', form.personalityType);
      fd.append('relationshipStatus', form.relationshipStatus);
      fd.append('job', form.job);
      fd.append('starSign', form.starSign);
      fd.append('nationality', form.nationality);
      fd.append('pronouns', form.pronouns);
      fd.append('smoking', form.smoking);
      fd.append('drinking', form.drinking);
      fd.append('drugs', form.drugs);
      fd.append('diet', form.diet);
      fd.append('exercise', form.exercise);
      fd.append('meetAt', form.meetAt);
      fd.append('safeSex', form.safeSex);
      fd.append('bodyType', form.bodyType);
      fd.append('height', form.height);
      fd.append('tattoos', form.tattoos);
      fd.append('piercings', form.piercings);
      fd.append('eyeColor', form.eyeColor);
      fd.append('hairColor', form.hairColor);
      fd.append('bodyHair', form.bodyHair);
      if (avatarFile) fd.append('avatar', avatarFile);
      if (coverFile) fd.append('coverPhoto', coverFile);

      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to save profile.'); setLoading(false); return; }

      let merged = data;
      const locPayload = buildLocationPayloadForSave();
      if (locPayload?.country) {
        const res2 = await fetch(`/api/users/${user.id}`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ location: locPayload }),
        });
        const data2 = await res2.json();
        if (res2.ok) merged = data2;
      }

      setAuth({
        ...user,
        displayName: merged.displayName,
        bio: merged.bio,
        avatar: merged.avatar || user.avatar,
        coverPhoto: merged.coverPhoto || user.coverPhoto,
        lookingFor: merged.lookingFor,
        interests: merged.interests,
        profileHeadline: merged.profileHeadline,
        agePreferenceMin: merged.agePreferenceMin,
        agePreferenceMax: merged.agePreferenceMax,
        turnOns: merged.turnOns,
        relationshipGoals: merged.relationshipGoals,
        location: merged.location,
      }, accessToken);
      setSaved(true);
      setAvatarFile(null);
      setCoverFile(null);
      setTimeout(() => setSaved(false), 3000);
    } catch { setError('Something went wrong. Please try again.'); }
    setLoading(false);
  };

  // Photo gallery handlers
  const handlePhotoSelect = (e) => {
    const selected = Array.from(e.target.files);
    selected.forEach((file) => {
      setPhotoPreviews((prev) => [...prev, URL.createObjectURL(file)]);
      setPhotoFiles((prev) => [...prev, file]);
    });
    e.target.value = '';
  };

  const removePhotoPreview = (i) => {
    URL.revokeObjectURL(photoPreviews[i]);
    setPhotoPreviews((prev) => prev.filter((_, idx) => idx !== i));
    setPhotoFiles((prev) => prev.filter((_, idx) => idx !== i));
  };

  const handlePhotoUpload = async () => {
    if (photoFiles.length === 0) return;
    setPhotoUploading(true);
    setPhotoError('');
    try {
      const fd = new FormData();
      photoFiles.forEach((f) => fd.append('photos', f));
      fd.append('isPrivate', 'false');

      const res = await fetch(`/api/users/${user.id}/photos`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) { setPhotoError(data.error || 'Upload failed.'); setPhotoUploading(false); return; }
      setPhotos(data);
      setPhotoFiles([]);
      setPhotoPreviews([]);
    } catch { setPhotoError('Upload failed. Please try again.'); }
    setPhotoUploading(false);
  };

  const handleDeletePhoto = async (photoId) => {
    try {
      const res = await fetch(`/api/users/${user.id}/photos`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ photoId }),
      });
      if (res.ok) setPhotos((prev) => prev.filter((p) => p._id !== photoId));
    } catch {}
  };

  const currentAvatar = avatarPreview || user?.avatar;
  const currentCover = coverPreview || user?.coverPhoto;

  function buildLocationPayloadForSave() {
    if (locationDraft?.country) {
      return {
        type: 'Point',
        coordinates: locationDraft.coordinates?.length === 2 ? locationDraft.coordinates : [0, 0],
        city: locationDraft.city || '',
        country: locationDraft.country || '',
        countryCode: locationDraft.countryCode || '',
        placeId: locationDraft.placeId || '',
        formattedAddress: locationDraft.formattedAddress || '',
      };
    }
    if (!GOOGLE_KEY && manualCity.trim() && manualCountry.trim()) {
      return {
        type: 'Point',
        coordinates: [0, 0],
        city: manualCity.trim(),
        country: manualCountry.trim(),
        countryCode: '',
        placeId: '',
        formattedAddress: [manualCity, manualCountry].filter(Boolean).join(', '),
      };
    }
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-4 right-4 text-white/70 hover:text-white"><X className="w-7 h-7" /></button>
          <img src={lightbox} alt="" className="max-w-full max-h-[85vh] rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <h1 className="text-2xl font-bold text-gray-900">Edit Profile</h1>

      {/* Profile info card */}
      <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
        {/* Cover */}
        <div className="relative h-36 bg-gradient-to-r from-red-600 to-red-700">
          {currentCover && <img src={currentCover} alt="" className="w-full h-full object-cover" />}
          <label className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
            <div className="flex items-center gap-2 text-white text-sm font-medium">
              <Camera className="w-5 h-5" /> Change Cover
            </div>
            <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
          </label>
        </div>

        <div className="px-6 pb-6">
          {/* Avatar */}
          <div className="flex items-end gap-4 -mt-8 mb-6">
            <div className="relative">
              {currentAvatar ? (
                <img src={currentAvatar} alt={user?.username} className="w-20 h-20 rounded-full border-4 border-white object-cover shadow-md" />
              ) : (
                <div className="w-20 h-20 rounded-full border-4 border-white bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                  {user?.username?.[0]?.toUpperCase()}
                </div>
              )}
              <label className="absolute bottom-0 right-0 w-7 h-7 bg-red-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-red-700 border-2 border-white shadow">
                <Camera className="w-3.5 h-3.5 text-white" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>
            <div className="pb-1">
              <p className="font-bold text-gray-900">{user?.username}</p>
              <p className="text-sm text-gray-400">{user?.email}</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
              <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300 transition-all"
                placeholder="Your display name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300 resize-none transition-all"
                placeholder="Tell people about yourself..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Profile headline</label>
              <input value={form.profileHeadline} onChange={(e) => setForm({ ...form, profileHeadline: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300 transition-all"
                placeholder="Short headline shown on your profile" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meet people aged from</label>
                <input type="number" min={18} max={99} value={form.agePreferenceMin}
                  onChange={(e) => setForm({ ...form, agePreferenceMin: parseInt(e.target.value, 10) || 18 })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">to</label>
                <input type="number" min={18} max={99} value={form.agePreferenceMax}
                  onChange={(e) => setForm({ ...form, agePreferenceMax: parseInt(e.target.value, 10) || 99 })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-500" /> Location
              </label>
              <p className="text-xs text-gray-500 mb-2">Search for a place to update your city, country, and map position.</p>
              <PlacesAutocomplete
                apiKey={GOOGLE_KEY}
                value={locInput}
                onChange={setLocInput}
                onPlaceSelected={onPlaceSelected}
                manualCity={manualCity}
                manualCountry={manualCountry}
                onManualCityChange={setManualCity}
                onManualCountryChange={setManualCountry}
              />
              {locationDraft?.country && (
                <p className="text-xs text-gray-600 mt-2">Saved region: <strong>{locationDraft.city || '—'}</strong>, <strong>{locationDraft.country}</strong></p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Looking For</label>
              <input value={form.lookingFor} onChange={(e) => setForm({ ...form, lookingFor: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300 transition-all"
                placeholder="e.g. Friendship, Dating, Relationship" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Interests</label>
              <input value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300 transition-all"
                placeholder="e.g. Travel, Music, Cooking (comma separated)" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Turn-ons (comma separated)</label>
              <textarea value={form.turnOns} onChange={(e) => setForm({ ...form, turnOns: e.target.value })} rows={2}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300 resize-none"
                placeholder="Tags from registration, comma separated" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hoping to find (comma separated)</label>
              <textarea value={form.relationshipGoals} onChange={(e) => setForm({ ...form, relationshipGoals: e.target.value })} rows={2}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300 resize-none"
                placeholder="Relationship goals, comma separated" />
            </div>

            {/* Extended Profile Details */}
            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Profile Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sexuality</label>
                  <input value={form.sexuality} onChange={(e) => setForm({ ...form, sexuality: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Straight, Gay, Bisexual" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender Expression</label>
                  <input value={form.genderExpression} onChange={(e) => setForm({ ...form, genderExpression: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Masculine, Feminine" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ethnicity</label>
                  <input value={form.ethnicity} onChange={(e) => setForm({ ...form, ethnicity: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="Your ethnicity" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Personality Type</label>
                  <input value={form.personalityType} onChange={(e) => setForm({ ...form, personalityType: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. INTJ, Extrovert" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Relationship Status</label>
                  <input value={form.relationshipStatus} onChange={(e) => setForm({ ...form, relationshipStatus: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Single, In a relationship" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Job</label>
                  <input value={form.job} onChange={(e) => setForm({ ...form, job: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="Your occupation" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Star Sign</label>
                  <input value={form.starSign} onChange={(e) => setForm({ ...form, starSign: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Aries, Leo" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nationality</label>
                  <input value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="Your nationality" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pronouns</label>
                  <input value={form.pronouns} onChange={(e) => setForm({ ...form, pronouns: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. He/Him, She/Her, They/Them" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Smoking</label>
                  <input value={form.smoking} onChange={(e) => setForm({ ...form, smoking: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Never, Occasionally, Regularly" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Drinking</label>
                  <input value={form.drinking} onChange={(e) => setForm({ ...form, drinking: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Never, Socially, Regularly" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Drugs</label>
                  <input value={form.drugs} onChange={(e) => setForm({ ...form, drugs: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Never, Occasionally" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Diet</label>
                  <input value={form.diet} onChange={(e) => setForm({ ...form, diet: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Vegan, Vegetarian, Omnivore" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Exercise</label>
                  <input value={form.exercise} onChange={(e) => setForm({ ...form, exercise: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Daily, Weekly, Rarely" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meet At</label>
                  <input value={form.meetAt} onChange={(e) => setForm({ ...form, meetAt: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. My place, Your place, Public" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Safe Sex</label>
                  <input value={form.safeSex} onChange={(e) => setForm({ ...form, safeSex: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Always, Sometimes" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Body Type</label>
                  <input value={form.bodyType} onChange={(e) => setForm({ ...form, bodyType: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Athletic, Average, Curvy" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Height</label>
                  <input value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. 5'10&quot;, 178cm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tattoos</label>
                  <input value={form.tattoos} onChange={(e) => setForm({ ...form, tattoos: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. None, Few, Many" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Piercings</label>
                  <input value={form.piercings} onChange={(e) => setForm({ ...form, piercings: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. None, Ears, Multiple" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Eye Color</label>
                  <input value={form.eyeColor} onChange={(e) => setForm({ ...form, eyeColor: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Brown, Blue, Green" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hair Color</label>
                  <input value={form.hairColor} onChange={(e) => setForm({ ...form, hairColor: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Black, Blonde, Brown" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Body Hair</label>
                  <input value={form.bodyHair} onChange={(e) => setForm({ ...form, bodyHair: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-300"
                    placeholder="e.g. Natural, Trimmed, Shaved" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold hover:from-red-600 hover:to-red-700 disabled:opacity-60 transition-all shadow-sm">
              {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {loading ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>

      {/* Photo Gallery section */}
      <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-red-50 flex items-center gap-2">
          <Images className="w-5 h-5 text-red-500" />
          <h2 className="font-bold text-gray-900">My Photos</h2>
          <span className="ml-auto text-xs text-gray-400">{photos.length} photo{photos.length !== 1 ? 's' : ''}</span>
        </div>

        <div className="p-5 space-y-4">
          {/* Upload area */}
          <div className="border-2 border-dashed border-red-200 rounded-xl p-4 bg-red-50/40">
            <div className="flex flex-wrap gap-2 mb-3">
              {photoPreviews.map((src, i) => (
                <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden group">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhotoPreview(i)}
                    className="absolute top-1 right-1 w-5 h-5 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}

              <label className="w-20 h-20 rounded-lg border-2 border-dashed border-red-300 flex flex-col items-center justify-center cursor-pointer hover:bg-red-100 transition-colors text-red-400">
                <Plus className="w-6 h-6" />
                <span className="text-xs mt-1">Add</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoSelect} />
              </label>
            </div>

            {photoError && <p className="text-xs text-red-500 mb-2">{photoError}</p>}

            <button
              type="button"
              onClick={handlePhotoUpload}
              disabled={photoFiles.length === 0 || photoUploading}
              className="w-full py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg text-sm font-semibold hover:from-red-600 hover:to-red-700 disabled:opacity-40 transition-all"
            >
              {photoUploading ? 'Uploading...' : `Upload ${photoFiles.length > 0 ? `${photoFiles.length} ` : ''}Photo${photoFiles.length !== 1 ? 's' : ''}`}
            </button>
          </div>

          {/* Existing photos grid */}
          {photos.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {photos.map((photo) => (
                <div key={photo._id} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer">
                  <img
                    src={photo.url}
                    alt=""
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    onClick={() => setLightbox(photo.url)}
                  />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all" />
                  {/* Delete button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeletePhoto(photo._id); }}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-gray-400">
              <Images className="w-10 h-10 mx-auto mb-2 opacity-20" />
              <p className="text-sm">No photos yet. Upload some to show on your profile!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
