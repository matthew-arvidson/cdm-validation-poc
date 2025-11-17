package com.riskcare.cdm.controller;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.riskcare.cdm.service.CdmValidationService;

@RestController
@RequestMapping("/api/cdm")
@CrossOrigin(origins = "http://localhost:5173")
public class CdmSampleController {

    @Autowired
    private CdmValidationService validationService;

    @GetMapping("/comparison")
    public Map<String, Object> getComparison() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Load both samples for side-by-side comparison
            ClassPathResource fpmlResource = new ClassPathResource("samples/fpml-equity-swap-legacy.xml");
            ClassPathResource cdmResource = new ClassPathResource("samples/equity-swap-sample.json");
            
            String fpmlContent = new String(fpmlResource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            String cdmContent = new String(cdmResource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            
            response.put("success", true);
            response.put("legacy", Map.of(
                "format", "FpML 5.13 XML",
                "data", fpmlContent,
                "size", fpmlContent.length(),
                "description", "Legacy industry format - verbose, XML-based"
            ));
            response.put("cdm", Map.of(
                "format", "ISDA CDM JSON",
                "data", cdmContent,
                "size", cdmContent.length(),
                "description", "Modern standardized format - clean, JSON-based"
            ));
            
        } catch (IOException e) {
            response.put("success", false);
            response.put("error", "Failed to load comparison: " + e.getMessage());
        }
        
        return response;
    }

    @GetMapping("/validate")
    public Map<String, Object> validateCdmSample() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Load the CDM sample
            ClassPathResource resource = new ClassPathResource("samples/equity-swap-sample.json");
            String jsonContent = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            
            // Validate using CDM validators
            Map<String, Object> validationResult = validationService.validateTradeState(jsonContent);
            
            response.put("success", true);
            response.put("sampleType", "EquitySwap_TotalReturnBasicPerformance_SingleName");
            response.put("validationResult", validationResult);
            response.put("message", "Validation completed using FINOS CDM official validators");
            
        } catch (IOException e) {
            response.put("success", false);
            response.put("error", "Failed to load sample for validation: " + e.getMessage());
        }
        
        return response;
    }
}

