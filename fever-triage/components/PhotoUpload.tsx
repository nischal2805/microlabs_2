'use client';

import { useState, useRef, useCallback } from 'react';
import { Camera, Upload, X, RefreshCw, AlertCircle, CheckCircle, Eye, Thermometer, Activity } from 'lucide-react';

interface PhotoUploadProps {
  onPhotoCapture: (photoData: string) => void;
  existingPhoto?: string;
  isPediatric?: boolean;
}

// Pediatric-specific facial indicators to look for
const PEDIATRIC_FACIAL_INDICATORS = {
  critical: [
    'Unresponsive or difficult to wake',
    'Bluish color around lips or face (cyanosis)',
    'Severe difficulty breathing visible',
    'Sunken fontanelle (soft spot on baby\'s head)',
    'Extremely pale or gray complexion',
    'Stiff neck or body posture',
    'Bulging fontanelle',
    'Purple or red rash that doesn\'t fade when pressed'
  ],
  concerning: [
    'Flushed or very red cheeks',
    'Glassy or unfocused eyes',
    'Droopy or half-closed eyelids',
    'Dry or cracked lips',
    'Visible sweating',
    'Unusual paleness',
    'Reduced eye contact',
    'Grimacing or pained expression',
    'Irritable or inconsolable crying posture'
  ],
  behavioral: [
    'Lethargy - appears unusually tired or limp',
    'Irritability - distressed facial expression',
    'Discomfort - furrowed brow, wincing',
    'Reduced activity - still or unmoving',
    'Poor feeding posture - turning away',
    'Excessive fussiness visible in expression'
  ]
};

// Tips for capturing good photos for analysis
const PHOTO_TIPS = [
  'Ensure good, natural lighting on the child\'s face',
  'Capture the child\'s full face including forehead',
  'If possible, also photograph any rashes or spots',
  'Include the child\'s general posture if showing lethargy',
  'Take multiple angles if there are visible symptoms'
];

export default function PhotoUpload({ onPhotoCapture, existingPhoto, isPediatric = true }: PhotoUploadProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(existingPhoto || null);
  const [isUploading, setIsUploading] = useState(false);
  const [showIndicators, setShowIndicators] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Start camera capture
  const startCamera = useCallback(async () => {
    setError(null);
    setIsCapturing(true); // Set this first so video element is rendered
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user', // Use front camera for face photos
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      streamRef.current = stream;
      
      // Wait for next tick to ensure video element is in DOM
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(err => {
            console.error('Video play error:', err);
          });
        }
      }, 100);
    } catch (err) {
      console.error('Camera access error:', err);
      setIsCapturing(false);
      setError('Unable to access camera. Please check permissions or try uploading a photo instead.');
    }
  }, []);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCapturing(false);
  }, []);

  // Capture photo from video stream
  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Flip horizontally to match the mirrored preview
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0);
        const photoData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedPhoto(photoData);
        onPhotoCapture(photoData);
        stopCamera();
      }
    }
  }, [onPhotoCapture, stopCamera]);

  // Handle file upload
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file.');
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) {
        setError('Image is too large. Please select an image under 10MB.');
        return;
      }
      
      setIsUploading(true);
      setError(null);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const photoData = e.target?.result as string;
        setCapturedPhoto(photoData);
        onPhotoCapture(photoData);
        setIsUploading(false);
      };
      reader.onerror = () => {
        setError('Failed to read the image file. Please try again.');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  }, [onPhotoCapture]);

  // Clear photo and reset
  const clearPhoto = useCallback(() => {
    setCapturedPhoto(null);
    onPhotoCapture('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onPhotoCapture]);

  // Retake photo
  const retakePhoto = useCallback(() => {
    clearPhoto();
    startCamera();
  }, [clearPhoto, startCamera]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <Camera className="h-5 w-5 text-blue-600" />
          Photo for Visual Analysis
        </h3>
        {isPediatric && (
          <button
            type="button"
            onClick={() => setShowIndicators(!showIndicators)}
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            <Eye className="h-4 w-4" />
            {showIndicators ? 'Hide' : 'Show'} Indicators Guide
          </button>
        )}
      </div>

      {/* Pediatric Indicators Guide */}
      {showIndicators && isPediatric && (
        <div className="mb-4 bg-blue-50 rounded-lg p-4 border border-blue-100">
          <h4 className="font-medium text-blue-800 mb-3 flex items-center gap-2">
            <Activity className="h-4 w-4" />
            What the AI looks for in pediatric photos:
          </h4>
          
          <div className="space-y-3 text-sm">
            <div>
              <h5 className="font-medium text-red-700 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                Critical Signs (Seek immediate care):
              </h5>
              <ul className="mt-1 ml-5 list-disc text-red-600 space-y-0.5">
                {PEDIATRIC_FACIAL_INDICATORS.critical.slice(0, 4).map((indicator, i) => (
                  <li key={i}>{indicator}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h5 className="font-medium text-amber-700 flex items-center gap-1">
                <Thermometer className="h-4 w-4" />
                Concerning Signs:
              </h5>
              <ul className="mt-1 ml-5 list-disc text-amber-700 space-y-0.5">
                {PEDIATRIC_FACIAL_INDICATORS.concerning.slice(0, 4).map((indicator, i) => (
                  <li key={i}>{indicator}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <h5 className="font-medium text-blue-700 flex items-center gap-1">
                <Eye className="h-4 w-4" />
                Behavioral Indicators:
              </h5>
              <ul className="mt-1 ml-5 list-disc text-blue-700 space-y-0.5">
                {PEDIATRIC_FACIAL_INDICATORS.behavioral.slice(0, 4).map((indicator, i) => (
                  <li key={i}>{indicator}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Camera View */}
      {isCapturing && (
        <div className="relative mb-4">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full rounded-lg bg-gray-900 min-h-[300px]"
            style={{ transform: 'scaleX(-1)' }} // Mirror for selfie camera
          />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            <button
              type="button"
              onClick={capturePhoto}
              className="bg-white text-blue-600 px-6 py-3 rounded-full hover:bg-blue-50 transition-colors flex items-center gap-2 shadow-lg border-2 border-blue-600 font-semibold"
            >
              <Camera className="h-5 w-5" />
              Click to Capture
            </button>
            <button
              type="button"
              onClick={stopCamera}
              className="bg-red-600 text-white px-4 py-3 rounded-full hover:bg-red-700 transition-colors shadow-lg"
              title="Cancel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
            Live Camera Preview
          </div>
        </div>
      )}

      {/* Captured/Uploaded Photo Preview */}
      {capturedPhoto && !isCapturing && (
        <div className="relative mb-4">
          <img
            src={capturedPhoto}
            alt="Captured for analysis"
            className="w-full max-h-64 object-contain rounded-lg bg-gray-100"
          />
          <div className="absolute top-2 right-2 flex gap-2">
            <button
              type="button"
              onClick={retakePhoto}
              className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors shadow-lg"
              title="Retake photo"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={clearPhoto}
              className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-lg"
              title="Remove photo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2 text-green-600 text-sm">
            <CheckCircle className="h-4 w-4" />
            Photo ready for analysis
          </div>
        </div>
      )}

      {/* Upload/Capture Buttons */}
      {!capturedPhoto && !isCapturing && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={startCamera}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Camera className="h-5 w-5" />
              Use Camera
            </button>
            
            <label className="flex-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isUploading}
              />
              <div className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg cursor-pointer transition-colors ${
                isUploading 
                  ? 'bg-gray-400 text-gray-200' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
              }`}>
                {isUploading ? (
                  <>
                    <RefreshCw className="h-5 w-5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-5 w-5" />
                    Upload Photo
                  </>
                )}
              </div>
            </label>
          </div>

          {/* Photo Tips for Pediatric Mode */}
          {isPediatric && (
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <h4 className="font-medium text-gray-700 text-sm mb-2 flex items-center gap-1">
                <Camera className="h-4 w-4" />
                Tips for Best Analysis:
              </h4>
              <ul className="text-xs text-gray-600 space-y-1">
                {PHOTO_TIPS.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Hidden canvas for photo capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Optional info text */}
      <p className="mt-3 text-xs text-gray-500 text-center">
        Photos are analyzed by AI to detect visual signs of illness and are not stored permanently.
      </p>
    </div>
  );
}
