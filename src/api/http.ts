export type HTTPMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type Obj = {
    method: HTTPMethod;
    url: string;
    params?: Record<string, string | string[] | number>;
    data?: unknown;
}

const buildQuery = (params: Record<string, string | string[] | number>): string => {
    const parts: string[] = [];

    for (const key in params) {
        const value = params[key];

        if (Array.isArray(value)) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value.join(','))}`);
        } else {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
        }
    }

    return parts.join('&');
}

export const http = async (obj: Obj) => {
    const { method, params, data } = obj;
    let { url } = obj;

    if (params) {
        const query = buildQuery(params);
        if (query) {
            url += (url.includes('?') ? '&' : '?') + query;
        }
    }

    // 获取 token（从 localStorage、cookie、sessionStorage 均可）
    const token = localStorage.getItem('token');
    console.log('token: ' + token)

    const isFormData = data instanceof FormData;

    const config: RequestInit = {
        method,
        headers: {
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
            ...(token ? { token: token } : {})
        },
    };

    // body
    if (['POST', 'PUT'].includes(method) && data) {

        config.body = data instanceof FormData? data :JSON.stringify(data);
    }

    console.log('fetch request config:', config);
    console.log('url: ' + url)

    // 发起请求
    const res = await fetch(url, config);

    // 错误统一处理（拦截响应）
    if (res.status === 401) {
        // token 失效
        window.location.href = '/login';
    }


    return res;

}

