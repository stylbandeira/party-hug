import type { UserProfile } from '@/features/profile/models/user-profile';

const MISSING_VALUE = 'Não informado';

export type ProfilePresentation = {
  avatarUrl?: string;
  birthDate?: string;
  cpf: string;
  cnpj?: string;
  email: string;
  id: string;
  initials: string;
  name: string;
  phone: string;
  status?: string;
  userType?: string;
};

const USER_TYPE_LABELS = { admin: 'Administrador', company: 'Empresa', seller: 'Vendedor', client: 'Cliente' } as const;
const STATUS_LABELS = { active: 'Ativo', inactive: 'Inativo' } as const;

export function formatCpf(value?: string) {
  if (!value) return MISSING_VALUE;
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 11) return MISSING_VALUE;

  return `***.***.***-${digits.slice(-2)}`;
}

export function formatPhone(value?: string) {
  if (!value) return MISSING_VALUE;
  const digits = value.replace(/\D/g, '');
  const hasCountryCode = digits.startsWith('55') && [12, 13].includes(digits.length);
  const localDigits = hasCountryCode ? digits.slice(2) : digits;
  const countryPrefix = hasCountryCode ? '+55 ' : '';

  if (localDigits.length === 11) {
    return `${countryPrefix}(${localDigits.slice(0, 2)}) ${localDigits.slice(2, 7)}-${localDigits.slice(7)}`;
  }
  if (localDigits.length === 10) {
    return `${countryPrefix}(${localDigits.slice(0, 2)}) ${localDigits.slice(2, 6)}-${localDigits.slice(6)}`;
  }

  return value;
}

export function formatCnpj(value?: string) {
  if (!value) return undefined;
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 14) return MISSING_VALUE;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

export function formatBirthDate(value?: string) {
  if (!value) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;

  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function getInitials(name: string) {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return initials || '?';
}

export function createProfilePresentation(profile: UserProfile): ProfilePresentation {
  return {
    avatarUrl: profile.avatarUrl,
    birthDate: formatBirthDate(profile.birthDate),
    cpf: formatCpf(profile.cpf),
    ...(profile.cnpj ? { cnpj: formatCnpj(profile.cnpj) } : {}),
    email: profile.email,
    id: profile.id,
    initials: getInitials(profile.name),
    name: profile.name,
    phone: formatPhone(profile.phone),
    status: profile.status ? STATUS_LABELS[profile.status] : undefined,
    userType: profile.userType ? USER_TYPE_LABELS[profile.userType] : undefined,
  };
}
