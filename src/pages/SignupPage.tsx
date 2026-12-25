import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getReturnTo } from '@/auth/returnTo';
import { isValidEmail, isValidPassword, normalizePhoneNumber } from '@/auth/accountDetails';
import { useAuth } from '@/auth/useAuth';
import { AuthPageLayout } from '@/components/auth/AuthPageLayout';
import { CountryPhoneFields } from '@/components/auth/CountryPhoneFields';
import { PasswordRequirements } from '@/components/auth/PasswordRequirements';
import { Button } from '@/components/ui/Button';

type SignupField = 'firstName' | 'lastName' | 'email' | 'password' | 'confirmPassword' | 'country' | 'phoneNumber' | 'terms';
type SignupErrors = Partial<Record<SignupField, string>>;

export function SignupPage() {
  const { initializationError, signUp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = getReturnTo(location.state);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryQueryInvalid, setCountryQueryInvalid] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmationVisible, setConfirmationVisible] = useState(false);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationRequired, setConfirmationRequired] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setConfirmationRequired(false);

    const nextErrors: SignupErrors = {};
    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedFirstName) nextErrors.firstName = 'Enter your first name.';
    else if (trimmedFirstName.length > 80) nextErrors.firstName = 'First name must be 80 characters or fewer.';
    if (!trimmedLastName) nextErrors.lastName = 'Enter your last name.';
    else if (trimmedLastName.length > 80) nextErrors.lastName = 'Last name must be 80 characters or fewer.';
    if (!trimmedEmail) nextErrors.email = 'Enter your email address.';
    else if (!isValidEmail(trimmedEmail)) nextErrors.email = 'Enter a valid email address.';
    if (!isValidPassword(password)) nextErrors.password = 'Meet all of the password requirements.';
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match.';
    if (countryQueryInvalid) nextErrors.country = 'Choose a country from the suggestions or clear this field.';

    const normalizedPhone = normalizePhoneNumber(phoneNumber, countryCode);
    if (normalizedPhone.error) nextErrors.phoneNumber = normalizedPhone.error;
    if (!termsAccepted) nextErrors.terms = 'You must agree to the Terms of Service and Privacy Policy.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await signUp({
        email: trimmedEmail,
        password,
        firstName: trimmedFirstName,
        lastName: trimmedLastName,
        countryCode: countryCode || null,
        phoneNumber: normalizedPhone.phoneNumber,
      });

      if (result.error) {
        setFormError(result.error);
      } else if (result.emailConfirmationRequired) {
        setConfirmationRequired(true);
      } else {
        navigate(returnTo, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const updateCountry = (code: string, hasInvalidQuery: boolean) => {
    setCountryCode(code);
    setCountryQueryInvalid(hasInvalidQuery);
  };

  return (
    <AuthPageLayout
      title="Create your account"
      description="Start building a calmer food routine with KULFOO."
      footer={<>Already have an account? <Link to="/login" state={location.state} className="font-semibold text-sage-800 hover:text-charcoal-900">Sign in</Link></>}
    >
      {confirmationRequired ? (
        <div role="status" className="rounded-2xl bg-sage-50 p-5 text-sm leading-6 text-charcoal-700">
          Check your email for a confirmation link. You can sign in after confirming your address.
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {initializationError && <p role="alert" className="text-sm text-[#a14f45]">{initializationError}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-charcoal-800">First name</span>
              <input
                type="text"
                autoComplete="given-name"
                maxLength={80}
                required
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                className="field"
                aria-invalid={Boolean(errors.firstName)}
                aria-describedby={errors.firstName ? 'signup-first-name-error' : undefined}
              />
              {errors.firstName && <span id="signup-first-name-error" role="alert" className="mt-1 block text-xs text-[#a14f45]">{errors.firstName}</span>}
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-charcoal-800">Last name</span>
              <input
                type="text"
                autoComplete="family-name"
                maxLength={80}
                required
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                className="field"
                aria-invalid={Boolean(errors.lastName)}
                aria-describedby={errors.lastName ? 'signup-last-name-error' : undefined}
              />
              {errors.lastName && <span id="signup-last-name-error" role="alert" className="mt-1 block text-xs text-[#a14f45]">{errors.lastName}</span>}
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Email address</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="field"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'signup-email-error' : undefined}
            />
            {errors.email && <span id="signup-email-error" role="alert" className="mt-1 block text-xs text-[#a14f45]">{errors.email}</span>}
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Password</span>
            <span className="relative block">
              <input
                type={passwordVisible ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field pr-12"
                aria-invalid={Boolean(errors.password)}
                aria-describedby="signup-password-requirements"
              />
              <button
                type="button"
                aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                onClick={() => setPasswordVisible((visible) => !visible)}
                className="absolute inset-y-0 right-3 inline-flex items-center text-charcoal-400 hover:text-charcoal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600"
              >
                {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          <div id="signup-password-requirements" className="rounded-xl bg-neutral-50 p-3">
            <PasswordRequirements password={password} />
          </div>
          {errors.password && <p role="alert" className="-mt-3 text-xs text-[#a14f45]">{errors.password}</p>}

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Confirm password</span>
            <span className="relative block">
              <input
                type={confirmationVisible ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="field pr-12"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? 'signup-confirm-error' : undefined}
              />
              <button
                type="button"
                aria-label={confirmationVisible ? 'Hide confirmation password' : 'Show confirmation password'}
                onClick={() => setConfirmationVisible((visible) => !visible)}
                className="absolute inset-y-0 right-3 inline-flex items-center text-charcoal-400 hover:text-charcoal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600"
              >
                {confirmationVisible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
            {errors.confirmPassword && <span id="signup-confirm-error" role="alert" className="mt-1 block text-xs text-[#a14f45]">{errors.confirmPassword}</span>}
          </label>

          <CountryPhoneFields
            idPrefix="signup"
            countryCode={countryCode}
            phoneNumber={phoneNumber}
            onCountryChange={updateCountry}
            onPhoneNumberChange={setPhoneNumber}
            showCallingCodeSelector={false}
          />
          {errors.country && <p role="alert" className="text-xs text-[#a14f45]">{errors.country}</p>}
          {errors.phoneNumber && <p role="alert" className="text-xs text-[#a14f45]">{errors.phoneNumber}</p>}

          <label className="flex items-start gap-3 text-sm leading-6 text-charcoal-600">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(event) => setTermsAccepted(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-sage-700"
              aria-invalid={Boolean(errors.terms)}
              aria-describedby={errors.terms ? 'signup-terms-error' : undefined}
            />
            <span>
              I agree to the{' '}
              <Link to="/terms-of-service" target="_blank" rel="noreferrer" className="font-semibold text-sage-800 underline underline-offset-2">Terms of Service</Link>
              {' '}and{' '}
              <Link to="/privacy-policy" target="_blank" rel="noreferrer" className="font-semibold text-sage-800 underline underline-offset-2">Privacy Policy</Link>.
            </span>
          </label>
          {errors.terms && <p id="signup-terms-error" role="alert" className="-mt-3 text-xs text-[#a14f45]">{errors.terms}</p>}

          {formError && <p role="alert" className="text-sm font-medium text-[#a14f45]">{formError}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>
      )}
    </AuthPageLayout>
  );
}
