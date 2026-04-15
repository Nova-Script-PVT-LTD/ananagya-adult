import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | Anangaya',
  description: 'Read the Anangaya privacy policy and how we process member data.',
};

const sections = [
  {
    title: '1. Your Data Controller',
    body: [
      "Upon signing up or logging in, you will receive the complete details of your designated data controller. If you have any questions or require assistance in the meantime, feel free to reach out to us using our contact form.",
    ],
  },
  {
    title: '2. Where This Privacy Policy Applies',
    body: [
      "This Privacy Policy applies to this website, mobile version of the site, events and other services we operate under our brand, referred to as 'service' going forward in this Privacy Policy.",
    ],
  },
  {
    title: '3. What Information We Collect (including cookies)',
    body: [
      'We may collect and store information that you enter onto this website or mobile version of the site, or provide to us in another way. This includes personally identifiable, sensitive, and/or special information.',
      'Data you give us may include: account data, profile data, content, purchase data, marketing/survey data, and customer support data.',
      'Data generated or automatically collected may include usage data, technical data and cookie-related data.',
      'Other data with your consent may include geolocation data and ID verification data.',
    ],
  },
  {
    title: '4. How We Use This Information and Purposes For Processing',
    body: [
      'Subject to our Terms and Conditions, we and any agents may process your information to deliver our services, manage accounts, provide support, send service and promotional communications, perform analytics, conduct research, and enforce our legal rights.',
      'We may use third-party suppliers to perform these services on our behalf under contractual obligations.',
      "We do not process personal data through 'profiling' and 'automated decision-making'.",
    ],
  },
  {
    title: '5. How We Share This Information',
    body: [
      'We may share personal information with other members (where you voluntarily disclose data), service providers and partners, affiliates, and law enforcement when legally required.',
    ],
  },
  {
    title: '6. Where This Information Processed & Data Transfers',
    body: [
      'Personal information may be stored and processed in countries where we or our service providers operate facilities.',
      'Cross-border transfers may include the United States and other jurisdictions with different data protection laws.',
      'When required, we rely on standard contractual clauses and similar legal mechanisms for transfers.',
    ],
  },
  {
    title: '7. Your Rights',
    body: [
      'Depending on your jurisdiction, your rights may include access, portability, rectification, erasure, objection/restriction, consent withdrawal and complaint rights.',
      'Some data can be managed directly in your account. For other requests, please contact support.',
    ],
  },
  {
    title: '8. Information You Provide About Yourself',
    body: [
      'Information posted publicly on the service may be visible to others and may be collected or reused by third parties.',
      'Please exercise caution when sharing personal information in public-facing areas.',
    ],
  },
  {
    title: '9. How We Protect Your Information',
    body: [
      'We implement security policies, rules and technical measures to reduce unauthorized access, misuse, disclosure, destruction and loss.',
      'No system can be guaranteed fully secure, so you should always use caution when sharing personal information online.',
    ],
  },
  {
    title: '10. How To Access Your Information',
    body: [
      "You can access and amend profile information by logging in and editing your account profile. You may also close or disable your account from the membership settings.",
      'For a copy of your personal information, contact support; once verified, we may provide a temporary secure download option.',
    ],
  },
  {
    title: '11. Data Retention',
    body: [
      'We retain personal information for no longer than needed to provide services and comply with legal obligations.',
      'Certain records may be retained for fraud prevention, legal claims, safety investigations, billing compliance, and enforcement needs.',
      'In many cases, personal data may be retained indefinitely while an account is active, or for 2 years after profile deletion; payment-related data may be retained for up to 7 years after deletion.',
    ],
  },
  {
    title: '12. Age Restriction Policy',
    body: [
      'This service is restricted to users aged 18+ (or the local age of majority where applicable).',
      'Accounts suspected to belong to underage users may be removed from our systems.',
    ],
  },
  {
    title: '13. Email Permissions & Opting Out',
    body: [
      'By registering, you consent to receive service and account-related messages.',
      'You can manage message preferences in your account settings or unsubscribe using links in promotional emails.',
    ],
  },
  {
    title: '14. Subscription Payment',
    body: [
      'Subscriptions are non-transferable. Members must keep payment and billing details current.',
      'In the event of suspected fraud or card issues, we may cooperate with issuing banks and law enforcement as required by law.',
    ],
  },
  {
    title: '15. Changes To This Privacy Policy',
    body: [
      'We may amend this Privacy Policy from time to time at our discretion.',
      'Changes become effective when posted. Continued use of the service constitutes acceptance of updated terms.',
    ],
  },
  {
    title: '16. How to Contact Us',
    body: [
      'Our customer support team is available 24/7. Please contact us through the support options available in your account.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-black text-white pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center mb-8">
          <img src="/branding/anangaya-logo.png" alt="Anangaya logo" className="h-16 w-auto object-contain" />
        </div>

        <div className="bg-[#101010] border border-red-900/40 rounded-2xl p-6 md:p-10">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Anangaya Privacy Policy</h1>
          <p className="text-gray-300 mb-2">This Privacy Policy applies from 4th October 2024.</p>
          <p className="text-gray-300 mb-8">
            Please ensure that you read this Privacy Policy carefully when viewing or using this Service. By
            clicking the &apos;join&apos; / &apos;register&apos; button, you confirm you have read and agree to these
            practices and consent to your data being processed.
          </p>

          <div className="grid sm:grid-cols-2 gap-2 text-sm mb-8 text-red-200">
            <p>Your Data Controller</p>
            <p>Where This Privacy Policy Applies</p>
            <p>What Information We Collect</p>
            <p>How We Use This Information</p>
            <p>How We Share This Information</p>
            <p>Data Transfers</p>
            <p>Your Rights</p>
            <p>Data Retention</p>
            <p>Age Restriction Policy</p>
            <p>Email Permissions & Opting Out</p>
            <p>Subscription Payment</p>
            <p>Changes To This Privacy Policy</p>
          </div>

          <div className="space-y-7">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-xl font-bold text-red-300 mb-2">{section.title}</h2>
                <div className="space-y-2 text-gray-200 leading-relaxed">
                  {section.body.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-red-900/40 text-sm text-gray-300">
            <p className="font-semibold text-white mb-3">Anangaya Quick Links</p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register" className="hover:text-red-300">Join Now</Link>
              <Link href="/login" className="hover:text-red-300">Login</Link>
              <Link href="/settings" className="hover:text-red-300">Contact Us</Link>
              <Link href="/terms-and-conditions" className="hover:text-red-300">Terms & Conditions</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
