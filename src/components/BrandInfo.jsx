import { useStoreContext } from '../StoreContext';
import { getClosestStoreRegion, getBrandBadgeClass } from '../utils/mapUtils';

const QUICK_FILTERS = [
    {
        key: 'premium',
        label: '우수협력점',
        desc: '본사가 인증한 최우수 서비스 매장',
        icon: 'fa-star',
        iconColor: 'text-amber-500',
        iconBg: 'bg-white border border-amber-300'
    },
    {
        key: 'oneCare',
        label: '원케어',
        desc: '공식 스토어 구매 후 대리점 수령·관리',
        icon: 'fa-screwdriver-wrench',
        iconColor: 'text-blue-600',
        iconBg: 'bg-white border border-blue-300'
    },
    {
        key: 'as',
        label: 'AS 협력점',
        desc: '전기점검·차체/기계구동 기술지원 매장',
        icon: 'fa-wrench',
        iconColor: 'text-violet-600',
        iconBg: 'bg-white border border-violet-300'
    },
    {
        key: 'testRide',
        label: '시승 가능',
        desc: '직접 탑승 체험 (방문 전 모델 확인)',
        icon: 'fa-bicycle',
        iconColor: 'text-emerald-600',
        iconBg: 'bg-white border border-emerald-300'
    }
];

const BRAND_LIST = ['퀄리스포츠', '엑스트론', '퀄리바이크', '케어엑스'];

export default function BrandInfo() {
    const {
        allData,
        setUserLocation,
        setIsLocationActive,
        setSelectedRegion,
        isLocationActive,
        setIsPremiumOnly,
        setIsOneCareOnly,
        setIsAsOnly,
        setIsTestRideOnly,
        setSelectedBrands,
        setIsBottomSheetExpanded
    } = useStoreContext();

    const handleRequestLocation = () => {
        if (isLocationActive) {
            setIsLocationActive(false);
            window.isLocationActive = false;
            setUserLocation(null);
            window.userLocation = null;
        } else {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
                        setUserLocation(loc);
                        window.userLocation = loc;
                        setIsLocationActive(true);
                        window.isLocationActive = true;
                        
                        const closestRegion = getClosestStoreRegion(allData, loc.lat, loc.lng);
                        if (closestRegion) {
                            setSelectedRegion(closestRegion);
                        }

                        if (window.mapInstance && window.mapInstance.current) {
                            window.mapInstance.current.flyTo([loc.lat, loc.lng], 15, { animate: true, duration: 1.0 });
                        }
                    },
                    (error) => {
                        console.error("Error getting location:", error);
                        alert("위치 정보를 가져올 수 없습니다. 브라우저 주소창 왼쪽의 자물쇠 아이콘을 눌러 위치 권한이 '허용'되어 있는지 확인해주세요.");
                    }
                );
            } else {
                alert("이 브라우저에서는 위치 기반 서비스를 지원하지 않습니다.");
            }
        }
    };

    const handleQuickFilter = (key) => {
        setIsPremiumOnly(key === 'premium');
        setIsOneCareOnly(key === 'oneCare');
        setIsAsOnly(key === 'as');
        setIsTestRideOnly(key === 'testRide');
        setIsBottomSheetExpanded(true);
    };

    const handleBrandClick = (brand) => {
        setSelectedBrands([brand]);
        setIsBottomSheetExpanded(true);
    };

    return (
        <div className="flex flex-col items-center justify-start min-h-full p-5 text-center text-gray-500 animate-in fade-in duration-500">
            <div className="mb-3">
                <img src="https://cdn.xtron-guide.kr/Common-logo/Xtron_x_Qualisports_Logo_Black.webp" alt="Qualisports x Xtron Logo" className="h-9 object-contain mx-auto" />
            </div>
            <p className="text-sm leading-relaxed mb-5 font-medium text-gray-600 break-keep px-2">
                가까운 공식대리점을 찾아보세요.<br />
                <span className="text-blue-600 font-bold">지역 선택</span>이나 <span className="text-blue-600 font-bold">내 주변 매장 찾기</span>로 바로 확인할 수 있습니다.
            </p>

            <button 
                onClick={handleRequestLocation}
                className={`mb-2 w-full py-3 rounded-xl font-bold shadow-sm transition-all flex items-center justify-center gap-2 ${isLocationActive ? 'bg-white text-blue-600 border border-blue-600 hover:bg-gray-50' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
            >
                <i className="fa-solid fa-location-crosshairs"></i> {isLocationActive ? "내 위치 끄기" : "내 주변 매장 찾기"}
            </button>
            <p className="text-[11px] text-gray-400 font-medium mb-5 flex items-center justify-center gap-1">
                <i className="fa-solid fa-circle-info text-[10px]"></i> 위치정보 동의가 필요합니다
            </p>

            {/* 목적별 빠른 찾기 */}
            <div className="w-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden text-left">
                <div className="px-4 py-3 border-b border-gray-100">
                    <h3 className="text-sm font-extrabold text-gray-900">목적별 빠른 찾기</h3>
                    <p className="text-[11px] text-gray-500 mt-0.5">항목을 선택하면 해당 조건의 매장이 바로 표시됩니다</p>
                </div>

                <div className="divide-y divide-gray-100">
                    {QUICK_FILTERS.map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => handleQuickFilter(item.key)}
                            className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                        >
                            <span className={`w-8 h-8 rounded-lg ${item.iconBg} flex items-center justify-center shrink-0`}>
                                <i className={`fa-solid ${item.icon} ${item.iconColor} text-xs`}></i>
                            </span>
                            <div className="min-w-0 flex-1">
                                <div className="text-sm font-bold text-gray-900 leading-tight">{item.label}</div>
                                <div className="text-[11px] text-gray-500 mt-0.5 leading-snug break-keep">{item.desc}</div>
                            </div>
                            <i className="fa-solid fa-chevron-right text-[10px] text-gray-300 shrink-0"></i>
                        </button>
                    ))}
                </div>

                <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
                    <p className="text-[11px] font-bold text-gray-600 mb-2">취급 브랜드 바로가기</p>
                    <div className="flex flex-wrap gap-1.5">
                        {BRAND_LIST.map((brand) => (
                            <button
                                key={brand}
                                type="button"
                                onClick={() => handleBrandClick(brand)}
                                className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-opacity hover:opacity-85 whitespace-nowrap ${getBrandBadgeClass(brand)}`}
                            >
                                {brand}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
