import { useCallback, useState } from 'react';
import { Upload, File, X, Loader2, CheckCircle } from 'lucide-react';

export default function UploadZone({ onUpload, loading }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploaded, setUploaded] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (isValidFile(file)) {
        setSelectedFile(file);
        setUploaded(false);
      }
    }
  }, []);

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setUploaded(false);
    }
  };

  const isValidFile = (file) => {
    const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    return validTypes.includes(file.type);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    try {
      await onUpload(selectedFile);
      setUploaded(true);
      setSelectedFile(null);
    } catch (err) {
      // Error handled by parent
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setUploaded(false);
  };

  return (
    <div className="space-y-4">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200
          ${dragActive 
            ? 'border-primary-500 bg-primary-50' 
            : 'border-gray-300 bg-white hover:border-gray-400'
          }
          ${selectedFile ? 'border-emerald-500 bg-emerald-50' : ''}
        `}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,.gif,.webp"
          onChange={handleChange}
        />

        <label htmlFor="file-upload" className="cursor-pointer block">
          {selectedFile ? (
            <div className="space-y-2">
              <File className="w-10 h-10 text-emerald-600 mx-auto" />
              <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-xs text-gray-500">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          ) : uploaded ? (
            <div className="space-y-2">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <p className="text-sm font-medium text-emerald-600">Upload successful!</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-14 h-14 bg-primary-50 rounded-full flex items-center justify-center mx-auto">
                <Upload className="w-7 h-7 text-primary-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Drop your invoice here, or <span className="text-primary-600">browse</span>
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Supports PDF, PNG, JPG, GIF, WEBP (max 16MB)
                </p>
              </div>
            </div>
          )}
        </label>
      </div>

      {selectedFile && (
        <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-3">
          <div className="flex items-center gap-3">
            <File className="w-5 h-5 text-primary-600" />
            <div>
              <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-xs text-gray-500">Ready to upload</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearFile}
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              onClick={handleUpload}
              disabled={loading}
              className="btn-primary text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Upload & Extract
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
