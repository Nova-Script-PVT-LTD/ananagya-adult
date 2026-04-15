'use client';
import { useState } from 'react';
import { X, CalendarDays, ChevronDown, ChevronUp } from 'lucide-react';
import useAuthStore from '@/store/authStore';

const EVENT_TYPES = ['Party', 'Private Event', 'Club Event', 'Social Gathering', 'Other'];
const PAYMENT_METHODS = ['Cash', 'Bank Transfer', 'Online Payment', 'At the Door', 'Other'];
const SINGLE_MALE_OPTS = ['Straight', 'Gay', 'Bi'];
const SINGLE_FEMALE_OPTS = ['Straight', 'Lesbian', 'Bi'];
const COUPLES_OPTS = ['Straight Couple', 'Male Bi / Female Bi', 'Male Straight / Female Bi', 'Male Bi / Female Straight'];

function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-red-100 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3 bg-red-50 text-sm font-semibold text-red-800 hover:bg-red-100 transition-colors"
      >
        {title}
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {open && <div className="p-4 space-y-3 bg-white">{children}</div>}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-300 transition-all";
const textareaCls = `${inputCls} resize-none`;

function CheckGroup({ options, selected, onChange }) {
  const toggle = (v) => onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => toggle(opt)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
            selected.includes(opt)
              ? 'bg-red-500 text-white border-red-500'
              : 'border-gray-200 text-gray-600 hover:border-red-300'
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function YesNoToggle({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-gray-700">{label}</span>
      <div className="flex gap-1">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            onClick={() => onChange(v)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
              value === v
                ? v ? 'bg-green-500 text-white border-green-500' : 'bg-gray-400 text-white border-gray-400'
                : 'border-gray-200 text-gray-500 hover:border-gray-300'
            }`}
          >
            {v ? 'Yes' : 'No'}
          </button>
        ))}
      </div>
    </div>
  );
}

const EMPTY = {
  title: '', eventType: '', eventTypeOther: '', description: '',
  hostName: '',
  venue: { name: '', city: '', state: '', country: '' },
  eventDate: '', startTime: '', endTime: '',
  ticketPrice: '', paymentMethod: '', paymentMethodOther: '',
  participation: { singleMale: [], singleFemale: [], couples: [] },
  dressCode: { ladiesDressCode: '', ladiesColourCode: '', gentsDressCode: '', gentsColourCode: '' },
  refreshments: { foodProvided: false, softDrinksProvided: false, liquorProvided: false, bitesProvided: false, byof: false },
  houseRules: '',
};

export default function CreateEvent({ onEvent }) {
  const { user, accessToken } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (path, value) => {
    setForm((prev) => {
      const keys = path.split('.');
      if (keys.length === 1) return { ...prev, [path]: value };
      return { ...prev, [keys[0]]: { ...prev[keys[0]], [keys[1]]: value } };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError('Event title is required.'); return; }
    if (!form.eventType) { setError('Please select an event type.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to create event.'); setLoading(false); return; }
      if (!data.author?.username) {
        data.author = { _id: user.id, username: user.username, avatar: user.avatar, displayName: user.displayName };
      }
      onEvent?.(data);
      setForm(EMPTY);
      setOpen(false);
    } catch { setError('Something went wrong.'); }
    setLoading(false);
  };

  if (!user) return null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-3 bg-white rounded-xl shadow-sm border border-red-100 px-4 py-3 hover:bg-red-50 transition-colors group"
      >
        {user.avatar ? (
          <img src={user.avatar} alt={user.username} className="w-9 h-9 rounded-full object-cover ring-2 ring-red-300 flex-shrink-0" />
        ) : (
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center text-white font-bold flex-shrink-0">
            {user.username?.[0]?.toUpperCase()}
          </div>
        )}
        <span className="flex-1 text-left text-sm text-gray-400 group-hover:text-red-400 transition-colors">Create an event...</span>
        <CalendarDays className="w-5 h-5 text-red-400" />
      </button>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-red-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-red-50 bg-gradient-to-r from-red-600 to-red-700">
        <h2 className="font-bold text-white text-base">Create Event</h2>
        <button type="button" onClick={() => setOpen(false)} className="text-white/80 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-3 max-h-[80vh] overflow-y-auto">
        {error && <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>}

        {/* 1. Title */}
        <Field label="1. Event Title *">
          <input value={form.title} onChange={(e) => set('title', e.target.value)}
            className={inputCls} placeholder="e.g. Saturday Night Party" />
        </Field>

        {/* 2. Event Type */}
        <Field label="2. Event Type *">
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPES.map((t) => (
              <button key={t} type="button" onClick={() => set('eventType', t)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  form.eventType === t ? 'bg-red-500 text-white border-red-500' : 'border-gray-200 text-gray-600 hover:border-red-300'
                }`}>
                {t}
              </button>
            ))}
          </div>
          {form.eventType === 'Other' && (
            <input value={form.eventTypeOther} onChange={(e) => set('eventTypeOther', e.target.value)}
              className={`${inputCls} mt-2`} placeholder="Specify event type..." />
          )}
        </Field>

        {/* 3. Description */}
        <Section title="3. Event Description" defaultOpen={true}>
          <textarea value={form.description} onChange={(e) => set('description', e.target.value)}
            rows={3} className={textareaCls} placeholder="Describe your event..." />
        </Section>

        {/* 4. Host */}
        <Section title="4. Host Information">
          <Field label="Host Name">
            <input value={form.hostName} onChange={(e) => set('hostName', e.target.value)}
              className={inputCls} placeholder="Your name or organisation" />
          </Field>
        </Section>

        {/* 5. Venue */}
        <Section title="5. Venue Information">
          <Field label="Venue Name">
            <input value={form.venue.name} onChange={(e) => set('venue.name', e.target.value)}
              className={inputCls} placeholder="Venue or address" />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="City">
              <input value={form.venue.city} onChange={(e) => set('venue.city', e.target.value)}
                className={inputCls} placeholder="City" />
            </Field>
            <Field label="State">
              <input value={form.venue.state} onChange={(e) => set('venue.state', e.target.value)}
                className={inputCls} placeholder="State / Province" />
            </Field>
          </div>
          <Field label="Country">
            <input value={form.venue.country} onChange={(e) => set('venue.country', e.target.value)}
              className={inputCls} placeholder="Country" />
          </Field>
        </Section>

        {/* 6. Date & Time */}
        <Section title="6. Event Date & Time">
          <Field label="Event Date">
            <input type="date" value={form.eventDate} onChange={(e) => set('eventDate', e.target.value)}
              className={inputCls} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Start Time">
              <input type="time" value={form.startTime} onChange={(e) => set('startTime', e.target.value)}
                className={inputCls} />
            </Field>
            <Field label="End Time">
              <input type="time" value={form.endTime} onChange={(e) => set('endTime', e.target.value)}
                className={inputCls} />
            </Field>
          </div>
        </Section>

        {/* 7. Entry */}
        <Section title="7. Entry Details">
          <Field label="Ticket Price / Entry Fee">
            <input value={form.ticketPrice} onChange={(e) => set('ticketPrice', e.target.value)}
              className={inputCls} placeholder="e.g. $20 or Free" />
          </Field>
          <Field label="Payment Method">
            <div className="flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button key={m} type="button" onClick={() => set('paymentMethod', m)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    form.paymentMethod === m ? 'bg-red-500 text-white border-red-500' : 'border-gray-200 text-gray-600 hover:border-red-300'
                  }`}>
                  {m}
                </button>
              ))}
            </div>
            {form.paymentMethod === 'Other' && (
              <input value={form.paymentMethodOther} onChange={(e) => set('paymentMethodOther', e.target.value)}
                className={`${inputCls} mt-2`} placeholder="Specify payment method..." />
            )}
          </Field>
        </Section>

        {/* 8. Participation */}
        <Section title="8. Participation Category">
          <Field label="Single Male">
            <CheckGroup options={SINGLE_MALE_OPTS} selected={form.participation.singleMale}
              onChange={(v) => setForm((p) => ({ ...p, participation: { ...p.participation, singleMale: v } }))} />
          </Field>
          <Field label="Single Female">
            <CheckGroup options={SINGLE_FEMALE_OPTS} selected={form.participation.singleFemale}
              onChange={(v) => setForm((p) => ({ ...p, participation: { ...p.participation, singleFemale: v } }))} />
          </Field>
          <Field label="Couples">
            <CheckGroup options={COUPLES_OPTS} selected={form.participation.couples}
              onChange={(v) => setForm((p) => ({ ...p, participation: { ...p.participation, couples: v } }))} />
          </Field>
        </Section>

        {/* 9. Dress Code */}
        <Section title="9. Dress Code">
          <div className="grid grid-cols-2 gap-2">
            <Field label="Ladies Dress Code">
              <input value={form.dressCode.ladiesDressCode} onChange={(e) => set('dressCode.ladiesDressCode', e.target.value)}
                className={inputCls} placeholder="e.g. Cocktail" />
            </Field>
            <Field label="Ladies Colour Code">
              <input value={form.dressCode.ladiesColourCode} onChange={(e) => set('dressCode.ladiesColourCode', e.target.value)}
                className={inputCls} placeholder="e.g. Red" />
            </Field>
            <Field label="Gents Dress Code">
              <input value={form.dressCode.gentsDressCode} onChange={(e) => set('dressCode.gentsDressCode', e.target.value)}
                className={inputCls} placeholder="e.g. Smart Casual" />
            </Field>
            <Field label="Gents Colour Code">
              <input value={form.dressCode.gentsColourCode} onChange={(e) => set('dressCode.gentsColourCode', e.target.value)}
                className={inputCls} placeholder="e.g. Black" />
            </Field>
          </div>
        </Section>

        {/* 10. Refreshments */}
        <Section title="10. Refreshments">
          <div className="divide-y divide-gray-50">
            <YesNoToggle label="Food Provided" value={form.refreshments.foodProvided}
              onChange={(v) => setForm((p) => ({ ...p, refreshments: { ...p.refreshments, foodProvided: v } }))} />
            <YesNoToggle label="Soft Drinks Provided" value={form.refreshments.softDrinksProvided}
              onChange={(v) => setForm((p) => ({ ...p, refreshments: { ...p.refreshments, softDrinksProvided: v } }))} />
            <YesNoToggle label="Liquor Provided" value={form.refreshments.liquorProvided}
              onChange={(v) => setForm((p) => ({ ...p, refreshments: { ...p.refreshments, liquorProvided: v } }))} />
            <YesNoToggle label="Bites / Snacks Provided" value={form.refreshments.bitesProvided}
              onChange={(v) => setForm((p) => ({ ...p, refreshments: { ...p.refreshments, bitesProvided: v } }))} />
            <YesNoToggle label="Bring Your Own Food & Drinks" value={form.refreshments.byof}
              onChange={(v) => setForm((p) => ({ ...p, refreshments: { ...p.refreshments, byof: v } }))} />
          </div>
        </Section>

        {/* 11. House Rules */}
        <Section title="11. Additional Information">
          <Field label="House Rules / Special Instructions">
            <textarea value={form.houseRules} onChange={(e) => set('houseRules', e.target.value)}
              rows={3} className={textareaCls} placeholder="Any rules or special instructions for attendees..." />
          </Field>
        </Section>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => setOpen(false)}
            className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl text-sm font-semibold hover:from-red-600 hover:to-red-700 disabled:opacity-50 transition-all shadow-sm">
            {loading ? 'Publishing...' : 'Publish Event'}
          </button>
        </div>
      </form>
    </div>
  );
}
