package com.riskcare.cdm.model;

import java.math.BigDecimal;

/**
 * Simple POJO representing a gold derivatives trade from CSV input.
 * Used for demonstrating CSV ingestion capability.
 */
public class GoldDerivativesCsvRecord {
    
    private String tradeId1;
    private String tradeId2;
    private String tradeDate;
    private String party1Name;
    private String party1Id;
    private String party2Name;
    private String party2Id;
    private String productId;
    private String assetClass;
    private String productQualifier;
    private BigDecimal quantity1;
    private BigDecimal quantity2;
    private String currency;
    private String effectiveDate;
    private String terminationDate;
    private String periodFrequency;
    private String paymentFrequency;
    private String index1;
    private String index1Tenor;
    private String index2;
    private BigDecimal spread;
    private String dayCountFraction;

    // Default constructor
    public GoldDerivativesCsvRecord() {
    }

    // Getters and Setters
    public String getTradeId1() {
        return tradeId1;
    }

    public void setTradeId1(String tradeId1) {
        this.tradeId1 = tradeId1;
    }

    public String getTradeId2() {
        return tradeId2;
    }

    public void setTradeId2(String tradeId2) {
        this.tradeId2 = tradeId2;
    }

    public String getTradeDate() {
        return tradeDate;
    }

    public void setTradeDate(String tradeDate) {
        this.tradeDate = tradeDate;
    }

    public String getParty1Name() {
        return party1Name;
    }

    public void setParty1Name(String party1Name) {
        this.party1Name = party1Name;
    }

    public String getParty1Id() {
        return party1Id;
    }

    public void setParty1Id(String party1Id) {
        this.party1Id = party1Id;
    }

    public String getParty2Name() {
        return party2Name;
    }

    public void setParty2Name(String party2Name) {
        this.party2Name = party2Name;
    }

    public String getParty2Id() {
        return party2Id;
    }

    public void setParty2Id(String party2Id) {
        this.party2Id = party2Id;
    }

    public String getProductId() {
        return productId;
    }

    public void setProductId(String productId) {
        this.productId = productId;
    }

    public String getAssetClass() {
        return assetClass;
    }

    public void setAssetClass(String assetClass) {
        this.assetClass = assetClass;
    }

    public String getProductQualifier() {
        return productQualifier;
    }

    public void setProductQualifier(String productQualifier) {
        this.productQualifier = productQualifier;
    }

    public BigDecimal getQuantity1() {
        return quantity1;
    }

    public void setQuantity1(BigDecimal quantity1) {
        this.quantity1 = quantity1;
    }

    public BigDecimal getQuantity2() {
        return quantity2;
    }

    public void setQuantity2(BigDecimal quantity2) {
        this.quantity2 = quantity2;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public String getEffectiveDate() {
        return effectiveDate;
    }

    public void setEffectiveDate(String effectiveDate) {
        this.effectiveDate = effectiveDate;
    }

    public String getTerminationDate() {
        return terminationDate;
    }

    public void setTerminationDate(String terminationDate) {
        this.terminationDate = terminationDate;
    }

    public String getPeriodFrequency() {
        return periodFrequency;
    }

    public void setPeriodFrequency(String periodFrequency) {
        this.periodFrequency = periodFrequency;
    }

    public String getPaymentFrequency() {
        return paymentFrequency;
    }

    public void setPaymentFrequency(String paymentFrequency) {
        this.paymentFrequency = paymentFrequency;
    }

    public String getIndex1() {
        return index1;
    }

    public void setIndex1(String index1) {
        this.index1 = index1;
    }

    public String getIndex1Tenor() {
        return index1Tenor;
    }

    public void setIndex1Tenor(String index1Tenor) {
        this.index1Tenor = index1Tenor;
    }

    public String getIndex2() {
        return index2;
    }

    public void setIndex2(String index2) {
        this.index2 = index2;
    }

    public BigDecimal getSpread() {
        return spread;
    }

    public void setSpread(BigDecimal spread) {
        this.spread = spread;
    }

    public String getDayCountFraction() {
        return dayCountFraction;
    }

    public void setDayCountFraction(String dayCountFraction) {
        this.dayCountFraction = dayCountFraction;
    }

    @Override
    public String toString() {
        return "GoldDerivativesCsvRecord{" +
                "tradeId1='" + tradeId1 + '\'' +
                ", tradeId2='" + tradeId2 + '\'' +
                ", tradeDate='" + tradeDate + '\'' +
                ", party1Name='" + party1Name + '\'' +
                ", party2Name='" + party2Name + '\'' +
                ", assetClass='" + assetClass + '\'' +
                ", currency='" + currency + '\'' +
                '}';
    }
}

