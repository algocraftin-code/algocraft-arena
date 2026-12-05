package com.algocraft.arena.modules.battle;

import com.algocraft.arena.common.error.BadRequestException;
import com.algocraft.arena.common.error.ConflictException;
import com.algocraft.arena.common.error.ForbiddenException;
import com.algocraft.arena.common.error.NotFoundException;
import com.algocraft.arena.modules.battle.BattleTypes.BattlePlayerInfo;
import com.algocraft.arena.modules.battle.BattleTypes.BattleRoomResponse;
import com.algocraft.arena.modules.battle.BattleTypes.BattleSubmitRequest;
import com.algocraft.arena.modules.battle.BattleTypes.BattleSubmitResponse;
import com.algocraft.arena.modules.battle.BattleTypes.CreateBattleRequest;
import com.algocraft.arena.modules.problem.Problem;
import com.algocraft.arena.modules.problem.ProblemRepository;
import com.algocraft.arena.modules.submission.SubmissionService;
import com.algocraft.arena.modules.submission.SubmissionTypes.SubmissionResponse;
import com.algocraft.arena.modules.submission.SubmissionTypes.SubmitCodeRequest;
import com.algocraft.arena.modules.user.User;
import com.algocraft.arena.modules.user.UserRepository;
import java.security.SecureRandom;
import java.time.Clock;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BattleService {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BattleRepository battles;
    private final ProblemRepository problems;
    private final UserRepository users;
    private final SubmissionService submissionService;
    private final BattleStreamBroker streamBroker;
    private final Clock clock;

    public BattleService(
            BattleRepository battles,
            ProblemRepository problems,
            UserRepository users,
            SubmissionService submissionService,
            BattleStreamBroker streamBroker,
            Clock clock) {
        this.battles = battles;
        this.problems = problems;
        this.users = users;
        this.submissionService = submissionService;
        this.streamBroker = streamBroker;
        this.clock = clock;
    }

    @Transactional
    public BattleRoomResponse createRoom(long hostUserId, CreateBattleRequest req) {
        Problem problem = selectProblem(req == null ? null : req.problemId());
        BattleRoom room = new BattleRoom();
        room.setRoomCode(generateRoomCode());
        room.setProblemId(problem.getId());
        room.setHostUserId(hostUserId);
        room.setStatus("WAITING");
        return toResponse(battles.save(room));
    }

    @Transactional(readOnly = true)
    public List<BattleRoomResponse> listOpenRooms() {
        return battles.findTop10ByStatusOrderByCreatedAtDesc("WAITING").stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public BattleRoomResponse getRoom(String roomCode) {
        return toResponse(requireRoom(roomCode));
    }

    @Transactional
    public BattleRoomResponse joinRoom(long guestUserId, String roomCode) {
        BattleRoom room = requireRoom(roomCode);
        if (room.getHostUserId().equals(guestUserId)) {
            return toResponse(room);
        }
        if (room.getGuestUserId() != null && !room.getGuestUserId().equals(guestUserId)) {
            throw new ConflictException("Battle room is already full");
        }
        if ("COMPLETED".equals(room.getStatus())) {
            throw new ConflictException("Battle room has already ended");
        }
        room.setGuestUserId(guestUserId);
        room.setStatus("IN_PROGRESS");
        room.setStartedAt(clock.instant());
        BattleRoomResponse response = toResponse(battles.save(room));
        streamBroker.publish(response);
        return response;
    }

    /** Starts an instant 1v1 duel against @algo_bot when no human rival is waiting. */
    @Transactional
    public BattleRoomResponse startBotDuel(long hostUserId, String roomCode) {
        BattleRoom room = requireRoom(roomCode);
        if (!room.getHostUserId().equals(hostUserId)) {
            throw new ForbiddenException("Only the room host can summon @algo_bot");
        }
        if ("COMPLETED".equals(room.getStatus())) {
            throw new ConflictException("Battle room has already ended");
        }
        if (room.getGuestUserId() != null) {
            return toResponse(room);
        }
        User bot = ensureBotUser();
        room.setGuestUserId(bot.getId());
        room.setVsBot(true);
        room.setStatus("IN_PROGRESS");
        room.setStartedAt(clock.instant());
        BattleRoomResponse response = toResponse(battles.save(room));
        streamBroker.publish(response);
        return response;
    }

    @Transactional
    public BattleSubmitResponse submitSolution(long userId, String roomCode, BattleSubmitRequest req) {
        BattleRoom room = requireRoom(roomCode);
        boolean isParticipant = userId == room.getHostUserId()
                || (room.getGuestUserId() != null && userId == room.getGuestUserId());
        if (!isParticipant) {
            throw new ForbiddenException("Join the battle room before submitting");
        }
        if ("COMPLETED".equals(room.getStatus())) {
            throw new ConflictException("Battle already finished");
        }

        SubmissionResponse sub = submissionService.submit(
                userId, new SubmitCodeRequest(room.getProblemId(), req.language(), req.sourceCode()));

        boolean wonBattle = false;
        if ("ACCEPTED".equals(sub.verdict()) && room.getWinnerUserId() == null) {
            room.setWinnerUserId(userId);
            room.setStatus("COMPLETED");
            room.setEndedAt(clock.instant());
            battles.save(room);
            settleElo(room, userId);
            wonBattle = true;
        }
        BattleRoomResponse updated = toResponse(room);
        streamBroker.publish(updated);
        return new BattleSubmitResponse(sub, updated, wonBattle);
    }

    private void settleElo(BattleRoom room, long winnerId) {
        User winner = users.findById(winnerId).orElse(null);
        if (winner != null) {
            winner.setEloRating(winner.getEloRating() + 25);
            winner.setWins(winner.getWins() + 1);
            users.save(winner);
        }
        Long opponentId = winnerId == room.getHostUserId() ? room.getGuestUserId() : room.getHostUserId();
        if (opponentId != null) {
            users.findById(opponentId).ifPresent(loser -> {
                loser.setEloRating(Math.max(800, loser.getEloRating() - 15));
                users.save(loser);
            });
        }
    }

    private Problem selectProblem(Long problemId) {
        if (problemId != null) {
            return problems.findById(problemId)
                    .orElseThrow(() -> new NotFoundException("Problem not found: " + problemId));
        }
        List<Problem> all = problems.findAllByOrderByIdAsc();
        if (all.isEmpty()) {
            throw new BadRequestException("No problems available for battle");
        }
        return all.get(RANDOM.nextInt(all.size()));
    }

    private BattleRoom requireRoom(String roomCode) {
        return battles.findByRoomCodeIgnoreCase(roomCode.strip())
                .orElseThrow(() -> new NotFoundException("Battle room not found: " + roomCode));
    }

    private String generateRoomCode() {
        StringBuilder sb = new StringBuilder(6);
        for (int i = 0; i < 6; i++) {
            sb.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        }
        return sb.toString();
    }

    private BattleRoomResponse toResponse(BattleRoom room) {
        Problem p = problems.findById(room.getProblemId()).orElseThrow();
        BattlePlayerInfo host = toPlayer(room.getHostUserId());
        BattlePlayerInfo guest = room.getGuestUserId() == null ? null : toPlayer(room.getGuestUserId());
        String winnerName = room.getWinnerUserId() == null
                ? null
                : users.findById(room.getWinnerUserId()).map(User::getUsername).orElse(null);
        return new BattleRoomResponse(
                room.getId(),
                room.getRoomCode(),
                room.getStatus(),
                room.isVsBot(),
                p.getId(),
                p.getSlug(),
                p.getTitle(),
                host,
                guest,
                room.getWinnerUserId(),
                winnerName,
                room.getStartedAt(),
                room.getEndedAt());
    }

    private User ensureBotUser() {
        return users.findByUsernameIgnoreCase("algo_bot").orElseGet(() -> {
            User bot = new User();
            bot.setUsername("algo_bot");
            bot.setEmail("bot@algocraft.dev");
            bot.setPasswordHash("bot-disabled-login");
            bot.setRole("BOT");
            bot.setEloRating(1350);
            bot.setXp(1500);
            bot.setSolvedCount(25);
            bot.setWins(12);
            return users.save(bot);
        });
    }

    private BattlePlayerInfo toPlayer(Long userId) {
        return users.findById(userId)
                .map(u -> new BattlePlayerInfo(u.getId(), u.getUsername(), u.getEloRating()))
                .orElse(new BattlePlayerInfo(userId, "player_" + userId, 1200));
    }
}
