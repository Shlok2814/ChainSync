package com.supplyflow.analytics;

import com.supplyflow.analytics.client.InventoryClient;
import com.supplyflow.analytics.client.PurchaseClient;
import com.supplyflow.analytics.client.SalesOrderClient;
import com.supplyflow.analytics.client.WarehouseClient;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class AnalyticsServiceApplicationTests {

    @MockBean
    private SalesOrderClient salesOrderClient;

    @MockBean
    private PurchaseClient purchaseClient;

    @MockBean
    private InventoryClient inventoryClient;

    @MockBean
    private WarehouseClient warehouseClient;

    @Test
    void contextLoads() {
        // Confirms that the analytics service context starts up successfully using H2 in-memory databases
    }
}
