export type ChoiceOption<Value extends string = string> = {
  id: Value;
  label: string;
};

type ChoiceCheckboxesProps<Value extends string> = {
  legend: string;
  options: readonly ChoiceOption<Value>[];
  selected: Value[];
  onChange: (selected: Value[]) => void;
};

export function ChoiceCheckboxes<Value extends string>({
  legend,
  options,
  selected,
  onChange,
}: ChoiceCheckboxesProps<Value>) {
  const toggle = (value: Value) => {
    onChange(selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value]);
  };

  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold text-charcoal-800">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option.id} className="flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border border-neutral-200 px-3 py-3 text-sm text-charcoal-700 transition hover:border-sage-400">
            <input
              type="checkbox"
              checked={selected.includes(option.id)}
              onChange={() => toggle(option.id)}
              className="mt-0.5 accent-[#70916b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600"
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
