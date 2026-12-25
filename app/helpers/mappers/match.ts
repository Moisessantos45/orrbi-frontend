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
    isSaved: getBoolean(data.is_saved),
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
    isSaved: getBoolean(data.is_saved, true),
    hasApplied: getBoolean(data.has_applied),
    postulationStatus: getString(data.postulation_status),
  };
};

const mapperSuggestedCandidateItem = (
  data: Record<string, unknown>,
): SuggestedCandidateItem => {
  const rawSkills = Array.isArray(data.matched_skills)
    ? data.matched_skills
    : [];
  const matchedSkills = rawSkills
    .map((entry) => {
      if (typeof entry === "string") return entry.trim();
      if (entry && typeof entry === "object") {
        const obj = entry as Record<string, unknown>;
        return getString(obj.skill_name || obj.name);
      }
      return "";
    })
    .filter(Boolean);

  return {
    authId: getNumber(data.auth_id),
    firstName: getString(data.first_name),
    lastName: getString(data.last_name),
    candidateType: getString(data.candidate_type),
    description: getString(data.description),
    linkedinUrl: getString(data.linkedin_url),
    avatarUrl: getString(data.avatar_url),
    curriculumVitaeUrl: getString(data.curriculum_vitae_url),
    careerName: getString(data.career_name),
    facultyName: getString(data.faculty_name),
    semester: getNullableNumber(data.semester),
    graduationYear: getNullableNumber(data.graduation_year),
    matchedSkills,
    vectorScore: getNumber(data.vector_score),
    skillsScore: getNumber(data.skills_score),
    languageScore: getNumber(data.language_score),
    matchScore: getNumber(data.match_score),
    mandatorySkillsMatched: getNumber(data.mandatory_skills_matched),
    mandatorySkillsTotal: getNumber(data.mandatory_skills_total),
  };
};

const mapStringOrSkillList = (raw: unknown): string[] => {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (typeof entry === "string") return entry.trim();
      if (entry && typeof entry === "object") {
        const obj = entry as Record<string, unknown>;
        return getString(obj.skill_name || obj.name);
      }
      return "";
    })
    .filter(Boolean);
};

const mapperMatchExplanation = (
  data: Record<string, unknown>,
): MatchExplanation => {
  const rawSkills =
    data.skills && typeof data.skills === "object"
      ? (data.skills as Record<string, unknown>)
      : {};
  const rawLangs = Array.isArray(data.languages) ? data.languages : [];
  const rawPrefs =
    data.preferences && typeof data.preferences === "object"
      ? (data.preferences as Record<string, unknown>)
      : {};

  return {
    vectorScore: getNumber(data.vector_score),
    skillsScore: getNumber(data.skills_score),
    languageScore: getNumber(data.language_score),
    preferenceScore: getNumber(data.preference_score),
    matchScore: getNumber(data.match_score),
    audienceEligible: getBoolean(data.audience_eligible, true),
    skills: {
      matchedMandatory: mapStringOrSkillList(rawSkills.matched_mandatory),
      missingMandatory: mapStringOrSkillList(rawSkills.missing_mandatory),
      matchedNiceToHave: mapStringOrSkillList(rawSkills.matched_nice_to_have),
      missingNiceToHave: mapStringOrSkillList(rawSkills.missing_nice_to_have),
    },
    languages: rawLangs.map((item) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      return {
        languageName: getString(obj.language_name),
        requiredLevel: getString(obj.required_level),
        candidateLevel: getString(obj.candidate_level),
        meetsRequirement: getBoolean(obj.meets_requirement),
      };
    }),
    preferences: {
      modalityMatch: getBoolean(rawPrefs.modality_match),
      jobTypeMatch: getBoolean(rawPrefs.job_type_match),
      salaryMatch: getBoolean(rawPrefs.salary_match),
      expectedSalary: getNullableNumber(rawPrefs.expected_salary),
      offerSalaryMin: getNullableNumber(rawPrefs.offer_salary_min),
      offerSalaryMax: getNullableNumber(rawPrefs.offer_salary_max),
    },
    highlights: mapStringOrSkillList(data.highlights),
    gaps: mapStringOrSkillList(data.gaps),
  };
};

const mapperSkillRecommendations = (
  data: Record<string, unknown>,
): SkillRecommendationsResult => {
  const rawRecs = Array.isArray(data.recommendations)
    ? data.recommendations
    : [];
  return {
    analyzedOffers: getNumber(data.analyzed_offers),
    recommendations: rawRecs.map((item) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      return {
        skillId: getNumber(obj.skill_id),
        skillName: getString(obj.skill_name),
        category: getString(obj.category),
        offersUnlocked: getNumber(obj.offers_unlocked),
        mandatoryInOffers: getNumber(obj.mandatory_in_offers),
        niceToHaveInOffers: getNumber(obj.nice_to_have_in_offers),
        impactScore: getNumber(obj.impact_score),
      };
    }),
  };
};

export {
  mapperMatchExplanation,
  mapperMatchFeedItem,
  mapperSavedJobOfferItem,
  mapperSkillRecommendations,
  mapperSuggestedCandidateItem,
  scoreToPercent,
};
