package com.algocraft.arena.integrations.payments;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Creates Razorpay Orders and verifies HMAC-SHA256 payment signatures (with sandbox fallback when keys are blank). */
@Service
public class RazorpayClient {

    private final RazorpayProperties properties;
    private final JsonMapper jsonMapper;
    private final HttpClient httpClient;

    public RazorpayClient(RazorpayProperties properties, JsonMapper jsonMapper) {
        this.properties = properties;
        this.jsonMapper = jsonMapper;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    }

    public boolean isLiveMode() {
        return properties.isLiveConfigured();
    }

    public String getPublicKeyId() {
        return properties.isLiveConfigured() ? properties.keyId() : "rzp_test_sandbox_demo";
    }

    public String createOrder(int amountPaise, String currency, String receipt) {
        if (!properties.isLiveConfigured()) {
            return "order_demo_" + receipt;
        }
        try {
            String auth = Base64.getEncoder()
                    .encodeToString((properties.keyId() + ":" + properties.keySecret()).getBytes(StandardCharsets.UTF_8));
            String body = jsonMapper.writeValueAsString(Map.of(
                    "amount", amountPaise,
                    "currency", currency,
                    "receipt", receipt));
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.razorpay.com/v1/orders"))
                    .timeout(Duration.ofSeconds(12))
                    .header("Authorization", "Basic " + auth)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode root = jsonMapper.readTree(response.body());
                return root.path("id").asString("order_demo_" + receipt);
            }
            throw new IllegalStateException("Razorpay order creation failed (" + response.statusCode() + ")");
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to create Razorpay order: " + ex.getMessage(), ex);
        }
    }

    public boolean verifySignature(String orderId, String paymentId, String signature) {
        if (!properties.isLiveConfigured()) {
            return orderId != null && orderId.startsWith("order_demo_") && paymentId != null && !paymentId.isBlank();
        }
        if (orderId == null || paymentId == null || signature == null) {
            return false;
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(properties.keySecret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal((orderId + "|" + paymentId).getBytes(StandardCharsets.UTF_8));
            String expectedHex = HexFormat.of().formatHex(digest);
            return MessageDigest.isEqual(
                    expectedHex.getBytes(StandardCharsets.UTF_8),
                    signature.strip().toLowerCase().getBytes(StandardCharsets.UTF_8));
        } catch (Exception ex) {
            return false;
        }
    }
}
