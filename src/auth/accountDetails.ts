import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from 'libphonenumber-js';

export const termsVersion = 'kulfoo-terms-draft-1';
export const privacyVersion = 'kulfoo-privacy-draft-1';

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });

export const countries = getCountries()
  .map((code) => ({
    code,
    name: regionNames.of(code) ?? code,
    callingCode: `+${getCountryCallingCode(code)}`,
  }))
  .sort((left, right) => left.name.localeCompare(right.name));

export const passwordRequirements = [
  { id: 'length', label: 'At least 8 characters', test: (password: string) => password.length >= 8 },
  { id: 'lowercase', label: 'At least one lowercase letter', test: (password: string) => /[a-z]/.test(password) },
  { id: 'uppercase', label: 'At least one uppercase letter', test: (password: string) => /[A-Z]/.test(password) },
  { id: 'digit', label: 'At least one digit', test: (password: string) => /\d/.test(password) },
] as const;

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPassword(password: string) {
  return passwordRequirements.every(({ test }) => test(password));
}

export function normalizePhoneNumber(value: string, defaultCountryCode: string) {
  if (!value.trim()) return { phoneNumber: null, error: null };
  const country = countries.find(({ code }) => code === defaultCountryCode)?.code;
  const parsed = parsePhoneNumberFromString(value.trim(), country);
  if (!parsed || !parsed.isValid()) {
    return { phoneNumber: null, error: 'Enter a valid phone number. Select a country or include the international calling code.' };
  }
  return { phoneNumber: parsed.number, error: null };
}
