interface FormCatalogItem {
  id: number;
  code: string;
  name: string;
}

interface FormCatalogs {
  statuses: FormCatalogItem[];
  formTypes: FormCatalogItem[];
  questionTypes: FormCatalogItem[];
}

interface FormOptionDetail {
  id: number;
  optionText: string;
  order: number;
  active: boolean;
}

interface FormQuestionDetail {
  id: number;
  questionTypeId: number;
  questionTypeCode: string;
  questionTypeName: string;
  prompt: string;
  helpText: string;
  isRequired: boolean;
  order: number;
  active: boolean;
  options: FormOptionDetail[];
}

interface StaffFormListItem {
  id: number;
  title: string;
  description: string;
  formTypeId: number;
  formTypeCode: string;
  formTypeName: string;
  statusId: number;
  statusName: string;
  authorId: number;
  authorName: string;
  updatedById: number;
  updatedByName: string;
  forStudents: boolean;
  forGraduates: boolean;
  forExternals: boolean;
  forCompanies: boolean;
  allowMultiple: boolean;
  startsAt: string;
  endsAt: string;
  submissionsCount: number;
  createdAt: string;
  updatedAt: string;
}

interface FormDetail {
  id: number;
  title: string;
  description: string;
  formTypeId: number;
  formTypeCode: string;
  formTypeName: string;
  statusId: number;
  statusName: string;
  authorId: number;
  authorName: string;
  updatedById: number;
  updatedByName: string;
  forStudents: boolean;
  forGraduates: boolean;
  forExternals: boolean;
  forCompanies: boolean;
  allowMultiple: boolean;
  startsAt: string;
  endsAt: string;
  submissionsCount: number;
  questions: FormQuestionDetail[];
  createdAt: string;
  updatedAt: string;
}

interface MyFormItem {
  id: number;
  title: string;
  description: string;
  formTypeId: number;
  formTypeCode: string;
  formTypeName: string;
  allowMultiple: boolean;
  startsAt: string;
  endsAt: string;
  isAssigned: boolean;
  assignmentId: number | null;
  assignmentStatus: string;
  contextType: string;
  completedAt: string;
  submissionsCount: number;
  canSubmit: boolean;
}

interface FormQuestionOptionInput {
  id?: number;
  optionText: string;
  order: number;
  active: boolean;
}

interface FormQuestionInput {
  id?: number;
  questionTypeId: number;
  prompt: string;
  helpText: string;
  isRequired: boolean;
  order: number;
  active: boolean;
  options: FormQuestionOptionInput[];
}

interface SaveFormPayload {
  id?: number;
  submissionsCount?: number;
  formTypeId: number;
  statusName: string;
  title: string;
  description: string;
  forStudents: boolean;
  forGraduates: boolean;
  forExternals: boolean;
  forCompanies: boolean;
  allowMultiple: boolean;
  startsAt: string;
  endsAt: string;
  questions: FormQuestionInput[];
}

interface AssignFormPayload {
  authId: number;
  contextType: string;
  contextId: number | null;
}

interface SubmitFormAnswerInput {
  questionId: number;
  optionId?: number | null;
  optionIds?: number[];
  textValue?: string | null;
  numberValue?: number | null;
  boolValue?: boolean | null;
  dateValue?: string | null;
}

interface SubmitFormPayload {
  assignmentId: number | null;
  answers: SubmitFormAnswerInput[];
}

interface SubmitFormResult {
  submissionId: number;
  formId: number;
  submittedAt: string;
}

interface SubmissionAnswerDetail {
  questionId: number;
  prompt: string;
  questionType: string;
  optionId: number | null;
  optionText: string;
  textValue: string;
  numberValue: number | null;
  boolValue: boolean | null;
  dateValue: string;
}

interface FormSubmissionItem {
  id: number;
  formId: number;
  authId: number;
  respondentRole: string;
  respondentEmail: string;
  respondentName: string;
  contextType: string;
  contextId: number | null;
  submittedAt: string;
  answers: SubmissionAnswerDetail[];
}

interface FormOptionAnalytics {
  optionId: number;
  optionText: string;
  count: number;
  percentage: number;
}

interface FormNumericAnalytics {
  count: number;
  average: number;
  min: number;
  max: number;
  distribution: Record<string, number>;
}

interface FormBooleanAnalytics {
  trueCount: number;
  falseCount: number;
  truePercentage: number;
  falsePercentage: number;
}

interface FormQuestionAnalytics {
  questionId: number;
  prompt: string;
  questionTypeCode: string;
  questionTypeName: string;
  order: number;
  active: boolean;
  totalAnswers: number;
  options: FormOptionAnalytics[];
  numericStats: FormNumericAnalytics | null;
  booleanStats: FormBooleanAnalytics | null;
  sampleTexts: string[];
}

interface FormAnalytics {
  formId: number;
  title: string;
  formTypeName: string;
  statusName: string;
  totalSubmissions: number;
  uniqueRespondents: number;
  assignedTotal: number;
  assignedCompleted: number;
  completionRate: number;
  questions: FormQuestionAnalytics[];
}

interface StaffFormPagination extends Pagination {
  q: string;
  statusId: number;
  formTypeId: number;
}

const initialFormCatalogsState: FormCatalogs = {
  statuses: [],
  formTypes: [],
  questionTypes: [],
};

const initialStaffFormPagination: StaffFormPagination = {
  ...initialPaginationState,
  q: "",
  statusId: 0,
  formTypeId: 0,
};

const initialSaveFormState: SaveFormPayload = {
  id: 0,
  submissionsCount: 0,
  formTypeId: 0,
  statusName: "borrador",
  title: "",
  description: "",
  forStudents: false,
  forGraduates: false,
  forExternals: false,
  forCompanies: false,
  allowMultiple: false,
  startsAt: "",
  endsAt: "",
  questions: [],
};

export {
  initialFormCatalogsState,
  initialSaveFormState,
  initialStaffFormPagination,
};
export type {
  AssignFormPayload,
  FormAnalytics,
  FormBooleanAnalytics,
  FormCatalogItem,
  FormCatalogs,
  FormDetail,
  FormNumericAnalytics,
  FormOptionAnalytics,
  FormOptionDetail,
  FormQuestionAnalytics,
  FormQuestionDetail,
  FormQuestionInput,
  FormQuestionOptionInput,
  FormSubmissionItem,
  MyFormItem,
  SaveFormPayload,
  StaffFormListItem,
  StaffFormPagination,
  SubmissionAnswerDetail,
  SubmitFormAnswerInput,
  SubmitFormPayload,
  SubmitFormResult,
};
