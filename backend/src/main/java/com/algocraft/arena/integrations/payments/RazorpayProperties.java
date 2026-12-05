package com.algocraft.arena.integrations.payments;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Razorpay checkout settings from {@code app.razorpay.*}. Blank keys enable safe Sandbox Checkout mode. */
@ConfigurationProperties("app.razorpay")
public record RazorpayProperties(String keyId, String keySecret) {

    public boolean isLiveConfigured() {
        return keyId != null && !keyId.isBlank() && keySecret != null && !keySecret.isBlank();
    }
}
