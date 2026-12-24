const formatBackendLabel = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  if (!trimmed.includes("_") && trimmed !== trimmed.toUpperCase()) {
    return trimmed;
  }

  return trimmed
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const mapperGeneric = (data: Record<string, unknown>): BaseEntity => {
  return {
    id: getNumber(data.id),
    name: formatBackendLabel(getString(data.name)),
  };
};

const mapperGenericDropdownOption = (
  data: Record<string, unknown>,
): BaseDropdownOption => {
  return {
    id: getNumber(data.id),
    label: formatBackendLabel(getString(data.name)),
  };
};

const transformToDropdownOptions = (
  data: BaseDropdownOption[],
  defaultLabel = "Ninguno",
): BaseDropdownOption[] => {
  return [
    {
      id: 0,
      label: defaultLabel,
    },
    ...data,
  ];
};

export {
  formatBackendLabel,
  mapperGeneric,
  mapperGenericDropdownOption,
  transformToDropdownOptions,
};
