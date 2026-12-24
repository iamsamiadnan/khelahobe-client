import { capitalize } from "./format";

// The API has no endpoint that lists roles
export const roles = ["player", "owner", "admin"];

export const roleOption = (role: string) => ({ value: role, label: capitalize(role) });

// A user may hold a role added in the database, which must stay selectable
export const roleOptionsFor = (current?: string) =>
  (!current || roles.includes(current) ? roles : [...roles, current]).map(roleOption);

// The roles people may pick for themselves
export const signUpRoles = [
  { value: "player", label: "Book turfs" },
  { value: "owner", label: "List my turf" },
];
