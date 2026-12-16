export class ApiError extends Error {
  constructor(messageOrKind, optionsOrMessage = {}, maybeOptions = {}) {
    let kind;
    let message;
    let opts;
    if (typeof optionsOrMessage === "string") {
      kind = messageOrKind;
      message = optionsOrMessage;
      opts = maybeOptions || {};
    } else {
      message = messageOrKind;
      opts = optionsOrMessage || {};
      kind = opts.kind || "http";
    }
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = opts.status;
    this.code = opts.code;
    this.details = opts.details;
    this.url = opts.url;
    this.cause = opts.cause;
  }
}

export function buildUrl(baseUrl, path, query = {}) {
  if (!baseUrl || typeof baseUrl !== "string") {
    throw new TypeError("Некорректный baseUrl");
  }
  const baseWithSlash = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";
  const relPath = path.startsWith("/") ? path.slice(1) : path;
  const fullUrl = new URL(relPath, baseWithSlash);

  if (query && typeof query === "object") {
    const keys = Object.keys(query);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = query[k];
      if (v !== undefined && v !== null && v !== "") {
        fullUrl.searchParams.set(k, String(v));
      }
    }
  }

  return fullUrl.toString();
}

export function createApiClient(config) {
  if (!config || typeof config !== "object") {
    throw new TypeError("Конфигурация должна быть объектом");
  }

  const baseUrl = config.baseUrl;
  const fetchFn = config.fetchFn !== undefined ? config.fetchFn : globalThis.fetch;
  const timeoutMs = config.timeoutMs !== undefined ? config.timeoutMs : 5000;

  if (typeof baseUrl !== "string") {
    throw new TypeError("baseUrl должен быть строкой");
  }

  let parsedBase;
  try {
    parsedBase = new URL(baseUrl);
  } catch {
    throw new TypeError("Некорректный baseUrl");
  }

  if (parsedBase.protocol !== "http:" && parsedBase.protocol !== "https:") {
    throw new TypeError("Протокол должен быть http или https");
  }
  if (parsedBase.search || parsedBase.hash) {
    throw new TypeError("baseUrl не должен содержать query или hash");
  }
  if (typeof fetchFn !== "function") {
    throw new TypeError("fetchFn должен быть функцией");
  }
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError("timeoutMs должен быть положительным целым числом");
  }

  return {
    async requestJson(path, options = {}) {
      const query = options.query;
      const signal = options.signal;
      const reqTimeout = options.timeoutMs !== undefined ? options.timeoutMs : timeoutMs;
      const requestUrl = buildUrl(baseUrl, path, query);

      const timerSignal = AbortSignal.timeout(reqTimeout);
      const combinedSignal = signal ? AbortSignal.any([signal, timerSignal]) : timerSignal;

      let response;
      try {
        response = await fetchFn(requestUrl, {
          method: "GET",
          headers: { Accept: "application/json" },
          signal: combinedSignal,
        });
      } catch (err) {
        if (err && (err.name === "AbortError" || err.name === "TimeoutError")) {
          if (signal && signal.aborted) {
            throw new ApiError("aborted", "Запрос был отменён", { url: requestUrl, cause: err });
          }
          throw new ApiError("timeout", "Превышено время ожидания запроса", { url: requestUrl, cause: err });
        }
        throw new ApiError("network", "Сетевая ошибка при выполнении запроса", { url: requestUrl, cause: err });
      }

      if (!response || typeof response.json !== "function") {
        throw new ApiError("invalid-response", "Получен некорректный ответ", { url: requestUrl });
      }

      let payload = null;
      const contentType = response.headers.get("content-type") || "";

      if (response.status !== 204) {
        try {
          payload = await response.json();
        } catch (err) {
          if (!response.ok) {
            throw new ApiError("http", "HTTP Error " + response.status, {
              status: response.status,
              url: requestUrl,
            });
          }
          throw new ApiError("invalid-response", "Некорректный формат JSON", { url: requestUrl, cause: err });
        }
      }

      if (!response.ok) {
        const errInfo = (payload && (payload.error || payload)) || {};
        throw new ApiError("http", errInfo.message || "HTTP Error " + response.status, {
          status: response.status,
          code: errInfo.code,
          details: errInfo.details,
          url: requestUrl,
        });
      }

      if (response.status !== 204 && !contentType.includes("application/json")) {
        throw new ApiError("invalid-response", "Ожидался ответ с типом application/json", { url: requestUrl });
      }

      return payload;
    },
  };
}
