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

    if (grade === 'S') {
        const w = isSelected ? 42 : 36;
        const h = isSelected ? 51 : 44;
        const shadow = isSelected
            ? 'filter: drop-shadow(0 0 11px rgba(255,225,0,0.95));'
            : 'filter: drop-shadow(0 2px 4px rgba(0,0,0,0.24));';
        return L.divIcon({
            className: `custom-pin premium-pin grade-s-star flex items-end justify-center ${isSelected ? 'z-[9999]' : ''}`,
            html: `<svg width="${w}" height="${h}" viewBox="0 0 32 39" style="transform-origin: bottom center; ${shadow}" class="transition-transform">
                <path d="M16 1.5C8 1.5 1.5 8 1.5 16c0 10.2 14.5 21.5 14.5 21.5S30.5 26.2 30.5 16C30.5 8 24 1.5 16 1.5z" fill="#ffffff" stroke="#FACC15" stroke-width="1.3"/>
                <path d="M16 7.4l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9L16 7.4z" fill="#FFE100" stroke="#EAB308" stroke-width="0.5" stroke-linejoin="round"/>
                <path d="M16 8.6l2.1 4.3-2.1 1.4-2.1-1.4L16 8.6z" fill="#FFFDE7" opacity="0.9"/>
                <path d="M9.6 14.6l4.4-.6.8 1.6-3.2 1.8-2-2.8z" fill="#FEF08A" opacity="0.65"/>
            </svg>`,
            iconSize: [w, h],
            iconAnchor: [w / 2, h],
            popupAnchor: [0, -(h - 2)]
        });
    }

    let color = '#2f6286';
    if (category === 'testride') color = '#72bf44';
    if (category === 'onecare') color = '#3a86ff';

    const w = isSelected ? 32 : 26;
    const h = isSelected ? 40 : 33;
    const shadow = isSelected
        ? 'filter: drop-shadow(0 0 10px rgba(59,130,246,0.85));'
        : 'filter: drop-shadow(0 2px 3px rgba(0,0,0,0.25));';

    return L.divIcon({
        className: `custom-pin flex items-end justify-center ${isSelected ? 'z-[9999]' : ''}`,
        html: `<svg width="${w}" height="${h}" viewBox="0 0 24 30" style="transform-origin: bottom center; ${shadow}" class="transition-transform">
            <path d="M12 1C5.9 1 1 5.9 1 12c0 7.7 11 17 11 17s11-9.3 11-17C23 5.9 18.1 1 12 1z" fill="${color}" stroke="#ffffff" stroke-width="1.8"/>
            <circle cx="12" cy="11.5" r="4" fill="#ffffff"/>
        </svg>`,
        iconSize: [w, h],
        iconAnchor: [w / 2, h],
        popupAnchor: [0, -(h - 1)]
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
    let badgeClass = "bg-white text-gray-600 border border-gray-300";
    if (brand === '퀄리스포츠') {
        badgeClass = "bg-white text-[#2f6286] border border-[#2f6286]/45";
    } else if (brand === '엑스트론') {
        badgeClass = "bg-white text-[#231f20] border border-[#231f20]/35";
    } else if (brand === '퀄리바이크') {
        badgeClass = "bg-white text-[#4b8a24] border border-[#72bf44]/60";
    } else if (brand === '케어엑스' || brand === '케이엑스') {
        badgeClass = "bg-white text-[#d92b22] border border-[#ff3b30]/45";
    }
    return badgeClass;
}

export function getTechSupportScopes(store) {
    const raw = store?.techSupport;
    if (!raw || typeof raw !== 'string') return [];
    const seen = new Set();
    return raw
        .split(',')
        .map(item => item.trim())
        .filter(item => {
            if (!item || seen.has(item)) return false;
            seen.add(item);
            return true;
        });
}

export function hasTechSupport(store) {
    return getTechSupportScopes(store).length > 0;
}

export function isTestRideAvailable(store) {
    return store?.testRide === 'O' || store?.testRide === '시승가능';
}
