package com.algocraft.arena.common.response;

import java.util.List;

/** Common shape for paginated endpoints. */
public record PageResponse<T>(List<T> items, int page, int size, long totalElements, int totalPages) {}
