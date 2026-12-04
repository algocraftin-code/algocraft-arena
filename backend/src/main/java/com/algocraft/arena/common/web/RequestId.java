package com.algocraft.arena.common.web;

import java.util.UUID;

/** Request correlation key stored in MDC and returned in X-Request-Id header. */
public final class RequestId {

    public static final String HEADER = "X-Request-Id";
    public static final String MDC_KEY = "requestId";

    private RequestId() {}

    public static String nextOr(String incoming) {
        if (incoming != null && !incoming.isBlank() && incoming.length() <= 64) {
            return incoming.strip();
        }
        return UUID.randomUUID().toString();
    }
}
