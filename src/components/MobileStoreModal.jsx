import { useEffect, useRef } from 'react';
import { useStoreContext } from '../StoreContext';
import { getStoreLatLng, openNaverNavi, formatBranchName, getDisplayBrands, getBrandBadgeClass, isStoreClosedToday, getTechSupportScopes, isTestRideAvailable } from '../utils/mapUtils';

export default function MobileStoreModal() {
    const { selectedStore, setSelectedStore } = useStoreContext();
    const mapRef = useRef(null);
    const mapInstance = useRef(null);

    // Initialize mini-map
    useEffect(() => {
        if (!selectedStore || !mapRef.current || !window.L) return;
        
        if (mapInstance.current) {
            mapInstance.current.remove();
        }

        const pos = getStoreLatLng(selectedStore);
        if (!pos) return;
        const { lat, lng } = pos;
        const L = window.L;

        const map = L.map(mapRef.current, {
            center: [lat, lng],
            zoom: 15,
            zoomControl: false,
            attributionControl: false,
            dragging: false,
            touchZoom: false,
            scrollWheelZoom: false,
            doubleClickZoom: false
        });
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19
        }).addTo(map);

        const icon = L.divIcon({
            className: 'custom-minimap-pin',
            html: `<i class="fa-solid fa-location-dot" style="color:#ef4444; font-size:32px; filter: drop-shadow(0 4px 4px rgba(0,0,0,0.3));"></i>`,
            iconSize: [32, 32],
            iconAnchor: [16, 32]
        });

        L.marker([lat, lng], { icon }).addTo(map);
        mapInstance.current = map;

        return () => {
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }
        };
    }, [selectedStore]);

    if (!selectedStore) return null;

    const handleClose = () => {
        setSelectedStore(null);
    };

    const handleNavi = () => {
        openNaverNavi(selectedStore);
    };

    const handleViewMap = () => {
        window.open(`https://map.naver.com/v5/search/${encodeURIComponent(selectedStore.name)}`, '_blank');
    };

    const formattedBranch = formatBranchName(selectedStore.branch);
    const displayBrands = getDisplayBrands(selectedStore);
    const techSupportScopes = getTechSupportScopes(selectedStore);
    const canAs = techSupportScopes.length > 0;
    const canTestRide = isTestRideAvailable(selectedStore);
    const isPremium = selectedStore.grade === 'S';
    const isOneCare = selectedStore.oneCare === 'O';
    const hasServices = isOneCare || canAs || canTestRide;
    const isClosedToday = isStoreClosedToday(selectedStore.closed);

    return (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
                {/* Header with Close */}
                <div className="relative w-full h-36 shrink-0 bg-gray-100">
                    <div ref={mapRef} className="w-full h-full z-0"></div>
                    <button 
                        onClick={handleClose}
                        className="absolute top-3 right-3 z-10 w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-gray-700 shadow-sm border border-white"
                    >
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                    <div className="absolute bottom-2 left-0 right-0 text-center z-10 pointer-events-none">
                        <span className="bg-white/85 backdrop-blur-sm text-gray-600 text-[10px] px-2 py-0.5 rounded-full shadow-sm">
                            <i className="fa-solid fa-hand-pointer mr-1"></i> 지도를 누르면 네이버 지도로 이동합니다
                        </span>
                    </div>
                    <div onClick={handleViewMap} className="absolute inset-0 z-[5] cursor-pointer"></div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    <div>
                        {isPremium && (
                            <div className="mb-1.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold rounded-md">
                                    <i className="fa-solid fa-star text-[10px]"></i> 우수협력점
                                </span>
                            </div>
                        )}
                        <h2 className="text-xl font-black text-gray-900 leading-tight mb-0.5">{selectedStore.name}</h2>
                        {formattedBranch && <p className="text-xs font-semibold text-gray-500">{formattedBranch}</p>}
                    </div>

                    <div className="bg-gray-50 rounded-xl p-3.5 space-y-2 border border-gray-200 text-sm">
                        <p className="text-gray-700 flex items-start gap-2 leading-snug">
                            <i className="fa-solid fa-location-dot mt-1 text-gray-400 w-3.5 text-center shrink-0"></i>
                            <span>{selectedStore.address}</span>
                        </p>
                        <div className={`flex items-center gap-2 ${isClosedToday ? 'text-red-600 font-bold bg-red-50 px-2 py-1 rounded-md border border-red-100 inline-flex text-xs' : 'text-gray-600 text-xs'}`}>
                            <i className={`fa-regular fa-calendar-xmark w-3.5 text-center shrink-0 ${isClosedToday ? 'text-red-500' : 'text-gray-400'}`}></i>
                            <span>휴무: {selectedStore.closed || '없음'}</span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        {selectedStore.phone && (
                            <a 
                                href={`tel:${selectedStore.phone}`}
                                className="flex-1 flex justify-center items-center gap-1.5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-bold rounded-xl transition-colors"
                            >
                                <i className="fa-solid fa-phone text-xs"></i> 전화
                            </a>
                        )}
                        <button 
                            onClick={handleNavi}
                            className="flex-1 flex justify-center items-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors"
                        >
                            <i className="fa-solid fa-route text-xs"></i> 길찾기
                        </button>
                    </div>

                    {hasServices && (
                        <div className="pt-3 border-t border-gray-100 space-y-2">
                            <p className="text-xs font-bold text-gray-800">제공 서비스</p>
                            <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl bg-white overflow-hidden">
                                {isOneCare && (
                                    <div className="p-2.5 flex items-start gap-2">
                                        <i className="fa-solid fa-screwdriver-wrench text-blue-600 mt-0.5 w-4 text-center shrink-0 text-xs"></i>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-blue-700">원케어</p>
                                            <p className="text-[11px] text-gray-500 mt-0.5">공식 스토어 구매 후 매장 수령 및 AS 관리</p>
                                        </div>
                                    </div>
                                )}
                                {canAs && (
                                    <div className="p-2.5 flex items-start gap-2">
                                        <i className="fa-solid fa-wrench text-violet-600 mt-0.5 w-4 text-center shrink-0 text-xs"></i>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-violet-700">AS 협력점</p>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {techSupportScopes.map((scope, i) => (
                                                    <span key={i} className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-white text-violet-700 border border-violet-300">
                                                        {scope}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {canTestRide && (
                                    <div className="p-2.5 flex items-start gap-2">
                                        <i className="fa-solid fa-bicycle text-emerald-600 mt-0.5 w-4 text-center shrink-0 text-xs"></i>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-emerald-700">시승 가능</p>
                                            <p className="text-[11px] text-gray-500 mt-0.5">방문 전 시승 가능 모델과 일정을 확인해 주세요</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {displayBrands.length > 0 && (
                        <div className="pt-3 border-t border-gray-100">
                            <p className="text-xs font-bold text-gray-800 mb-2">취급 브랜드</p>
                            <div className="flex flex-wrap gap-1.5">
                                {displayBrands.map((brand, i) => (
                                    <span key={i} className={`px-2.5 py-0.5 text-[11px] font-bold rounded-md ${getBrandBadgeClass(brand)}`}>
                                        {brand}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {!canTestRide && (
                        <p className="text-[11px] text-gray-500 font-medium bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                            <i className="fa-solid fa-circle-info mr-1 text-gray-400"></i> 시승 가능 여부는 해당 매장에 직접 문의해 주시기 바랍니다.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
