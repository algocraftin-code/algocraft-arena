package com.algocraft.arena;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest
@AutoConfigureMockMvc
class AlgoCraftArenaTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Test
    void fullArenaFlowRegisterSolveBattleAndInterview() throws Exception {
        // 1. Seeded problems (20 across Core, Blind 75, Striver Top) & daily challenge are publicly browsable
        mockMvc.perform(get("/api/v1/problems"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(20))
                .andExpect(jsonPath("$.items[0].slug").value("two-sum"));

        mockMvc.perform(get("/api/v1/problems?sheet=BLIND_75"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(6));

        mockMvc.perform(get("/api/v1/problems/daily"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").isNotEmpty());

        // 2. Register two players
        String tokenA = registerAndGetToken("player_one", "p1@algocraft.dev");
        String tokenB = registerAndGetToken("player_two", "p2@algocraft.dev");

        // 3. Submit a real Java solution to Two Sum
        String javaTwoSum =
                """
                import java.util.*;
                public class Main {
                    public static void main(String[] args) {
                        Scanner sc = new Scanner(System.in);
                        int n = sc.nextInt();
                        int[] nums = new int[n];
                        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
                        int target = sc.nextInt();
                        Map<Integer, Integer> map = new HashMap<>();
                        for (int i = 0; i < n; i++) {
                            int need = target - nums[i];
                            if (map.containsKey(need)) {
                                System.out.println(map.get(need) + " " + i);
                                return;
                            }
                            map.put(nums[i], i);
                        }
                    }
                }
                """;

        String submitBody = jsonMapper.writeValueAsString(
                java.util.Map.of("problemId", 1, "language", "java", "sourceCode", javaTwoSum));

        mockMvc.perform(post("/api/v1/submissions")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(submitBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verdict").value("ACCEPTED"))
                .andExpect(jsonPath("$.passedTests").value(3));

        // 4. Create 1v1 battle room as player A, join as player B, win as player B
        MvcResult createRes = mockMvc.perform(post("/api/v1/battles")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"problemId\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("WAITING"))
                .andReturn();
        String roomCode = jsonMapper.readTree(createRes.getResponse().getContentAsString())
                .get("roomCode")
                .asString();

        mockMvc.perform(post("/api/v1/battles/" + roomCode + "/join")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        String battleBody = jsonMapper.writeValueAsString(
                java.util.Map.of("language", "java", "sourceCode", javaTwoSum));
        mockMvc.perform(post("/api/v1/battles/" + roomCode + "/submit")
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(battleBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.wonBattle").value(true))
                .andExpect(jsonPath("$.room.status").value("COMPLETED"));

        // 5. AI Interview evaluation works cleanly
        String interviewBody = jsonMapper.writeValueAsString(
                java.util.Map.of(
                        "problemId", 1,
                        "language", "java",
                        "sourceCode", javaTwoSum,
                        "explanation", "Using a HashMap gives O(n) time."));
        MvcResult intRes = mockMvc.perform(post("/api/v1/interviews")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(interviewBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verdict").value("ACCEPTED"))
                .andReturn();

        JsonNode intJson = jsonMapper.readTree(intRes.getResponse().getContentAsString());
        assertThat(intJson.get("score").asInt()).isGreaterThanOrEqualTo(50);

        // 6. Episode 2: Daily streak increments & instant vs-bot duel works
        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStreak").value(1))
                .andExpect(jsonPath("$.bestStreak").value(1));

        MvcResult botCreate = mockMvc.perform(post("/api/v1/battles")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"problemId\":1}"))
                .andExpect(status().isCreated())
                .andReturn();
        String botRoom = jsonMapper.readTree(botCreate.getResponse().getContentAsString())
                .get("roomCode")
                .asString();

        mockMvc.perform(post("/api/v1/battles/" + botRoom + "/vs-bot")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.vsBot").value(true))
                .andExpect(jsonPath("$.guest.username").value("algo_bot"));

        // 7. Episode 3: Razorpay PRO checkout & verify upgrades user plan to PRO
        MvcResult checkoutRes = mockMvc.perform(post("/api/v1/payments/checkout")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"plan\":\"PRO_MONTHLY\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.amountPaise").value(9900))
                .andReturn();
        String orderRef = jsonMapper.readTree(checkoutRes.getResponse().getContentAsString())
                .get("orderRef")
                .asString();

        String verifyBody = jsonMapper.writeValueAsString(
                java.util.Map.of("orderRef", orderRef, "paymentRef", "pay_demo_12345", "signature", "demo"));
        mockMvc.perform(post("/api/v1/payments/verify")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(verifyBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.plan").value("PRO"));
    }

    private String registerAndGetToken(String username, String email) throws Exception {
        String body = jsonMapper.writeValueAsString(
                java.util.Map.of("username", username, "email", email, "password", "secret123"));
        MvcResult res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn();
        return jsonMapper.readTree(res.getResponse().getContentAsString())
                .get("accessToken")
                .asString();
    }
}
