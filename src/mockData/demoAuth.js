const PERSONA_KEY = 'demoPersona';

export const PERSONAS = {
  'projects-admin': {
    id: 'projects-admin', label: 'IT Projects · Admin',
    name: 'Jordan Rivera', uname: 'jrivera', emp_id: 'EMP-1001', email: 'jordan.rivera@example.com',
    dept_slug: 'it-projects-development', department: 'IT Projects', role: 'admin', dept_status: 1,
  },
  'it-admin': {
    id: 'it-admin', label: 'IT Support · Admin',
    name: 'Morgan Lee', uname: 'mlee', emp_id: 'EMP-1007', email: 'morgan.lee@example.com',
    dept_slug: 'it-department', department: 'IT Support', role: 'admin', dept_status: 0,
  },
  'projects-staff': {
    id: 'projects-staff', label: 'IT Projects · Staff',
    name: 'Priya Nair', uname: 'pnair', emp_id: 'EMP-1042', email: 'priya.nair@example.com',
    dept_slug: 'it-projects-development', department: 'IT Projects', role: 'staff', dept_status: 1,
  },
  'bi-admin': {
    id: 'bi-admin', label: 'Business Intelligence · Admin',
    name: 'Grace Lim', uname: 'glim', emp_id: 'EMP-1063', email: 'grace.lim@example.com',
    dept_slug: 'business-intelligence', department: 'Business Intelligence', role: 'admin', dept_status: 2,
  },
};

export const DEFAULT_PERSONA = 'projects-admin';

export function getPersonaId() {
  try {
    const id = localStorage.getItem(PERSONA_KEY);
    return PERSONAS[id] ? id : DEFAULT_PERSONA;
  } catch {
    return DEFAULT_PERSONA;
  }
}

export function setPersona(id) {
  try { localStorage.setItem(PERSONA_KEY, id); } catch { }
  window.location.reload();
}

export function getDemoUser() {
  const p = PERSONAS[getPersonaId()];
  return { ...p, fullname: p.name, img: '', access_token: 'demo-token' };
}
