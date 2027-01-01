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
    }
};
