const mapperCvEngines = (data: Record<string, unknown>): CvEnginesInfo => {
  const templates = serializeToJson<string>(data.templates, []).map((item) =>
    String(item).trim(),
  );

  return {
    typst: getBoolean(data.typst),
    latex: getBoolean(data.latex),
    templates: templates.filter(Boolean),
  };
};

const mapperCvGeneratedResult = (
  data: Record<string, unknown>,
): CvGeneratedResult => {
  return {
    fileId: getNumber(data.file_id),
    slug: getString(data.slug),
    curriculumVitaeUrl: getString(data.curriculum_vitae_url),
    engine: getString(data.engine),
    template: getString(data.template),
    size: getNumber(data.size),
  };
};

export { mapperCvEngines, mapperCvGeneratedResult };
