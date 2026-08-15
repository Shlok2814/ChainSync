package com.supplyflow.inventory;

import com.supplyflow.inventory.client.ProductClient;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class InventoryServiceApplicationTests {

    @MockBean
    private ProductClient productClient;

    @Test
    void contextLoads() {
        // Confirms that the inventory service spring context starts up successfully
    }
}
