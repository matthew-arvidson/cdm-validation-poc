package com.riskcare.cdm;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CdmAcceleratorApplication {

    public static void main(String[] args) {
        SpringApplication.run(CdmAcceleratorApplication.class, args);
        System.out.println("\n🚀 CDM Accelerator is running!");
        System.out.println("📍 Backend API: http://localhost:8080");
        System.out.println("📍 Test endpoint: http://localhost:8080/api/hello\n");
    }
}

