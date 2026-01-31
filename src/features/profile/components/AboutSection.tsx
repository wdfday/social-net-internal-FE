import React, { useState, useEffect } from 'react';
import { Edit, Save, Facebook, Linkedin, Twitter } from 'lucide-react';
import type { UserResponse, UserUpdateRequest } from '../../users';
import type { UserRoleResponse } from '../../users';
import { validateProfileForm, getFieldError, type ValidationError } from '../../../shared';
import { formatDate } from '../../../shared';

interface AboutSectionProps {
  user: UserResponse;
  userRoles: UserRoleResponse[];
  isOwnProfile: boolean;
  onUpdate: (formData: UserUpdateRequest) => Promise<void>;
  onError?: (error: string) => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  user,
  userRoles,
  isOwnProfile,
  onUpdate,
  onError
}) => {
  // Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<UserUpdateRequest>({});
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Update form data when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName,
        phoneNumber: user.phoneNumber || '',
        address: user.address || '',
        dateOfBirth: user.dateOfBirth || '',
        gender: user.gender || 'OTHER',
        bio: user.bio || '',
        facebook: user.facebook || '',
        linkedin: user.linkedin || '',
        twitter: user.twitter || '',
      } as any);
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!isOwnProfile) return;

    // Validate form data
    const validation = validateProfileForm(formData);
    setValidationErrors(validation.errors);

    if (!validation.isValid) {
      return;
    }

    setIsSaving(true);
    try {
      await onUpdate(formData);
      setValidationErrors([]);
      setIsEditing(false);
      setShowSuccessMessage(true);
      // Hide success message after 3 seconds
      setTimeout(() => setShowSuccessMessage(false), 3000);
    } catch (error) {
      console.error('Failed to save profile:', error);
      onError?.(error instanceof Error ? error.message : 'Unable to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        fullName: user.fullName,
        phoneNumber: user.phoneNumber || '',
        address: user.address || '',
        dateOfBirth: user.dateOfBirth || '',
        gender: user.gender || 'OTHER',
        bio: user.bio || '',
        facebook: user.facebook || '',
        linkedin: user.linkedin || '',
        twitter: user.twitter || '',
      } as any);
    }
    setValidationErrors([]);
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-12">
      <div className="flex items-center justify-between mb-10">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Detailed Information
        </h3>
        {isOwnProfile && (
          <button
            onClick={isEditing ? handleSave : () => setIsEditing(true)}
            disabled={isSaving}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl transition-all duration-200 font-medium text-sm ${isEditing
              ? 'bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600 shadow-md hover:shadow-lg'
              : 'bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
              } disabled:opacity-50`}
          >
            {isEditing ? (
              <>
                {isSaving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isSaving ? 'Saving...' : 'Save changes'}</span>
              </>
            ) : (
              <>
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </>
            )}
          </button>
        )}
      </div>

      {showSuccessMessage && (
        <div className="mb-6 p-4 bg-green-100 dark:bg-green-900 border border-green-400 dark:border-green-600 text-green-700 dark:text-green-300 rounded-xl">
          Profile updated successfully!
        </div>
      )}

      {isEditing ? (
        // Edit mode
        <div className="space-y-10">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
              Personal Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={(formData as any).fullName || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100"
                  placeholder="Enter full name"
                />
                {getFieldError(validationErrors, 'fullName') && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{getFieldError(validationErrors, 'fullName')}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100"
                  placeholder="Enter phone number"
                />
                {getFieldError(validationErrors, 'phoneNumber') && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{getFieldError(validationErrors, 'phoneNumber')}</p>
                )}
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={(formData as any).dateOfBirth || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100"
                />
                {getFieldError(validationErrors, 'dateOfBirth') && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{getFieldError(validationErrors, 'dateOfBirth')}</p>
                )}
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gender</label>
                <select
                  name="gender"
                  value={(formData as any).gender || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              {/* Address */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100"
                  placeholder="Enter address"
                />
                {getFieldError(validationErrors, 'address') && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{getFieldError(validationErrors, 'address')}</p>
                )}
              </div>

              {/* Bio */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio || ''}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100 resize-none"
                  placeholder="Write a few lines to introduce yourself..."
                />
                {getFieldError(validationErrors, 'bio') && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{getFieldError(validationErrors, 'bio')}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
              Social Links
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Facebook */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <div className="flex items-center space-x-2">
                    <Facebook className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Facebook</span>
                  </div>
                </label>
                <input
                  type="url"
                  name="facebook"
                  value={formData.facebook || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100"
                  placeholder="https://facebook.com/username"
                />
              </div>

              {/* LinkedIn */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <div className="flex items-center space-x-2">
                    <Linkedin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>LinkedIn</span>
                  </div>
                </label>
                <input
                  type="url"
                  name="linkedin"
                  value={formData.linkedin || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>

              {/* Twitter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <div className="flex items-center space-x-2">
                    <Twitter className="w-4 h-4 text-blue-400" />
                    <span>Twitter</span>
                  </div>
                </label>
                <input
                  type="url"
                  name="twitter"
                  value={formData.twitter || ''}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-blue-500 dark:focus:border-blue-400 transition-all bg-gray-50 dark:bg-gray-700 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-gray-100"
                  placeholder="https://twitter.com/username"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleCancel}
              className="px-6 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-medium"
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-blue-600 dark:bg-blue-500 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors flex items-center space-x-2 disabled:opacity-50 font-medium shadow-sm hover:shadow-md"
            >
              {isSaving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Information</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        // View mode
        <div className="space-y-12">
          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
              Personal Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              <div>
                <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Full Name</span>
                <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">{user.fullName}</p>
              </div>
              <div>
                <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Email</span>
                <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">{user.email}</p>
              </div>
              <div>
                <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Phone Number</span>
                <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">{user.phoneNumber || 'Not updated'}</p>
              </div>
              <div>
                <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Date of Birth</span>
                <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">{formatDate(user.dateOfBirth || '')}</p>
              </div>
              <div>
                <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Gender</span>
                <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">
                  {user.gender === 'MALE' ? 'Male' :
                    user.gender === 'FEMALE' ? 'Female' :
                      user.gender === 'OTHER' ? 'Other' : 'Not updated'}
                </p>
              </div>
              <div>
                <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Join Date</span>
                <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">{formatDate(user.joinDate || user.createdAt)}</p>
              </div>
              {user.address && (
                <div className="md:col-span-2">
                  <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Address</span>
                  <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">{user.address}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
              Work Information
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              <div>
                <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Position</span>
                <p className="font-medium text-gray-900 dark:text-gray-100 text-lg">{user.position || 'Not updated'}</p>
              </div>
              {isOwnProfile && userRoles.length > 0 && (
                <div>
                  <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Permissions</span>
                  <div className="mt-2 space-y-1">
                    {userRoles.slice(0, 2).map((userRole) => (
                      <span key={userRole.id} className="inline-block bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 text-sm font-medium px-3 py-1 rounded-lg mr-2 border border-blue-100 dark:border-blue-800">
                        {userRole.role.name}
                      </span>
                    ))}
                    {userRoles.length > 2 && (
                      <span className="text-sm text-gray-500 dark:text-gray-400">+{userRoles.length - 2} more</span>
                    )}
                  </div>
                </div>
              )}
              {user.bio && (
                <div className="md:col-span-2">
                  <span className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Bio</span>
                  <p className="font-medium text-gray-900 dark:text-gray-100 text-lg whitespace-pre-wrap leading-relaxed">{user.bio}</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6 pb-3 border-b border-gray-200 dark:border-gray-700">
              Social Media
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {user.facebook && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center space-x-2 mb-2">
                    <Facebook className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Facebook</span>
                  </span>
                  <a
                    href={user.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors break-all text-lg"
                  >
                    {user.facebook}
                  </a>
                </div>
              )}
              {user.linkedin && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center space-x-2 mb-2">
                    <Linkedin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>LinkedIn</span>
                  </span>
                  <a
                    href={user.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors break-all text-lg"
                  >
                    {user.linkedin}
                  </a>
                </div>
              )}
              {user.twitter && (
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center space-x-2 mb-2">
                    <Twitter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Twitter</span>
                  </span>
                  <a
                    href={user.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors break-all text-lg"
                  >
                    {user.twitter}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 