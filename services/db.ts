import { User, SchoolClass, DismissalRecord, UserRole } from '../types';

const STORAGE_KEYS = {
  USERS: 'cpc_users',
  CLASSES: 'cpc_classes',
  RECORDS: 'cpc_records',
  CONFIG: 'cpc_config'
};

// Helper to delay for realism
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const db = {
  // Users
  getUsers: (): User[] => {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },
  
  saveUser: async (user: User): Promise<void> => {
    await delay(300);
    const users = db.getUsers();
    if (users.some(u => u.username.toLowerCase() === user.username.toLowerCase())) {
      throw new Error('Username sudah digunakan');
    }
    users.push(user);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  deleteUser: async (id: string): Promise<void> => {
    await delay(300);
    const users = db.getUsers().filter(u => u.id !== id);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  hasAdmin: (): boolean => {
    const users = db.getUsers();
    return users.some(u => u.role === UserRole.ADMIN);
  },

  // Classes
  getClasses: (): SchoolClass[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CLASSES);
    return data ? JSON.parse(data) : [];
  },

  saveClass: async (schoolClass: SchoolClass): Promise<void> => {
    await delay(200);
    const classes = db.getClasses();
    if (classes.some(c => c.name.toLowerCase() === schoolClass.name.toLowerCase())) {
      throw new Error('Kelas sudah ada');
    }
    classes.push(schoolClass);
    // Sort automatically
    classes.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
  },

  deleteClass: async (id: string): Promise<void> => {
    await delay(200);
    const classes = db.getClasses().filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CLASSES, JSON.stringify(classes));
  },

  // Records
  getRecords: (): DismissalRecord[] => {
    const data = localStorage.getItem(STORAGE_KEYS.RECORDS);
    return data ? JSON.parse(data) : [];
  },

  saveRecord: async (record: DismissalRecord): Promise<void> => {
    await delay(400);
    const records = db.getRecords();
    records.push(record);
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
  },

  deleteRecord: async (id: string): Promise<void> => {
    await delay(200);
    const records = db.getRecords().filter(r => r.id !== id);
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
  }
};