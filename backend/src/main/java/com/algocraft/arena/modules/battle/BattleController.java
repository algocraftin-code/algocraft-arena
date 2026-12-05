package com.algocraft.arena.modules.battle;

import com.algocraft.arena.common.response.ListResponse;
import com.algocraft.arena.modules.battle.BattleTypes.BattleRoomResponse;
import com.algocraft.arena.modules.battle.BattleTypes.BattleSubmitRequest;
import com.algocraft.arena.modules.battle.BattleTypes.BattleSubmitResponse;
import com.algocraft.arena.modules.battle.BattleTypes.CreateBattleRequest;
import com.algocraft.arena.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/api/v1/battles")
public class BattleController {

    private final BattleService battleService;
    private final BattleStreamBroker streamBroker;

    public BattleController(BattleService battleService, BattleStreamBroker streamBroker) {
        this.battleService = battleService;
        this.streamBroker = streamBroker;
    }

    @GetMapping("/open")
    public ListResponse<BattleRoomResponse> listOpen() {
        return ListResponse.of(battleService.listOpenRooms());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BattleRoomResponse create(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody(required = false) CreateBattleRequest request) {
        return battleService.createRoom(CurrentUser.from(jwt).id(), request);
    }

    @GetMapping("/{roomCode}")
    public BattleRoomResponse getRoom(@PathVariable String roomCode) {
        return battleService.getRoom(roomCode);
    }

    @GetMapping(path = "/{roomCode}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamRoom(@PathVariable String roomCode) {
        return streamBroker.subscribe(roomCode, battleService.getRoom(roomCode));
    }

    @PostMapping("/{roomCode}/join")
    public BattleRoomResponse join(@AuthenticationPrincipal Jwt jwt, @PathVariable String roomCode) {
        return battleService.joinRoom(CurrentUser.from(jwt).id(), roomCode);
    }

    @PostMapping("/{roomCode}/vs-bot")
    public BattleRoomResponse summonBot(@AuthenticationPrincipal Jwt jwt, @PathVariable String roomCode) {
        return battleService.startBotDuel(CurrentUser.from(jwt).id(), roomCode);
    }

    @PostMapping("/{roomCode}/submit")
    public BattleSubmitResponse submit(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String roomCode,
            @Valid @RequestBody BattleSubmitRequest request) {
        return battleService.submitSolution(CurrentUser.from(jwt).id(), roomCode, request);
    }
}
