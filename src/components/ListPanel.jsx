import { useRef, useEffect } from 'react';
import { useStoreContext } from '../StoreContext';
import StoreCard from './StoreCard';
import ControlArea from './ControlArea';
import StoreDetail from './StoreDetail';
import BrandInfo from './BrandInfo';
import { getStoreKey } from '../utils/mapUtils';

export default function ListPanel() {
    const { 
        allData, regionTotalCount, filteredData, loading, error, 
        isMobile, 
        selectedStore, setSelectedStore,
        searchQuery, selectedBrands, selectedRegion, isPremiumOnly, isOneCareOnly, isTestRideOnly, isAsOnly, isShowAllActive,
        isBottomSheetExpanded, setIsBottomSheetExpanded,
        resetFilters
    } = useStoreContext();
    
    const panelRef = useRef(null);
    const startY = useRef(0);
    const currentY = useRef(0);

    // Mobile drag logic
    useEffect(() => {
        if (!isMobile) return;
        const panel = panelRef.current;
        if (!panel) return;

        const handleTouchStart = (e) => {
            if (e.target.closest('.list-content-scroll')) {
                const scrollEl = e.target.closest('.list-content-scroll');
                if (scrollEl.scrollTop > 0) return; // let native scroll happen
            }
            startY.current = e.touches[0].clientY;
            currentY.current = startY.current;
            panel.style.transition = 'none';
        };

        const handleTouchMove = (e) => {
            if (e.target.closest('.list-content-scroll')) {
                const scrollEl = e.target.closest('.list-content-scroll');
                if (scrollEl.scrollTop > 0) return;
                if (e.touches[0].clientY < startY.current) return;
            }
            currentY.current = e.touches[0].clientY;
            const deltaY = currentY.current - startY.current;
            
            const maxOffset = panel.offsetHeight - 56; // 3.5rem handle height
            const baseOffset = isBottomSheetExpanded ? 0 : maxOffset;
            let targetY = baseOffset + deltaY;
            
            // Clamp between 0 (fully open) and maxOffset (fully closed)
            if (targetY < 0) targetY = 0;
            if (targetY > maxOffset) targetY = maxOffset;

            panel.style.transform = `translateY(${targetY}px)`;
        };

        const handleTouchEnd = () => {
            panel.style.transition = '';
            panel.style.transform = '';
            const deltaY = currentY.current - startY.current;
            
            // Determine intent based on drag distance
            if (isBottomSheetExpanded && deltaY > 80) {
                setIsBottomSheetExpanded(false);
            } else if (!isBottomSheetExpanded && deltaY < -80) {
                setIsBottomSheetExpanded(true);
            }
        };

        panel.addEventListener('touchstart', handleTouchStart, { passive: true });
        panel.addEventListener('touchmove', handleTouchMove, { passive: true });
        panel.addEventListener('touchend', handleTouchEnd);

        return () => {
            panel.removeEventListener('touchstart', handleTouchStart);
            panel.removeEventListener('touchmove', handleTouchMove);
            panel.removeEventListener('touchend', handleTouchEnd);
        };
    }, [isMobile, setIsBottomSheetExpanded, isBottomSheetExpanded]);

    const hasFilters = searchQuery !== "" || selectedBrands.length > 0 || selectedRegion !== 'all' || isPremiumOnly || isOneCareOnly || isTestRideOnly || isAsOnly;
    const showList = hasFilters || isShowAllActive;
    const scopeLabel = selectedRegion === 'all' ? '전국' : selectedRegion;
    const isSubFiltered = filteredData.length !== regionTotalCount;

    if (!isMobile) {
        // Desktop View: Left Sidebar
        return (
            <aside className="w-[420px] flex flex-col bg-white shadow-xl z-[1000] shrink-0 h-full border-r border-gray-200">
                {selectedStore ? (
                    <StoreDetail />
                ) : (
                    <>
                        <ControlArea />
                        {!loading && !error && showList && (
                            <div className="px-4 py-2 bg-white border-b border-gray-100 flex items-center justify-between text-xs shrink-0">
                                <span className="text-gray-600 font-medium">
                                    {scopeLabel} <span className="font-extrabold text-blue-600">{filteredData.length}개</span>
                                    {isSubFiltered && (
                                        <span className="text-gray-400"> / {scopeLabel} 전체 {regionTotalCount}개</span>
                                    )}
                                </span>
                                {hasFilters && (
                                    <button
                                        onClick={resetFilters}
                                        className="text-gray-500 hover:text-blue-600 font-semibold transition-colors"
                                    >
                                        필터 초기화
                                    </button>
                                )}
                            </div>
                        )}
                        <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-4 list-content-scroll relative z-[999]">
                            {loading && <div className="text-center py-10 text-gray-500"><i className="fa-solid fa-spinner fa-spin fa-2x mb-4"></i><br/>데이터를 불러오는 중입니다...</div>}
                            {error && <div className="text-center py-10 text-red-500">데이터 로드 실패</div>}
                            
                            {!loading && !error && showList && filteredData.length === 0 && <div className="text-center py-10 text-gray-500">조건에 맞는 대리점이 없습니다.</div>}
                            
                            {!loading && !error && showList && filteredData.map((store) => (
                                <StoreCard 
                                    key={getStoreKey(store)} 
                                    store={store} 
                                    setSelectedStore={setSelectedStore} 
                                />
                            ))}

                            {!loading && !error && !showList && (
                                <BrandInfo />
                            )}
                        </div>
                    </>
                )}
            </aside>
        );
    }

    // Mobile View: Bottom Sheet
    return (
        <aside 
            ref={panelRef}
            className={`absolute bottom-0 left-0 right-0 bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.15)] rounded-t-3xl z-[2000] flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] will-change-transform h-[65vh] ${isBottomSheetExpanded ? 'translate-y-0' : 'translate-y-[calc(100%-3.5rem)]'}`}
        >
            <div className="w-full h-14 flex flex-col items-center justify-center gap-1.5 shrink-0 cursor-grab active:cursor-grabbing" onClick={() => setIsBottomSheetExpanded(!isBottomSheetExpanded)}>
                <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
                {!loading && !error && (
                    <span className="text-[11px] font-semibold text-gray-500">
                        {showList ? (
                            <>{scopeLabel} <span className="font-extrabold text-blue-600">{filteredData.length}개</span></>
                        ) : (
                            <>전체 대리점 <span className="font-extrabold text-gray-700">{allData.length}개</span></>
                        )}
                    </span>
                )}
            </div>
            
            <div className={`flex-1 flex flex-col overflow-hidden ${isBottomSheetExpanded ? '' : 'pointer-events-none'}`}>
                {!loading && !error && hasFilters && (
                    <div className="px-4 py-2 bg-white border-y border-gray-100 flex items-center justify-between text-xs shrink-0">
                        <span className="text-gray-600 font-medium">
                            {scopeLabel} <span className="font-extrabold text-blue-600">{filteredData.length}개</span>
                            {isSubFiltered && (
                                <span className="text-gray-400"> / {scopeLabel} 전체 {regionTotalCount}개</span>
                            )}
                        </span>
                        <button
                            onClick={resetFilters}
                            className="text-gray-500 hover:text-blue-600 font-semibold transition-colors"
                        >
                            필터 초기화
                        </button>
                    </div>
                )}
                <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-4 list-content-scroll">
                    {loading && <div className="text-center py-10 text-gray-500"><i className="fa-solid fa-spinner fa-spin fa-2x mb-4"></i><br/>데이터를 불러오는 중입니다...</div>}
                    {error && <div className="text-center py-10 text-red-500">데이터 로드 실패</div>}
                    {!loading && !error && showList && filteredData.length === 0 && <div className="text-center py-10 text-gray-500">조건에 맞는 대리점이 없습니다.</div>}
                    {!loading && !error && showList && filteredData.map((store) => (
                        <StoreCard 
                            key={getStoreKey(store)} 
                            store={store} 
                            setSelectedStore={setSelectedStore} 
                        />
                    ))}
                    {!loading && !error && !showList && (
                        <BrandInfo />
                    )}
                </div>
            </div>
        </aside>
    );
}

