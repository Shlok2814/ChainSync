package com.supplyflow.purchase;

import com.supplyflow.purchase.client.InventoryClient;
import com.supplyflow.purchase.client.SupplierClient;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class PurchaseServiceApplicationTests {

    @MockBean
    private SupplierClient supplierClient;

    @MockBean
    private InventoryClient inventoryClient;

    @Test
    void contextLoads() {
        // Confirms that the purchase service spring context starts up successfully using H2 in-memory databases
    }
}
