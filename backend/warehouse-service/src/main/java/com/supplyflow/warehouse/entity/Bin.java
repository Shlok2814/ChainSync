package com.supplyflow.warehouse.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "bins", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"shelf_id", "code"})
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Bin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shelf_id", nullable = false)
    private Long shelfId;

    @Column(nullable = false)
    private String code; // e.g., B1, B2

    @Column(name = "product_id")
    private Long productId; // nullable, maps product assignment
}
