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
    reviewNotes: getString(data.review_notes),
    rejectReason: getString(data.reject_reason),
    rating: getNullableNumber(data.rating),
    acceptedAt: getString(data.accepted_at),
    rejectedAt: getString(data.rejected_at),
    offerStatusName: getString(data.offer_status_name),
    offerExpirationDate: formatDate(data.offer_expiration_date),
    hasReviewed: getBoolean(data.has_reviewed),
    canReview: getBoolean(data.can_review),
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
    reviewNotes: getString(data.review_notes),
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

const mapperPostulationStatusLog = (
  data: Record<string, unknown>,
): PostulationStatusLog => {
  return {
    id: getNumber(data.id),
    postulationId: getNumber(data.postulation_id),
    fromStatusName: getString(data.from_status_name),
    toStatusName: getString(data.to_status_name),
    reviewedByEmail: getString(data.reviewed_by_email),
    comment: getString(data.comment),
    createdAt: getString(data.created_at),
  };
};

const postulationReviewToJson = (
  payload: PostulationReviewPayload,
): Record<string, unknown> => {
  return {
    clarity_rating: payload.clarityRating,
    transparency_rating: payload.transparencyRating,
    response_time_rating: payload.responseTimeRating,
    feedback_rating: payload.feedbackRating,
    comment: payload.comment.trim(),
  };
};

const mapperPostulationReview = (
  data: Record<string, unknown>,
): PostulationReviewResult => {
  return {
    id: getNumber(data.id),
    postulationId: getNumber(data.postulation_id),
    clarityRating: getNumber(data.clarity_rating),
    transparencyRating: getNumber(data.transparency_rating),
    responseTimeRating: getNumber(data.response_time_rating),
    feedbackRating: getNumber(data.feedback_rating),
    overallScore: getNumber(data.overall_score),
    comment: getString(data.comment),
    createdAt: getString(data.created_at),
  };
};

const mapperCompanyTransparency = (
  data: Record<string, unknown>,
): CompanyTransparency => {
  return {
    companyId: getNumber(data.company_id),
    totalReviews: getNumber(data.total_reviews),
    hasEnoughReviews: getBoolean(data.has_enough_reviews),
    avgClarity: getNumber(data.avg_clarity),
    avgTransparency: getNumber(data.avg_transparency),
    avgResponseTime: getNumber(data.avg_response_time),
    avgFeedback: getNumber(data.avg_feedback),
    overallRating: getNumber(data.overall_rating),
    totalPostulationsEvaluated: getNumber(data.total_postulations_evaluated),
    responseRate: getNumber(data.response_rate),
    avgResponseHours: getNumber(data.avg_response_hours),
  };
};

export {
  mapperCandidatePostulation,
  mapperCompanyTransparency,
  mapperJobOfferPostulation,
  mapperPostulationReview,
  mapperPostulationStatusLog,
  postulationReviewToJson,
};
