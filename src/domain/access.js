export const roles = { student: 'Student', manager: 'Manager', admin: 'Administrator' };
const permissions = {
  study: ['student'],
  results: ['student', 'manager', 'admin'],
  review: ['manager', 'admin'],
  publish: ['admin'],
};

export function can(role, action) {
  return Object.hasOwn(permissions, action) && permissions[action].includes(role);
}
