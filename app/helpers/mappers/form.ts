const mapperFormCatalogItem = (
  data: Record<string, unknown>,
): FormCatalogItem => {
  return {
    id: getNumber(data.id),
    code: getString(data.code),
    name: getString(data.name),
  };
};

const mapperFormCatalogs = (data: Record<string, unknown>): FormCatalogs => {
  const mapList = (raw: unknown): FormCatalogItem[] =>
    Array.isArray(raw)
      ? raw.map((item) =>
          mapperFormCatalogItem((item ?? {}) as Record<string, unknown>),
        )
      : [];

  return {
    statuses: mapList(data.statuses),
    formTypes: mapList(data.form_types),
    questionTypes: mapList(data.question_types),
  };
};

const mapperFormOptionDetail = (
  data: Record<string, unknown>,
): FormOptionDetail => {
  return {
    id: getNumber(data.id),
    optionText: getString(data.option_text),
    order: getNumber(data.order),
    active: getBoolean(data.active, true),
  };
};

const mapperFormQuestionDetail = (
  data: Record<string, unknown>,
): FormQuestionDetail => {
  const rawOptions = Array.isArray(data.options) ? data.options : [];
  return {
    id: getNumber(data.id),
    questionTypeId: getNumber(data.question_type_id),
    questionTypeCode: getString(data.question_type_code),
    questionTypeName: getString(data.question_type_name),
    prompt: getString(data.prompt),
    helpText: getString(data.help_text),
    isRequired: getBoolean(data.is_required),
    order: getNumber(data.order),
    active: getBoolean(data.active, true),
    options: rawOptions.map((item) =>
      mapperFormOptionDetail((item ?? {}) as Record<string, unknown>),
    ),
  };
};

const mapperStaffFormListItem = (
  data: Record<string, unknown>,
): StaffFormListItem => {
  return {
    id: getNumber(data.id),
    title: getString(data.title),
    description: getString(data.description),
    formTypeId: getNumber(data.form_type_id),
    formTypeCode: getString(data.form_type_code),
    formTypeName: getString(data.form_type_name),
    statusId: getNumber(data.status_id),
    statusName: getString(data.status_name),
    authorId: getNumber(data.author_id),
    authorName: getString(data.author_name),
    updatedById: getNumber(data.updated_by_id),
    updatedByName: getString(data.updated_by_name),
    forStudents: getBoolean(data.for_students),
    forGraduates: getBoolean(data.for_graduates),
    forExternals: getBoolean(data.for_externals),
    forCompanies: getBoolean(data.for_companies),
    allowMultiple: getBoolean(data.allow_multiple),
    startsAt: getString(data.starts_at),
    endsAt: getString(data.ends_at),
    submissionsCount: getNumber(data.submissions_count),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const mapperFormDetail = (data: Record<string, unknown>): FormDetail => {
  const rawQuestions = Array.isArray(data.questions) ? data.questions : [];
  return {
    id: getNumber(data.id),
    title: getString(data.title),
    description: getString(data.description),
    formTypeId: getNumber(data.form_type_id),
    formTypeCode: getString(data.form_type_code),
    formTypeName: getString(data.form_type_name),
    statusId: getNumber(data.status_id),
    statusName: getString(data.status_name),
    authorId: getNumber(data.author_id),
    authorName: getString(data.author_name),
    updatedById: getNumber(data.updated_by_id),
    updatedByName: getString(data.updated_by_name),
    forStudents: getBoolean(data.for_students),
    forGraduates: getBoolean(data.for_graduates),
    forExternals: getBoolean(data.for_externals),
    forCompanies: getBoolean(data.for_companies),
    allowMultiple: getBoolean(data.allow_multiple),
    startsAt: getString(data.starts_at),
    endsAt: getString(data.ends_at),
    submissionsCount: getNumber(data.submissions_count),
    questions: rawQuestions.map((item) =>
      mapperFormQuestionDetail((item ?? {}) as Record<string, unknown>),
    ),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const mapperMyFormItem = (data: Record<string, unknown>): MyFormItem => {
  return {
    id: getNumber(data.id),
    title: getString(data.title),
    description: getString(data.description),
    formTypeId: getNumber(data.form_type_id),
    formTypeCode: getString(data.form_type_code),
    formTypeName: getString(data.form_type_name),
    allowMultiple: getBoolean(data.allow_multiple),
    startsAt: getString(data.starts_at),
    endsAt: getString(data.ends_at),
    isAssigned: getBoolean(data.is_assigned),
    assignmentId: getNullableNumber(data.assignment_id),
    assignmentStatus: getString(data.assignment_status),
    contextType: getString(data.context_type),
    completedAt: getString(data.completed_at),
    submissionsCount: getNumber(data.submissions_count),
    canSubmit: getBoolean(data.can_submit),
  };
};

const toDatetimeLocalInput = (iso: string): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const toIsoDateTime = (localValue: string): string => {
  if (!localValue.trim()) return "";
  const d = new Date(localValue);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString();
};

const mapperFormDetailToSavePayload = (
  detail: FormDetail,
): SaveFormPayload => {
  return {
    id: detail.id,
    submissionsCount: detail.submissionsCount,
    formTypeId: detail.formTypeId,
    statusName: detail.statusName,
    title: detail.title,
    description: detail.description,
    forStudents: detail.forStudents,
    forGraduates: detail.forGraduates,
    forExternals: detail.forExternals,
    forCompanies: detail.forCompanies,
    allowMultiple: detail.allowMultiple,
    startsAt: toDatetimeLocalInput(detail.startsAt),
    endsAt: toDatetimeLocalInput(detail.endsAt),
    questions: detail.questions.map((q) => ({
      id: q.id,
      questionTypeId: q.questionTypeId,
      prompt: q.prompt,
      helpText: q.helpText,
      isRequired: q.isRequired,
      order: q.order,
      active: q.active,
      options: q.options.map((o) => ({
        id: o.id,
        optionText: o.optionText,
        order: o.order,
        active: o.active,
      })),
    })),
  };
};

const saveFormToJson = (
  payload: SaveFormPayload,
  includeStatus = true,
): Record<string, unknown> => {
  const mappedQuestions = payload.questions.map((question, qIndex) => {
    const item: Record<string, unknown> = {
      question_type_id: question.questionTypeId,
      prompt: question.prompt.trim(),
      help_text: question.helpText.trim(),
      is_required: question.isRequired,
      order: qIndex + 1,
      active: question.active,
    };

    if (question.id && question.id > 0) {
      item.id = question.id;
    }

    if (question.options.length > 0) {
      item.options = question.options.map((option, oIndex) => {
        const opt: Record<string, unknown> = {
          option_text: option.optionText.trim(),
          order: oIndex + 1,
          active: option.active,
        };
        if (option.id && option.id > 0) {
          opt.id = option.id;
        }
        return opt;
      });
    }

    return item;
  });

  const body: Record<string, unknown> = {
    form_type_id: payload.formTypeId,
    title: payload.title.trim(),
    description: payload.description.trim(),
    for_students: payload.forStudents,
    for_graduates: payload.forGraduates,
    for_externals: payload.forExternals,
    for_companies: payload.forCompanies,
    allow_multiple: payload.allowMultiple,
    questions: mappedQuestions,
  };

  if (includeStatus && payload.statusName.trim()) {
    body.status_name = payload.statusName.trim();
  }

  const startsAtIso = toIsoDateTime(payload.startsAt);
  if (startsAtIso) {
    body.starts_at = startsAtIso;
  }

  const endsAtIso = toIsoDateTime(payload.endsAt);
  if (endsAtIso) {
    body.ends_at = endsAtIso;
  }

  return body;
};

const assignFormToJson = (
  payload: AssignFormPayload,
): Record<string, unknown> => {
  const body: Record<string, unknown> = {
    auth_id: payload.authId,
  };
  if (payload.contextType.trim()) {
    body.context_type = payload.contextType.trim();
  }
  if (payload.contextId && payload.contextId > 0) {
    body.context_id = payload.contextId;
  }
  return body;
};

const submitFormToJson = (
  payload: SubmitFormPayload,
): Record<string, unknown> => {
  const body: Record<string, unknown> = {
    answers: payload.answers.map((answer) => {
      const item: Record<string, unknown> = {
        question_id: answer.questionId,
      };
      if (answer.optionId !== undefined && answer.optionId !== null && answer.optionId > 0) {
        item.option_id = answer.optionId;
      }
      if (answer.optionIds && answer.optionIds.length > 0) {
        item.option_ids = answer.optionIds;
      }
      if (answer.textValue !== undefined && answer.textValue !== null) {
        item.text_value = answer.textValue;
      }
      if (answer.numberValue !== undefined && answer.numberValue !== null) {
        item.number_value = answer.numberValue;
      }
      if (answer.boolValue !== undefined && answer.boolValue !== null) {
        item.bool_value = answer.boolValue;
      }
      if (answer.dateValue !== undefined && answer.dateValue !== null && answer.dateValue.trim() !== "") {
        item.date_value = answer.dateValue.trim();
      }
      return item;
    }),
  };

  if (payload.assignmentId && payload.assignmentId > 0) {
    body.assignment_id = payload.assignmentId;
  }

  return body;
};

const mapperSubmitFormResult = (
  data: Record<string, unknown>,
): SubmitFormResult => {
  return {
    submissionId: getNumber(data.submission_id),
    formId: getNumber(data.form_id),
    submittedAt: getString(data.submitted_at),
  };
};

const mapperSubmissionAnswer = (
  data: Record<string, unknown>,
): SubmissionAnswerDetail => {
  const boolRaw = data.bool_value;
  return {
    questionId: getNumber(data.question_id),
    prompt: getString(data.prompt),
    questionType: getString(data.question_type),
    optionId: getNullableNumber(data.option_id),
    optionText: getString(data.option_text),
    textValue: getString(data.text_value),
    numberValue: getNullableNumber(data.number_value),
    boolValue: typeof boolRaw === "boolean" ? boolRaw : null,
    dateValue: getString(data.date_value),
  };
};

const mapperFormSubmissionItem = (
  data: Record<string, unknown>,
): FormSubmissionItem => {
  const rawAnswers = Array.isArray(data.answers) ? data.answers : [];
  return {
    id: getNumber(data.id),
    formId: getNumber(data.form_id),
    authId: getNumber(data.auth_id),
    respondentRole: getString(data.respondent_role),
    respondentEmail: getString(data.respondent_email),
    respondentName: getString(data.respondent_name),
    contextType: getString(data.context_type),
    contextId: getNullableNumber(data.context_id),
    submittedAt: getString(data.submitted_at),
    answers: rawAnswers.map((item) =>
      mapperSubmissionAnswer((item ?? {}) as Record<string, unknown>),
    ),
  };
};

const mapperFormQuestionAnalytics = (
  data: Record<string, unknown>,
): FormQuestionAnalytics => {
  const rawOptions = Array.isArray(data.options) ? data.options : [];
  const rawNumeric =
    data.numeric_stats &&
    typeof data.numeric_stats === "object" &&
    !Array.isArray(data.numeric_stats)
      ? (data.numeric_stats as Record<string, unknown>)
      : null;
  const rawBoolean =
    data.boolean_stats &&
    typeof data.boolean_stats === "object" &&
    !Array.isArray(data.boolean_stats)
      ? (data.boolean_stats as Record<string, unknown>)
      : null;
  const rawSamples = Array.isArray(data.sample_texts) ? data.sample_texts : [];

  const distribution: Record<string, number> = {};
  if (
    rawNumeric &&
    rawNumeric.distribution &&
    typeof rawNumeric.distribution === "object" &&
    !Array.isArray(rawNumeric.distribution)
  ) {
    for (const [k, v] of Object.entries(
      rawNumeric.distribution as Record<string, unknown>,
    )) {
      distribution[k] = getNumber(v);
    }
  }

  return {
    questionId: getNumber(data.question_id),
    prompt: getString(data.prompt),
    questionTypeCode: getString(data.question_type_code),
    questionTypeName: getString(data.question_type_name),
    order: getNumber(data.order),
    active: getBoolean(data.active, true),
    totalAnswers: getNumber(data.total_answers),
    options: rawOptions.map((item) => {
      const rec = (item ?? {}) as Record<string, unknown>;
      return {
        optionId: getNumber(rec.option_id),
        optionText: getString(rec.option_text),
        count: getNumber(rec.count),
        percentage: getNumber(rec.percentage),
      };
    }),
    numericStats: rawNumeric
      ? {
          count: getNumber(rawNumeric.count),
          average: getNumber(rawNumeric.average),
          min: getNumber(rawNumeric.min),
          max: getNumber(rawNumeric.max),
          distribution,
        }
      : null,
    booleanStats: rawBoolean
      ? {
          trueCount: getNumber(rawBoolean.true_count),
          falseCount: getNumber(rawBoolean.false_count),
          truePercentage: getNumber(rawBoolean.true_percentage),
          falsePercentage: getNumber(rawBoolean.false_percentage),
        }
      : null,
    sampleTexts: rawSamples.map((item) => getString(item)).filter(Boolean),
  };
};

const mapperFormAnalytics = (data: Record<string, unknown>): FormAnalytics => {
  const rawQuestions = Array.isArray(data.questions) ? data.questions : [];
  return {
    formId: getNumber(data.form_id),
    title: getString(data.title),
    formTypeName: getString(data.form_type_name),
    statusName: getString(data.status_name),
    totalSubmissions: getNumber(data.total_submissions),
    uniqueRespondents: getNumber(data.unique_respondents),
    assignedTotal: getNumber(data.assigned_total),
    assignedCompleted: getNumber(data.assigned_completed),
    completionRate: getNumber(data.completion_rate),
    questions: rawQuestions.map((item) =>
      mapperFormQuestionAnalytics((item ?? {}) as Record<string, unknown>),
    ),
  };
};

const formStatusBadgeClass = (statusName: string): string => {
  const normalized = (statusName || "").trim().toLowerCase();
  if (normalized === "activo") {
    return "border-tag-emerald-border bg-tag-emerald-bg text-tag-emerald-fg";
  }
  if (normalized === "borrador") {
    return "border-tag-yellow-border bg-tag-yellow-bg text-tag-yellow-fg";
  }
  if (normalized === "eliminado") {
    return "border-tag-red-border bg-tag-red-bg text-tag-red-fg";
  }
  if (normalized === "archivado") {
    return "border-tag-blue-border bg-tag-blue-bg text-tag-blue-fg";
  }
  return "border-border bg-canvas text-ink-secondary";
};

export {
  assignFormToJson,
  formStatusBadgeClass,
  mapperFormAnalytics,
  mapperFormCatalogs,
  mapperFormDetail,
  mapperFormDetailToSavePayload,
  mapperFormSubmissionItem,
  mapperMyFormItem,
  mapperStaffFormListItem,
  mapperSubmitFormResult,
  saveFormToJson,
  submitFormToJson,
};
