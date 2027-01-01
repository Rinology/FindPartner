export const CONFIG = {
    // API Data Source (GAS Proxy)
    GAS_URL: "/api/gas-proxy",

    // Google reCAPTCHA v3 Site Key (퍼블릭 키)
    RECAPTCHA_SITE_KEY: "6LeqOogsAAAAAOQl8FdrYqQLdIEXwcvHk0Mmf5eo",

    // Map Configuration (Leaflet Tiles)
    MAP: {
        LIGHT_TILE: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        DARK_TILE: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        ATTRIBUTION: {
            OSM: "&copy; OpenStreetMap contributors",
            CARTO: "&copy; OpenStreetMap &copy; CartoDB"
        }
    },

    // External Map Service Links
    EXTERNAL_SERVICES: {
        NAVER_ROUTE: "https://map.naver.com/index.nhn",
        NAVER_SEARCH: "https://map.naver.com/v5/search/",
        KAKAO_CHANNEL: "https://pf.kakao.com/_xhxhRZxl/chat",
        REGIST_CENTER: "https://xtroncare.kr",
        PRODUCT_GUIDE: "https://xtron-guide.kr"
    },

    // 홈 화면 상단 공통 신제품/이벤트 배너 (CDN: https://cdn.xtron-guide.kr/...)
    // enabled를 true로 바꾸고 imageUrl을 입력하면 배너가 표시됩니다.
    HOME_EVENT_BANNER: {
        enabled: false,
        imageUrl: "", // 예: "https://cdn.xtron-guide.kr/Common-banner/event_banner.webp"
        alt: "퀄리스포츠 x 엑스트론 신제품 및 이벤트 안내",
        linkUrl: ""   // 선택 사항 (비워두면 클릭 없는 이미지 배너로 표시)
    }
};
