package com.algocraft.arena.modules.billing;

import com.algocraft.arena.common.error.BadRequestException;
import com.algocraft.arena.common.error.ForbiddenException;
import com.algocraft.arena.common.error.NotFoundException;
import com.algocraft.arena.integrations.payments.RazorpayClient;
import com.algocraft.arena.modules.billing.BillingTypes.CheckoutResponse;
import com.algocraft.arena.modules.billing.BillingTypes.PaymentSummary;
import com.algocraft.arena.modules.billing.BillingTypes.VerifyPaymentRequest;
import com.algocraft.arena.modules.user.User;
import com.algocraft.arena.modules.user.UserRepository;
import com.algocraft.arena.modules.user.UserTypes.UserProfile;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BillingService {

    private final PaymentOrderRepository orders;
    private final UserRepository users;
    private final RazorpayClient razorpay;
    private final Clock clock;

    public BillingService(
            PaymentOrderRepository orders,
            UserRepository users,
            RazorpayClient razorpay,
            Clock clock) {
        this.orders = orders;
        this.users = users;
        this.razorpay = razorpay;
        this.clock = clock;
    }

    @Transactional
    public CheckoutResponse createCheckout(long userId, String requestedPlan) {
        String plan = requestedPlan.strip().toUpperCase();
        int amountPaise = switch (plan) {
            case "PRO_MONTHLY" -> 9900;
            case "PRO_LIFETIME" -> 49900;
            default -> throw new BadRequestException("Unsupported plan: " + requestedPlan);
        };
        String receipt = "ac_" + userId + "_" + UUID.randomUUID().toString().substring(0, 8);
        String orderRef = razorpay.createOrder(amountPaise, "INR", receipt);

        PaymentOrder order = new PaymentOrder();
        order.setUserId(userId);
        order.setProvider(razorpay.isLiveMode() ? "RAZORPAY" : "RAZORPAY_SANDBOX");
        order.setOrderRef(orderRef);
        order.setPlan(plan);
        order.setAmountPaise(amountPaise);
        order.setCurrency("INR");
        order.setStatus("CREATED");
        orders.save(order);

        return new CheckoutResponse(
                orderRef, razorpay.getPublicKeyId(), amountPaise, "INR", plan, razorpay.isLiveMode());
    }

    @Transactional
    public UserProfile verifyAndActivate(long userId, VerifyPaymentRequest req) {
        PaymentOrder order = orders.findByOrderRef(req.orderRef())
                .orElseThrow(() -> new NotFoundException("Order not found: " + req.orderRef()));
        if (!order.getUserId().equals(userId)) {
            throw new ForbiddenException("Order belongs to another account");
        }
        if (!razorpay.verifySignature(req.orderRef(), req.paymentRef(), req.signature())) {
            throw new BadRequestException("Invalid Razorpay payment signature");
        }

        Instant now = clock.instant();
        if (!"PAID".equals(order.getStatus())) {
            order.setPaymentRef(req.paymentRef());
            order.setStatus("PAID");
            order.setPaidAt(now);
            orders.save(order);
        }

        User user = users.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        user.setPlan("PRO");
        user.setProUntil("PRO_LIFETIME".equals(order.getPlan())
                ? now.plus(3650, ChronoUnit.DAYS)
                : now.plus(30, ChronoUnit.DAYS));
        return UserProfile.from(users.save(user));
    }

    @Transactional(readOnly = true)
    public List<PaymentSummary> myHistory(long userId) {
        return orders.findTop10ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(PaymentSummary::from)
                .toList();
    }
}
