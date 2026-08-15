package com.supplyflow.warehouse;

import com.supplyflow.warehouse.client.InventoryClient;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class WarehouseServiceApplicationTests {

    @MockBean
    private InventoryClient inventoryClient;

    @Test
    void contextLoads() {
        // Confirms that the warehouse service spring context starts up successfully using H2 in-memory databases
    }
}
