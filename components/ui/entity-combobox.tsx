"use client"

import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxPortal,
  ComboboxPositioner,
  ComboboxTrigger,
} from "@/components/ui/combobox"

export interface EntityComboboxOption {
  value: string
  label: string
}

interface EntityComboboxProps {
  id: string
  value: string
  onChange: (value: string) => void
  options: EntityComboboxOption[]
  placeholder: string
  emptyMessage: string
  invalid?: boolean
}

export function EntityCombobox({
  id,
  value,
  onChange,
  options,
  placeholder,
  emptyMessage,
  invalid,
}: EntityComboboxProps) {
  const selected = options.find((option) => option.value === value) ?? null

  return (
    <Combobox
      items={options}
      value={selected}
      onValueChange={(item) => onChange(item ? item.value : "")}
    >
      <ComboboxInputGroup className="has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20">
        <ComboboxInput
          id={id}
          placeholder={placeholder}
          aria-required
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-erro` : undefined}
        />
        <ComboboxTrigger />
      </ComboboxInputGroup>
      <ComboboxPortal>
        <ComboboxPositioner sideOffset={4}>
          <ComboboxPopup>
            <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
            <ComboboxList>
              {(item: EntityComboboxOption) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </ComboboxPositioner>
      </ComboboxPortal>
    </Combobox>
  )
}
