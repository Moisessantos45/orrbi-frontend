type CvEngine = "typst" | "latex";

interface CvEnginesInfo {
  typst: boolean;
  latex: boolean;
  templates: string[];
}

interface CvGeneratedResult {
  fileId: number;
  slug: string;
  curriculumVitaeUrl: string;
  engine: string;
  template: string;
  size: number;
}

const initialCvEnginesInfo: CvEnginesInfo = {
  typst: false,
  latex: false,
  templates: [],
};

export { initialCvEnginesInfo };
export type { CvEngine, CvEnginesInfo, CvGeneratedResult };
