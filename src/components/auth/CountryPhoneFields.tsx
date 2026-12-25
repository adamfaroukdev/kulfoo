import { useEffect, useState } from 'react';
import { countries } from '@/auth/accountDetails';

type CountryPhoneFieldsProps = {
  idPrefix: string;
  countryCode: string;
  callingCountryCode?: string;
  phoneNumber: string;
  onCountryChange: (code: string, hasInvalidQuery: boolean) => void;
  onCallingCountryChange?: (code: string) => void;
  onPhoneNumberChange: (value: string) => void;
  showCallingCodeSelector?: boolean;
};

export function CountryPhoneFields({
  idPrefix,
  countryCode,
  callingCountryCode,
  phoneNumber,
  onCountryChange,
  onCallingCountryChange,
  onPhoneNumberChange,
  showCallingCodeSelector = true,
}: CountryPhoneFieldsProps) {
  const [countryQuery, setCountryQuery] = useState('');
  const selectedCountry = countries.find(({ code }) => code === countryCode);

  useEffect(() => {
    if (selectedCountry) setCountryQuery(`${selectedCountry.name} (${selectedCountry.code})`);
  }, [selectedCountry]);

  const handleCountryInput = (value: string) => {
    setCountryQuery(value);
    const normalized = value.trim().toLowerCase();
    const country = countries.find(({ code, name }) =>
      `${name} (${code})`.toLowerCase() === normalized
      || name.toLowerCase() === normalized
      || code.toLowerCase() === normalized,
    );
    onCountryChange(country?.code ?? '', value.trim() !== '' && !country);
    if (country && !callingCountryCode) onCallingCountryChange?.(country.code);
  };

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-charcoal-800">Country <span className="font-normal text-charcoal-400">(optional)</span></span>
        <input
          id={`${idPrefix}-country`}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={`${idPrefix}-country-options`}
          list={`${idPrefix}-country-options`}
          autoComplete="off"
          value={countryQuery}
          onChange={(event) => handleCountryInput(event.target.value)}
          placeholder="Search countries"
          className="field"
        />
        <datalist id={`${idPrefix}-country-options`}>
          {countries.map(({ code, name }) => <option key={code} value={`${name} (${code})`} />)}
        </datalist>
      </label>

      <div className={showCallingCodeSelector ? 'grid gap-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]' : ''}>
        {showCallingCodeSelector && (
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-charcoal-800">Phone calling code <span className="font-normal text-charcoal-400">(optional)</span></span>
            <select
              id={`${idPrefix}-calling-code`}
              value={callingCountryCode ?? ''}
              onChange={(event) => onCallingCountryChange?.(event.target.value)}
              className="field"
            >
              <option value="">Select calling code</option>
              {countries.map(({ code, name, callingCode }) => (
                <option key={code} value={code}>{callingCode} — {name}</option>
              ))}
            </select>
          </label>
        )}
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-charcoal-800">Phone number <span className="font-normal text-charcoal-400">(optional)</span></span>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            autoComplete="tel-national"
            value={phoneNumber}
            onChange={(event) => onPhoneNumberChange(event.target.value)}
            placeholder="Enter your number"
            className="field"
          />
        </label>
      </div>
    </div>
  );
}
