import { Link, useLocation } from 'react-router-dom';
import { AuthPageLayout } from '@/components/auth/AuthPageLayout';

export function LegalPlaceholderPage() {
  const location = useLocation();
  const isPrivacy = location.pathname === '/privacy-policy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Service';

  return (
    <AuthPageLayout
      title={title}
      description="KULFOO policy document"
      footer={<Link to="/signup" className="font-semibold text-sage-800 hover:text-charcoal-900">Return to account creation</Link>}
    >
      <div className="rounded-2xl border border-[#b8863b]/30 bg-[#fbf8f0] p-5">
        <p role="alert" className="text-sm font-bold text-charcoal-900">Placeholder - not finalized</p>
        <p className="mt-2 text-sm leading-6 text-charcoal-700">
          This {isPrivacy ? 'Privacy Policy' : 'Terms of Service'} is a placeholder for review. It is not legal advice or a finalized policy. KULFOO must publish reviewed legal content here before production use.
        </p>
      </div>
    </AuthPageLayout>
  );
}
