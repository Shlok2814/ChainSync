package com.supplyflow.supplier;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class SupplierServiceApplicationTests {

    @Test
    void contextLoads() {
        // Confirms that the supplier service spring context starts up successfully using H2 in-memory databases
    }
}
