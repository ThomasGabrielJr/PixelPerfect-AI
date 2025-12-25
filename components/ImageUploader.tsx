import React, { useCallback } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (base64: string, mimeType: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected }) => {
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    processFile(file);
  }, [onImageSelected]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (!file) return;
    processFile(file);
  }, [onImageSelected]);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      onImageSelected(result, file.type);
    };
    reader.readAsDataURL(file);
  };

  const preventDefaults = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div 
      className="w-full max-w-2xl mx-auto mt-10 p-12 border-2 border-dashed border-gray-600 rounded-3xl bg-gray-800/50 hover:bg-gray-800 hover:border-indigo-500 transition-all cursor-pointer group flex flex-col items-center justify-center min-h-[400px]"
      onDragEnter={preventDefaults}
      onDragOver={preventDefaults}
      onDragLeave={preventDefaults}
      onDrop={handleDrop}
      onClick={() => document.getElementById('file-upload')?.click()}
    >
      <div className="w-20 h-20 bg-gray-700 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-xl">
        <Upload className="w-10 h-10 text-indigo-400" />
      </div>
      <h3 className="text-2xl font-semibold text-white mb-2">Upload your image</h3>
      <p className="text-gray-400 mb-8 text-center max-w-md">
        Drag and drop your photo here, or click to browse. 
        <br/><span className="text-sm text-gray-500">Supports JPG, PNG, WEBP</span>
      </p>
      
      <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/20 flex items-center gap-2">
        <ImageIcon className="w-4 h-4" />
        Select from device
      </button>
      <input 
        id="file-upload"
        type="file" 
        accept="image/*" 
        className="hidden" 
        onChange={handleFileChange}
      />
    </div>
  );
};
