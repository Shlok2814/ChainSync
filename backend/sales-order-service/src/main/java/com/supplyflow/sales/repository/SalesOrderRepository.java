package com.supplyflow.sales.repository;

import com.supplyflow.sales.entity.SalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {
    List<SalesOrder> findByEmail(String email);
    List<SalesOrder> findByStatus(String status);
}
