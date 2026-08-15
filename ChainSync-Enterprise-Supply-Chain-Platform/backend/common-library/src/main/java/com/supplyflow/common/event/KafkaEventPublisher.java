package com.supplyflow.common.event;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * Enterprise Kafka event emitter simulating asynchronous message brokers.
 */
@Component
@Slf4j
public class KafkaEventPublisher {

    public void publishEvent(String topic, Object payload) {
        log.info("--------------------------------------------------");
        log.info("[KAFKA-EVENT-PUBLISH] Outbound Transit to Topic: [ {} ]", topic);
        log.info("EVENT PAYLOAD: {}", payload != null ? payload.toString() : "null");
        log.info("--------------------------------------------------");
    }
}
