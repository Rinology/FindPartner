import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

// [보안/환경] 환경 변수 값 정제 (따옴표 및 공백 제거)
const cleanEnv = (val) => (val ? val.replace(/['"]/g, "").trim() : "");

// 1. Upstash Redis 및 Ratelimit 초기화
const UPSTASH_URL = cleanEnv(process.env.UPSTASH_REDIS_REST_URL);
const UPSTASH_TOKEN = cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN);

const redis = (UPSTASH_URL && UPSTASH_TOKEN) ? new Redis({
  url: UPSTASH_URL,
  token: UPSTASH_TOKEN,
}) : null;

const MAX_REQUESTS = parseInt(cleanEnv(process.env.RATE_LIMIT_MAX) || '50', 10);
const WINDOW_SECONDS = Math.floor(parseInt(cleanEnv(process.env.RATE_LIMIT_WINDOW_MS) || '60000', 10) / 1000);

const ratelimit = redis ? new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(MAX_REQUESTS, `${WINDOW_SECONDS} s`),
  analytics: true,
}) : null;

export default async function handler(req, res) {
  // 1. 환경 변수 설정값 불러오기
  const allowedOrigin = cleanEnv(process.env.ALLOWED_ORIGIN) || 'https://www.xtronmap.kr';
  const GAS_URL = cleanEnv(process.env.GAS_URL);
  const API_TOKEN = cleanEnv(process.env.API_TOKEN);

  // 2. [보안] 출처(Origin) 및 직접 접속 검증
  const origin = req.headers.origin || "";
  const referer = req.headers.referer || "";
  const requestOrigin = origin || referer || "";
  
  const isLocalhost = req.headers.host && (req.headers.host.includes('localhost') || req.headers.host.includes('127.0.0.1'));
  
  let isAllowed = isLocalhost;
  
  if (!isAllowed && requestOrigin) {
    try {
      const originUrl = new URL(requestOrigin);
      // 포트가 다를 수 있으므로 hostname 체크
      if (originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1') {
        isAllowed = true;
      } else if (originUrl.origin === allowedOrigin || requestOrigin === allowedOrigin) {
        isAllowed = true;
      }
    } catch {
      // URL 파싱 실패시 완전히 일치하는 경우만 허용
      if (requestOrigin === allowedOrigin) {
        isAllowed = true;
      }
    }
  }

  if (!isAllowed) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(`[403 Forbidden] 허용되지 않은 접근: ${requestOrigin}`);
    }
    return res.status(403).json({ error: "Forbidden: 허용되지 않은 접근입니다." });
  }

  // 3. CORS 헤더 설정
  let refererOrigin = null;
  if (referer) {
    try {
      refererOrigin = new URL(referer).origin;
    } catch {
      refererOrigin = null;
    }
  }
  const actualOrigin = origin || refererOrigin || allowedOrigin;
  res.setHeader('Access-Control-Allow-Origin', actualOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Recaptcha-Token');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // [신규] reCAPTCHA v3 검증 (로컬호스트에서는 검증 생략하여 로딩 실패 방지)
  const recaptchaToken = req.headers['x-recaptcha-token'];
  const RECAPTCHA_SECRET_KEY = cleanEnv(process.env.RECAPTCHA_SECRET_KEY);

  if (!isLocalhost && RECAPTCHA_SECRET_KEY && recaptchaToken) {
    try {
      const verifyRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `secret=${RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`
      });
      const verifyData = await verifyRes.json();
      
      if (!verifyData.success || verifyData.score < 0.5) {
        if (process.env.NODE_ENV === 'development') {
          console.warn(`[403 Forbidden] 봇 접근 감지 (Score: ${verifyData.score})`);
        }
        return res.status(403).json({ error: "Forbidden: 비정상적인 접근이 감지되었습니다." });
      }
    } catch (err) {
      console.error("reCAPTCHA 검증 중 오류:", err.message);
    }
  } else if (!isLocalhost && RECAPTCHA_SECRET_KEY && !recaptchaToken) {
    // 시크릿 키는 설정되어 있는데 토큰이 없는 경우 차단 (로컬 예외)
    return res.status(403).json({ error: "Forbidden: reCAPTCHA 토큰이 필요합니다." });
  }

  // 4. [보안] Upstash 기반 IP Rate Limiting
  if (ratelimit) {
    const forwarded = req.headers['x-forwarded-for'];
    const ip = typeof forwarded === 'string' ? forwarded.split(',')[0] : req.socket?.remoteAddress || '127.0.0.1';
    
    try {
      const { success, limit, reset, remaining } = await ratelimit.limit(`ratelimit_${ip}`);
      res.setHeader('X-RateLimit-Limit', limit.toString());
      res.setHeader('X-RateLimit-Remaining', remaining.toString());
      res.setHeader('X-RateLimit-Reset', reset.toString());

      if (!success) {
        return res.status(429).json({ error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." });
      }
    } catch (error) {
      console.error('Rate Limit Error:', error.message);
    }
  }

  // 5. GAS 통신 로직
  if (!GAS_URL) {
    return res.status(500).json({ error: "서버 설정 오류: GAS_URL이 설정되지 않았습니다." });
  }
 
  try {
    const url = new URL(GAS_URL);
    if (API_TOKEN) url.searchParams.append('key', API_TOKEN);
    
    // GET 요청 파라미터 전달
    if (req.method === 'GET') {
      for (const [key, value] of Object.entries(req.query)) {
        url.searchParams.append(key, value);
      }
    }

    const options = { method: req.method };

    // POST 요청 바디 전달
    if (req.method === 'POST') {
      options.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      options.headers = { 'Content-Type': 'application/json' };
    }

    // [신규] Redis 캐시 확인 (GET 요청 한정, 5분 유지)
    const CACHE_KEY = `gas_cache_${req.method}_${JSON.stringify(req.query || {})}`;
    const CACHE_TTL = 300; 

    if (redis && req.method === 'GET') {
      try {
        const cachedData = await redis.get(CACHE_KEY);
        if (cachedData) {
          const result = typeof cachedData === 'string' ? JSON.parse(cachedData) : cachedData;
          return res.status(200).json(result);
        }
      } catch (cacheErr) {
        console.error('Cache Get Error:', cacheErr.message);
      }
    }

    const response = await fetch(url.toString(), options);
    const data = await response.json();

    // [신규] 성공적인 GET 응답에 한해 Redis에 캐시 저장
    if (redis && req.method === 'GET' && response.ok && !data.error) {
      try {
        await redis.set(CACHE_KEY, JSON.stringify(data), { ex: CACHE_TTL });
      } catch (cacheErr) {
        console.error('Cache Set Error:', cacheErr.message);
      }
    }

    return res.status(200).json(data);
    
  } catch (error) {
    console.error('GAS Connection Error:', error.message);
    return res.status(500).json({ error: "데이터 서버 통신 중 오류가 발생했습니다." }); 
  }
}