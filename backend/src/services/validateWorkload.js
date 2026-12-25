function isFiniteNonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function parseOptionalBoolean(value, fieldName) {
  if (value === undefined) {
    return { ok: true, value: false };
  }
  if (typeof value !== 'boolean') {
    return { ok: false, error: `${fieldName} must be a boolean.` };
  }
  return { ok: true, value };
}

export function validateWorkloadInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const { users, traffic, storageGB, dataOutGB } = body;

  if (typeof users !== 'number' || !Number.isInteger(users) || users < 1) {
    return { ok: false, error: 'users must be an integer >= 1.' };
  }

  if (
    !Array.isArray(traffic) ||
    traffic.length !== 24 ||
    !traffic.every(isFiniteNonNegativeNumber)
  ) {
    return {
      ok: false,
      error: 'traffic must be an array of exactly 24 numbers >= 0.',
    };
  }

  if (!isFiniteNonNegativeNumber(storageGB)) {
    return { ok: false, error: 'storageGB must be a number >= 0.' };
  }

  if (!isFiniteNonNegativeNumber(dataOutGB)) {
    return { ok: false, error: 'dataOutGB must be a number >= 0.' };
  }

  const osControlCheck = parseOptionalBoolean(body.osControl, 'osControl');
  if (!osControlCheck.ok) {
    return { ok: false, error: osControlCheck.error };
  }

  const dataOnCampusCheck = parseOptionalBoolean(body.dataOnCampus, 'dataOnCampus');
  if (!dataOnCampusCheck.ok) {
    return { ok: false, error: dataOnCampusCheck.error };
  }

  const sharedCheck = parseOptionalBoolean(
    body.sharedWithColleges,
    'sharedWithColleges'
  );
  if (!sharedCheck.ok) {
    return { ok: false, error: sharedCheck.error };
  }

  return {
    ok: true,
    input: {
      users,
      traffic,
      storageGB,
      dataOutGB,
      osControl: osControlCheck.value,
      dataOnCampus: dataOnCampusCheck.value,
      sharedWithColleges: sharedCheck.value,
    },
  };
}
