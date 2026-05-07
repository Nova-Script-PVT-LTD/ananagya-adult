'use client';

import { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, AlertCircle, ChevronLeft } from 'lucide-react';
import useAuthStore from '@/store/authStore';
import PlacesAutocomplete from '@/components/PlacesAutocomplete';
import {
  TURN_ON_TAGS,
  RELATIONSHIP_GOAL_TAGS,
  MEMBER_TYPE_OPTIONS,
  LOOKING_FOR_OPTIONS,
} from '@/lib/registrationOptions';
import { GOOGLE_MAPS_API_KEY } from '@/config/maps';

const TOTAL_STEPS = 13;
const GOOGLE_KEY = GOOGLE_MAPS_API_KEY || '';

function parseDob(day, month, year) {
  const d = parseInt(day, 10);
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  if (!d || !m || !y || y < 1900 || y > new Date().getFullYear()) return null;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function toggleInList(list, item) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuthStore();
  const [step, setStep] = useState(1);
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [memberType, setMemberType] = useState('');
  const [interestedIn, setInterestedIn] = useState([]);
  const [dobDay, setDobDay] = useState('');
  const [dobMonth, setDobMonth] = useState('');
  const [dobYear, setDobYear] = useState('');
  const [partnerDobDay, setPartnerDobDay] = useState('');
  const [partnerDobMonth, setPartnerDobMonth] = useState('');
  const [partnerDobYear, setPartnerDobYear] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [turnOns, setTurnOns] = useState([]);
  const [relationshipGoals, setRelationshipGoals] = useState([]);
  const [username, setUsername] = useState('');
  const [agePreferenceMin, setAgePreferenceMin] = useState(18);
  const [agePreferenceMax, setAgePreferenceMax] = useState(50);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [profileHeadline, setProfileHeadline] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [location, setLocation] = useState(null);
  const [manualCity, setManualCity] = useState('');
  const [manualCountry, setManualCountry] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);

  const onPlaceSelected = useCallback((parsed) => {
    setLocation(parsed);
    setLocationInput(parsed.formattedAddress || [parsed.city, parsed.country].filter(Boolean).join(', '));
  }, []);

  const validateStep = (s) => {
    setError('');
    if (s === 1) {
      if (!memberType) return setError('Select your member type.');
      return true;
    }
    if (s === 2) {
      if (interestedIn.length === 0) return setError('Select who you are looking for.');
      return true;
    }
    if (s === 3) {
      const dob = parseDob(dobDay, dobMonth, dobYear);
      if (!dob) return setError('Enter a valid date of birth.');
      const age = Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      if (age < 18) return setError('You must be at least 18 years old.');
      if (!ageConfirmed) return setError('Please confirm you are 18 or older.');
      
      if (memberType === 'couple') {
        const partnerDob = parseDob(partnerDobDay, partnerDobMonth, partnerDobYear);
        if (!partnerDob) return setError('Enter your partner\'s valid date of birth.');
        const partnerAge = Math.floor((Date.now() - partnerDob.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
        if (partnerAge < 18) return setError('Your partner must be at least 18 years old.');
      }
      return true;
    }
    if (s === 4) {
      if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Valid email required.');
      return true;
    }
    if (s === 5) {
      if (password.length < 6 || password.length > 20) return setError('Password must be between 6-20 characters.');
      return true;
    }
    if (s === 6) {
      if (turnOns.length === 0) return setError('Select at least one interest.');
      return true;
    }
    if (s === 7) {
      if (relationshipGoals.length === 0) return setError('Select at least one goal.');
      return true;
    }
    if (s === 8) {
      if (username.trim().length < 3) return setError('Username must be at least 3 characters.');
      if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) return setError('Username: letters, numbers, underscores only.');
      return true;
    }
    if (s === 9) {
      if (agePreferenceMin > agePreferenceMax) return setError('Minimum age cannot be above maximum.');
      if (agePreferenceMin < 18 || agePreferenceMax > 99) return setError('Age range must be between 18 and 99.');
      return true;
    }
    if (s === 10) return true;
    if (s === 11) {
      if (profileHeadline.trim().length < 10) return setError('Profile headline must be at least 10 characters.');
      return true;
    }
    if (s === 12) {
      if (location?.country) return true;
      if (manualCity.trim() && manualCountry.trim()) return true;
      if (GOOGLE_KEY) return setError('Pick a place from the list or enter city and country below.');
      return setError('Enter your city and country.');
    }
    if (s === 13) {
      if (!termsAccepted) return setError('You must accept the terms to continue.');
      return true;
    }
    return true;
  };

  const goNext = (e) => {
    e.preventDefault();
    if (validateStep(step) !== true) return;
    setStep((x) => Math.min(TOTAL_STEPS, x + 1));
  };

  const goBack = () => {
    setError('');
    setStep((x) => Math.max(1, x - 1));
  };

  const dateOfBirthIso = useMemo(() => {
    const dob = parseDob(dobDay, dobMonth, dobYear);
    return dob ? dob.toISOString() : '';
  }, [dobDay, dobMonth, dobYear]);

  const partnerDateOfBirthIso = useMemo(() => {
    if (memberType !== 'couple') return '';
    const dob = parseDob(partnerDobDay, partnerDobMonth, partnerDobYear);
    return dob ? dob.toISOString() : '';
  }, [memberType, partnerDobDay, partnerDobMonth, partnerDobYear]);

  const buildLocationPayload = () => {
    if (location?.country) return location;
    return {
      city: manualCity.trim(),
      country: manualCountry.trim(),
      countryCode: '',
      placeId: '',
      formattedAddress: [manualCity, manualCountry].filter(Boolean).join(', '),
      coordinates: [0, 0],
    };
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      setPhotoPreviews((prev) => [...prev, URL.createObjectURL(file)]);
      setPhotoFiles((prev) => [...prev, file]);
    });
    e.target.value = '';
  };

  const removePhoto = (i) => {
    URL.revokeObjectURL(photoPreviews[i]);
    setPhotoPreviews((prev) => prev.filter((_, idx) => idx !== i));
    setPhotoFiles((prev) => prev.filter((_, idx) => idx !== i));
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    if (validateStep(13) !== true) return;
    setLoading(true);
    setError('');
    try {
      const loc = buildLocationPayload();
      const payload = {
        username: username.trim(),
        email: email.trim(),
        password,
        gender: memberType,
        dateOfBirth: dateOfBirthIso,
        interestedIn,
        location: loc,
        profileHeadline: profileHeadline.trim(),
        agePreferenceMin,
        agePreferenceMax,
        turnOns,
        relationshipGoals,
        termsAccepted: true,
      };
      
      if (memberType === 'couple' && partnerDateOfBirthIso) {
        payload.partnerDateOfBirth = partnerDateOfBirthIso;
      }
      
      const { data } = await register(payload);

      if (photoFiles.length > 0 && data?.accessToken && data?.user?.id) {
        const fd = new FormData();
        photoFiles.forEach((f) => fd.append('photos', f));
        fd.append('isPrivate', 'false');
        await fetch(`/api/users/${data.user.id}/photos`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${data.accessToken}` },
          body: fd,
        });
      }

      router.push('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    }
    setLoading(false);
  };

  const progress = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 via-red-600 to-red-700 flex items-center justify-center p-4 py-10">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <p className="text-white/80 text-sm">Create your account — step {step} of {TOTAL_STEPS}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          <div className="h-1.5 rounded-full bg-gray-200 mb-6 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-red-500 to-red-600 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {/* Step 1 — Member type */}
          {step === 1 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">I am a…</h2>
              <div className="grid grid-cols-1 gap-2">
                {MEMBER_TYPE_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMemberType(value)}
                    className={`py-3 rounded-xl text-sm font-medium border transition-colors ${
                      memberType === value ? 'bg-red-500 text-white border-red-500' : 'border-gray-300 text-gray-800 hover:border-red-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
            </form>
          )}

          {/* Step 2 — Looking for */}
          {step === 2 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">I&apos;m looking for…</h2>
              <p className="text-sm text-gray-500">Select all that apply.</p>
              <div className="grid grid-cols-2 gap-2">
                {LOOKING_FOR_OPTIONS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setInterestedIn((prev) => toggleInList(prev, value))}
                    className={`py-2.5 rounded-xl text-sm font-medium border ${
                      interestedIn.includes(value) ? 'bg-red-500 text-white border-red-500' : 'border-gray-300 text-gray-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 3 — Date of birth */}
          {step === 3 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">What&apos;s your date of birth?</h2>
              <p className="text-sm text-gray-500">You must be at least 18 years old to use this site.</p>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">You</label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">DD</label>
                    <input
                      required
                      inputMode="numeric"
                      value={dobDay}
                      onChange={(e) => setDobDay(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                      placeholder="DD"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">MM</label>
                    <input
                      required
                      inputMode="numeric"
                      value={dobMonth}
                      onChange={(e) => setDobMonth(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                      placeholder="MM"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">YYYY</label>
                    <input
                      required
                      inputMode="numeric"
                      value={dobYear}
                      onChange={(e) => setDobYear(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                      placeholder="YYYY"
                    />
                  </div>
                </div>
              </div>

              {memberType === 'couple' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your Partner</label>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">DD</label>
                      <input
                        required
                        inputMode="numeric"
                        value={partnerDobDay}
                        onChange={(e) => setPartnerDobDay(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                        placeholder="DD"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">MM</label>
                      <input
                        required
                        inputMode="numeric"
                        value={partnerDobMonth}
                        onChange={(e) => setPartnerDobMonth(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                        placeholder="MM"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">YYYY</label>
                      <input
                        required
                        inputMode="numeric"
                        value={partnerDobYear}
                        onChange={(e) => setPartnerDobYear(e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                        placeholder="YYYY"
                      />
                    </div>
                  </div>
                </div>
              )}

              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={ageConfirmed} onChange={(e) => setAgeConfirmed(e.target.checked)} className="mt-0.5 accent-red-600" />
                <span className="text-xs text-gray-600">I confirm I am 18 years of age or older.</span>
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 4 — Email */}
          {step === 4 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">What&apos;s your email?</h2>
              <p className="text-xs text-gray-500">This information will not be shared with anyone or displayed on your profile, and will be used as your primary contact for all email notifications.</p>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} 
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm" 
                placeholder="Sign up with email address..." />
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 5 — Password */}
          {step === 5 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Create your password</h2>
              <p className="text-sm text-gray-500">Your password must be between 6 - 20 characters.</p>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm pr-10"
                  placeholder="Tap to start typing..."
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 6 — Turn ons */}
          {step === 6 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Some of my &quot;turn ons&quot; are…</h2>
              <p className="text-sm text-gray-500">Select all that apply.</p>
              <div className="max-h-64 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 pr-1">
                {TURN_ON_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setTurnOns((prev) => toggleInList(prev, tag))}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium border text-left ${
                      turnOns.includes(tag) ? 'bg-red-500 text-white border-red-500' : 'border-gray-200 text-gray-700 hover:border-red-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 7 — Hoping to find */}
          {step === 7 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">I&apos;m hoping to find…</h2>
              <p className="text-sm text-gray-500">Select all that apply.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {RELATIONSHIP_GOAL_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setRelationshipGoals((prev) => toggleInList(prev, tag))}
                    className={`py-2.5 px-3 rounded-xl text-sm font-medium border text-left ${
                      relationshipGoals.includes(tag) ? 'bg-red-500 text-white border-red-500' : 'border-gray-300 text-gray-800'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 8 — Username */}
          {step === 8 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Create your username</h2>
              <p className="text-sm text-gray-500">This is the name that&apos;ll show on your profile, so it&apos;s best not to include anything too personal.</p>
              <input required value={username} onChange={(e) => setUsername(e.target.value)} 
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm" 
                placeholder="novascript23" />
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 9 — Age range */}
          {step === 9 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">I want to meet people aged between:</h2>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <input
                    type="number"
                    min={18}
                    max={99}
                    value={agePreferenceMin}
                    onChange={(e) => setAgePreferenceMin(parseInt(e.target.value, 10) || 18)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-center"
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="number"
                    min={18}
                    max={99}
                    value={agePreferenceMax}
                    onChange={(e) => setAgePreferenceMax(parseInt(e.target.value, 10) || 99)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-center"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500">Once logged in, you can edit your preferences whenever you like!</p>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 10 — Photos */}
          {step === 10 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Your profile photos</h2>
              <p className="text-sm text-gray-500">Add at least one photo to get started.<br />The more you add, the more you&apos;ll stand out!</p>
              <div className="grid grid-cols-2 gap-2">
                {photoPreviews.map((src, i) => (
                  <div key={src} className="relative aspect-square rounded-lg overflow-hidden border border-red-100">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removePhoto(i)} className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white rounded-full text-sm">×</button>
                  </div>
                ))}
                {photoPreviews.length < 4 && (
                  <label className="aspect-square rounded-lg border-2 border-dashed border-red-200 flex items-center justify-center cursor-pointer hover:bg-red-50 text-red-400 text-3xl">
                    +
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handlePhotoChange} />
                  </label>
                )}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 11 — Headline */}
          {step === 11 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Profile headline</h2>
              <p className="text-sm text-gray-500">Keep everyone informed and safe! Please note that you won&apos;t be able to complete your profile if you button bash or include any contact details.</p>
              <textarea
                required
                rows={4}
                value={profileHeadline}
                onChange={(e) => setProfileHeadline(e.target.value)}
                maxLength={500}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                placeholder="Start typing here…"
              />
              <p className="text-xs text-gray-400 text-right">{profileHeadline.length}/500</p>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 12 — Location */}
          {step === 12 && (
            <form onSubmit={goNext} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Where are you based?</h2>
              <p className="text-sm text-gray-500">Choose your closest town or city. We store your country for your profile.</p>
              <PlacesAutocomplete
                apiKey={GOOGLE_KEY}
                value={locationInput}
                onChange={setLocationInput}
                onPlaceSelected={onPlaceSelected}
                manualCity={manualCity}
                manualCountry={manualCountry}
                onManualCityChange={setManualCity}
                onManualCountryChange={setManualCountry}
              />
              <p className="text-xs text-gray-400">Once logged in, you can update your location in settings.</p>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold">Next</button>
              </div>
            </form>
          )}

          {/* Step 13 — Terms */}
          {step === 13 && (
            <form onSubmit={handleFinalSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Protecting your privacy</h2>
              <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 space-y-2">
                <p className="font-semibold">Summary of Terms and Conditions</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li>The information you provide must be genuine.</li>
                  <li>You must treat others users with respect.</li>
                  <li>No paid or commercial services.</li>
                  <li>We protect your privacy and contact details.</li>
                  <li>You can edit or remove your profile at any time.</li>
                  <li>Your profile will be visible to members of dating sites operated by us.</li>
                </ul>
              </div>
              <p className="text-xs text-gray-600">
                By tapping &apos;Enter&apos;, you agree to our{' '}
                <Link href="/terms-and-conditions" className="text-red-600 hover:underline">Terms & Conditions</Link>
                {' '}and{' '}
                <Link href="/privacy-policy" className="text-red-600 hover:underline">Content Policy</Link>.
              </p>
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="mt-0.5 accent-red-600" />
                <span className="text-sm text-gray-700">I agree to the terms and confirm I am 18+.</span>
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={goBack} className="flex items-center justify-center gap-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm"><ChevronLeft className="w-4 h-4" /> Back</button>
                <button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white py-2.5 rounded-lg font-semibold disabled:opacity-60">
                  {loading ? 'Creating…' : 'Enter'}
                </button>
              </div>
            </form>
          )}

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-red-500 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
