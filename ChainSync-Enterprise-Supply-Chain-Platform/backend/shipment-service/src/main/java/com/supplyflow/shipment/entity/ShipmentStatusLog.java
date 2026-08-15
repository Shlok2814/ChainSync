package com.supplyflow.shipment.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Historical log audit tracking shipment status updates and remarks.
 */
@Entity
@Table(name = "shipment_status_logs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShipmentStatusLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String status;

    private String remarks;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime timestamp;
}
