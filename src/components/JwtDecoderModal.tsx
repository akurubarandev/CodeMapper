'use client';

import { useState } from 'react';
import { X, Copy, Download, Shield } from 'lucide-react';
import { AdvancedUtils } from '@/utils/advancedUtils';
import toast from 'react-hot-toast';

interface JwtDecoderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function JwtDecoderModal({ isOpen, onClose }: JwtDecoderModalProps) {
  const [token, setToken] = useState('');
  const [result, setResult] = useState<any>(null);
  const [isDecoding, setIsDecoding] = useState(false);

  const exampleTokens = [
    {
      label: 'Sample JWT Token',
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'
    },
    {
      label: 'Empty Token',
      token: ''
    }
  ];

  const decodeToken = () => {
    if (!token.trim()) {
      toast.error('Please enter a JWT token');
      return;
    }

    setIsDecoding(true);
    try {
      const decodeResult = AdvancedUtils.decodeJWT(token);
      setResult(decodeResult);
      if (decodeResult.isValid) {
        toast.success('JWT decoded successfully');
      } else {
        toast.error(`JWT decode failed: ${decodeResult.error}`);
      }
    } catch (error) {
      toast.error(`Decode failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setResult(null);
    } finally {
      setIsDecoding(false);
    }
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      toast.success('Result copied to clipboard');
    }
  };

  const downloadResult = () => {
    if (result) {
      const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jwt-decode-result-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Result downloaded');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-neutral-dark">JWT Decoder</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Input Panel */}
          <div className="w-1/2 border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="text-sm font-medium text-gray-700 mb-2">JWT Token</h3>
              <div className="text-xs text-gray-500 mb-3">
                Enter a JWT (JSON Web Token) to decode its header and payload. The signature will be displayed but not verified.
              </div>
            </div>
            
            <div className="flex-1 p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Token Input
                </label>
                <textarea
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Enter JWT token (e.g., eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...)"
                  className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Example Tokens
                </label>
                <div className="space-y-2">
                  {exampleTokens.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => setToken(example.token)}
                      className="w-full text-left p-2 rounded-md hover:bg-gray-100 text-sm transition-colors duration-200"
                    >
                      <div className="font-medium text-gray-900">{example.label}</div>
                      {example.token && (
                        <div className="text-gray-600 font-mono text-xs truncate">
                          {example.token.substring(0, 50)}...
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={decodeToken}
                disabled={isDecoding || !token.trim()}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isDecoding ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Decoding...</span>
                  </>
                ) : (
                  <>
                    <Shield size={16} />
                    <span>Decode JWT</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Panel */}
          <div className="w-1/2 flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">Decoded Result</h3>
              {result && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={copyResult}
                    className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    title="Copy result"
                  >
                    <Copy size={16} />
                  </button>
                  <button
                    onClick={downloadResult}
                    className="p-2 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    title="Download result"
                  >
                    <Download size={16} />
                  </button>
                </div>
              )}
            </div>
            
            <div className="flex-1 overflow-auto">
              {result ? (
                <div className="p-4 space-y-4">
                  {/* Status */}
                  <div className={`p-3 rounded-md ${result.isValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <div className={`font-medium ${result.isValid ? 'text-green-800' : 'text-red-800'}`}>
                      {result.isValid ? '✓ Valid JWT' : '✗ Invalid JWT'}
                    </div>
                    {result.error && (
                      <div className="text-red-600 text-sm mt-1">{result.error}</div>
                    )}
                  </div>

                  {/* Header */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Header</h4>
                    <pre className="p-3 bg-gray-50 rounded-md text-sm font-mono overflow-auto">
                      {JSON.stringify(result.header, null, 2)}
                    </pre>
                  </div>

                  {/* Payload */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Payload</h4>
                    <pre className="p-3 bg-gray-50 rounded-md text-sm font-mono overflow-auto">
                      {JSON.stringify(result.payload, null, 2)}
                    </pre>
                  </div>

                  {/* Signature */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Signature</h4>
                    <div className="p-3 bg-gray-50 rounded-md text-sm font-mono break-all">
                      {result.signature}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <div className="text-lg font-medium mb-2">No results</div>
                    <div className="text-sm">Enter a JWT token to decode it</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
