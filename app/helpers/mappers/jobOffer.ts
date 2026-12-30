const mapperJobOfferListItem = (
  data: Record<string, unknown>,
): JobOfferListItem => {
  return {
    id: getNumber(data.id),
    companyId: getNumber(data.company_id),
    companyName: getString(data.company_name),
    companyLogoUrl: getString(data.company_logo_url),
    statusId: getNumber(data.status_id),
    statusName: getString(data.status_name),
    modalityId: getNumber(data.modality_id),
    modalityName: getString(data.modality_name),
    jobTypeId: getNumber(data.job_type_id),
    jobTypeName: getString(data.job_type_name),
    title: getString(data.title),
    salaryMin: getNullableNumber(data.salary_min),
    salaryMax: getNullableNumber(data.salary_max),
    salaryCurrency: getString(data.salary_currency, "MXN"),
    salaryPeriod: getString(data.salary_period, "monthly"),
    showSalary: getBoolean(data.show_salary, true),
    vacancies: getNumber(data.vacancies, 1),
    forStudents: getBoolean(data.for_students),
    forGraduates: getBoolean(data.for_graduates),
    forExternals: getBoolean(data.for_externals),
    latitude: getNullableNumber(data.latitude),
    longitude: getNullableNumber(data.longitude),
    publicationDate: formatDate(data.publication_date),
    expirationDate: formatDate(data.expiration_date),
    isSaved: getBoolean(data.is_saved),
    hasApplied: getBoolean(data.has_applied),
    postulationStatus: getString(data.postulation_status),
    createdAt: getString(data.created_at),
  };
};

const mapperJobOfferDetail = (
  data: Record<string, unknown>,
): JobOfferDetail => {
  const mapRel = (value: unknown): BaseEntity => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return mapperGeneric(value as Record<string, unknown>);
    }
    return { id: 0, name: "" };
  };

  const rawCompany = data.company;
  const company: JobOfferCompanySummary =
    rawCompany && typeof rawCompany === "object" && !Array.isArray(rawCompany)
      ? {
          id: getNumber((rawCompany as Record<string, unknown>).id),
          commercialName: getString(
            (rawCompany as Record<string, unknown>).commercial_name,
          ),
          logoUrl: getString((rawCompany as Record<string, unknown>).logo_url),
        }
      : { id: 0, commercialName: "", logoUrl: "" };

  const parsedId = getNullableNumber(data.id);

  return {
    id: parsedId && parsedId > 0 ? parsedId : undefined,
    company,
    status: mapRel(data.status),
    modality: mapRel(data.modality),
    jobType: mapRel(data.job_type),
    title: getString(data.title),
    description: getString(data.description),
    salaryMin: getNullableNumber(data.salary_min),
    salaryMax: getNullableNumber(data.salary_max),
    salaryCurrency: getString(data.salary_currency, "MXN"),
    salaryPeriod: getString(data.salary_period, "monthly"),
    showSalary: getBoolean(data.show_salary, true),
    startTime: getString(data.start_time),
    endTime: getString(data.end_time),
    vacancies: getNumber(data.vacancies, 1),
    forStudents: getBoolean(data.for_students),
    forGraduates: getBoolean(data.for_graduates),
    forExternals: getBoolean(data.for_externals),
    latitude: getNullableNumber(data.latitude),
    longitude: getNullableNumber(data.longitude),
    responsibilities: getString(data.responsibilities),
    skillsRequired: getString(data.skills_required),
    benefits: getString(data.benefits),
    publicationDate: formatDate(data.publication_date),
    expirationDate: formatDate(data.expiration_date),
    isSaved: getBoolean(data.is_saved),
    hasApplied: getBoolean(data.has_applied),
    postulationStatus: getString(data.postulation_status),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const jobOfferToJson = (data: JobOfferFormPayload): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    job_modality_id: data.jobModalityId,
    job_type_id: data.jobTypeId,
    title: data.title.trim(),
    description: data.description.trim(),
    salary_min: data.salaryMin,
    salary_max: data.salaryMax,
    salary_currency: data.salaryCurrency.trim() || "MXN",
    salary_period: data.salaryPeriod.trim() || "monthly",
    show_salary: data.showSalary,
    start_time: data.startTime.trim(),
    end_time: data.endTime.trim(),
    vacancies: data.vacancies || 1,
    for_students: data.forStudents,
    for_graduates: data.forGraduates,
    for_externals: data.forExternals,
    latitude: data.latitude,
    longitude: data.longitude,
    responsibilities: data.responsibilities.trim(),
    skills_required: data.skillsRequired.trim(),
    benefits: data.benefits.trim(),
    publication_date: data.publicationDate.trim(),
    expiration_date: data.expirationDate.trim(),
  };

  if (data.skills && data.skills.length > 0) {
    payload.skills = data.skills.map((s) => ({
      skill_id: s.skillId,
      is_mandatory: s.isMandatory,
    }));
  }

  if (data.languages && data.languages.length > 0) {
    payload.languages = data.languages.map((l) => ({
      language_id: l.languageId,
      min_level: l.minLevel,
    }));
  }

  return payload;
};

const mapperJobOfferSkill = (
  data: Record<string, unknown>,
): JobOfferSkill => {
  return {
    id: getNumber(data.id),
    skillId: getNumber(data.skill_id),
    skillName: getString(data.skill_name),
    category: getString(data.category),
    isMandatory: getBoolean(data.is_mandatory),
  };
};

const mapperJobOfferLanguage = (
  data: Record<string, unknown>,
): JobOfferLanguage => {
  return {
    id: getNumber(data.id),
    languageId: getNumber(data.language_id),
    languageName: getString(data.language_name),
    minLevel: getString(data.min_level),
    minLevelRank: getNumber(data.min_level_rank),
  };
};

const mapperJobOfferApprovalLog = (
  data: Record<string, unknown>,
): JobOfferApprovalLog => {
  return {
    id: getNumber(data.id),
    jobOfferId: getNumber(data.job_offer_id),
    fromStatusName: getString(data.from_status_name),
    toStatusName: getString(data.to_status_name),
    reviewedByEmail: getString(data.reviewed_by_email),
    reviewedByName: getString(data.reviewed_by_name),
    comment: getString(data.comment),
    createdAt: getString(data.created_at),
  };
};

const mapperSuggestedJobSkill = (
  data: Record<string, unknown>,
): SuggestedJobSkill => {
  return {
    skillId: getNumber(data.skill_id),
    skillName: getString(data.skill_name),
    category: getString(data.category),
    isMandatory: getBoolean(data.is_mandatory),
    matchedIn: getString(data.matched_in),
  };
};

const suggestSkillsToJson = (
  data: SuggestSkillsPayload,
): Record<string, unknown> => {
  return {
    title: data.title.trim(),
    skills_required: data.skillsRequired.trim(),
    description: data.description.trim(),
  };
};

const mapperSimilarJobOffer = (
  data: Record<string, unknown>,
): SimilarJobOfferItem => {
  return {
    id: getNumber(data.id),
    title: getString(data.title),
    statusName: getString(data.status_name),
    similarity: getNumber(data.similarity),
    publicationDate: formatDate(data.publication_date),
    expirationDate: formatDate(data.expiration_date),
    createdAt: getString(data.created_at),
  };
};

const mapperJobOfferViability = (
  data: Record<string, unknown>,
): JobOfferViabilityReport => {
  const rawChecks = Array.isArray(data.checks) ? data.checks : [];
  const rawFeedback = Array.isArray(data.feedback) ? data.feedback : [];
  const rawBench =
    data.vector_benchmark && typeof data.vector_benchmark === "object"
      ? (data.vector_benchmark as Record<string, unknown>)
      : null;

  const objectiveScore = getNumber(
    data.objective_score ?? data.score ?? data.final_score,
  );
  const finalScore = getNumber(data.final_score ?? objectiveScore);

  return {
    objectiveScore,
    finalScore,
    status: getString(data.status),
    checks: rawChecks.map((item, idx) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      return {
        key: getString(obj.key || obj.code || `check-${idx}`),
        label: getString(obj.label || obj.name || obj.criterion),
        passed: getBoolean(obj.passed ?? obj.ok),
        points: getNumber(obj.points ?? obj.score),
        maxPoints: getNumber(obj.max_points ?? obj.max_score),
        message: getString(obj.message || obj.detail),
      };
    }),
    feedback: rawFeedback
      .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
      .filter(Boolean),
    vectorBenchmark: rawBench
      ? {
          benchmarkActive: getBoolean(rawBench.benchmark_active),
          goodSampleCount: getNumber(rawBench.good_sample_count),
          badSampleCount: getNumber(rawBench.bad_sample_count),
          similarityToBest: getNumber(rawBench.similarity_to_best),
          similarityToWorst: getNumber(rawBench.similarity_to_worst),
          vectorScore: getNumber(rawBench.vector_score),
        }
      : null,
  };
};

const mapperJobOfferDetailToFormPayload = (
  detail: JobOfferDetail,
): JobOfferFormPayload => {
  return {
    jobModalityId: detail.modality.id,
    jobTypeId: detail.jobType.id,
    title: detail.title,
    description: detail.description,
    salaryMin: detail.salaryMin,
    salaryMax: detail.salaryMax,
    salaryCurrency: detail.salaryCurrency || "MXN",
    salaryPeriod: detail.salaryPeriod || "monthly",
    showSalary: detail.showSalary,
    startTime: detail.startTime,
    endTime: detail.endTime,
    vacancies: detail.vacancies || 1,
    forStudents: detail.forStudents,
    forGraduates: detail.forGraduates,
    forExternals: detail.forExternals,
    latitude: detail.latitude,
    longitude: detail.longitude,
    responsibilities: detail.responsibilities,
    skillsRequired: detail.skillsRequired,
    benefits: detail.benefits,
    publicationDate: detail.publicationDate,
    expirationDate: detail.expirationDate,
  };
};

export {
  jobOfferToJson,
  mapperJobOfferApprovalLog,
  mapperJobOfferDetail,
  mapperJobOfferDetailToFormPayload,
  mapperJobOfferLanguage,
  mapperJobOfferListItem,
  mapperJobOfferSkill,
  mapperJobOfferViability,
  mapperSimilarJobOffer,
  mapperSuggestedJobSkill,
  suggestSkillsToJson,
};
