const mapperUser = (data: Record<string, unknown>): User => {
  return {
    id: getNumber(data.id),
    firstName: getString(data.first_name),
    lastName: getString(data.last_name),
    email: getString(data.email),
    avatarURL: getString(data.avatar_url),
  };
};

const userToJson = (user: Partial<User>): Record<string, unknown> => {
  const payload: Record<string, unknown> = {};

  if (user.firstName?.trim()) {
    payload.first_name = user.firstName.trim();
  }
  if (user.lastName?.trim()) {
    payload.last_name = user.lastName.trim();
  }

  return payload;
};

export { mapperUser, userToJson };
