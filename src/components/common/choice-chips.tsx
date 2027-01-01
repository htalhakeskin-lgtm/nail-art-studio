import { cn } from "@/lib/utils";

/**
 * A single choice as labelled chips (native radios, so it works before hydration). The error is
 * tied to the group like FormField does for inputs.
 */
export function ChoiceChips<T extends string>({
  name,
  legend,
  options,
  defaultValue,
  error,
  onChange,
}: {
  name: string;
  legend: string;
  options: readonly { value: T; label: string }[];
  defaultValue?: string | undefined;
  error?: string | undefined;
  onChange?: (value: T) => void;
}) {
  const errorId = `alan-${name}-hata`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border bg-surface px-4 text-sm font-semibold has-checked:border-transparent has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring",
              error && "border-danger",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={defaultValue === option.value}
              {...(onChange
                ? {
                    onChange: () => {
                      onChange(option.value);
                    },
                  }
                : {})}
              className="size-4 accent-brand"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
