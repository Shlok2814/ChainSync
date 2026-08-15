package com.supplyflow.shipment;

import com.supplyflow.shipment.client.SalesOrderClient;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class ShipmentServiceApplicationTests {

    @MockBean
    private SalesOrderClient salesOrderClient;

    @Test
    void contextLoads() {
        // Confirms that the shipment service spring context starts up successfully using H2 in-memory databases
    }
}
