package com.supplyflow.inventory.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Data payload returned for smart inventory reordering recommendations.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReorderSuggestionResponse {
    private Long productId;
    private String productName;
    private int currentQuantity;
    private int reorderPoint;
    private int suggestedReorderQuantity;
    private String reason;
}
