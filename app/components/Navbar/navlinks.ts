import { Role } from "@/services/auth";

export interface NavLink {
  name: string;
  path: string;
  roles: Role[];
}

export const NAV_LINKS: NavLink[] = [
  {
    name: "Dashboard",
    path: "/",
    roles: ["superadmin", "admin"],
  },
  {
    name: "Signals",
    path: "/signal",
    roles: ["superadmin", "admin"],
  },
  {
    name: "Markets",
    path: "/market",
    roles: ["superadmin", "admin"],
  },
  {
    name: "Information",
    path: "/information",
    roles: ["superadmin", "admin"],
  },
  {
    name: "Users & Roles",
    path: "/users",
    roles: ["superadmin"],
  },
  {
    name: "Admin Logs",
    path: "/logs",
    roles: ["superadmin"],
  },
  {
    name: "User Portal",
    path: "/portal",
    roles: ["superadmin", "admin", "user"],
  },
];
