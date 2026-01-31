export interface ValidationError {
  field: string;
  message: string;
}

export interface ProfileValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export const validateProfileForm = (data: {
  fullName?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  address?: string;
  position?: string;
  bio?: string;
  facebook?: string;
  linkedin?: string;
  twitter?: string;
}): ProfileValidationResult => {
  const errors: ValidationError[] = [];

  // Validate full name
  if (!data.fullName || data.fullName.trim().length === 0) {
    errors.push({ field: 'fullName', message: 'Full name cannot be empty' });
  } else if (data.fullName.trim().length < 2) {
    errors.push({ field: 'fullName', message: 'Full name must have at least 2 characters' });
  } else if (data.fullName.trim().length > 100) {
    errors.push({ field: 'fullName', message: 'Full name cannot exceed 100 characters' });
  }

  // Validate phone number
  if (data.phoneNumber && data.phoneNumber.trim().length > 0) {
    const phoneRegex = /^[+]?[0-9\s\-()]{8,15}$/;
    if (!phoneRegex.test(data.phoneNumber.trim())) {
      errors.push({ field: 'phoneNumber', message: 'Invalid phone number' });
    }
  }

  // Validate date of birth
  if (data.dateOfBirth && data.dateOfBirth.trim().length > 0) {
    const birthDate = new Date(data.dateOfBirth);
    const today = new Date();
    const minAge = new Date();
    minAge.setFullYear(today.getFullYear() - 100);
    const maxAge = new Date();
    maxAge.setFullYear(today.getFullYear() - 16);

    if (isNaN(birthDate.getTime())) {
      errors.push({ field: 'dateOfBirth', message: 'Invalid date of birth' });
    } else if (birthDate > today) {
      errors.push({ field: 'dateOfBirth', message: 'Birth date cannot be in the future' });
    } else if (birthDate < minAge) {
      errors.push({ field: 'dateOfBirth', message: 'Invalid date of birth' });
    } else if (birthDate > maxAge) {
      errors.push({ field: 'dateOfBirth', message: 'You must be at least 16 years old' });
    }
  }

  // Validate address
  if (data.address && data.address.trim().length > 500) {
    errors.push({ field: 'address', message: 'Address cannot exceed 500 characters' });
  }

  // Validate position
  if (data.position && data.position.trim().length > 100) {
    errors.push({ field: 'position', message: 'Position cannot exceed 100 characters' });
  }

  // Validate bio
  if (data.bio && data.bio.trim().length > 1000) {
    errors.push({ field: 'bio', message: 'Introduction cannot exceed 1000 characters' });
  }

  // Validate social media URLs
  const urlRegex = /^https?:\/\/.+\..+/i;
  
  if (data.facebook && data.facebook.trim().length > 0 && !urlRegex.test(data.facebook.trim())) {
    errors.push({ field: 'facebook', message: 'Invalid Facebook URL' });
  }

  if (data.linkedin && data.linkedin.trim().length > 0 && !urlRegex.test(data.linkedin.trim())) {
    errors.push({ field: 'linkedin', message: 'Invalid LinkedIn URL' });
  }

  if (data.twitter && data.twitter.trim().length > 0 && !urlRegex.test(data.twitter.trim())) {
    errors.push({ field: 'twitter', message: 'Invalid Twitter URL' });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const getFieldError = (errors: ValidationError[], fieldName: string): string | null => {
  const error = errors.find(e => e.field === fieldName);
  return error ? error.message : null;
};

export const isValidPhoneNumber = (phoneNumber: string): boolean => {
  // Vietnamese phone number pattern - simplified
  const phoneRegex = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;
  return phoneRegex.test(phoneNumber);
}; 