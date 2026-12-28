const mapperStaffProfile = (data: Record<string, unknown>): StaffProfile => {
  const mapRel = (value: unknown): BaseEntity => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return mapperGeneric(value as Record<string, unknown>);
    }
    return { id: 0, name: "" };
  };

  const parsedId = getNullableNumber(data.id);

  return {
    id: parsedId && parsedId > 0 ? parsedId : undefined,
    authId: getNumber(data.auth_id),
    email: getString(data.email),
    firstName: getString(data.first_name),
    lastName: getString(data.last_name),
    phone: getString(data.phone),
    avatarUrl: getString(data.avatar_url),
    role: mapRel(data.role),
    status: mapRel(data.status),
    position: mapRel(data.position),
    campus: mapRel(data.campus),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const staffProfileToJson = (
  profile: StaffProfile,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    first_name: profile.firstName.trim(),
    last_name: profile.lastName.trim(),
    phone: profile.phone.trim(),
  };

  if (profile.position.id > 0) {
    payload.position_id = profile.position.id;
  }

  payload.campus_id = profile.campus.id > 0 ? profile.campus.id : null;

  return payload;
};

const mapperStaffCompanyListItem = (
  data: Record<string, unknown>,
): StaffCompanyListItem => {
  return {
    id: getNumber(data.id),
    commercialName: getString(data.commercial_name),
    legalName: getString(data.legal_name),
    taxId: getString(data.tax_id),
    email: getString(data.email),
    sector: getString(data.sector),
    statusId: getNumber(data.status_id),
    statusName: getString(data.status_name),
    logoUrl: getString(data.logo_url),
    reviewedAt: getString(data.reviewed_at),
    createdAt: getString(data.created_at),
  };
};

const mapperStaffCompanyDetail = (
  data: Record<string, unknown>,
): StaffCompanyDetail => {
  return {
    ...mapperCompanyProfile(data),
    createdByEmail: getString(data.created_by_email),
    reviewedById: getNullableNumber(data.reviewed_by_id),
    reviewedByName: getString(data.reviewed_by_name),
  };
};

const registerStaffToJson = (
  data: RegisterStaffPayload,
): Record<string, unknown> => {
  return {
    email: data.email.trim(),
    password: data.password,
    role: data.role.trim().toLowerCase(),
    first_name: data.firstName.trim(),
    last_name: data.lastName.trim(),
    position_id: data.positionId,
    campus_id: data.campusId && data.campusId > 0 ? data.campusId : null,
    phone: data.phone.trim(),
  };
};

const registerStaffCompanyToJson = (
  data: RegisterStaffCompanyPayload,
): Record<string, unknown> => {
  return {
    email: data.email.trim(),
    password: data.password,
    commercial_name: data.commercialName.trim(),
    legal_name: data.legalName.trim(),
    tax_id: data.taxId.trim(),
    description: data.description.trim(),
    phone: data.phone.trim(),
    company_email: data.companyEmail.trim(),
    website: data.website.trim(),
    country_id: data.countryId,
    state_id: data.stateId,
    city_id: data.cityId,
    street: data.street.trim(),
    external_number: data.externalNumber.trim(),
    sector: data.sector.trim(),
    type_organization: data.typeOrganization.trim(),
    mission: data.mission.trim(),
    vision: data.vision.trim(),
    linkedin_url: data.linkedinUrl.trim(),
    responsible_first_name: data.responsibleFirstName.trim(),
    responsible_last_name: data.responsibleLastName.trim(),
    responsible_phone: data.responsiblePhone.trim(),
    responsible_email: data.responsibleEmail.trim(),
    responsible_position: data.responsiblePosition.trim(),
    responsible_linkedin: data.responsibleLinkedin.trim(),
    approval_comment: data.approvalComment.trim(),
  };
};

const updateStaffCompanyToJson = (
  data: UpdateStaffCompanyPayload,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    commercial_name: data.commercialName.trim(),
    legal_name: data.legalName.trim(),
    tax_id: data.taxId.trim(),
    description: data.description.trim(),
    phone: data.phone.trim(),
    company_email: data.companyEmail.trim(),
    website: data.website.trim(),
    street: data.street.trim(),
    external_number: data.externalNumber.trim(),
    sector: data.sector.trim(),
    type_organization: data.typeOrganization.trim(),
    mission: data.mission.trim(),
    vision: data.vision.trim(),
    linkedin_url: data.linkedinUrl.trim(),
    responsible_first_name: data.responsibleFirstName.trim(),
    responsible_last_name: data.responsibleLastName.trim(),
    responsible_phone: data.responsiblePhone.trim(),
    responsible_email: data.responsibleEmail.trim(),
    responsible_position: data.responsiblePosition.trim(),
    responsible_linkedin: data.responsibleLinkedin.trim(),
  };

  if (data.countryId > 0) payload.country_id = data.countryId;
  if (data.stateId > 0) payload.state_id = data.stateId;
  if (data.cityId > 0) payload.city_id = data.cityId;

  return payload;
};

const roleHierarchyRank = (role: string): number => {
  const normalized = (role || "").trim().toLowerCase();
  if (normalized === "admin") return 3;
  if (normalized === "manager") return 2;
  if (normalized === "coordinator") return 1;
  return 0;
};

const canManageUserAccount = (
  actorRole: string,
  targetRole: string,
): boolean => {
  const actor = (actorRole || "").trim().toLowerCase();
  const target = (targetRole || "").trim().toLowerCase();
  if (!actor || !target) return false;
  if (actor === "admin") return true;
  return roleHierarchyRank(actor) > roleHierarchyRank(target);
};

export {
  canManageUserAccount,
  mapperStaffCompanyDetail,
  mapperStaffCompanyListItem,
  mapperStaffProfile,
  registerStaffCompanyToJson,
  registerStaffToJson,
  staffProfileToJson,
  updateStaffCompanyToJson,
};
