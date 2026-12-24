interface StaffProfile {
  id?: number;
  authId: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  avatarUrl: string;
  role: BaseEntity;
  status: BaseEntity;
  position: BaseEntity;
  campus: BaseEntity;
  createdAt: string;
  updatedAt: string;
}

const initialStaffProfileState: StaffProfile = {
  id: undefined,
  authId: 0,
  email: "",
  firstName: "",
  lastName: "",
  phone: "",
  avatarUrl: "",
  role: { id: 0, name: "" },
  status: { id: 0, name: "" },
  position: { id: 0, name: "" },
  campus: { id: 0, name: "" },
  createdAt: "",
  updatedAt: "",
};

export { initialStaffProfileState };
export type { StaffProfile };
