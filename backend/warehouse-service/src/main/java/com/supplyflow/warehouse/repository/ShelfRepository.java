package com.supplyflow.warehouse.repository;

import com.supplyflow.warehouse.entity.Shelf;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShelfRepository extends JpaRepository<Shelf, Long> {
    List<Shelf> findByRackId(Long rackId);
    Optional<Shelf> findByRackIdAndCode(Long rackId, String code);
}
