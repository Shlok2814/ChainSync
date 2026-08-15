package com.supplyflow.warehouse.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "shelves", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"rack_id", "code"})
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Shelf {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "rack_id", nullable = false)
    private Long rackId;

    @Column(nullable = false)
    private String code; // e.g., S1, S2
}
