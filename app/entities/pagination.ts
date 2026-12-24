interface Pagination {
  total: number;
  totalPages: number;
  page: number;
  pageSize: number;
  state?: number;
}

const initialPaginationState: Pagination = {
  total: 0,
  totalPages: 1,
  page: 1,
  pageSize: 10,
  state: undefined,
};

export { initialPaginationState };
export type { Pagination };
