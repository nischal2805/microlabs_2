"use client";

<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { MapPin, Navigation, Search, Loader2, AlertCircle, Star, Clock, ExternalLink, MapPinned } from 'lucide-react';
import { LocationService } from '../lib/locationService';
import { PlacesService } from '../lib/placesService';
import { DoctorSpecialtyService } from '../lib/doctorSpecialtyService';
import { Location, Doctor } from '../lib/googleMaps';
=======
import { useState, useEffect } from "react";
import {
	MapPin,
	Navigation,
	Search,
	Loader2,
	AlertCircle,
	Star,
	Clock,
	ExternalLink,
} from "lucide-react";
import { LocationService } from "../lib/locationService";
import { PlacesService } from "../lib/placesService";
import { DoctorSpecialtyService } from "../lib/doctorSpecialtyService";
import { Location, Doctor } from "../lib/googleMaps";
>>>>>>> 1c4c1f759140b074e8cc1ca9ecfaef571de9421f

interface FindDoctorsProps {
	googleMapsLoaded: boolean;
}

export default function FindDoctors({ googleMapsLoaded }: FindDoctorsProps) {
<<<<<<< HEAD
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [feverAnalysis, setFeverAnalysis] = useState<any>(null);
  const [isSmartSearch, setIsSmartSearch] = useState(false);
  const [showManualLocation, setShowManualLocation] = useState(false);
  const [manualAddress, setManualAddress] = useState('');
=======
	const [userLocation, setUserLocation] = useState<Location | null>(null);
	const [doctors, setDoctors] = useState<Doctor[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [locationEnabled, setLocationEnabled] = useState(false);
	const [feverAnalysis, setFeverAnalysis] = useState<any>(null);
	const [isSmartSearch, setIsSmartSearch] = useState(false);
>>>>>>> 1c4c1f759140b074e8cc1ca9ecfaef571de9421f

	// Show error if Google Maps failed to load
	if (!googleMapsLoaded) {
		return (
			<div className="bg-white rounded-lg shadow-lg p-8">
				<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
					<div className="flex items-center">
						<AlertCircle className="text-yellow-600 mr-3" size={20} />
						<div>
							<p className="font-semibold text-yellow-800">
								Map Service Unavailable
							</p>
							<p className="text-sm text-yellow-700 mt-1">
								Google Maps is loading. Please wait a moment and try again.
							</p>
						</div>
					</div>
				</div>
				<button
					onClick={() => window.location.reload()}
					className="bg-yellow-600 text-white px-4 py-2 rounded-md font-medium hover:bg-yellow-700 transition-colors"
				>
					Refresh Page
				</button>
			</div>
		);
	}

	useEffect(() => {
		if (googleMapsLoaded) {
			PlacesService.initialize();
		}
	}, [googleMapsLoaded]);

	// Check for fever analysis from assessment results
	useEffect(() => {
		const storedAnalysis = localStorage.getItem("feverAnalysis");
		if (storedAnalysis) {
			const analysis = JSON.parse(storedAnalysis);
			setFeverAnalysis(analysis);
			setIsSmartSearch(true);
			// Clear the stored analysis after reading
			localStorage.removeItem("feverAnalysis");
		}
	}, []);

<<<<<<< HEAD
  const handleEnableLocation = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // First check if geolocation is supported
      if (!navigator.geolocation) {
        setError('Geolocation is not supported by your browser. Please try using a different browser or device.');
        setLoading(false);
        return;
      }

      console.log('Requesting location permission...');
      const location = await LocationService.getCurrentLocation();
      console.log('Location obtained:', location);
      
      setUserLocation(location);
      setLocationEnabled(true);
      setError(null);
    } catch (err) {
      console.error('Location error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to get location';
      
      // Provide more specific error messages and solutions
      if (errorMessage.includes('timeout')) {
        setError('Location request timed out. This may be due to poor GPS signal. Try moving to an area with better signal or near a window.');
      } else if (errorMessage.includes('denied')) {
        setError('Location permission denied. Please click the location icon in your browser\'s address bar and allow location access, then try again.');
      } else if (errorMessage.includes('unavailable')) {
        setError('Location information is currently unavailable. Please check your device\'s location settings and try again.');
      } else {
        setError(`${errorMessage} Please ensure location services are enabled on your device and try again.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleManualLocationSubmit = async () => {
    if (!manualAddress.trim()) {
      setError('Please enter an address');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (!window.google || !window.google.maps) {
        setError('Google Maps is not loaded. Please wait and try again.');
        return;
      }

      // Use Google Geocoding API to convert address to coordinates
      const geocoder = new window.google.maps.Geocoder();
      const result = await new Promise<any[]>((resolve, reject) => {
        geocoder.geocode({ address: manualAddress }, (results: any, status: any) => {
          if (status === 'OK' && results) {
            resolve(results);
          } else {
            reject(new Error(`Geocoding failed: ${status}`));
          }
        });
      });

      if (result.length > 0) {
        const location = result[0].geometry.location;
        setUserLocation({
          lat: location.lat(),
          lng: location.lng()
        });
        setLocationEnabled(true);
        setShowManualLocation(false);
        setError(null);
      } else {
        setError('Address not found. Please try a different address.');
      }
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('Failed to find the address. Please check the address and try again.');
    } finally {
      setLoading(false);
    }
  };
=======
	// Auto-search for smart searches when location is enabled
	useEffect(() => {
		if (
			isSmartSearch &&
			locationEnabled &&
			userLocation &&
			doctors.length === 0 &&
			!loading
		) {
			console.log("Auto-searching for specialized doctors...");
			handleSearchDoctors();
		}
	}, [isSmartSearch, locationEnabled, userLocation, doctors.length, loading]);

	const handleEnableLocation = async () => {
		setLoading(true);
		setError(null);
>>>>>>> 1c4c1f759140b074e8cc1ca9ecfaef571de9421f

		try {
			const hasPermission = await LocationService.requestLocationPermission();
			if (!hasPermission) {
				setError(
					"Location permission denied. Please enable location access in your browser settings."
				);
				setLoading(false);
				return;
			}

			const location = await LocationService.getCurrentLocation();
			setUserLocation(location);
			setLocationEnabled(true);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to get location");
		} finally {
			setLoading(false);
		}
	};

	const handleSearchDoctors = async () => {
		if (!userLocation) {
			setError("Please enable location first");
			return;
		}

		if (!googleMapsLoaded) {
			setError(
				"Google Maps is not loaded. Please check your API configuration."
			);
			return;
		}

		setLoading(true);
		setError(null);

		try {
			console.log("Starting doctor search...");
			const searchKeyword =
				isSmartSearch && feverAnalysis?.searchKeywords
					? feverAnalysis.searchKeywords
					: undefined;

			const nearbyDoctors = await PlacesService.findNearbyDoctors(
				userLocation,
				searchKeyword
			);
			console.log("Found nearby doctors:", nearbyDoctors.length);

			if (nearbyDoctors.length === 0) {
				setError(
					"No doctors found in your area. Try expanding the search radius."
				);
				setDoctors([]);
				return;
			}

			// Apply smart filtering if this is a smart search
			let filteredDoctors = nearbyDoctors;
			if (isSmartSearch && feverAnalysis?.recommendedSpecialties) {
				console.log(
					"Applying smart filtering for specialties:",
					feverAnalysis.recommendedSpecialties
				);
				filteredDoctors = DoctorSpecialtyService.filterDoctorsBySpecialty(
					nearbyDoctors,
					feverAnalysis.recommendedSpecialties
				);
				console.log("Filtered doctors:", filteredDoctors.length);

				// If no specialized doctors found, fall back to all doctors
				if (filteredDoctors.length === 0) {
					console.log("No specialized doctors found, using all doctors");
					filteredDoctors = nearbyDoctors;
				}
			}

			console.log("Getting directions for doctors...");
			const doctorsWithDirections =
				await PlacesService.getDirectionsForMultiplePlaces(
					userLocation,
					filteredDoctors
				);

			// Sort by distance from nearest to farthest
			doctorsWithDirections.sort((a, b) => {
				const aDistance = a.distance
					? parseInt(a.distance.split(" ")[0])
					: Infinity;
				const bDistance = b.distance
					? parseInt(b.distance.split(" ")[0])
					: Infinity;

				// Always sort by distance (nearest to farthest)
				return aDistance - bDistance;
			});

			console.log("Final doctors list:", doctorsWithDirections.length);
			setDoctors(doctorsWithDirections);
		} catch (err) {
			console.error("Search error:", err);
			const errorMessage =
				err instanceof Error ? err.message : "Failed to find doctors";

<<<<<<< HEAD
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <div className="flex-1">
                <span className="text-red-800">{error}</span>
                {!locationEnabled && error.includes('timeout') && (
                  <div className="mt-2">
                    <button
                      onClick={() => setShowManualLocation(!showManualLocation)}
                      className="text-blue-600 hover:text-blue-800 text-sm underline"
                    >
                      Try entering your address manually instead
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {showManualLocation && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center gap-2">
              <MapPinned className="w-5 h-5 text-blue-600" />
              <span className="text-blue-800 font-medium">Enter your address manually</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="Enter your city, area, or full address..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && handleManualLocationSubmit()}
              />
              <button
                onClick={handleManualLocationSubmit}
                disabled={loading || !googleMapsLoaded}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
              </button>
            </div>
            <p className="text-sm text-blue-600">
              Example: "Mumbai, Maharashtra" or "Times Square, New York"
            </p>
          </div>
        )}
      </div>
=======
			// Provide more user-friendly error messages
			if (errorMessage.includes("ZERO_RESULTS")) {
				setError(
					"No doctors found in your area. Try searching from a different location."
				);
			} else if (errorMessage.includes("REQUEST_DENIED")) {
				setError(
					"Google Maps API access denied. Please check your API key configuration."
				);
			} else if (errorMessage.includes("OVER_QUERY_LIMIT")) {
				setError("API quota exceeded. Please try again later.");
			} else {
				setError(errorMessage);
			}
		} finally {
			setLoading(false);
		}
	};
>>>>>>> 1c4c1f759140b074e8cc1ca9ecfaef571de9421f

	const handleNavigate = (doctor: Doctor) => {
		if (!userLocation) return;

		const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${doctor.geometry.location.lat},${doctor.geometry.location.lng}&destination_place_id=${doctor.place_id}`;
		window.open(url, "_blank");
	};

	const renderStars = (rating?: number) => {
		if (!rating) return null;

		return (
			<div className="flex items-center gap-1">
				<Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
				<span className="text-sm text-gray-600">{rating.toFixed(1)}</span>
			</div>
		);
	};

	return (
		<div className="max-w-4xl mx-auto p-6 space-y-6">
			<div className="text-center space-y-2">
				<h1 className="text-3xl font-bold text-gray-900">
					{isSmartSearch
						? "Smart Doctor Recommendation"
						: "Find Doctors Near Me"}
				</h1>
				<p className="text-gray-600">
					{isSmartSearch
						? `Finding specialized doctors for ${
								feverAnalysis?.feverType?.replace("_", " ") || "your condition"
						  }`
						: "Locate nearby doctors, clinics, and hospitals within 3km"}
				</p>
				{isSmartSearch && feverAnalysis && (
					<div className="bg-green-50 border border-green-200 rounded-lg p-3 inline-block">
						<p className="text-sm text-green-800">
							Recommended:{" "}
							{feverAnalysis.recommendedSpecialties[0]?.specialty?.replace(
								"_",
								" "
							) || "General Practitioner"}
							{feverAnalysis.isEmergency && " • Emergency Priority"}
						</p>
					</div>
				)}
			</div>

			{!googleMapsLoaded && (
				<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
					<div className="flex items-center gap-2">
						<AlertCircle className="w-5 h-5 text-yellow-600" />
						<span className="text-yellow-800">
							Google Maps is loading. Please wait...
						</span>
					</div>
				</div>
			)}

			<div className="bg-white rounded-lg shadow-md p-6 space-y-4">
				<div className="space-y-4">
					{!locationEnabled ? (
						<button
							onClick={handleEnableLocation}
							disabled={loading || !googleMapsLoaded}
							className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
						>
							{loading ? (
								<>
									<Loader2 className="w-5 h-5 animate-spin" />
									<span>Getting Location...</span>
								</>
							) : (
								<>
									<MapPin className="w-5 h-5" />
									<span>Enable Location</span>
								</>
							)}
						</button>
					) : (
						<div className="space-y-3">
							<div className="bg-green-50 border border-green-200 rounded-lg p-3">
								<div className="flex items-center gap-2 text-green-800">
									<MapPin className="w-5 h-5" />
									<span>Location enabled</span>
								</div>
								<div className="text-sm text-green-600 mt-1">
									Lat: {userLocation?.lat.toFixed(6)}, Lng:{" "}
									{userLocation?.lng.toFixed(6)}
								</div>
							</div>

							<button
								onClick={handleSearchDoctors}
								disabled={loading}
								className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
							>
								{loading ? (
									<>
										<Loader2 className="w-5 h-5 animate-spin" />
										<span>Searching...</span>
									</>
								) : (
									<>
										<Search className="w-5 h-5" />
										<span>Search Doctors</span>
									</>
								)}
							</button>
						</div>
					)}
				</div>

				{error && (
					<div className="bg-red-50 border border-red-200 rounded-lg p-4">
						<div className="flex items-center gap-2">
							<AlertCircle className="w-5 h-5 text-red-600" />
							<span className="text-red-800">{error}</span>
						</div>
					</div>
				)}
			</div>

			{doctors.length > 0 && (
				<div className="space-y-4">
					<h2 className="text-xl font-semibold text-gray-900">
						Found {doctors.length} doctors/clinics nearby
					</h2>

					<div className="grid gap-4">
						{doctors.map((doctor) => (
							<div
								key={doctor.place_id}
								className="bg-white rounded-lg shadow-md p-6 space-y-4"
							>
								<div className="flex justify-between items-start">
									<div className="flex-1">
										<h3 className="text-lg font-semibold text-gray-900">
											{doctor.name}
										</h3>
										<p className="text-gray-600 mt-1">{doctor.vicinity}</p>

										<div className="flex items-center gap-4 mt-3">
											{renderStars(doctor.rating)}
											{doctor.user_ratings_total && (
												<span className="text-sm text-gray-500">
													({doctor.user_ratings_total} reviews)
												</span>
											)}
										</div>

										{doctor.distance && doctor.duration && (
											<div className="flex items-center gap-4 mt-3">
												<div className="flex items-center gap-1 text-sm text-gray-600">
													<MapPin className="w-4 h-4" />
													<span>{doctor.distance}</span>
												</div>
												<div className="flex items-center gap-1 text-sm text-gray-600">
													<Clock className="w-4 h-4" />
													<span>{doctor.duration}</span>
												</div>
											</div>
										)}
									</div>

									<button
										onClick={() => handleNavigate(doctor)}
										className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
									>
										<Navigation className="w-4 h-4" />
										<span>Navigate</span>
										<ExternalLink className="w-4 h-4" />
									</button>
								</div>

								<div className="flex flex-wrap gap-2">
									{doctor.types.slice(0, 3).map((type) => (
										<span
											key={type}
											className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
										>
											{type
												.replace(/_/g, " ")
												.replace(/\b\w/g, (l) => l.toUpperCase())}
										</span>
									))}
								</div>
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
