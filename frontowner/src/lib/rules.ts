export type Rule = (value: string, values: Record<string, string>) => string | undefined

export const required = (message: string): Rule => (value) => (value.trim() ? undefined : message)

export const email: Rule = (value) => {
  if (!value.trim()) return 'Enter an email address.'
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : 'Enter a full email address, such as name@school.com.'
}

export const phone: Rule = (value) => {
  if (!value.trim()) return 'Enter a phone number.'
  const digits = value.replace(/\D/g, '').length
  return /^\+?[\d\s()-]+$/.test(value.trim()) && digits >= 9 && digits <= 15
    ? undefined
    : 'Enter a phone number with 9 to 15 digits, such as +251 900 000 000.'
}

export const schoolRules = {
  name: required('Enter the school name.'),
  type: required('Choose a school type.'),
  city: required('Enter the city.'),
  address: required('Enter the address.'),
  phone,
  email,
}

export const firstAdminRules = {
  adminName: required("Enter the admin's full name."),
  adminEmail: email,
  adminPhone: phone,
}
