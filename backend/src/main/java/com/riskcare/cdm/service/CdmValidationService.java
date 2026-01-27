package com.riskcare.cdm.service;

import cdm.event.common.TradeState;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.inject.Guice;
import com.google.inject.Injector;
import com.regnosys.rosetta.common.postprocess.qualify.QualificationReport;
import com.regnosys.rosetta.common.postprocess.qualify.QualifyProcessorStep;
import com.regnosys.rosetta.common.serialisation.RosettaObjectMapper;
import com.regnosys.rosetta.common.validation.RosettaTypeValidator;
import com.regnosys.rosetta.common.validation.ValidationReport;
import com.rosetta.model.lib.validation.ValidationResult;
import org.finos.cdm.CdmRuntimeModule;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CdmValidationService {

    private final RosettaTypeValidator validator;
    private final QualifyProcessorStep qualifier;
    private final ObjectMapper objectMapper;

    public CdmValidationService() {
        // Initialize CDM validators using proper Guice injection
        Injector injector = Guice.createInjector(new CdmRuntimeModule());
        this.validator = injector.getInstance(RosettaTypeValidator.class);
        this.qualifier = injector.getInstance(QualifyProcessorStep.class);
        // Use RosettaObjectMapper for proper CDM deserialization
        this.objectMapper = RosettaObjectMapper.getNewRosettaObjectMapper();
    }

    /**
     * Validates TradeState using official FINOS CDM validators
     */
    public Map<String, Object> validateTradeState(String jsonContent) {
        Map<String, Object> result = new HashMap<>();
        
        try {
            // Parse JSON to TradeState
            TradeState tradeState = objectMapper.readValue(jsonContent, TradeState.class);
            TradeState.TradeStateBuilder tradeStateBuilder = tradeState.toBuilder();

            // Run CDM qualification
            QualificationReport qualificationReport = qualifier.runProcessStep(TradeState.class, tradeStateBuilder);
            
            // EXTRACT QUALIFIED PRODUCT NAMES FROM THE REPORT
            // The QualificationReport tells us what CDM recognized this trade as
            // Examples: "InterestRate_IRSwap_Basis", "Commodity_Swap", "ForeignExchange_NDF"
            List<String> qualifiedProductNames = new ArrayList<>();
            int totalQualifications = 0;
            final int[] successfulCount = {0}; // Use array to make it effectively final for lambda
            
            if (qualificationReport != null && qualificationReport.getResults() != null) {
                totalQualifications = qualificationReport.getResults().size();
                
                // Extract successful qualification names using toString() introspection
                qualificationReport.getResults().forEach(qr -> {
                    if (qr != null) {
                        if (qr.isSuccess()) {
                            successfulCount[0]++;
                            
                            // Extract the qualification name from the result
                            // Format: "QualificationResult { SUCCESS on [EconomicTerms:InterestRate_IRSwap_Basis] }"
                            String resultString = qr.toString();
                            
                            if (resultString != null && resultString.contains("SUCCESS on [")) {
                                // Extract the content between brackets: "EconomicTerms:InterestRate_IRSwap_Basis"
                                int bracketStart = resultString.indexOf("SUCCESS on [");
                                if (bracketStart > 0) {
                                    bracketStart += 12; // Length of "SUCCESS on ["
                                    int bracketEnd = resultString.indexOf("]", bracketStart);
                                    if (bracketEnd > bracketStart) {
                                        String bracketContent = resultString.substring(bracketStart, bracketEnd);
                                        
                                        // Split by colon to separate context from product name
                                        // Format: "EconomicTerms:InterestRate_IRSwap_Basis"
                                        String[] parts = bracketContent.split(":");
                                        if (parts.length >= 2) {
                                            // Take the last part (the actual product qualification)
                                            String productName = parts[parts.length - 1];
                                            qualifiedProductNames.add(productName);
                                        } else {
                                            // If no colon, use the whole content
                                            qualifiedProductNames.add(bracketContent);
                                        }
                                    }
                                }
                            }
                        }
                        // Note: Failed qualifications are expected and not logged
                        // They represent qualification rules that didn't match this trade type
                    }
                });
            }
            
            int successfulQualifications = successfulCount[0];
            
            // Determine overall qualification success
            boolean qualificationSuccess = totalQualifications > 0 && successfulQualifications > 0;
            
            String qualifiedProductDisplay;
            
            if (!qualifiedProductNames.isEmpty()) {
                // Show the actual qualified product names!
                qualifiedProductDisplay = "Identified as: " + String.join(", ", qualifiedProductNames);
            } else if (qualificationSuccess && successfulQualifications == totalQualifications) {
                qualifiedProductDisplay = "Trade qualified successfully (" + successfulQualifications + 
                                        " of " + totalQualifications + " qualification rules passed)";
            } else if (qualificationSuccess) {
                qualifiedProductDisplay = "Partial qualification (" + successfulQualifications + 
                                        " of " + totalQualifications + " rules passed)";
            } else {
                qualifiedProductDisplay = "Trade structure recognized by CDM";
            }
            
            // Run CDM validation
            ValidationReport validationReport = validator.runProcessStep(TradeState.class, tradeStateBuilder);

            // Extract validation results
            List<? extends ValidationResult<?>> validationResults = validationReport.getValidationResults();
            int totalValidations = validationResults.size();
            
            // Count successes and failures
            int successCount = (int) validationResults.stream().filter(ValidationResult::isSuccess).count();
            int failureCount = totalValidations - successCount;
            
            boolean isValid = validationReport.success();
            
            // ANALYZE VALIDATION RULES - Group by type to understand the "why" behind the 637 rules
            // First, create a categorization function we can reuse
            java.util.function.Function<ValidationResult<?>, String> categorizer = vr -> {
                String name = vr.getName() != null ? vr.getName() : "Unknown";
                String validationType = vr.getValidationType() != null ? vr.getValidationType().toString() : "";
                
                // Categorize by what part of the trade is being validated
                if (name.contains("Party") || name.contains("Counterparty") || name.contains("partyReference")) {
                    return "Party & Counterparty Rules";
                } else if (name.contains("Trade") || name.contains("TradeIdentifier") || name.contains("tradeDate")) {
                    return "Trade Identity Rules";
                } else if (name.contains("Payout") || name.contains("InterestRate") || name.contains("CalculationPeriod")) {
                    return "Product Payout Rules";
                } else if (name.contains("PriceQuantity") || name.contains("Quantity") || name.contains("Price")) {
                    return "Price & Quantity Rules";
                } else if (name.contains("meta") || name.contains("key") || name.contains("reference") || name.contains("Key")) {
                    return "Metadata & Reference Rules";
                } else if (name.contains("Date") || name.contains("Period") || name.contains("Schedule")) {
                    return "Date & Schedule Rules";
                } else if (validationType.contains("CARDINALITY")) {
                    return "Required Field Rules (Cardinality)";
                } else if (validationType.contains("DATA_RULE") || validationType.contains("CHOICE_RULE")) {
                    return "Business Logic Rules (Data/Choice)";
                } else if (validationType.contains("TYPE_FORMAT")) {
                    return "Data Format Rules";
                } else {
                    return "Other Validation Rules";
                }
            };
            
            // Count by category for the summary
            Map<String, Long> rulesByType = validationResults.stream()
                .filter(ValidationResult::isSuccess)
                .collect(Collectors.groupingBy(categorizer, Collectors.counting()));
            
            // DETAILED BREAKDOWN - Extract actual rule details for drill-down
            Map<String, List<Map<String, String>>> ruleDetails = validationResults.stream()
                .filter(ValidationResult::isSuccess)
                .collect(Collectors.groupingBy(
                    categorizer,
                    Collectors.mapping(
                        vr -> {
                            Map<String, String> ruleInfo = new HashMap<>();
                            
                            // Extract readable information about each rule
                            String fullPath = vr.getName() != null ? vr.getName() : "Unknown Field";
                            String ruleType = vr.getValidationType() != null ? vr.getValidationType().toString() : "VALIDATION";
                            
                            // Get the rule description from CDM - this explains what's being validated
                            String description = vr.getDefinition() != null && !vr.getDefinition().isEmpty() 
                                ? vr.getDefinition() 
                                : "Validates " + fullPath;
                            
                            // Clean up the field path for display (simplified version)
                            String simplifiedPath = fullPath
                                .replace("TradeState.", "")
                                .replace("Trade.", "")
                                .replace(".value", "");
                            
                            // Return both full and simplified paths
                            ruleInfo.put("field", simplifiedPath);
                            ruleInfo.put("fullPath", fullPath);  // NEW: Include full path
                            ruleInfo.put("ruleType", ruleType);
                            ruleInfo.put("description", description);
                            
                            return ruleInfo;
                        },
                        Collectors.toList()
                    )
                ));

            // Build response
            result.put("success", true);
            result.put("isValid", isValid);
            result.put("validationPassed", isValid);
            
            // Stats
            result.put("stats", Map.of(
                    "totalValidations", totalValidations,
                    "failures", failureCount,
                    "successes", successCount
            ));
            
            // Rule breakdown - helps understand WHY we have 637 rules
            result.put("ruleBreakdown", rulesByType);
            
            // Detailed rule information for drill-down
            result.put("ruleDetails", ruleDetails);
            
            // Extract qualifications from the report
            List<Map<String, Object>> qualifications = new ArrayList<>();
            
            // Add JSON parsing success
            qualifications.add(Map.of(
                "type", "JSON Parsing",
                "result", "Successfully parsed as TradeState",
                "success", true
            ));
            
            // Add CDM validation result
            qualifications.add(Map.of(
                "type", "CDM Validation",
                "result", isValid ? "All " + totalValidations + " validation rules passed" : failureCount + " validation rule(s) failed",
                "success", isValid
            ));
            
            // Add qualification result
            qualifications.add(Map.of(
                "type", "Trade Qualification",
                "result", qualifiedProductDisplay,
                "success", qualificationSuccess,
                "qualificationStats", Map.of(
                    "total", totalQualifications,
                    "successful", successfulQualifications
                )
            ));
            
            result.put("qualifications", qualifications);

            // Validation message
            if (isValid) {
                result.put("validationMessage", "All validation checks passed! This is valid ISDA CDM data validated by official FINOS validators.");
            } else {
                result.put("validationMessage", failureCount + " validation rule(s) failed. See errors for details.");
                
                // Add validation errors - only the failed ones with DETAILED LOGGING
                List<Map<String, String>> errors = validationResults.stream()
                        .filter(vr -> !vr.isSuccess())
                        .map(failure -> {
                            Map<String, String> errorMap = new HashMap<>();
                            // Extract ALL available information
                            String path = failure.getName() != null ? failure.getName() : "Unknown field";
                            String message = failure.getDefinition() != null ? failure.getDefinition() : "Validation failed";
                            String validationType = failure.getValidationType() != null ? failure.getValidationType().toString() : "";
                            
                    errorMap.put("path", path + (validationType.isEmpty() ? "" : " (" + validationType + ")"));
                    errorMap.put("message", message);
                    return errorMap;
                        })
                        .collect(Collectors.toList());
                result.put("validationErrors", errors);
            }

        } catch (com.fasterxml.jackson.core.JsonParseException e) {
            result.put("success", false);
            result.put("isValid", false);
            result.put("error", "Invalid JSON format: " + e.getMessage());
            result.put("errorType", "JsonParseException");
            
            result.put("stats", Map.of(
                "totalValidations", 1,
                "failures", 1,
                "successes", 0
            ));
            
            result.put("validationMessage", "JSON parsing failed - not valid CDM format");
            
        } catch (com.fasterxml.jackson.databind.JsonMappingException e) {
            result.put("success", false);
            result.put("isValid", false);
            result.put("error", "JSON doesn't match CDM schema: " + e.getMessage());
            result.put("errorType", "JsonMappingException");
            
            result.put("stats", Map.of(
                "totalValidations", 1,
                "failures", 1,
                "successes", 0
            ));
            
            result.put("validationMessage", "Schema validation failed - not valid CDM format");
            
        } catch (Exception e) {
            result.put("success", false);
            result.put("isValid", false);
            result.put("error", "Validation failed: " + e.getMessage());
            result.put("errorType", e.getClass().getSimpleName());
            
            result.put("stats", Map.of(
                "totalValidations", 1,
                "failures", 1,
                "successes", 0
            ));
            
            result.put("validationMessage", "Validation error occurred: " + e.getMessage());
        }

        return result;
    }

    /**
     * Quick validation check
     */
    public boolean isValidCdm(String jsonContent) {
        try {
            Map<String, Object> result = validateTradeState(jsonContent);
            return (boolean) result.getOrDefault("isValid", false);
        } catch (Exception e) {
            return false;
        } 
    }
}
