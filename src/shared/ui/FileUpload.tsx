import React, { useCallback } from 'react';
import { Upload, File, X } from 'lucide-react';

interface FileUploadProps {
  onFilesChange: (files: File[]) => void;
  acceptedTypes?: string[];
  maxFiles?: number;
  maxSizePerFile?: number; // in bytes
  className?: string;
  disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onFilesChange,
  acceptedTypes = ['*/*'],
  maxFiles = 10,
  maxSizePerFile = 10 * 1024 * 1024, // 10MB
  className = '',
  disabled = false
}) => {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    if (disabled) return;
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  }, [disabled]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    const files = Array.from(e.target.files || []);
    handleFiles(files);
  }, [disabled]);

  const handleFiles = useCallback((files: File[]) => {
    // Validate files
    const validFiles: File[] = [];
    const errors: string[] = [];

    files.forEach((file) => {
      // Check file size
      if (file.size > maxSizePerFile) {
        errors.push(`${file.name} is too large (max ${Math.round(maxSizePerFile / 1024 / 1024)}MB)`);
        return;
      }

      // Check file type
      if (acceptedTypes.length > 0 && acceptedTypes[0] !== '*/*') {
        const isAccepted = acceptedTypes.some(type => {
          if (type.endsWith('/*')) {
            return file.type.startsWith(type.slice(0, -1));
          }
          return file.type === type;
        });

        if (!isAccepted) {
          errors.push(`${file.name} is not an accepted file type`);
          return;
        }
      }

      validFiles.push(file);
    });

    // Check max files limit
    if (validFiles.length > maxFiles) {
      errors.push(`Maximum ${maxFiles} files allowed`);
      validFiles.splice(maxFiles);
    }

    if (errors.length > 0) {
      console.warn('File upload errors:', errors);
      // TODO: Show error toast
    }

    if (validFiles.length > 0) {
      onFilesChange(validFiles);
    }
  }, [acceptedTypes, maxFiles, maxSizePerFile, onFilesChange]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const acceptedTypesString = acceptedTypes.join(', ');

  return (
    <div
      className={`border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <input
        type="file"
        multiple
        accept={acceptedTypesString}
        onChange={handleFileInput}
        disabled={disabled}
        className="hidden"
        id="file-upload"
      />
      
      <label htmlFor="file-upload" className="cursor-pointer">
        <div className="space-y-2">
          <Upload className="w-8 h-8 text-gray-400 mx-auto" />
          <div>
            <p className="text-sm text-gray-600">
              <span className="font-medium text-blue-600 hover:text-blue-500">
                Click to upload
              </span>
              {' '}or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              {acceptedTypesString} (max {Math.round(maxSizePerFile / 1024 / 1024)}MB per file)
            </p>
            {maxFiles > 1 && (
              <p className="text-xs text-gray-500">
                Up to {maxFiles} files
              </p>
            )}
          </div>
        </div>
      </label>
    </div>
  );
};

