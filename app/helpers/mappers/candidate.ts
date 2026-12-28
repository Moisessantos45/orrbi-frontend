const mapperAcademicProfile = (
  data: Record<string, unknown>,
): AcademicProfile => {
  const parsedId = getNullableNumber(data.id);

  return {
    id: parsedId && parsedId > 0 ? parsedId : undefined,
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

const mapperCandidateProfile = (
  data: Record<string, unknown>,
): CandidateProfile => {
  const rawAcademic = data.academic_profile;
  const academicProfile =
    rawAcademic && typeof rawAcademic === "object" && !Array.isArray(rawAcademic)
      ? mapperAcademicProfile(rawAcademic as Record<string, unknown>)
      : null;

  const parsedId = getNullableNumber(data.id);

  return {
    id: parsedId && parsedId > 0 ? parsedId : undefined,
    authId: getNumber(data.auth_id),
    email: getString(data.email),
    candidateType: getString(data.candidate_type),
    firstName: getString(data.first_name),
    lastName: getString(data.last_name),
    countryId: getNumber(data.country_id),
    countryName: getString(data.country_name),
    stateId: getNumber(data.state_id),
    stateName: getString(data.state_name),
    cityId: getNumber(data.city_id),
    cityName: getString(data.city_name),
    curp: getString(data.curp),
    immigrationNumber: getString(data.immigration_number),
    phone: getString(data.phone),
    cellPhone: getString(data.cell_phone),
    sex: getString(data.sex),
    birthDate: formatDate(data.birth_date),
    street: getString(data.street),
    externalNumber: getString(data.external_number),
    internalNumber: getString(data.internal_number),
    description: getString(data.description),
    linkedinUrl: getString(data.linkedin_url),
    avatarUrl: getString(data.avatar_url),
    curriculumVitaeUrl: getString(data.curriculum_vitae_url),
    preferredModalityId: getNullableNumber(data.preferred_modality_id),
    preferredJobTypeId: getNullableNumber(data.preferred_job_type_id),
    expectedSalary: getNullableNumber(data.expected_salary),
    receiveRecommendations: getBoolean(data.receive_recommendations, false),
    academicProfile,
  };
};

const candidateProfileToJson = (
  profile: CandidateProfile,
  includeAcademic: boolean,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    first_name: profile.firstName.trim(),
    last_name: profile.lastName.trim(),
    country_id: profile.countryId,
    state_id: profile.stateId,
    city_id: profile.cityId,
    curp: profile.curp.trim() || null,
    immigration_number: profile.immigrationNumber.trim() || null,
    phone: profile.phone.trim(),
    cell_phone: profile.cellPhone.trim(),
    sex: profile.sex.trim(),
    birth_date: profile.birthDate.trim(),
    street: profile.street.trim(),
    external_number: profile.externalNumber.trim(),
    internal_number: profile.internalNumber.trim(),
    description: profile.description.trim(),
    linkedin_url: profile.linkedinUrl.trim(),
    preferred_modality_id: profile.preferredModalityId || null,
    preferred_job_type_id: profile.preferredJobTypeId || null,
    expected_salary: profile.expectedSalary || null,
    receive_recommendations: Boolean(profile.receiveRecommendations),
  };

  if (includeAcademic && profile.academicProfile) {
    payload.academic = {
      campus_id: profile.academicProfile.campusId,
      faculty_id: profile.academicProfile.facultyId,
      career_id: profile.academicProfile.careerId,
      key_unique: profile.academicProfile.keyUnique.trim(),
      semester: profile.academicProfile.semester || null,
      graduation_year: profile.academicProfile.graduationYear || null,
    };
  }

  return payload;
};

const mapperCandidateSkill = (
  data: Record<string, unknown>,
): CandidateSkill => {
  return {
    id: getNumber(data.id),
    skillId: getNumber(data.skill_id),
    skillName: getString(data.skill_name),
    category: getString(data.category),
    level: getNumber(data.level, 1),
  };
};

const mapperCandidateLanguage = (
  data: Record<string, unknown>,
): CandidateLanguage => {
  return {
    id: getNumber(data.id),
    languageId: getNumber(data.language_id),
    languageName: getString(data.language_name),
    level: getString(data.level),
    levelRank: getNumber(data.level_rank),
  };
};

const mapperCandidateTrajectory = (
  data: Record<string, unknown>,
): CandidateTrajectory => {
  return {
    id: getNumber(data.id),
    title: getString(data.title),
    companyName: getString(data.company_name),
    position: getString(data.position),
    description: getString(data.description),
    startDate: formatDate(data.start_date),
    endDate: formatDate(data.end_date),
  };
};

const candidateTrajectoryToJson = (
  trajectory: Partial<CandidateTrajectory>,
): Record<string, unknown> => {
  return {
    title: trajectory.title?.trim() ?? "",
    company_name: trajectory.companyName?.trim() ?? "",
    position: trajectory.position?.trim() ?? "",
    description: trajectory.description?.trim() ?? "",
    start_date: trajectory.startDate?.trim() ?? "",
    end_date: trajectory.endDate?.trim() ? trajectory.endDate.trim() : null,
  };
};

export {
  candidateProfileToJson,
  candidateTrajectoryToJson,
  mapperAcademicProfile,
  mapperCandidateLanguage,
  mapperCandidateProfile,
  mapperCandidateSkill,
  mapperCandidateTrajectory,
};
