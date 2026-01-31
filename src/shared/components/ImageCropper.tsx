import React, { useState, useRef, useCallback, useEffect } from 'react';
import { X } from 'lucide-react';

interface ImageCropperProps {
  imageFile: File;
  aspectRatio?: number; // width/height ratio
  outputWidth?: number;
  outputHeight?: number;
  onCropComplete: (croppedFile: File) => void;
  onCancel: () => void;
  cropType: 'avatar' | 'background';
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const ImageCropper: React.FC<ImageCropperProps> = ({
  imageFile,
  aspectRatio,
  outputWidth = 400,
  outputHeight = 400,
  onCropComplete,
  onCancel,
  cropType
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [cropArea, setCropArea] = useState<CropArea>({ x: 0, y: 0, width: 200, height: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageScale, setImageScale] = useState(1);
  const [imageOffset, setImageOffset] = useState({ x: 0, y: 0 });

  // Set default aspect ratio based on crop type
  const defaultAspectRatio = cropType === 'avatar' ? 1 : (16 / 9); // Avatar: square, Background: 16:9
  const finalAspectRatio = aspectRatio || defaultAspectRatio;

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setImage(img);
      initializeCropArea(img);
    };
    img.src = URL.createObjectURL(imageFile);

    return () => {
      URL.revokeObjectURL(img.src);
    };
  }, [imageFile]);

  const initializeCropArea = (img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Calculate initial scale to fit image in canvas
    const scaleX = canvasWidth / img.width;
    const scaleY = canvasHeight / img.height;
    const scale = Math.min(scaleX, scaleY) * 0.85; // 85% of available space

    setImageScale(scale);

    const scaledWidth = img.width * scale;
    const scaledHeight = img.height * scale;

    // Center the image
    const offsetX = (canvasWidth - scaledWidth) / 2;
    const offsetY = (canvasHeight - scaledHeight) / 2;
    setImageOffset({ x: offsetX, y: offsetY });

    // Initialize crop area in the center with better proportions
    const cropSize = Math.min(scaledWidth, scaledHeight) * 0.65;
    const cropWidth = cropType === 'avatar' ? cropSize : Math.min(scaledWidth * 0.85, cropSize * finalAspectRatio);
    const cropHeight = cropType === 'avatar' ? cropSize : cropWidth / finalAspectRatio;

    setCropArea({
      x: offsetX + (scaledWidth - cropWidth) / 2,
      y: offsetY + (scaledHeight - cropHeight) / 2,
      width: cropWidth,
      height: cropHeight
    });
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !image) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw image
    const scaledWidth = image.width * imageScale;
    const scaledHeight = image.height * imageScale;
    
    ctx.drawImage(
      image,
      imageOffset.x,
      imageOffset.y,
      scaledWidth,
      scaledHeight
    );

    // Draw overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clear crop area
    ctx.globalCompositeOperation = 'destination-out';
    if (cropType === 'avatar') {
      // Draw circular crop for avatar
      ctx.beginPath();
      ctx.arc(
        cropArea.x + cropArea.width / 2,
        cropArea.y + cropArea.height / 2,
        cropArea.width / 2,
        0,
        2 * Math.PI
      );
      ctx.fill();
    } else {
      // Draw rectangular crop for background
      ctx.fillRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height);
    }

    ctx.globalCompositeOperation = 'source-over';

    // Draw crop area border with gradient
    const gradient = ctx.createLinearGradient(cropArea.x, cropArea.y, cropArea.x + cropArea.width, cropArea.y + cropArea.height);
    gradient.addColorStop(0, '#3B82F6');
    gradient.addColorStop(0.5, '#06B6D4');
    gradient.addColorStop(1, '#3B82F6');
    
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(59, 130, 246, 0.5)';
    ctx.shadowBlur = 10;
    
    if (cropType === 'avatar') {
      ctx.beginPath();
      ctx.arc(
        cropArea.x + cropArea.width / 2,
        cropArea.y + cropArea.height / 2,
        cropArea.width / 2,
        0,
        2 * Math.PI
      );
      ctx.stroke();
      
      // Draw inner circle for better visibility
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(
        cropArea.x + cropArea.width / 2,
        cropArea.y + cropArea.height / 2,
        cropArea.width / 2 - 5,
        0,
        2 * Math.PI
      );
      ctx.stroke();
    } else {
      ctx.strokeRect(cropArea.x, cropArea.y, cropArea.width, cropArea.height);
      
      // Draw inner rectangle for better visibility
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.shadowBlur = 0;
      ctx.strokeRect(cropArea.x + 5, cropArea.y + 5, cropArea.width - 10, cropArea.height - 10);
    }

    // Reset shadow
    ctx.shadowBlur = 0;

    // Draw resize handles for background with gradient
    if (cropType === 'background') {
      const handleSize = 12;
      
      // Corner handles with gradient
      const handles = [
        { x: cropArea.x - handleSize/2, y: cropArea.y - handleSize/2 },
        { x: cropArea.x + cropArea.width - handleSize/2, y: cropArea.y - handleSize/2 },
        { x: cropArea.x - handleSize/2, y: cropArea.y + cropArea.height - handleSize/2 },
        { x: cropArea.x + cropArea.width - handleSize/2, y: cropArea.y + cropArea.height - handleSize/2 }
      ];

      handles.forEach(handle => {
        // Draw handle background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(handle.x, handle.y, handleSize, handleSize);
        
        // Draw handle border with gradient
        const handleGradient = ctx.createLinearGradient(handle.x, handle.y, handle.x + handleSize, handle.y + handleSize);
        handleGradient.addColorStop(0, '#3B82F6');
        handleGradient.addColorStop(1, '#06B6D4');
        ctx.strokeStyle = handleGradient;
        ctx.lineWidth = 2;
        ctx.strokeRect(handle.x, handle.y, handleSize, handleSize);
      });
    } else {
      // Draw center handle for avatar
      const handleSize = 12;
      const centerX = cropArea.x + cropArea.width / 2;
      const centerY = cropArea.y + cropArea.height / 2;
      
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(centerX, centerY, handleSize / 2, 0, 2 * Math.PI);
      ctx.fill();
      
      const handleGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, handleSize / 2);
      handleGradient.addColorStop(0, '#3B82F6');
      handleGradient.addColorStop(1, '#06B6D4');
      ctx.strokeStyle = handleGradient;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(centerX, centerY, handleSize / 2, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }, [image, imageScale, imageOffset, cropArea, cropType]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const isPointInCropArea = (x: number, y: number) => {
    if (cropType === 'avatar') {
      const centerX = cropArea.x + cropArea.width / 2;
      const centerY = cropArea.y + cropArea.height / 2;
      const radius = cropArea.width / 2;
      const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
      return distance <= radius;
    } else {
      return x >= cropArea.x && x <= cropArea.x + cropArea.width &&
             y >= cropArea.y && y <= cropArea.y + cropArea.height;
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking inside crop area
    if (isPointInCropArea(x, y)) {
      setIsDragging(true);
      setDragStart({ x: x - cropArea.x, y: y - cropArea.y });
    }
  };

  const constrainCropArea = (newX: number, newY: number, width: number, height: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: newX, y: newY };

    // Constrain to image bounds
    const scaledWidth = image!.width * imageScale;
    const scaledHeight = image!.height * imageScale;
    const imageLeft = imageOffset.x;
    const imageTop = imageOffset.y;
    const imageRight = imageLeft + scaledWidth;
    const imageBottom = imageTop + scaledHeight;

    const constrainedX = Math.max(imageLeft, Math.min(imageRight - width, newX));
    const constrainedY = Math.max(imageTop, Math.min(imageBottom - height, newY));

    return { x: constrainedX, y: constrainedY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newX = x - dragStart.x;
    const newY = y - dragStart.y;

    const constrained = constrainCropArea(newX, newY, cropArea.width, cropArea.height);

    setCropArea(prev => ({
      ...prev,
      x: constrained.x,
      y: constrained.y
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleSizeChange = (newSize: number) => {
    const newWidth = newSize;
    const newHeight = cropType === 'avatar' ? newSize : newSize / finalAspectRatio;
    
    // Center the new crop area
    const centerX = cropArea.x + cropArea.width / 2;
    const centerY = cropArea.y + cropArea.height / 2;
    
    const newX = centerX - newWidth / 2;
    const newY = centerY - newHeight / 2;
    
    const constrained = constrainCropArea(newX, newY, newWidth, newHeight);
    
    setCropArea({
      x: constrained.x,
      y: constrained.y,
      width: newWidth,
      height: newHeight
    });
  };

  const getMaxCropSize = () => {
    if (!image) return 400;
    const scaledWidth = image.width * imageScale;
    const scaledHeight = image.height * imageScale;
    return Math.min(scaledWidth, scaledHeight) * 0.9;
  };

  const handleCrop = async () => {
    if (!image) return;

    const cropCanvas = document.createElement('canvas');
    const cropCtx = cropCanvas.getContext('2d');
    if (!cropCtx) return;

    // Set output dimensions
    const finalWidth = cropType === 'avatar' ? outputWidth : outputWidth;
    const finalHeight = cropType === 'avatar' ? outputHeight : Math.round(outputWidth / finalAspectRatio);
    
    cropCanvas.width = finalWidth;
    cropCanvas.height = finalHeight;

    // Calculate source coordinates on original image
    const scaleRatio = 1 / imageScale;
    const sourceX = (cropArea.x - imageOffset.x) * scaleRatio;
    const sourceY = (cropArea.y - imageOffset.y) * scaleRatio;
    const sourceWidth = cropArea.width * scaleRatio;
    const sourceHeight = cropArea.height * scaleRatio;

    if (cropType === 'avatar') {
      // Create circular crop for avatar
      cropCtx.beginPath();
      cropCtx.arc(finalWidth / 2, finalHeight / 2, finalWidth / 2, 0, 2 * Math.PI);
      cropCtx.clip();
    }

    // Draw cropped image
    cropCtx.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      finalWidth,
      finalHeight
    );

    // Convert to blob and create file
    cropCanvas.toBlob((blob) => {
      if (blob) {
        const croppedFile = new File([blob], `cropped_${imageFile.name}`, {
          type: 'image/png',
          lastModified: Date.now()
        });
        onCropComplete(croppedFile);
      }
    }, 'image/png', 0.9);
  };

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-4 border-2 border-gray-200 dark:border-gray-700">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
          <span className="text-lg">{cropType === 'avatar' ? '✂️' : '🖼️'}</span>
          <span>
            {cropType === 'avatar' 
              ? 'Drag the circular crop to choose the avatar area' 
              : 'Drag the rectangular crop to choose the cover area (16:9 ratio)'
            }
          </span>
        </p>

        <div className="flex justify-center">
          <div className="relative inline-block">
            <canvas
              ref={canvasRef}
              width={700}
              height={450}
              className="border-2 border-gray-300 dark:border-gray-600 rounded-xl cursor-move shadow-lg hover:shadow-xl transition-shadow duration-200 bg-gray-900 max-w-full"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            />
            <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs font-semibold">
              {cropType === 'avatar' ? '🎭 Avatar' : '🖼️ Cover'}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
              <span>📏</span>
              <span>Kích thước vùng cắt</span>
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="100"
                max={Math.floor(getMaxCropSize())}
                value={cropArea.width}
                onChange={(e) => handleSizeChange(parseInt(e.target.value))}
                className="w-48 h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                style={{
                  background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${((cropArea.width - 100) / (getMaxCropSize() - 100)) * 100}%, #E5E7EB ${((cropArea.width - 100) / (getMaxCropSize() - 100)) * 100}%, #E5E7EB 100%)`
                }}
              />
              <div className="text-sm font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-3 py-1.5 rounded-lg min-w-[120px] text-center">
                {Math.round(cropArea.width)} × {Math.round(cropArea.height)} px
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-3 ml-4">
          <button
            onClick={onCancel}
            className="px-5 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all duration-200 font-semibold hover:scale-105 active:scale-95 shadow-sm hover:shadow"
          >
            Hủy
          </button>
          <button
            onClick={handleCrop}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-xl transition-all duration-200 font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 flex items-center gap-2"
          >
            <span>✓</span>
            <span>Áp dụng cắt</span>
          </button>
        </div>
      </div>
    </div>
  );
}; 