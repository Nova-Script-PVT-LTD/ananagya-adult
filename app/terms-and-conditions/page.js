import Link from 'next/link';

export const metadata = {
  title: 'Terms & Conditions | Anangaya',
  description: 'Read the terms and conditions for using Anangaya services.',
};

const termsSections = [
  {
    title: '1. Acceptance of Terms',
    body: 'By using Anangaya, creating an account, or clicking join/register, you agree to these Terms & Conditions and our Privacy Policy.',
  },
  {
    title: '2. Eligibility',
    body: 'You must be at least 18 years old (or the legal age of majority in your jurisdiction) to use this service.',
  },
  {
    title: '3. Account Responsibilities',
    body: 'You are responsible for keeping your account credentials secure and for all activity under your account.',
  },
  {
    title: '4. User Content',
    body: 'You are responsible for content you upload or publish. You must not post unlawful, abusive, fraudulent, or infringing material.',
  },
  {
    title: '5. Prohibited Conduct',
    body: 'Harassment, impersonation, scams, illegal solicitation, exploitation, and any unlawful use of the platform are strictly prohibited.',
  },
  {
    title: '6. Moderation and Enforcement',
    body: 'We may remove content, restrict features, suspend, or terminate accounts that violate these terms or applicable law.',
  },
  {
    title: '7. Privacy and Data',
    body: 'Your personal data is processed according to our Privacy Policy. By using the service, you consent to such processing.',
  },
  {
    title: '8. Subscription and Billing',
    body: 'Paid features are billed as described at purchase. Subscriptions are non-transferable and members must keep billing details current.',
  },
  {
    title: '9. Third-Party Services',
    body: 'Certain features may rely on third-party providers. We are not responsible for third-party service availability or policies.',
  },
  {
    title: '10. Service Availability',
    body: 'We may update, change, or discontinue features at any time. We do not guarantee uninterrupted or error-free operation.',
  },
  {
    title: '11. Limitation of Liability',
    body: 'To the maximum extent permitted by law, Anangaya is not liable for indirect, incidental, special, consequential, or punitive damages.',
  },
  {
    title: '12. Indemnity',
    body: 'You agree to indemnify and hold harmless Anangaya from claims arising from your use of the service or breach of these terms.',
  },
  {
    title: '13. Termination',
    body: 'You may stop using the service at any time. We may suspend or terminate access for violations, risk, abuse, or legal reasons.',
  },
  {
    title: '14. Changes to Terms',
    body: 'We may revise these terms from time to time. Continued use after updates means you accept the revised terms.',
  },
  {
    title: '15. Contact',
    body: 'For questions about these Terms & Conditions, please contact our support team through available support channels.',
  },
];

export default function TermsAndConditionsPage() {
  return (
    <main className="min-h-screen bg-black text-white pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center mb-8">
          <img src="/branding/anangaya-logo.png" alt="Anangaya logo" className="h-16 w-auto object-contain" />
        </div>

        <div className="bg-[#101010] border border-red-900/40 rounded-2xl p-6 md:p-10">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3">Anangaya Terms & Conditions</h1>
          <p className="text-gray-300 mb-8">
            These terms govern your access to and use of Anangaya services, including the website, mobile
            site, and related features.
          </p>

          <div className="space-y-7">
            {termsSections.map((section) => (
              <section key={section.title}>
                <h2 className="text-xl font-bold text-red-300 mb-2">{section.title}</h2>
                <p className="text-gray-200 leading-relaxed">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-red-900/40 text-sm text-gray-300">
            <p className="font-semibold text-white mb-3">Anangaya Quick Links</p>
            <div className="flex flex-wrap gap-4">
              <Link href="/register" className="hover:text-red-300">Join Now</Link>
              <Link href="/login" className="hover:text-red-300">Login</Link>
              <Link href="/settings" className="hover:text-red-300">Contact Us</Link>
              <Link href="/privacy-policy" className="hover:text-red-300">Privacy Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
