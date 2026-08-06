import type { UserProfile } from '@/features/profile/models/user-profile';

const MISSING_VALUE = 'Não informado';

export type ProfilePresentation = {
  avatarUrl?: string;
  birthDate: string;
  cpf: string;
  email: string;
  id: string;
  initials: string;
  name: string;
  phone: string;
};

export function formatCpf(value?: string) {
  if (!value) return MISSING_VALUE;
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 11) return value;

  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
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

export function formatBirthDate(value?: string) {
  if (!value) return MISSING_VALUE;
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
    email: profile.email,
    id: profile.id,
    initials: getInitials(profile.name),
    name: profile.name,
    phone: formatPhone(profile.phone),
  };
}
