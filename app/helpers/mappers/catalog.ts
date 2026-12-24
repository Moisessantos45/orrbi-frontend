const mapperCatalogAdminItem = (
  data: Record<string, unknown>,
): CatalogAdminItem => {
  return {
    id: getNumber(data.id),
    name: getString(data.name),
    active: getBoolean(data.active, true),
    countryId: getNullableNumber(data.country_id),
    stateId: getNullableNumber(data.state_id),
    facultyId: getNullableNumber(data.faculty_id),
    category: getString(data.category),
  };
};

export { mapperCatalogAdminItem };
