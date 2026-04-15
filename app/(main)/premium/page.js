'use client';
import { useState, useEffect } from 'react';
import { Check, Heart, Zap, Eye, MessageCircle, Star, Crown } from 'lucide-react';
import useAuthStore from '@/store/authStore';

const plans = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    features: ['Browse profiles', 'Send 5 messages/day', 'Basic search', 'Create posts'],
    cta: 'Current Plan',
    disabled: true,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$9.99',
    period: 'per month',
    features: ['Unlimited messages', 'See who liked you', 'Advanced filters', 'Priority in discover', 'Read receipts', 'No ads'],
    cta: 'Get Premium',
    highlight: true,
  },
  {
    id: 'vip',
    name: 'VIP',
    price: '$19.99',
    period: 'per month',
    features: ['Everything in Premium', 'Profile boost x5', 'Exclusive badge', 'Private gallery access', 'Video calls', 'Dedicated support'],
    cta: 'Get VIP',
  },
];

const perks = [
  { icon: Eye, label: 'See who viewed you' },
  { icon: MessageCircle, label: 'Unlimited messages' },
  { icon: Zap, label: 'Profile boost' },
  { icon: Star, label: 'Exclusive badge' },
];

export default function PremiumPage() {
  const { user, accessToken, setAuth } = useAuthStore();
  const [loading, setLoading] = useState('');
  const [success, setSuccess] = useState('');
  const [isPremium, setIsPremium] = useState(user?.isPremium || false);

  useEffect(() => {
    if (!accessToken) return;
    fetch('/api/subscription', { headers: { Authorization: `Bearer ${accessToken}` } })
      .then((r) => r.json())
      .then((d) => setIsPremium(d.isPremium))
      .catch(() => {});
  }, [accessToken]);

  const handleSubscribe = async (planId) => {
    if (!user) { window.location.href = '/login'; return; }
    setLoading(planId);
    try {
      const res = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ plan: planId }),
      });
      const data = await res.json();
      if (data.success) {
        setIsPremium(true);
        setSuccess(planId);
        setAuth({ ...user, isPremium: true, premiumExpiry: data.premiumExpiry }, accessToken);
      }
    } catch {}
    setLoading('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-red-100 text-red-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
          <Heart className="w-4 h-4 fill-red-600" />
          Anangaya Premium
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-3">Unlock Your Full Potential</h1>
        <p className="text-gray-500 text-lg max-w-xl mx-auto">Get more matches, more messages, and deeper connections with Premium.</p>
        {isPremium && (
          <div className="mt-4 inline-flex items-center gap-2 bg-red-500 text-white px-5 py-2 rounded-full font-semibold">
            <Crown className="w-4 h-4" />
            You are a Premium member!
          </div>
        )}
      </div>

      {/* Perks row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {perks.map(({ icon: Icon, label }) => (
          <div key={label} className="bg-white rounded-xl p-4 text-center border border-red-100 shadow-sm">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <Icon className="w-5 h-5 text-red-500" />
            </div>
            <p className="text-sm font-medium text-gray-700">{label}</p>
          </div>
        ))}
      </div>

      {/* Plans */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {plans.map((plan) => (
          <div key={plan.name} className={`bg-white rounded-2xl border p-6 flex flex-col ${plan.highlight ? 'border-red-400 shadow-lg shadow-red-100 relative' : 'border-red-100 shadow-sm'}`}>
            {plan.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-red-600 to-red-700 text-white text-xs font-bold px-4 py-1 rounded-full">
                Most Popular
              </div>
            )}
            <div className="mb-4">
              <p className="font-bold text-gray-900 text-lg">{plan.name}</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-extrabold text-gray-900">{plan.price}</span>
                <span className="text-sm text-gray-400">/{plan.period}</span>
              </div>
            </div>
            <ul className="space-y-2.5 flex-1 mb-6">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-red-500 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              disabled={plan.disabled || loading === plan.id || (isPremium && success === plan.id)}
              onClick={() => !plan.disabled && handleSubscribe(plan.id)}
              className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${
                plan.disabled
                  ? 'bg-gray-100 text-gray-400 cursor-default'
                  : success === plan.id
                  ? 'bg-green-500 text-white'
                  : plan.highlight
                  ? 'bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-600 hover:to-red-700 shadow-sm'
                  : 'border-2 border-red-400 text-red-700 hover:bg-red-50'
              }`}
            >
              {loading === plan.id ? 'Activating...' : success === plan.id ? 'Active!' : plan.cta}
            </button>
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-gray-400 mt-8">
        Cancel anytime. No hidden fees. Secure payment via Stripe.
      </p>
    </div>
  );
}
