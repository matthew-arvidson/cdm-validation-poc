# ISDA CDM Regulatory Reporting POC

**Proof of concept demonstrating ISDA Common Domain Model (CDM) implementation for digital regulatory reporting (DRR) compliance.**

---

## What is This?

A working demonstration of:
- **Legacy trade data transformation** (FpML XML → ISDA CDM JSON)
- **Regulatory compliance validation** using FINOS CDM's official 643 validation rules
- **Practical implementation** of the ISDA CDM standard for regulatory reporting requirements

**Built for:** RiskCare Inc. (BIP US) - Sales enablement and client education

**Key Value:** Shows financial institutions how to adopt CDM without building custom validation logic. We use the same validators that regulators expect.

---

## Why Did We Build This?

**The Problem:**
Banks must report derivatives trades to regulators, but:
- Trade data exists in dozens of legacy formats
- Manual mapping to regulatory standards is slow and error-prone
- High submission rejection rates due to data quality issues
- Potential regulatory fines for missed deadlines or incorrect reporting

**Our Approach:**
This POC demonstrates:
1. **Technical feasibility** - Real FINOS library integration works
2. **Validation capability** - Official compliance rules can be executed
3. **Real-world transformation** - FpML to CDM conversion with actual data

**What Makes This Real:**
- Uses actual samples from the FINOS CDM repository
- Integrates FINOS's official validation engine (not custom logic)
- Demonstrates with real-world equity swap transformation
- Shows the gaps (even FINOS examples fail 3 validation rules!)

---

## Quick Start

### Prerequisites
- **Java 22** (JDK)
- **Maven** (backend build)
- **Node.js 18+** (frontend)

### Run the Application

**Option 1: Quick Start (Windows)**
```bash
# Terminal 1 - Backend
.\START_BACKEND.bat

# Terminal 2 - Frontend  
.\START_FRONTEND.bat
```

**Option 2: Manual Start**
```bash
# Terminal 1 - Start Backend
cd backend
mvn clean install
mvn spring-boot:run
# Backend runs on http://localhost:8080

# Terminal 2 - Start Frontend
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

**Open browser:** http://localhost:5173

---

## What You'll See

**1. Legacy vs CDM Transformation**
- Side-by-side comparison of FpML XML (legacy) and ISDA CDM JSON (standardized)
- Real equity swap from FINOS repository
- Use Ctrl+F to trace field mappings

![Legacy vs CDM Comparison](assets/comparison-view.png)

**2. Regulatory Compliance Validation**
- 643 FINOS official validation rules
- Detailed pass/fail breakdown
- Proof of regulatory readiness

![Validation Results](assets/validation-results.png)

---

## Tech Stack

**Backend:**
- Java 22
- Spring Boot 3.3.5
- FINOS CDM Java Library 6.0.0
- Maven

**Frontend:**
- React 18
- Vite 5
- Axios

**Validation:**
- FINOS RosettaTypeValidator (official CDM validation engine)
- FINOS QualifyProcessorStep (trade qualification)

---

## Key Learnings

**What We Discovered:**
1. **CDM library integration is straightforward** - Maven dependency + Guice injection
2. **Official validators are comprehensive** - 643 rules cover all CDM requirements
3. **Even FINOS examples aren't perfect** - Their own samples fail 3 validation rules (DividendPeriod cardinality, IdentifierIssuerChoice)

**What This Proves:**
- Validation is the hard part - transformation patterns are repeatable
- Starting with one product type (equity swaps) is a viable approach

## API Endpoints

```
GET  /api/cdm/comparison    # Load legacy vs CDM comparison
GET  /api/cdm/validate      # Validate CDM sample with FINOS rules
```
