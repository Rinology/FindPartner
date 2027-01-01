import { useState } from 'react';
import { useStoreContext } from '../StoreContext';
import { getClosestStoreRegion, getBrandBadgeClass } from '../utils/mapUtils';
import { CONFIG } from '../config';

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

    const [bannerError, setBannerError] = useState(false);
    const banner = CONFIG.HOME_EVENT_BANNER;
    const showBanner = Boolean(banner?.enabled && banner?.imageUrl && !bannerError);

    return (
        <div className="flex flex-col min-h-full p-4 space-y-3.5 text-gray-500 animate-in fade-in duration-500">
            {/* 컴팩트 상단 헤더: 로고 + 내 주변 찾기 */}
            <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex flex-col items-start gap-1 min-w-0">
                    <img
                        src="https://cdn.xtron-guide.kr/Common-logo/Xtron_x_Qualisports_Logo_Black.webp"
                        alt="Qualisports x Xtron Logo"
                        className="h-5 object-contain"
                    />
                    <p className="text-[11px] font-medium text-gray-500 truncate">
                        가까운 공식대리점을 찾아보세요
                    </p>
                </div>
                <button
                    onClick={handleRequestLocation}
                    title="위치정보 동의가 필요합니다"
                    className={`px-3 py-2 rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap ${isLocationActive ? 'bg-white text-blue-600 border border-blue-600 hover:bg-gray-50' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
                >
                    <i className="fa-solid fa-location-crosshairs text-[11px]"></i>
                    <span>{isLocationActive ? '내 위치 끄기' : '내 주변 찾기'}</span>
                </button>
            </div>

            {/* 공통 신제품 · 이벤트 CDN 이미지 배너 (config.js의 HOME_EVENT_BANNER에서 제어) */}
            {showBanner && (
                banner.linkUrl ? (
                    <a
                        href={banner.linkUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-white hover:opacity-95 transition-opacity"
                    >
                        <img
                            src={banner.imageUrl}
                            alt={banner.alt || '신제품 및 이벤트 안내'}
                            onError={() => setBannerError(true)}
                            className="w-full h-auto object-cover block"
                        />
                    </a>
                ) : (
                    <div className="w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-white">
                        <img
                            src={banner.imageUrl}
                            alt={banner.alt || '신제품 및 이벤트 안내'}
                            onError={() => setBannerError(true)}
                            className="w-full h-auto object-cover block"
                        />
                    </div>
                )
            )}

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
