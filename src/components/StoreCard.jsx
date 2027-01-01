import React from 'react';
import { getDisplayBrands, getBrandBadgeClass, openNaverNavi, formatBranchName, isStoreClosedToday, hasTechSupport, isTestRideAvailable } from '../utils/mapUtils';

const StoreCard = React.memo(({ store, setSelectedStore }) => {

    const handleClick = () => {
        setSelectedStore(store);
    };

    const isPremium = store.grade === 'S';
    const isOneCare = store.oneCare === 'O';
    const canAs = hasTechSupport(store);
    const canTestRide = isTestRideAvailable(store);
    const hasServices = isOneCare || canAs || canTestRide;

    // Normalize brands
    const displayBrands = getDisplayBrands(store);
    const formattedBranch = formatBranchName(store.branch);
    
    // Check if closed today
    const isClosedToday = isStoreClosedToday(store.closed);

    return (
        <div 
            onClick={handleClick}
            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200/80 cursor-pointer hover:border-blue-300 hover:shadow-md transition-all duration-150"
        >
            {/* 1층: 매장명 / 지점명 + 우수협력점 */}
            <div className="flex justify-between items-start gap-2 mb-2">
                <div className="flex flex-col min-w-0">
                    <h3 className="text-[17px] font-extrabold text-gray-900 leading-snug truncate">
                        {store.name}
                    </h3>
                    {formattedBranch && (
                        <p className="text-xs font-semibold text-gray-500 mt-0.5">{formattedBranch}</p>
                    )}
                </div>
                {isPremium && (
                    <span title="본사가 인증한 최우수 서비스 매장" className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0 whitespace-nowrap">
                        <i className="fa-solid fa-star text-[10px]"></i> 우수협력점
                    </span>
                )}
            </div>
            
            {/* 2층: 주소 + 휴무일 */}
            <div className="space-y-1 mb-3 text-sm text-gray-600">
                <p className="flex items-start gap-2 leading-snug">
                    <i className="fa-solid fa-location-dot mt-1 text-gray-400 w-3 text-center shrink-0"></i>
                    <span>{store.address}</span>
                </p>
                <div className={`flex items-center gap-2 ${isClosedToday ? 'text-red-600 font-bold bg-red-50 px-2 py-1 rounded-md border border-red-100 inline-flex text-xs' : 'text-xs text-gray-500'}`}>
                    <i className={`fa-regular fa-calendar-xmark w-3 text-center shrink-0 ${isClosedToday ? 'text-red-500' : 'text-gray-400'}`}></i>
                    <span>휴무: {store.closed || '없음'}</span>
                </div>
            </div>

            {/* 3층: 제공 서비스 (1줄 통합) */}
            {hasServices && (
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {isOneCare && (
                        <span title="집에서 가까운 대리점에서 제품수령 및 AS 관리" className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-blue-700 border border-blue-300">
                            <i className="fa-solid fa-screwdriver-wrench text-[10px]"></i> 원케어
                        </span>
                    )}
                    {canAs && (
                        <span title="기술지원 및 정비가 가능한 협력 매장" className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-violet-700 border border-violet-300">
                            <i className="fa-solid fa-wrench text-[10px]"></i> AS 협력점
                        </span>
                    )}
                    {canTestRide && (
                        <span title="직접 시승 체험 가능한 매장" className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-emerald-700 border border-emerald-300">
                            <i className="fa-solid fa-bicycle text-[10px]"></i> 시승 가능
                        </span>
                    )}
                </div>
            )}

            {/* 4층: 취급 브랜드 */}
            {displayBrands.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                    {displayBrands.map((brand, i) => (
                        <span key={i} title={`${brand} 취급 대리점`} className={`px-2 py-0.5 text-[11px] font-bold rounded-md ${getBrandBadgeClass(brand)}`}>
                            {brand}
                        </span>
                    ))}
                </div>
            )}

            {/* 5층: 액션 버튼 */}
            <div className="flex gap-2 pt-3 border-t border-gray-100">
                {store.phone && (
                    <a href={`tel:${store.phone}`} onClick={(e) => e.stopPropagation()} className="flex-1 flex justify-center items-center gap-1.5 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm font-semibold border border-gray-200/70 transition-colors">
                        <i className="fa-solid fa-phone text-xs"></i> 전화
                    </a>
                )}
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        openNaverNavi(store);
                    }} 
                    className="flex-1 flex justify-center items-center gap-1.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-sm font-semibold border border-blue-100 transition-colors"
                >
                    <i className="fa-solid fa-route text-xs"></i> 길찾기
                </button>
            </div>
        </div>
    );
});

StoreCard.displayName = 'StoreCard';

export default StoreCard;
