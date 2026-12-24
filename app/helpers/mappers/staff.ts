const mapperStaffProfile = (data: Record<string, unknown>): StaffProfile => {
  const mapRel = (value: unknown): BaseEntity => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return mapperGeneric(value as Record<string, unknown>);
    }
    return { id: 0, name: "" };
  };

  const parsedId = getNullableNumber(data.id);

  return {
    id: parsedId && parsedId > 0 ? parsedId : undefined,
    authId: getNumber(data.auth_id),
    email: getString(data.email),
    firstName: getString(data.first_name),
    lastName: getString(data.last_name),
    phone: getString(data.phone),
    avatarUrl: getString(data.avatar_url),
    role: mapRel(data.role),
    status: mapRel(data.status),
    position: mapRel(data.position),
    campus: mapRel(data.campus),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const staffProfileToJson = (
  profile: StaffProfile,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    first_name: profile.firstName.trim(),
    last_name: profile.lastName.trim(),
    phone: profile.phone.trim(),
  };

  if (profile.position.id > 0) {
    payload.position_id = profile.position.id;
  }

  payload.campus_id = profile.campus.id > 0 ? profile.campus.id : null;

  return payload;
};

export { mapperStaffProfile, staffProfileToJson };
