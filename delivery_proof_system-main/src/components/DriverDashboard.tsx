import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { deliveryAPI } from '../services/api';
import {
  Truck,
  MapPin,
  Camera,
  LogOut
} from 'lucide-react';

export default function DriverDashboard() {
  const { user, logout } = useAuth();

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationFetched, setLocationFetched] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setVideoStream(stream);
      setCameraOpen(true);
    } catch {
      setError('Camera permission denied');
    }
  };

  const capturePhoto = () => {
    const video = document.getElementById('cameraVideo') as HTMLVideoElement;
    const canvas = document.createElement('canvas');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/png');
      setPhotoPreview(imageData);
    }

    closeCamera();
  };

  const closeCamera = () => {
    videoStream?.getTracks().forEach(track => track.stop());
    setCameraOpen(false);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setLocationFetched(true); // 👈 only show after button click
        },
        () => {
          setError('Location access denied');
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!photoPreview) {
      setError('Please capture a product image');
      return;
    }

    if (!locationFetched || !latitude || !longitude) {
      setError('Please click Get Location');
      return;
    }

    setLoading(true);

    try {
      await deliveryAPI.submitDelivery(photoPreview, latitude, longitude);
      setSuccess('Delivery submitted successfully!');
      setPhotoPreview(null);
      setLocationFetched(false);
    } catch {
      setError('Failed to submit delivery');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white shadow p-4 flex justify-between">
        <div className="flex items-center gap-2">
          <Truck className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-800">
            Driver Dashboard
          </h1>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-slate-600"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      <div className="max-w-xl mx-auto p-6 bg-white mt-6 rounded-lg shadow space-y-4">

        {/* Camera Section */}
        {!cameraOpen && !photoPreview && (
          <button
            type="button"
            onClick={openCamera}
            className="w-full bg-slate-700 text-white py-2 rounded-lg"
          >
            Open Camera
          </button>
        )}

        {cameraOpen && (
          <div className="space-y-3">
            <video
              id="cameraVideo"
              autoPlay
              playsInline
              ref={(video) => {
                if (video && videoStream) {
                  video.srcObject = videoStream;
                }
              }}
              className="w-full rounded-lg"
            />

            <button
              type="button"
              onClick={capturePhoto}
              className="w-full bg-green-600 text-white py-2 rounded-lg"
            >
              Capture
            </button>
          </div>
        )}

        {photoPreview && (
          <img
            src={photoPreview}
            className="w-full h-48 object-cover rounded-lg border"
          />
        )}

        {/* Get Location Button */}
        <button
          type="button"
          onClick={getCurrentLocation}
          className="w-full border py-2 rounded-lg"
        >
          Get Location
        </button>

        {/* Show Only After Click */}
        {locationFetched && latitude && longitude && (
          <div className="space-y-3">
            <div className="text-sm bg-slate-50 p-3 rounded">
              <MapPin className="w-4 h-4 inline mr-1" />
              {latitude.toFixed(6)}, {longitude.toFixed(6)}
            </div>

            <iframe
              title="Map"
              width="100%"
              height="250"
              className="rounded-lg border"
              src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`}
            />
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-slate-800 text-white py-2 rounded-lg"
        >
          {loading ? 'Submitting...' : 'Submit Delivery'}
        </button>

        {error && <div className="text-red-600 text-sm">{error}</div>}
        {success && <div className="text-green-600 text-sm">{success}</div>}
      </div>
    </div>
  );
}