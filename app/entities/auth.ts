interface Auth {
  id: number;
  roleId: number;
  statusUserId: number;
  email: string;
  twoFactorEnabled: boolean;
  firstSession: boolean;
  fullProfile: boolean;
  emailConfirmed: boolean;
  agreed: boolean;
  active: boolean;
  isDemo: boolean;
  token: string;
  createdAt: string;
  updatedAt: string;
}

interface TotpSetup {
  secret: string;
  uri: string;
}

const initialAuthState: Auth = {
  id: 0,
  roleId: 0,
  statusUserId: 0,
  email: "",
  twoFactorEnabled: false,
  firstSession: false,
  fullProfile: false,
  emailConfirmed: false,
  agreed: false,
  active: true,
  isDemo: false,
  token: "",
  createdAt: "",
  updatedAt: "",
};

const initialTotpSetup: TotpSetup = {
  secret: "",
  uri: "",
};

export { initialAuthState, initialTotpSetup };
export type { Auth, TotpSetup };
