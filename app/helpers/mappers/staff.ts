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

const candidateTypeLabel = (candidateType: string): string => {
  const normalized = (candidateType || "").trim().toLowerCase();
  if (normalized === "student") return "Estudiante";
  if (normalized === "graduate") return "Egresado";
  if (normalized === "external") return "Externo";
  return candidateType || "Sin tipo";
};

const mapperStaffCandidateAcademic = (
  data: Record<string, unknown>,
): StaffCandidateAcademic => {
  return {
    id: getNumber(data.id),
    campusId: getNumber(data.campus_id),
    campusName: getString(data.campus_name),
    facultyId: getNumber(data.faculty_id),
    facultyName: getString(data.faculty_name),
    careerId: getNumber(data.career_id),
    careerName: getString(data.career_name),
    keyUnique: getString(data.key_unique),
    semester: getNullableNumber(data.semester),
    graduationYear: getNullableNumber(data.graduation_year),
  };
};

const mapperStaffCandidateListItem = (
  data: Record<string, unknown>,
): StaffCandidateListItem => {
  return {
    authId: getNumber(data.auth_id),
    candidateProfileId: getNumber(data.candidate_profile_id),
    email: getString(data.email),
    fullProfile: getBoolean(data.full_profile),
    candidateType: getString(data.candidate_type),
    firstName: getString(data.first_name),
    lastName: getString(data.last_name),
    keyUnique: getString(data.key_unique),
    careerName: getString(data.career_name),
    semester: getNullableNumber(data.semester),
    graduationYear: getNullableNumber(data.graduation_year),
    statusId: getNumber(data.status_id),
    statusName: getString(data.status_name),
    avatarUrl: getString(data.avatar_url),
    createdAt: getString(data.created_at),
  };
};

const mapperStaffCandidateDetail = (
  data: Record<string, unknown>,
): StaffCandidateDetail => {
  const rawStatus =
    data.status && typeof data.status === "object" && !Array.isArray(data.status)
      ? mapperGeneric(data.status as Record<string, unknown>)
      : { id: 0, name: "" };

  const rawAcademic =
    data.academic_profile &&
    typeof data.academic_profile === "object" &&
    !Array.isArray(data.academic_profile)
      ? mapperStaffCandidateAcademic(
          data.academic_profile as Record<string, unknown>,
        )
      : null;

  return {
    authId: getNumber(data.auth_id),
    candidateProfileId: getNumber(data.candidate_profile_id),
    email: getString(data.email),
    fullProfile: getBoolean(data.full_profile),
    emailConfirmed: getBoolean(data.email_confirmed),
    candidateType: getString(data.candidate_type),
    firstName: getString(data.first_name),
    lastName: getString(data.last_name),
    curp: getString(data.curp),
    immigrationNumber: getString(data.immigration_number),
    phone: getString(data.phone),
    cellPhone: getString(data.cell_phone),
    sex: getString(data.sex),
    birthDate: getString(data.birth_date),
    description: getString(data.description),
    linkedinUrl: getString(data.linkedin_url),
    countryId: getNullableNumber(data.country_id),
    countryName: getString(data.country_name),
    stateId: getNullableNumber(data.state_id),
    stateName: getString(data.state_name),
    cityId: getNullableNumber(data.city_id),
    cityName: getString(data.city_name),
    avatarUrl: getString(data.avatar_url),
    curriculumVitaeUrl: getString(data.curriculum_vitae_url),
    status: rawStatus,
    academicProfile: rawAcademic,
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const changeCandidateTypeToJson = (
  data: ChangeCandidateTypePayload,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    target_type: data.targetType.trim().toLowerCase(),
  };

  if (data.graduationYear !== null && data.graduationYear > 0) {
    payload.graduation_year = data.graduationYear;
  }

  if (data.semester !== null && data.semester > 0) {
    payload.semester = data.semester;
  }

  if (data.notes.trim()) {
    payload.notes = data.notes.trim();
  }

  if (data.academic) {
    payload.academic = {
      campus_id: data.academic.campusId,
      faculty_id: data.academic.facultyId,
      career_id: data.academic.careerId,
      key_unique: data.academic.keyUnique.trim(),
    };
  }

  return payload;
};

const mapperStaffCandidateTypeLog = (
  data: Record<string, unknown>,
): StaffCandidateTypeLog => {
  return {
    id: getNumber(data.id),
    authId: getNumber(data.auth_id),
    fromType: getString(data.from_type),
    toType: getString(data.to_type),
    changedById: getNumber(data.changed_by_id),
    changedByEmail: getString(data.changed_by_email),
    changedByName: getString(data.changed_by_name),
    graduationYear: getNullableNumber(data.graduation_year),
    semester: getNullableNumber(data.semester),
    notes: getString(data.notes),
    createdAt: getString(data.created_at),
  };
};

const mapperStaffLoginLogItem = (
  data: Record<string, unknown>,
): StaffLoginLogItem => {
  return {
    id: getNumber(data.id),
    authId: getNullableNumber(data.auth_id),
    email: getString(data.email),
    roleName: getString(data.role_name),
    platform: getString(data.platform),
    ipAddress: getString(data.ip_address),
    userAgent: getString(data.user_agent),
    success: getBoolean(data.success),
    failureReason: getString(data.failure_reason),
    createdAt: getString(data.created_at),
  };
};

const loginFailureReasonLabel = (reason: string): string => {
  const map: Record<string, string> = {
    invalid_credentials: "Credenciales inválidas",
    account_disabled: "Cuenta inhabilitada",
    email_unconfirmed: "Correo sin confirmar",
    invalid_2fa: "Código 2FA inválido",
    invalid_pre_auth_session: "Sesión 2FA inválida",
  };
  return map[(reason || "").trim().toLowerCase()] ?? reason;
};

export {
  canManageUserAccount,
  candidateTypeLabel,
  changeCandidateTypeToJson,
  loginFailureReasonLabel,
  mapperStaffCandidateDetail,
  mapperStaffCandidateListItem,
  mapperStaffCandidateTypeLog,
  mapperStaffCompanyDetail,
  mapperStaffCompanyListItem,
  mapperStaffLoginLogItem,
  mapperStaffProfile,
  registerStaffCompanyToJson,
  registerStaffToJson,
  staffProfileToJson,
  updateStaffCompanyToJson,
};
