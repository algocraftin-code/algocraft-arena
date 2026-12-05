package com.algocraft.arena.modules.battle;

import com.algocraft.arena.modules.battle.BattleTypes.BattleRoomResponse;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/** Broadcasts real-time battle room state updates over Server-Sent Events (SSE). */
@Component
public class BattleStreamBroker {

    private final Map<String, List<SseEmitter>> emitters = new ConcurrentHashMap<>();

    public SseEmitter subscribe(String roomCode, BattleRoomResponse initialState) {
        String key = roomCode.strip().toUpperCase();
        SseEmitter emitter = new SseEmitter(15 * 60 * 1000L);
        List<SseEmitter> list = emitters.computeIfAbsent(key, ignored -> new CopyOnWriteArrayList<>());
        list.add(emitter);

        emitter.onCompletion(() -> remove(key, emitter));
        emitter.onTimeout(() -> remove(key, emitter));
        emitter.onError(ex -> remove(key, emitter));

        try {
            emitter.send(SseEmitter.event().name("room").data(initialState));
        } catch (IOException ex) {
            remove(key, emitter);
        }
        return emitter;
    }

    public void publish(BattleRoomResponse room) {
        String key = room.roomCode().strip().toUpperCase();
        List<SseEmitter> list = emitters.get(key);
        if (list == null || list.isEmpty()) {
            return;
        }
        for (SseEmitter emitter : list) {
            try {
                emitter.send(SseEmitter.event().name("room").data(room));
            } catch (IOException ex) {
                remove(key, emitter);
            }
        }
    }

    private void remove(String key, SseEmitter emitter) {
        List<SseEmitter> list = emitters.get(key);
        if (list != null) {
            list.remove(emitter);
        }
    }
}
