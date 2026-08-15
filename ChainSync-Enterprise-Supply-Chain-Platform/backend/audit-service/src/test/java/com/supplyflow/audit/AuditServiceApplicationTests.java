package com.supplyflow.audit;

import com.supplyflow.audit.repository.AuditLogRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.data.mongo.MongoDataAutoConfiguration;
import org.springframework.boot.autoconfigure.mongo.MongoAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
@EnableAutoConfiguration(exclude = {MongoAutoConfiguration.class, MongoDataAutoConfiguration.class})
class AuditServiceApplicationTests {

    @MockBean
    private AuditLogRepository auditLogRepository;

    @Test
    void contextLoads() {
        // Confirms that the audit service context starts up successfully without requiring a running MongoDB
    }
}
