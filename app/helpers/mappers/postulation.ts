const mapperCandidatePostulation = (
  data: Record<string, unknown>,
): CandidatePostulationItem => {
  return {
    id: getNumber(data.id),
    jobOfferId: getNumber(data.job_offer_id),
    jobOfferTitle: getString(data.job_offer_title),
    companyId: getNumber(data.company_id),
    companyName: getString(data.company_name),
    companyLogoUrl: getString(data.company_logo_url),
    statusId: getNumber(data.status_id),
    statusName: getString(data.status_name),
    rejectReason: getString(data.reject_reason),
    rating: getNullableNumber(data.rating),
    acceptedAt: getString(data.accepted_at),
    rejectedAt: getString(data.rejected_at),
    createdAt: getString(data.created_at),
  };
};

const mapperJobOfferPostulation = (
  data: Record<string, unknown>,
): JobOfferPostulationItem => {
  return {
    id: getNumber(data.id),
    authId: getNumber(data.auth_id),
    email: getString(data.email),
    firstName: getString(data.first_name),
    lastName: getString(data.last_name),
    candidateType: getString(data.candidate_type),
    avatarUrl: getString(data.avatar_url),
    curriculumVitaeUrl: getString(data.curriculum_vitae_url),
    statusId: getNumber(data.status_id),
    statusName: getString(data.status_name),
    coverLetter: getString(data.cover_letter),
    rejectReason: getString(data.reject_reason),
    rating: getNullableNumber(data.rating),
    acceptedAt: getString(data.accepted_at),
    rejectedAt: getString(data.rejected_at),
    createdAt: getString(data.created_at),
    vectorScore: getNumber(data.vector_score),
    skillsScore: getNumber(data.skills_score),
    languageScore: getNumber(data.language_score),
    matchScore: getNumber(data.match_score),
    mandatorySkillsMatched: getNumber(data.mandatory_skills_matched),
    mandatorySkillsTotal: getNumber(data.mandatory_skills_total),
  };
};

export { mapperCandidatePostulation, mapperJobOfferPostulation };
