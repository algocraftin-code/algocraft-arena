package com.algocraft.arena.common.error;

import com.algocraft.arena.common.web.RequestId;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;

/** Common error body for every failed request. */
public record ApiError(Instant timestamp, int status, String error, String message, String path, String requestId) {

    public static ApiError of(HttpStatus status, String message, HttpServletRequest request) {
        return new ApiError(
                Instant.now(),
                status.value(),
                status.getReasonPhrase(),
                message,
                request.getRequestURI(),
                MDC.get(RequestId.MDC_KEY));
    }
}
