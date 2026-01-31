import React, { useState } from 'react';
import { authService } from '../../auth';
import type { ChangePasswordRequest } from '../../auth';
import {X} from 'lucide-react';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState<ChangePasswordRequest>({
    oldPassword: '',
    newPassword: ''
  });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'confirmPassword') {
      setConfirmPassword(value);
    } else {
      setPasswordData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error when user starts typing
    setPasswordErrors(prev => ({
      ...prev,
      [name]: ''
    }));
  };

  const validatePassword = (): boolean => {
    const errors = {
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    };

    if (!passwordData.oldPassword.trim())
      errors.oldPassword = 'Please enter your current password';

    if (!passwordData.newPassword.trim())
      errors.newPassword = 'Please enter a new password';
    else if (passwordData.newPassword.length < 6)
      errors.newPassword = 'New password must have at least 6 characters';
    else if (passwordData.newPassword === passwordData.oldPassword)
      errors.newPassword = 'New password must be different from the current password';

    if (!confirmPassword)
      errors.confirmPassword = 'Please confirm the new password';
    else if (confirmPassword !== passwordData.newPassword)
      errors.confirmPassword = 'Confirmation password does not match';

    setPasswordErrors(errors);
    return !errors.oldPassword && !errors.newPassword && !errors.confirmPassword;
  };

  const handleChangePassword = async () => {
    if (!validatePassword()) return;

    setIsChangingPassword(true);
    try {
      await authService.changePassword(passwordData);
      alert('Password changed successfully!');
      handleCancelChangePassword();
      onSuccess();
    } catch (error: any) {
      console.error('Failed to change password:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unable to change password. Please try again!';
      alert(errorMessage);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleCancelChangePassword = () => {
    setPasswordData({
      oldPassword: '',
      newPassword: ''
    });
    setConfirmPassword('');
    setPasswordErrors({
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-gradient-to-br from-white via-gray-50 to-white dark:from-gray-800 dark:via-gray-850 dark:to-gray-800 rounded-3xl p-0 max-w-md w-full mx-4 shadow-2xl border border-gray-200 dark:border-gray-700 animate-in zoom-in-95 duration-300 overflow-hidden">
        {/* Decorative gradient bar */}
        <div className="h-1.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500" />
        
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent">
              Change password
            </h3>
            <button
              onClick={handleCancelChangePassword}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-xl hover:scale-110 active:scale-95"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                🔒 Mật khẩu hiện tại
              </label>
              <input
                type="password"
                name="oldPassword"
                value={passwordData.oldPassword}
                onChange={handlePasswordInputChange}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white transition-all duration-200 ${
                  passwordErrors.oldPassword 
                    ? 'border-red-500 dark:border-red-500 focus:border-red-500' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 focus:border-blue-500'
                }`}
                placeholder="Enter current password"
              />
              {passwordErrors.oldPassword && (
                <p className="text-red-500 dark:text-red-400 text-sm mt-2 font-medium flex items-center gap-1">
                  <span>⚠️</span>
                  <span>{passwordErrors.oldPassword}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                🔑 Mật khẩu mới
              </label>
              <input
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordInputChange}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white transition-all duration-200 ${
                  passwordErrors.newPassword 
                    ? 'border-red-500 dark:border-red-500 focus:border-red-500' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 focus:border-blue-500'
                }`}
                placeholder="Enter new password"
              />
              {passwordErrors.newPassword && (
                <p className="text-red-500 dark:text-red-400 text-sm mt-2 font-medium flex items-center gap-1">
                  <span>⚠️</span>
                  <span>{passwordErrors.newPassword}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                ✅ Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={handlePasswordInputChange}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white transition-all duration-200 ${
                  passwordErrors.confirmPassword 
                    ? 'border-red-500 dark:border-red-500 focus:border-red-500' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 focus:border-blue-500'
                }`}
                placeholder="Re-enter new password"
              />
              {passwordErrors.confirmPassword && (
                <p className="text-red-500 dark:text-red-400 text-sm mt-2 font-medium flex items-center gap-1">
                  <span>⚠️</span>
                  <span>{passwordErrors.confirmPassword}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-3 mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleCancelChangePassword}
              className="px-5 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 font-semibold hover:scale-105 active:scale-95"
              disabled={isChangingPassword}
            >
              Hủy
            </button>
            <button
              onClick={handleChangePassword}
              disabled={isChangingPassword}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
            >
              {isChangingPassword && (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              )}
              <span>{isChangingPassword ? 'Processing...' : 'Change password'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}; 