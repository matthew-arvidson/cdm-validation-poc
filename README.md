# ISDA CDM Regulatory Reporting POC

**Proof of concept demonstrating ISDA Common Domain Model (CDM) implementation for digital regulatory reporting (DRR) compliance.**

---

## What is This?

A working demonstration of:
- **Legacy trade data transformation** (FpML XML → ISDA CDM JSON)
- **CSV data ingestion** (Custom formats → ISDA CDM JSON)
- **Regulatory compliance validation** using FINOS CDM's official validation rules
- **100% validation success** (637/637 rules passing for gold derivatives)

**Built for:** RiskCare Inc. (BIP US) - Sales enablement and client education

**Key Value:** Shows financial institutions how to adopt CDM for ANY data format without requiring CDM expertise. We use the same validators that regulators expect.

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

**2. CSV Ingestion - Real World Flexibility**
- **Gold derivatives trade** transformed from simplified CSV format
- Demonstrates handling "messy" client data
- **Result: 637/637 CDM validation rules passing (100% compliance)**
- Regulatory mapping: CFTC Part 45, EMIR Article 9, MiFIR RTS 22, FpML 5.13

**3. Regulatory Compliance Validation**
- FINOS official validation engine
- Detailed pass/fail breakdown with regulatory references
- Links to actual CFTC, EMIR, MiFIR regulations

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

1. **The 3-Step Metadata Generation Sequence** ⚡
   - Critical discovery: `GlobalKeyProcessStep` → `ReKeyProcessStep` → `ReferenceResolverProcessStep`
   - Found in FINOS's own test utilities (`ResourcesUtils.java`)
   - Required for 100% CDM validation compliance
   - See [TECHNICAL_LEARNINGS.md](TECHNICAL_LEARNINGS.md) for details

2. **FieldWithMeta Wrapper Pattern** 🎯
   - Set `externalKey` on wrapper classes, not inner objects
   - `ReKeyProcessStep` automatically copies `externalKey` → `meta.location.value`
   - Essential for DOCUMENT-scoped references

3. **You Don't Need CDM Experts** 📚
   - Official FINOS examples contain all the patterns needed
   - CDM builders are self-documenting with proper IDE support
   - Code is repeatable across asset classes

**What This Proves:**
- **100% validation is achievable** with the correct post-processing sequence
- **Any data format** can be transformed to CDM (CSV, JSON, XML, proprietary)
- **Documentation beats expertise** - the patterns are in FINOS's own code

## API Endpoints

```
GET  /api/cdm/comparison      # Load legacy vs CDM comparison (equity swap)
GET  /api/cdm/validate        # Validate CDM sample with FINOS rules
GET  /api/cdm/csv-ingestion   # Transform CSV → CDM JSON (gold derivatives)
```

## Documentation

- **[TECHNICAL_LEARNINGS.md](TECHNICAL_LEARNINGS.md)** - Deep dive into CDM metadata generation, the 3-step post-processing sequence, and lessons learned
- **[API Documentation](docs/API.md)** - Detailed endpoint specifications
- **Code Comments** - Extensively documented in `CsvIngestionService.java` with SOURCE references to FINOS examples

## Project Structure

```
CDM/
├── backend/
│   └── src/main/java/com/riskcare/cdm/
│       ├── controller/      # REST endpoints
│       ├── service/         # Business logic & CDM transformation
│       │   ├── CsvIngestionService.java      # CSV → CDM (637/637 ✓)
│       │   └── CdmValidationService.java     # FINOS validation integration
│       └── model/           # Data models
├── frontend/
│   └── src/
│       ├── App.jsx          # React UI
│       └── App.css          # Styling
└── docs/                    # Additional documentation
```

## Contributing

See [TECHNICAL_LEARNINGS.md](TECHNICAL_LEARNINGS.md) for implementation patterns and lessons learned when building CDM transformations.

## License

Copyright © 2026 RiskCare Inc. Internal use only.
