package com.algocraft.arena.modules.billing;

import jakarta.validation.constraints.NotBlank;
import java.time.Instant;

public final class BillingTypes {

    private BillingTypes() {}

    public record CheckoutRequest(@NotBlank String plan) {}

    public record CheckoutResponse(
            String orderRef,
            String keyId,
            int amountPaise,
            String currency,
            String plan,
            boolean liveMode) {}

    public record VerifyPaymentRequest(
            @NotBlank String orderRef,
            @NotBlank String paymentRef,
            String signature) {}

    public record PaymentSummary(
            Long id,
            String provider,
            String orderRef,
            String paymentRef,
            String plan,
            int amountPaise,
            String currency,
            String status,
            Instant paidAt) {

        public static PaymentSummary from(PaymentOrder o) {
            return new PaymentSummary(
                    o.getId(),
                    o.getProvider(),
                    o.getOrderRef(),
                    o.getPaymentRef(),
                    o.getPlan(),
                    o.getAmountPaise(),
                    o.getCurrency(),
                    o.getStatus(),
                    o.getPaidAt());
        }
    }
}
