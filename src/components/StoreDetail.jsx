import { useStoreContext } from '../StoreContext';
import { getDisplayBrands, getBrandBadgeClass, openNaverNavi, formatBranchName, isStoreClosedToday, getStoreKey, getTechSupportScopes, isTestRideAvailable } from '../utils/mapUtils';

export default function StoreDetail() {
    const { selectedStore, setSelectedStore } = useStoreContext();

    if (!selectedStore) return null;

    const handleClose = () => {
        setSelectedStore(null);
    };

    const brands = getDisplayBrands(selectedStore);
    const techSupportScopes = getTechSupportScopes(selectedStore);
    const isPremium = selectedStore.grade === 'S';
    const isOneCare = selectedStore.oneCare === 'O';
    const canAs = techSupportScopes.length > 0;
    const canTestRide = isTestRideAvailable(selectedStore);
    const hasServices = isOneCare || canAs || canTestRide;

    const formattedBranch = formatBranchName(selectedStore.branch);
    const isClosedToday = isStoreClosedToday(selectedStore.closed);

    return (
        <div key={getStoreKey(selectedStore)} className="flex flex-col h-full bg-white animate-in slide-in-from-left-4 duration-300">
            {/* Header / Actions */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 shrink-0">
                <button 
                    onClick={handleClose}
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-600"
                    title="뒤로 가기"
                >
                    <i className="fa-solid fa-arrow-left text-lg"></i>
                </button>
                <div className="font-bold text-gray-900">대리점 정보</div>
                <button 
                    onClick={handleClose}
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-600"
                    title="닫기"
                >
                    <i className="fa-solid fa-xmark text-lg"></i>
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 list-content-scroll">
                {/* Title */}
                <div>
                    {isPremium && (
                        <div className="mb-2">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold rounded-md">
                                <i className="fa-solid fa-star text-[10px]"></i> 우수협력점
                            </span>
                        </div>
                    )}
                    <h2 className="text-2xl font-black text-gray-900 leading-tight mb-1">{selectedStore.name}</h2>
                    {formattedBranch && (
                        <p className="text-sm font-semibold text-gray-500">{formattedBranch}</p>
                    )}
                </div>

                {/* Flat Info Card */}
                <div className="bg-gray-50 rounded-xl p-4 space-y-2.5 border border-gray-200">
                    <p className="text-sm text-gray-700 flex items-start gap-2.5 leading-snug">
                        <i className="fa-solid fa-location-dot mt-1 text-gray-400 w-3.5 text-center shrink-0"></i>
                        <span>{selectedStore.address}</span>
                    </p>
                    
                    <div className={`text-sm flex items-center gap-2.5 ${isClosedToday ? 'text-red-600 font-bold bg-red-50 px-2 py-1 rounded-md border border-red-100 inline-flex' : 'text-gray-600'}`}>
                        <i className={`fa-regular fa-calendar-xmark w-3.5 text-center shrink-0 ${isClosedToday ? 'text-red-500' : 'text-gray-400'}`}></i>
                        <span>휴무: {selectedStore.closed || '없음'}</span>
                    </div>

                    {selectedStore.phone && (
                        <p className="text-sm text-gray-700 flex items-center gap-2.5">
                            <i className="fa-solid fa-phone text-gray-400 w-3.5 text-center shrink-0"></i>
                            <span>{selectedStore.phone}</span>
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-2.5">
                    {selectedStore.phone && (
                        <a 
                            href={`tel:${selectedStore.phone}`} 
                            className="flex-1 flex justify-center items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 rounded-xl transition-colors text-sm"
                        >
                            <i className="fa-solid fa-phone"></i> 전화하기
                        </a>
                    )}
                    <button 
                        onClick={() => openNaverNavi(selectedStore)}
                        className="flex-1 flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors shadow-sm text-sm"
                    >
                        <i className="fa-solid fa-route"></i> 네이버 길찾기
                    </button>
                </div>

                {/* Provided Services */}
                {hasServices && (
                    <div className="pt-4 border-t border-gray-100 space-y-2.5">
                        <h3 className="text-sm font-bold text-gray-800">제공 서비스</h3>
                        <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl bg-white overflow-hidden">
                            {isOneCare && (
                                <div className="p-3 flex items-start gap-2.5">
                                    <i className="fa-solid fa-screwdriver-wrench text-blue-600 mt-0.5 w-4 text-center shrink-0 text-xs"></i>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-blue-700">원케어</p>
                                        <p className="text-xs text-gray-500 mt-0.5">공식 스토어 구매 후 매장 수령 및 AS 관리</p>
                                    </div>
                                </div>
                            )}
                            {canAs && (
                                <div className="p-3 flex items-start gap-2.5">
                                    <i className="fa-solid fa-wrench text-violet-600 mt-0.5 w-4 text-center shrink-0 text-xs"></i>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-violet-700">AS 협력점</p>
                                        <div className="flex flex-wrap gap-1.5 mt-1.5">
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
                                <div className="p-3 flex items-start gap-2.5">
                                    <i className="fa-solid fa-bicycle text-emerald-600 mt-0.5 w-4 text-center shrink-0 text-xs"></i>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-emerald-700">시승 가능</p>
                                        <p className="text-xs text-gray-500 mt-0.5">방문 전 시승 가능 모델과 일정을 확인해 주세요</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Brands */}
                {brands.length > 0 && (
                    <div className="pt-4 border-t border-gray-100">
                        <h3 className="text-sm font-bold text-gray-800 mb-2">취급 브랜드</h3>
                        <div className="flex flex-wrap gap-1.5">
                            {brands.map((brand, i) => (
                                <span key={i} className={`px-2.5 py-1 rounded-md text-xs font-bold ${getBrandBadgeClass(brand)}`}>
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
    );
}
