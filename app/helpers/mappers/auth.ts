const authMapper = (data: Record<string, unknown>): Auth => {
  return {
    id: getNumber(data.id),
    roleId: getNumber(data.role_id),
    statusUserId: getNumber(data.status_user_id),
    email: getString(data.email),
    twoFactorEnabled: getBoolean(data.two_factor_enabled),
    firstSession: getBoolean(data.first_session),
    fullProfile: getBoolean(data.full_profile, true),
    emailConfirmed: getBoolean(data.email_confirmed),
    agreed: getBoolean(data.agreed),
    active: getBoolean(data.active, true),
    isDemo: getBoolean(data.is_demo, false),
    token: getString(data.token),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const authToJson = (auth: Partial<Auth>) => ({
  id: auth.id,
  role_id: auth.roleId,
  status_user_id: auth.statusUserId,
  email: auth.email,
  two_factor_enabled: auth.twoFactorEnabled,
  first_session: auth.firstSession,
  full_profile: auth.fullProfile,
  email_confirmed: auth.emailConfirmed,
  agreed: auth.agreed,
  active: auth.active,
  token: auth.token,
});

export { authMapper, authToJson };
