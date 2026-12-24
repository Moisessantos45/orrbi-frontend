type CatalogResource =
  | "countries"
  | "states"
  | "cities"
  | "campuses"
  | "faculties"
  | "careers"
  | "positions"
  | "languages"
  | "skills";

interface CatalogAdminItem {
  id: number;
  name: string;
  active: boolean;
  countryId: number | null;
  stateId: number | null;
  facultyId: number | null;
  category: string;
}

const initialCatalogAdminItemState: CatalogAdminItem = {
  id: 0,
  name: "",
  active: true,
  countryId: null,
  stateId: null,
  facultyId: null,
  category: "",
};

export { initialCatalogAdminItemState };
export type { CatalogAdminItem, CatalogResource };
