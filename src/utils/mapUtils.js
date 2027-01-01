const REGION_PREFIX_MAP = {
    '서울특별시': '서울', '서울시': '서울', '서울': '서울',
    '경기도': '경기', '경기': '경기',
    '인천광역시': '인천', '인천시': '인천', '인천': '인천',
    '강원특별자치도': '강원', '강원도': '강원', '강원': '강원',
    '충청북도': '충북', '충북': '충북',
    '충청남도': '충남', '충남': '충남',
    '대전광역시': '대전', '대전시': '대전', '대전': '대전',
    '세종특별자치시': '세종', '세종시': '세종', '세종': '세종',
    '경상북도': '경북', '경북': '경북',
    '경상남도': '경남', '경남': '경남',
    '대구광역시': '대구', '대구시': '대구', '대구': '대구',
    '울산광역시': '울산', '울산시': '울산', '울산': '울산',
    '부산광역시': '부산', '부산시': '부산', '부산': '부산',
    '전북특별자치도': '전북', '전라북도': '전북', '전북': '전북',
    '전라남도': '전남', '전남': '전남',
    '광주광역시': '광주', '광주시': '광주', '광주': '광주',
    '제주특별자치도': '제주', '제주도': '제주', '제주': '제주'
};

export function getStoreKey(store) {
    if (!store) return '';
    return store.id != null && store.id !== ''
        ? String(store.id)
        : `${store.name || ''}__${store.address || ''}`;
}

export function isStoreClosedToday(closedText) {
    if (!closedText || closedText === '없음') return false;
    const today = ['일', '월', '화', '수', '목', '금', '토'][new Date().getDay()];
    const sanitized = closedText.replace(/매월|매주|격주|공휴일|월말|월초/g, ' ');
    const dayRegex = new RegExp(`(^|[\\s,/·(~-])${today}(요일)?($|[\\s,/·)~-])`);
    return dayRegex.test(sanitized);
}

export function extractRegionFromAddress(address) {
    if (!address || typeof address !== 'string') return null;
    const firstToken = address.trim().split(/\s+/)[0];
    return REGION_PREFIX_MAP[firstToken] || null;
}

export function formatBranchName(branch) {
    if (!branch) return '';
    const trimmed = branch.trim();
    if (trimmed.endsWith('점')) {
        // 이미 퀄리스포츠가 포함되어 있다면 중복 추가 방지
        if (trimmed.includes('퀄리스포츠')) return trimmed;
        return `퀄리스포츠 ${trimmed}`;
    }
    return '';
}

export function getStoreLatLng(store) {
    let lat = null;
    let lng = null;

    if (store.lat && store.lng) {
        lat = parseFloat(store.lat);
        lng = parseFloat(store.lng);
    }
    else if (store.coord || store.coordinates) {
        const coordStr = store.coord || store.coordinates;
        if (typeof coordStr === 'string' && coordStr.includes(',')) {
            const parts = coordStr.split(',');
            if (parts.length === 2) {
                lat = parseFloat(parts[0].trim());
                lng = parseFloat(parts[1].trim());
            }
        }
    }

    if (lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng)) {
        return { lat, lng };
    }
    return null;
}

export function calculateDistance(lat1, lon1, lat2, lon2) {
    const toRad = x => x * Math.PI / 180;
    const R = 6371; // Earth's radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

export function getClosestStoreRegion(stores, userLat, userLng) {
    if (!stores || stores.length === 0 || !userLat || !userLng) return null;

    let closestStore = null;
    let minDistance = Infinity;

    stores.forEach(store => {
        const pos = getStoreLatLng(store);
        if (pos) {
            const d = calculateDistance(userLat, userLng, pos.lat, pos.lng);
            if (d < minDistance) {
                minDistance = d;
                closestStore = store;
            }
        }
    });

    if (closestStore && closestStore.address) {
        return extractRegionFromAddress(closestStore.address);
    }

    return null;
}

export function getMarkerIcon(category, grade, isSelected = false) {
    const L = window.L;
    if (!L) return null;

    // 선택 효과: 어색한 배경색 제거, 크기 125%로 확대 (요청 1, 4), 선택시 부유 효과(둥실둥실) 추가
    const selectedClass = isSelected ? 'scale-125 transition-transform animate-float' : 'transition-transform';
    const selectedStyle = isSelected ? 'filter: drop-shadow(0 0 12px rgba(59,130,246,0.9));' : '';

    if (grade === 'S') {
        let gradeClass = `grade-s-star`;
        return L.divIcon({
            className: `custom-pin premium-pin ${gradeClass} flex items-center justify-center ${isSelected ? 'z-[9999]' : ''}`,
            html: `<i class="fa-solid fa-star drop-shadow-sm ${selectedClass}" style="font-size: 42px; color: #FFD700; text-shadow: 0 0 5px rgba(255, 215, 0, 0.5), -1px -1px 0 rgba(255, 255, 255, 0.9) inset, 1px 1px 2px rgba(255, 255, 255, 0.8); ${selectedStyle}"></i>`,
            iconSize: isSelected ? [48, 48] : [42, 42],
            iconAnchor: isSelected ? [24, 24] : [21, 21],
            popupAnchor: [0, -20]
        });
    }

    // 일반 대리점 핀 색상 브랜드 블루로 변경 (요청 8)
    let color = '#2f6286';
    if (category === 'testride') color = '#72bf44';
    if (category === 'onecare') color = '#3a86ff';

    return L.divIcon({
        className: `custom-pin flex items-center justify-center ${isSelected ? 'z-[9999]' : ''}`,
        html: `<i class="fa-solid fa-location-dot ${selectedClass}" style="color:${color}; font-size:30px; drop-shadow: 0 4px 6px rgba(0,0,0,0.3); ${selectedStyle}"></i>`,
        iconSize: isSelected ? [36, 36] : [30, 30],
        iconAnchor: isSelected ? [18, 36] : [15, 30],
        popupAnchor: [0, -32]
    });
}

export function openNaverNavi(store) {
    const pos = getStoreLatLng(store);
    if (!pos) {
        alert("해당 매장의 위치 정보를 찾을 수 없습니다.");
        return;
    }
    const name = store.name || '';
    let url = `https://map.naver.com/index.nhn?elat=${pos.lat}&elng=${pos.lng}&etext=${encodeURIComponent(name)}&menu=route`;
    // 내 위치 권한 허용시 위치 전송
    if (window.userLocation) {
        url += `&slat=${window.userLocation.lat}&slng=${window.userLocation.lng}&stext=${encodeURIComponent('내위치')}`;
    }
    window.open(url, '_blank');
}

export function getBrandsFromStore(store) {
    if (!store) return [];
    if (store.brands) {
        return store.brands.split(',').map(b => b.trim()).filter(Boolean);
    }
    if (store.brand) {
        return store.brand.split(',').map(b => b.trim()).filter(Boolean);
    }
    return [];
}

export function getDisplayBrands(store) {
    const rawBrands = getBrandsFromStore(store);
    let displayBrands = [];
    rawBrands.forEach(b => {
        if (!displayBrands.includes(b)) {
            displayBrands.push(b);
        }
    });
    return displayBrands;
}

export function getBrandBadgeClass(brand) {
    let bgClass = "bg-gray-100 text-gray-600";
    if (brand === '퀄리스포츠') {
        bgClass = "bg-[#2f6286] text-white shadow-sm";
    } else if (brand === '엑스트론') {
        bgClass = "bg-[#231f20] text-white shadow-sm";
    } else if (brand === '퀄리바이크') {
        bgClass = "bg-[#72bf44] text-white shadow-sm";
    } else if (brand === '케어엑스' || brand === '케이엑스') {
        bgClass = "bg-[#ff3b30] text-white shadow-sm";
    }
    return bgClass;
}
