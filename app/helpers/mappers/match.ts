const scoreToPercent = (score: number): number => {
  const clamped = Math.max(0, Math.min(1, score));
  return Math.round(clamped * 100);
};

const mapperMatchFeedItem = (data: Record<string, unknown>): MatchFeedItem => {
  return {
    id: getNumber(data.id),
    companyId: getNumber(data.company_id),
    companyName: getString(data.company_name),
    companyLogoUrl: getString(data.company_logo_url),
    modalityId: getNumber(data.modality_id),
    modalityName: getString(data.modality_name),
    jobTypeId: getNumber(data.job_type_id),
    jobTypeName: getString(data.job_type_name),
    title: getString(data.title),
    description: getString(data.description),
    salaryMin: getNullableNumber(data.salary_min),
    salaryMax: getNullableNumber(data.salary_max),
    salaryCurrency: getString(data.salary_currency, "MXN"),
    salaryPeriod: getString(data.salary_period, "monthly"),
    showSalary: getBoolean(data.show_salary, true),
    vacancies: getNumber(data.vacancies, 1),
    latitude: getNullableNumber(data.latitude),
    longitude: getNullableNumber(data.longitude),
    publicationDate: formatDate(data.publication_date),
    expirationDate: formatDate(data.expiration_date),
    vectorScore: getNumber(data.vector_score),
    skillsScore: getNumber(data.skills_score),
    languageScore: getNumber(data.language_score),
    preferenceScore: getNumber(data.preference_score),
    matchScore: getNumber(data.match_score),
  };
};

const mapperSavedJobOfferItem = (
  data: Record<string, unknown>,
): SavedJobOfferItem => {
  return {
    id: getNumber(data.id),
    companyId: getNumber(data.company_id),
    companyName: getString(data.company_name),
    companyLogoUrl: getString(data.company_logo_url),
    modalityName: getString(data.modality_name),
    jobTypeName: getString(data.job_type_name),
    title: getString(data.title),
    salaryMin: getNullableNumber(data.salary_min),
    salaryMax: getNullableNumber(data.salary_max),
    salaryCurrency: getString(data.salary_currency, "MXN"),
    salaryPeriod: getString(data.salary_period, "monthly"),
    showSalary: getBoolean(data.show_salary, true),
    expirationDate: formatDate(data.expiration_date),
    savedAt: getString(data.saved_at),
  };
};

export { mapperMatchFeedItem, mapperSavedJobOfferItem, scoreToPercent };
