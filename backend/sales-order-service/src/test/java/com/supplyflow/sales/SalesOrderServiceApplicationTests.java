package com.supplyflow.sales;

import com.supplyflow.sales.client.InventoryClient;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class SalesOrderServiceApplicationTests {

    @MockBean
    private InventoryClient inventoryClient;

    @Test
    void contextLoads() {
        // Confirms that the sales order service spring context starts up successfully using H2 in-memory databases
    }
}
