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

interface CatalogPagination extends Pagination {
  resource: CatalogResource;
  includeInactive: boolean;
  countryId: number;
  stateId: number;
  facultyId: number;
  category: string;
  search: string;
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

const initialCatalogPagination: CatalogPagination = {
  ...initialPaginationState,
  pageSize: 20,
  resource: "countries",
  includeInactive: true,
  countryId: 0,
  stateId: 0,
  facultyId: 0,
  category: "",
  search: "",
};

export { initialCatalogAdminItemState, initialCatalogPagination };
export type { CatalogAdminItem, CatalogPagination, CatalogResource };
