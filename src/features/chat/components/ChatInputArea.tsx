import React, { useRef, useEffect } from 'react';
import { Send, Paperclip, X } from 'lucide-react';
import { ReplyPreview } from './ReplyPreview';
import type { MessageResponse } from '../types';

interface ChatInputAreaProps {
    value: string;
    onChange: (value: string) => void;
    onSend: () => void;
    replyTo: MessageResponse | null;
    onCancelReply: () => void;
    placeholder: string;
    disabled: boolean;
    isSending: boolean;
    selectedFiles: File[];
    onFilesChange: (files: File[]) => void;
}

export const ChatInputArea: React.FC<ChatInputAreaProps> = ({
    value,
    onChange,
    onSend,
    replyTo,
    onCancelReply,
    placeholder,
    disabled,
    isSending,
    selectedFiles,
    onFilesChange
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea when value changes
    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = '44px'; // Reset to min height
            const newHeight = Math.min(textarea.scrollHeight, 120);
            textarea.style.height = `${newHeight}px`;
        }
    }, [value]);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        onChange(e.target.value);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSend();
        }
    };

    const handleFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const filesArray = Array.from(e.target.files);
            onFilesChange([...selectedFiles, ...filesArray]);
        }
        // Reset input to allow selecting the same file again
        e.target.value = '';
    };

    const removeFile = (index: number) => {
        onFilesChange(selectedFiles.filter((_, i) => i !== index));
    };

    return (
        <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-colors duration-200">
            {/* Reply Preview */}
            {replyTo && (
                <div className="px-4 pt-3 border-b border-gray-100 dark:border-gray-700/50">
                    <ReplyPreview
                        message={replyTo}
                        onCancel={onCancelReply}
                    />
                </div>
            )}

            {/* File Previews */}
            {selectedFiles.length > 0 && (
                <div className="px-4 pt-3 pb-2">
                    <div className="flex flex-wrap gap-2">
                        {selectedFiles.map((file, index) => (
                            <div
                                key={index}
                                className="relative group flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                            >
                                <Paperclip className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                                <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[150px]">
                                    {file.name}
                                </span>
                                <button
                                    onClick={() => removeFile(index)}
                                    className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                >
                                    <X className="w-3 h-3 text-gray-500 dark:text-gray-400" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Input Area */}
            <div className="p-3 sm:p-4">
                <div className="flex items-end gap-2">
                    {/* File Attachment Button */}
                    <button
                        type="button"
                        onClick={handleFileClick}
                        disabled={disabled || isSending}
                        className="flex-shrink-0 h-11 w-11 flex items-center justify-center rounded-lg border border-transparent text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Attach file"
                    >
                        <Paperclip className="w-5 h-5" />
                    </button>

                    {/* Hidden File Input */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                    />

                    {/* Text Input */}
                    <div className="flex-1">
                        <textarea
                            ref={textareaRef}
                            value={value}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                            placeholder={placeholder}
                            disabled={disabled || isSending}
                            rows={1}
                            className="w-full min-h-[44px] max-h-[120px] resize-none rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 px-4 py-2.5 text-sm leading-[22px] text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white dark:focus:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                        />
                    </div>

                    {/* Send Button */}
                    <button
                        type="button"
                        onClick={onSend}
                        disabled={disabled || isSending || (!value.trim() && selectedFiles.length === 0)}
                        className="flex-shrink-0 h-11 flex items-center justify-center gap-2 px-4 rounded-lg border border-transparent bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-medium text-sm shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                    >
                        {isSending ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span className="hidden sm:inline">Sending</span>
                            </>
                        ) : (
                            <>
                                <Send className="w-4 h-4" />
                                <span className="hidden sm:inline">Send</span>
                            </>
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
};
