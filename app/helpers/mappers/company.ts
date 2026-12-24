const mapperCompanyProfile = (
  data: Record<string, unknown>,
): CompanyProfile => {
  const rawStatus = data.status;
  const status =
    rawStatus && typeof rawStatus === "object" && !Array.isArray(rawStatus)
      ? mapperGeneric(rawStatus as Record<string, unknown>)
      : { id: 0, name: "" };

  const parsedId = getNullableNumber(data.id);

  return {
    id: parsedId && parsedId > 0 ? parsedId : undefined,
    createdById: getNumber(data.created_by_id),
    memberRole: getString(data.member_role),
    status,
    reviewedAt: getString(data.reviewed_at),
    reviewNotes: getString(data.review_notes),
    commercialName: getString(data.commercial_name),
    legalName: getString(data.legal_name),
    taxId: getString(data.tax_id),
    description: getString(data.description),
    phone: getString(data.phone),
    email: getString(data.email),
    website: getString(data.website),
    countryId: getNumber(data.country_id),
    countryName: getString(data.country_name),
    stateId: getNumber(data.state_id),
    stateName: getString(data.state_name),
    cityId: getNumber(data.city_id),
    cityName: getString(data.city_name),
    street: getString(data.street),
    externalNumber: getString(data.external_number),
    sector: getString(data.sector),
    typeOrganization: getString(data.type_organization),
    mission: getString(data.mission),
    vision: getString(data.vision),
    linkedinUrl: getString(data.linkedin_url),
    logoUrl: getString(data.logo_url),
    responsibleFirstName: getString(data.responsible_first_name),
    responsibleLastName: getString(data.responsible_last_name),
    responsiblePhone: getString(data.responsible_phone),
    responsibleEmail: getString(data.responsible_email),
    responsiblePosition: getString(data.responsible_position),
    responsibleLinkedin: getString(data.responsible_linkedin),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const companyProfileToJson = (
  company: CompanyProfile,
): Record<string, unknown> => {
  return {
    commercial_name: company.commercialName.trim(),
    legal_name: company.legalName.trim(),
    tax_id: company.taxId.trim(),
    description: company.description.trim(),
    phone: company.phone.trim(),
    email: company.email.trim(),
    website: company.website.trim(),
    country_id: company.countryId,
    state_id: company.stateId,
    city_id: company.cityId,
    street: company.street.trim(),
    external_number: company.externalNumber.trim(),
    sector: company.sector.trim(),
    type_organization: company.typeOrganization.trim(),
    mission: company.mission.trim(),
    vision: company.vision.trim(),
    linkedin_url: company.linkedinUrl.trim(),
    responsible_first_name: company.responsibleFirstName.trim(),
    responsible_last_name: company.responsibleLastName.trim(),
    responsible_phone: company.responsiblePhone.trim(),
    responsible_email: company.responsibleEmail.trim(),
    responsible_position: company.responsiblePosition.trim(),
    responsible_linkedin: company.responsibleLinkedin.trim(),
  };
};

const mapperCompanyApprovalLog = (
  data: Record<string, unknown>,
): CompanyApprovalLog => {
  return {
    id: getNumber(data.id),
    companyId: getNumber(data.company_id),
    fromStatusName: getString(data.from_status_name),
    toStatusName: getString(data.to_status_name),
    reviewedByEmail: getString(data.reviewed_by_email),
    reviewedByName: getString(data.reviewed_by_name),
    comment: getString(data.comment),
    createdAt: getString(data.created_at),
  };
};

const mapperCompanyMember = (
  data: Record<string, unknown>,
): CompanyMember => {
  return {
    id: getNumber(data.id),
    companyId: getNumber(data.company_id),
    authId: getNumber(data.auth_id),
    email: getString(data.email),
    role: getString(data.role),
    active: getBoolean(data.active, true),
    createdAt: getString(data.created_at),
  };
};

export {
  companyProfileToJson,
  mapperCompanyApprovalLog,
  mapperCompanyMember,
  mapperCompanyProfile,
};
