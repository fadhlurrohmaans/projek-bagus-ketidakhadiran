export enum UserRole {
  ADMIN = 'admin',
  PETUGAS = 'petugas'
}

export interface User {
  id: string;
  username: string;
  password?: string; // Only used for verification, usually shouldn't store plain text but following demo logic
  role: UserRole;
  createdAt: number;
}

export interface SchoolClass {
  id: string;
  name: string;
}

export interface DismissalRecord {
  id: string;
  studentName: string;
  className: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  reason: string;
  officerName: string;
  timestamp: number;
}

export interface AppConfig {
  schoolName: string;
  appTitle: string;
}

export type ViewState = 'loading' | 'setup' | 'login' | 'dashboard';