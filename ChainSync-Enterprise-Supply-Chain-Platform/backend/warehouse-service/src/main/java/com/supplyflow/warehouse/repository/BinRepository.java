package com.supplyflow.warehouse.repository;

import com.supplyflow.warehouse.entity.Bin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BinRepository extends JpaRepository<Bin, Long> {
    List<Bin> findByShelfId(Long shelfId);
    Optional<Bin> findByShelfIdAndCode(Long shelfId, String code);
}
