package com.algocraft.arena.modules.billing;

import com.algocraft.arena.common.response.ListResponse;
import com.algocraft.arena.modules.billing.BillingTypes.CheckoutRequest;
import com.algocraft.arena.modules.billing.BillingTypes.CheckoutResponse;
import com.algocraft.arena.modules.billing.BillingTypes.PaymentSummary;
import com.algocraft.arena.modules.billing.BillingTypes.VerifyPaymentRequest;
import com.algocraft.arena.modules.user.UserTypes.UserProfile;
import com.algocraft.arena.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentsController {

    private final BillingService billing;

    public PaymentsController(BillingService billing) {
        this.billing = billing;
    }

    @PostMapping("/checkout")
    public CheckoutResponse checkout(
            @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CheckoutRequest request) {
        return billing.createCheckout(CurrentUser.from(jwt).id(), request.plan());
    }

    @PostMapping("/verify")
    public UserProfile verify(
            @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody VerifyPaymentRequest request) {
        return billing.verifyAndActivate(CurrentUser.from(jwt).id(), request);
    }

    @GetMapping("/history")
    public ListResponse<PaymentSummary> history(@AuthenticationPrincipal Jwt jwt) {
        return ListResponse.of(billing.myHistory(CurrentUser.from(jwt).id()));
    }
}
