"use client";

import { useMemo } from "react";
import Select, {
  type ClassNamesConfig,
  type SingleValue,
} from "react-select";

export type AppSelectOption = { value: string; label: string };

export type AppSelectProps = {
  /** Estable e.g. useId().replace(/:/g, "") — evita problemas de hidratación */
  instanceId: string;
  id?: string;
  "aria-invalid"?: boolean;
  options: AppSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  isDisabled?: boolean;
  /** Por defecto true; en selects obligatorios usar false */
  isClearable?: boolean;
  /** Sincroniza un <input type="hidden" /> para FormData / server actions */
  name?: string;
  size?: "default" | "compact";
  /** Menú en document.body (modales, overflow hidden) */
  menuPortal?: boolean;
};

const menuPortalStyles = { menuPortal: (base: Record<string, unknown>) => ({ ...base, zIndex: 9999 }) };

function buildClassNames(compact: boolean): ClassNamesConfig<AppSelectOption, false> {
  const pad = compact ? "min-h-10 py-1" : "min-h-11 py-1.5";
  return {
    control: ({ isFocused, isDisabled }) =>
      [
        "flex w-full cursor-default flex-wrap items-center rounded-xl border bg-white px-3 text-base text-stone-900 shadow-sm outline-none dark:bg-stone-950 dark:text-stone-100",
        pad,
        isDisabled
          ? "cursor-not-allowed border-stone-200 opacity-60 dark:border-stone-700"
          : isFocused
            ? "border-green-800 ring-2 ring-green-800/25 dark:border-green-500 dark:ring-green-500/30"
            : "border-stone-300 dark:border-stone-600",
      ].join(" "),
    placeholder: () => "text-stone-500 dark:text-stone-400",
    input: () => "m-0 text-stone-900 dark:text-stone-100",
    valueContainer: () => "gap-1 py-0",
    singleValue: () => "text-stone-900 dark:text-stone-100",
    indicatorsContainer: () => "text-stone-500 dark:text-stone-400",
    indicatorSeparator: () => "hidden",
    dropdownIndicator: () => "p-1",
    clearIndicator: () => "p-1",
    menu: () =>
      "mt-1 overflow-hidden rounded-xl border border-stone-200 bg-white py-1 text-base shadow-lg dark:border-stone-700 dark:bg-stone-900",
    menuList: () => "py-0",
    option: ({ isFocused, isSelected }) =>
      [
        "cursor-pointer px-3 py-2",
        isSelected
          ? "bg-green-800 text-white dark:bg-green-700"
          : isFocused
            ? "bg-stone-100 dark:bg-stone-800"
            : "text-stone-900 dark:text-stone-100",
      ].join(" "),
    noOptionsMessage: () => "px-3 py-2 text-stone-500 dark:text-stone-400",
  };
}

export function AppSelect({
  instanceId,
  id,
  "aria-invalid": ariaInvalid,
  options,
  value,
  onChange,
  placeholder = "Selecciona…",
  isDisabled,
  isClearable = true,
  name,
  size = "default",
  menuPortal = false,
}: AppSelectProps) {
  const selected = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value],
  );

  const compact = size === "compact";
  const classNames = useMemo(() => buildClassNames(compact), [compact]);

  const portalTarget =
    menuPortal && typeof document !== "undefined" ? document.body : undefined;

  return (
    <>
      {name ? (
        <input type="hidden" name={name} value={value} readOnly aria-hidden />
      ) : null}
      <Select<AppSelectOption, false>
        instanceId={instanceId}
        inputId={id}
        aria-invalid={ariaInvalid}
        unstyled
        classNames={classNames}
        styles={menuPortal ? menuPortalStyles : undefined}
        menuPortalTarget={portalTarget}
        menuPosition={menuPortal ? "fixed" : "absolute"}
        options={options}
        value={selected}
        onChange={(opt: SingleValue<AppSelectOption>) =>
          onChange(opt?.value ?? "")
        }
        placeholder={placeholder}
        isDisabled={isDisabled}
        isClearable={isClearable && !isDisabled}
        isSearchable
        noOptionsMessage={() => "Sin resultados"}
      />
    </>
  );
}
