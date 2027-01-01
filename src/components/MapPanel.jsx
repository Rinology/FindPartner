import React, { useEffect, useRef } from 'react';
import { useStoreContext } from '../StoreContext';
import { getMarkerIcon, getStoreLatLng, getStoreKey } from '../utils/mapUtils';
import { CONFIG } from '../config';

function createTooltipElement(text) {
    const span = document.createElement('span');
    span.textContent = text || '';
    return span;
}

export default function MapPanel() {
    const { filteredData, selectedStore, setSelectedStore, isBottomSheetExpanded, setIsBottomSheetExpanded, isMobile, userLocation, setUserLocation, selectedBrands, setSelectedBrands, isPremiumOnly, setIsPremiumOnly, isOneCareOnly, setIsOneCareOnly, isTestRideOnly, setIsTestRideOnly, isAsOnly, setIsAsOnly, selectedRegion, isLocationActive, setIsLocationActive, isClustered, setIsClustered } = useStoreContext();
    const [isBrandDropdownOpen, setIsBrandDropdownOpen] = React.useState(false);
    const [isServiceDropdownOpen, setIsServiceDropdownOpen] = React.useState(false);

    const activeServiceCount = [isOneCareOnly, isTestRideOnly, isAsOnly].filter(Boolean).length;

    const resetServices = () => {
        setIsOneCareOnly(false);
        setIsTestRideOnly(false);
        setIsAsOnly(false);
    };

    const toggleBrand = (brand) => {
        if (selectedBrands.includes(brand)) {
            setSelectedBrands(selectedBrands.filter(b => b !== brand));
        } else {
            setSelectedBrands([...selectedBrands, brand]);
        }
    };
    const mapRef = useRef(null);
    const mapInstance = useRef(null);
    const markerClusterGroup = useRef(null);
    const markersRef = useRef([]);
    const userMarkerRef = useRef(null);
    const prevSelectedMarkerRef = useRef(null);
    const selectedStoreRef = useRef(selectedStore);

    useEffect(() => {
        selectedStoreRef.current = selectedStore;
    }, [selectedStore]);

    useEffect(() => {
        if (!mapInstance.current && window.L) {
            // Initialize map
            const L = window.L;
            // Tighten boundaries specifically to South Korea
            const southWest = L.latLng(33.0, 125.0);
            const northEast = L.latLng(38.6, 130.0);
            const bounds = L.latLngBounds(southWest, northEast);

            const map = L.map(mapRef.current, {
                center: [36.0, 127.5],
                zoom: 8,
                minZoom: 7,
                maxBounds: bounds,
                maxBoundsViscosity: 1.0,
                attributionControl: false,
                zoomControl: false
            });
            mapInstance.current = map;
            window.mapInstance = mapInstance;

            // Base maps
            L.tileLayer(CONFIG.MAP.LIGHT_TILE, {
                attribution: CONFIG.MAP.ATTRIBUTION.OSM,
                maxZoom: 19
            }).addTo(map);

            // Map events
            map.on('click', () => {
                setIsBrandDropdownOpen(false);
                setIsServiceDropdownOpen(false);
            });

            // Map controls are managed via React UI, no native zoom control needed
            
            // Cluster Group
            markerClusterGroup.current = L.markerClusterGroup({
                chunkedLoading: true,
                maxClusterRadius: 60,
                spiderfyOnMaxZoom: true,
                showCoverageOnHover: false,
                zoomToBoundsOnClick: true,
                iconCreateFunction: function (cluster) {
                    var childCount = cluster.getChildCount();
                    return new L.DivIcon({
                        html: `<div class="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                                  <span class="text-white font-bold text-xs">${childCount}</span>
                               </div>`,
                        className: 'custom-cluster-icon',
                        iconSize: new L.Point(40, 40)
                    });
                }
            });
            map.addLayer(markerClusterGroup.current);
        }
    }, []);

    // Handle Region Focus
    useEffect(() => {
        if (!mapInstance.current || !filteredData || filteredData.length === 0) return;
        if (selectedRegion !== 'all') {
            const bounds = [];
            filteredData.forEach(store => {
                const pos = getStoreLatLng(store);
                if (pos) bounds.push([pos.lat, pos.lng]);
            });
            if (bounds.length > 0) {
                mapInstance.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 13, animate: true, duration: 1.0 });
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedRegion]);
    
    // Auto-close Dropdowns when ListPanel is used
    useEffect(() => {
        if (selectedStore || isBottomSheetExpanded) {
            setIsBrandDropdownOpen(false);
            setIsServiceDropdownOpen(false);
        }
    }, [selectedStore, isBottomSheetExpanded]);

    // Update markers when filteredData changes
    useEffect(() => {
        if (!mapInstance.current || !markerClusterGroup.current || !window.L) return;
        const L = window.L;
        const map = mapInstance.current;
        const clusterGroup = markerClusterGroup.current;

        clusterGroup.clearLayers();
        markersRef.current.forEach(m => map.removeLayer(m));
        markersRef.current = [];
        prevSelectedMarkerRef.current = null;

        const newMarkers = [];
        const currentSelectedKey = getStoreKey(selectedStoreRef.current);

        filteredData.forEach(store => {
            const pos = getStoreLatLng(store);
            if (pos) {
                const grade = store.grade;
                const storeKey = getStoreKey(store);
                const isSelected = Boolean(currentSelectedKey && currentSelectedKey === storeKey);
                const customIcon = getMarkerIcon(store.category, grade, isSelected);
                const marker = L.marker([pos.lat, pos.lng], { icon: customIcon });
                marker.storeData = store;
                marker.storeKey = storeKey;
                
                // Tooltip (DOM 텍스트 노드 사용으로 XSS 방지)
                marker.bindTooltip(createTooltipElement(store.name), { 
                    permanent: isSelected, 
                    direction: 'top', 
                    offset: [0, -34], 
                    className: `font-bold text-xs shadow-sm rounded ${isSelected ? 'bg-blue-600 text-white border-blue-700' : ''}` 
                });

                marker.on('click', () => {
                    setSelectedStore(store);
                    setIsBrandDropdownOpen(false);
                    setIsServiceDropdownOpen(false);
                });

                newMarkers.push(marker);
                if (isSelected) {
                    prevSelectedMarkerRef.current = marker;
                }
                
                if (isClustered) {
                    clusterGroup.addLayer(marker);
                } else {
                    marker.addTo(map);
                }
            }
        });

        if (isClustered) {
            if (!map.hasLayer(clusterGroup)) {
                map.addLayer(clusterGroup);
            }
        } else {
            if (map.hasLayer(clusterGroup)) {
                map.removeLayer(clusterGroup);
            }
        }
        
        markersRef.current = newMarkers;

    }, [filteredData, isMobile, isClustered, setSelectedStore, setIsBottomSheetExpanded]);

    // Draw user location marker
    useEffect(() => {
        if (!mapInstance.current || !window.L) return;
        const L = window.L;
        const map = mapInstance.current;

        // Remove existing user marker if it exists
        if (userMarkerRef.current) {
            map.removeLayer(userMarkerRef.current);
            userMarkerRef.current = null;
        }

        if (userLocation) {
            const userIcon = L.divIcon({
                className: 'user-location-marker relative flex items-center justify-center',
                html: `
                    <div class="absolute w-12 h-12 bg-blue-500 rounded-full opacity-30 animate-ping"></div>
                    <div class="relative z-10 w-6 h-6 bg-blue-600 border-2 border-white rounded-full shadow-lg flex items-center justify-center">
                        <div class="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                `,
                iconSize: [48, 48],
                iconAnchor: [24, 24]
            });

            userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
        }
    }, [userLocation]);

    // Focus marker when selectedStore changes (update only previous & current marker)
    useEffect(() => {
        if (!mapInstance.current) return;

        const applyMarkerStyle = (marker, isSelected) => {
            if (!marker) return;
            marker.setIcon(getMarkerIcon(marker.storeData.category, marker.storeData.grade, isSelected));
            marker.unbindTooltip();
            marker.bindTooltip(createTooltipElement(marker.storeData.name), {
                permanent: isSelected,
                direction: 'top',
                offset: [0, -34],
                className: `font-bold text-xs shadow-sm rounded ${isSelected ? 'bg-blue-600 text-white border-blue-700' : ''}`
            });
            if (marker.getElement()) {
                marker.getElement().style.zIndex = isSelected ? 9999 : "";
            }
        };

        if (prevSelectedMarkerRef.current) {
            applyMarkerStyle(prevSelectedMarkerRef.current, false);
            prevSelectedMarkerRef.current = null;
        }

        if (!selectedStore) return;

        const targetKey = getStoreKey(selectedStore);
        const storeMarker = markersRef.current.find(m => m.storeKey === targetKey);
        if (storeMarker) {
            prevSelectedMarkerRef.current = storeMarker;

            const focusOnMarker = () => {
                const pos = getStoreLatLng(selectedStore);
                if (pos && mapInstance.current) {
                    const currentZoom = mapInstance.current.getZoom();
                    const targetZoom = currentZoom < 17 ? 17 : currentZoom;
                    mapInstance.current.flyTo([pos.lat, pos.lng], targetZoom, { animate: true, duration: isMobile ? 0.5 : 1.0 });
                }
            };

            const executeFocus = () => {
                if (isClustered && markerClusterGroup.current && typeof markerClusterGroup.current.zoomToShowLayer === 'function' && markerClusterGroup.current.hasLayer(storeMarker)) {
                    const visibleParent = markerClusterGroup.current.getVisibleParent(storeMarker);
                    if (visibleParent && visibleParent !== storeMarker) {
                        markerClusterGroup.current.zoomToShowLayer(storeMarker, () => {
                            applyMarkerStyle(storeMarker, true);
                        });
                    } else {
                        applyMarkerStyle(storeMarker, true);
                        focusOnMarker();
                    }
                } else {
                    applyMarkerStyle(storeMarker, true);
                    focusOnMarker();
                }
            };

            if (!isMobile) {
                executeFocus();
            } else {
                // Wait for bottom sheet animation for mobile
                const timer = setTimeout(executeFocus, 300);
                return () => clearTimeout(timer);
            }
        }
    }, [selectedStore, isMobile, isClustered]);

    const handleMyLocation = () => {
        if (!mapInstance.current) return;
        const map = mapInstance.current;
        
        // 만약 이미 내 위치가 활성화되어 있다면 -> 토글 OFF
        if (isLocationActive) {
            setIsLocationActive(false);
            window.isLocationActive = false;
            setUserLocation(null);
            window.userLocation = null;
        } else {
            // 토글 ON
            if (userLocation) {
                setIsLocationActive(true);
                window.isLocationActive = true;
                map.flyTo([userLocation.lat, userLocation.lng], 15, { animate: true, duration: 1.0 });
            } else if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    pos => {
                        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                        setUserLocation(loc);
                        window.userLocation = loc;
                        setIsLocationActive(true);
                        window.isLocationActive = true;
                        map.flyTo([loc.lat, loc.lng], 15, { animate: true, duration: 1.0 });
                    },
                    () => {
                        alert("위치 정보를 가져올 수 없습니다. 브라우저의 위치 권한 설정을 확인해주세요.");
                    }
                );
            }
        }
    };

    return (
        <div className="flex-1 relative w-full h-full z-0">
            <div ref={mapRef} className="w-full h-full z-0" style={{ touchAction: 'none' }}></div>
            
            <div className={`absolute left-4 top-4 z-[1000] flex flex-wrap gap-2 transition-opacity duration-300 ${selectedStore ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                {/* Brand Filter */}
                <div className="relative">
                    <button 
                        onClick={() => {
                            setIsBrandDropdownOpen(!isBrandDropdownOpen);
                            setIsServiceDropdownOpen(false);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-extrabold shadow-md transition-all ${selectedBrands.length > 0 ? 'bg-gray-100 text-gray-800 border-2 border-gray-400' : 'bg-white text-gray-700 border-2 border-gray-200 hover:bg-gray-50'}`}
                    >
                        <img src="https://cdn.xtron-guide.kr/Common-logo/X_logo_black_v2.webp" alt="Xtron Logo" className="w-3.5 h-3.5 object-contain" />
                        <span className="whitespace-nowrap">{selectedBrands.length > 0 ? `브랜드 (${selectedBrands.length})` : '브랜드'}</span>
                        <i className={`fa-solid fa-chevron-down text-[10px] transition-transform ${isBrandDropdownOpen ? 'rotate-180' : ''}`}></i>
                    </button>
                    {isBrandDropdownOpen && (
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                            <button 
                                onClick={() => setSelectedBrands([])}
                                className="w-full text-left px-4 py-2 text-xs text-red-500 font-medium hover:bg-red-50 border-b border-gray-50"
                            >
                                선택 해제
                            </button>
                            {['퀄리스포츠', '엑스트론', '퀄리바이크', '케어엑스'].map(brand => (
                                <label key={brand} className="flex items-center gap-2 px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedBrands.includes(brand)}
                                        onChange={() => toggleBrand(brand)}
                                        className="w-4 h-4 text-blue-600 rounded border-gray-300"
                                    />
                                    <span className="text-sm font-semibold text-gray-800 whitespace-nowrap">{brand}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>

                {/* Premium Filter */}
                <button 
                    onClick={() => {
                        setIsPremiumOnly(!isPremiumOnly);
                        setIsBrandDropdownOpen(false);
                        setIsServiceDropdownOpen(false);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-extrabold shadow-md transition-all ${isPremiumOnly ? 'bg-amber-100 text-amber-700 border-2 border-amber-500' : 'bg-white text-gray-700 border-2 border-gray-200 hover:bg-gray-50'}`}
                >
                    <i className="fa-solid fa-star"></i>
                    <span>우수협력점</span>
                </button>

                {/* Service Filter Dropdown */}
                <div className="relative">
                    <button 
                        onClick={() => {
                            setIsServiceDropdownOpen(!isServiceDropdownOpen);
                            setIsBrandDropdownOpen(false);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-extrabold shadow-md transition-all ${activeServiceCount > 0 ? 'bg-blue-50 text-blue-700 border-2 border-blue-500' : 'bg-white text-gray-700 border-2 border-gray-200 hover:bg-gray-50'}`}
                    >
                        <i className="fa-solid fa-sliders text-xs"></i>
                        <span className="whitespace-nowrap">{activeServiceCount > 0 ? `서비스 (${activeServiceCount})` : '서비스'}</span>
                        <i className={`fa-solid fa-chevron-down text-[10px] transition-transform ${isServiceDropdownOpen ? 'rotate-180' : ''}`}></i>
                    </button>
                    {isServiceDropdownOpen && (
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
                            <button 
                                onClick={resetServices}
                                className="w-full text-left px-4 py-2 text-xs text-red-500 font-medium hover:bg-red-50 border-b border-gray-50"
                            >
                                선택 해제
                            </button>
                            <label className="flex items-center gap-2.5 px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors">
                                <input 
                                    type="checkbox" 
                                    checked={isOneCareOnly}
                                    onChange={() => setIsOneCareOnly(!isOneCareOnly)}
                                    className="w-4 h-4 text-blue-600 rounded border-gray-300"
                                />
                                <i className="fa-solid fa-screwdriver-wrench text-blue-600 w-4 text-center text-xs"></i>
                                <span className="text-sm font-semibold text-gray-800 whitespace-nowrap">원케어</span>
                            </label>
                            <label className="flex items-center gap-2.5 px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors">
                                <input 
                                    type="checkbox" 
                                    checked={isAsOnly}
                                    onChange={() => setIsAsOnly(!isAsOnly)}
                                    className="w-4 h-4 text-blue-600 rounded border-gray-300"
                                />
                                <i className="fa-solid fa-wrench text-violet-600 w-4 text-center text-xs"></i>
                                <span className="text-sm font-semibold text-gray-800 whitespace-nowrap">AS 협력점</span>
                            </label>
                            <label className="flex items-center gap-2.5 px-4 py-2.5 cursor-pointer hover:bg-gray-50 transition-colors">
                                <input 
                                    type="checkbox" 
                                    checked={isTestRideOnly}
                                    onChange={() => setIsTestRideOnly(!isTestRideOnly)}
                                    className="w-4 h-4 text-blue-600 rounded border-gray-300"
                                />
                                <i className="fa-solid fa-bicycle text-emerald-600 w-4 text-center text-xs"></i>
                                <span className="text-sm font-semibold text-gray-800 whitespace-nowrap">시승 가능</span>
                            </label>
                        </div>
                    )}
                </div>
            </div>

            {/* Map Controls (Zoom, Location, Cluster) */}
            <div className={`absolute z-[1000] flex flex-col gap-2 transition-transform duration-300 ${isMobile ? 'top-4 right-4' : 'bottom-24 right-4'} ${isMobile && selectedStore ? '-translate-y-20 opacity-0 pointer-events-none' : ''}`}>
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden flex flex-col">
                    <button onClick={() => mapInstance.current?.zoomIn()} className="w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-gray-50 border-b border-gray-100" title="확대">
                        <i className="fa-solid fa-plus"></i>
                    </button>
                    <button onClick={() => mapInstance.current?.zoomOut()} className="w-10 h-10 flex items-center justify-center text-gray-700 hover:bg-gray-50" title="축소">
                        <i className="fa-solid fa-minus"></i>
                    </button>
                </div>
                
                <button 
                    onClick={() => setIsClustered(!isClustered)}
                    className={`w-10 h-10 rounded-xl shadow-lg border flex items-center justify-center transition-colors ${isClustered ? 'bg-blue-600 border-blue-700 text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                    title={isClustered ? "핀 풀어보기" : "핀 묶어보기"}
                >
                    <i className="fa-solid fa-layer-group"></i>
                </button>

                <button 
                    onClick={handleMyLocation}
                    className={`w-10 h-10 rounded-xl shadow-lg border flex items-center justify-center transition-colors ${isLocationActive ? 'bg-blue-600 border-blue-700 text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                    title={isLocationActive ? "내 위치 끄기" : "내 위치 찾기"}
                >
                    <i className="fa-solid fa-crosshairs"></i>
                </button>

                {isMobile && (
                    <>
                        <a 
                            href={CONFIG.EXTERNAL_SERVICES.KAKAO_CHANNEL}
                            target="_blank"
                            rel="noreferrer"
                            className="w-10 h-10 bg-[#FEE500] text-[#191919] rounded-xl shadow-lg flex items-center justify-center transition-transform active:scale-95"
                            title="카카오톡 문의"
                        >
                            <i className="fa-solid fa-comment"></i>
                        </a>
                        <a 
                            href={CONFIG.EXTERNAL_SERVICES.REGIST_CENTER}
                            target="_blank"
                            rel="noreferrer"
                            className="w-10 h-10 bg-[#2f6286] text-white rounded-xl shadow-lg flex items-center justify-center transition-transform active:scale-95"
                            title="제품등록센터"
                        >
                            <i className="fa-solid fa-file-signature"></i>
                        </a>
                        <a 
                            href={CONFIG.EXTERNAL_SERVICES.PRODUCT_GUIDE}
                            target="_blank"
                            rel="noreferrer"
                            className="w-10 h-10 bg-white text-gray-800 border border-gray-200 rounded-xl shadow-lg flex items-center justify-center transition-transform active:scale-95"
                            title="제품가이드"
                        >
                            <i className="fa-solid fa-book"></i>
                        </a>
                    </>
                )}
            </div>
        </div>
    );
}
