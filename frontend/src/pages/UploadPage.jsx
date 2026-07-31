import { useState } from 'react';
import { useInvoices } from '../hooks/useInvoices';
import UploadZone from '../components/UploadZone';
import ExtractedDataCard from '../components/ExtractedDataCard';
import { ArrowLeft, Sparkles, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function UploadPage() {
  const { uploadInvoice, loading, error } = useInvoices();
  const [lastUploaded, setLastUploaded] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  const handleUpload = async (file) => {
    setUploadError(null);
    try {
      const invoice = await uploadInvoice(file);
      setLastUploaded(invoice);
    } catch (err) {
      setUploadError(err.message);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/" className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Upload Invoice</h2>
          <p className="text-sm text-gray-500">Upload an invoice and let AI extract the data automatically</p>
        </div>
      </div>

      {/* Upload Zone */}
      <UploadZone onUpload={handleUpload} loading={loading} />

      {/* Error */}
      {uploadError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">Upload failed</p>
            <p className="text-sm text-red-600">{uploadError}</p>
          </div>
        </div>
      )}

      {/* Extracted Data */}
      {lastUploaded && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary-600" />
            <h3 className="text-lg font-semibold text-gray-900">AI Extraction Results</h3>
          </div>
          <ExtractedDataCard invoice={lastUploaded} />

          <div className="flex gap-3">
            <Link to="/invoices" className="btn-primary">
              View All Invoices
            </Link>
            <button 
              onClick={() => setLastUploaded(null)}
              className="btn-secondary"
            >
              Upload Another
            </button>
          </div>
        </div>
      )}

      {/* Tips */}
      {!lastUploaded && (
        <div className="card bg-gray-50/50">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Tips for best results</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-primary-600">•</span>
              Use clear, high-resolution scans or PDFs
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-600">•</span>
              Ensure text is not rotated or skewed
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary-600">•</span>
              Supported formats: PDF, PNG, JPG, GIF, WEBP
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
