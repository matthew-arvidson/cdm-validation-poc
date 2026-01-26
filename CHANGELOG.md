# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased] - 2026-01-26

### Added - CSV Ingestion & 100% Validation Success 🎉

- **CSV to CDM Transformation Service** (`CsvIngestionService.java`)
  - Demonstrates transformation of "messy" client data to CDM format
  - Gold derivatives trade example (commodity loan/lease structure)
  - **637/637 validation rules passing (100% compliance)**
  - Extensively documented with SOURCE references to FINOS examples

- **Critical Technical Discovery**
  - 3-step post-processing sequence: `GlobalKeyProcessStep` → `ReKeyProcessStep` → `ReferenceResolverProcessStep`
  - Found in FINOS `ResourcesUtils.java` - not documented elsewhere
  - `ReKeyProcessStep` was the missing piece for 100% validation

- **Documentation**
  - `TECHNICAL_LEARNINGS.md` - Deep dive into CDM implementation patterns
  - Updated `README.md` with CSV ingestion capabilities
  - Inline code comments with FINOS source references

- **UI Enhancements**
  - CSV ingestion demo card in frontend
  - Detailed validation error display
  - Regulatory compliance analysis with links to CFTC/EMIR/MiFIR
  - Business-focused messaging for sales demos

### Changed

- Removed debug logging from validation services (production-ready)
- Simplified UI messaging - removed "salesy" content, focus on facts
- Updated business analysis to reference official regulatory sources

### Technical Details

**Validation Progression:**
- Started: 2/2 rules (minimal structure)
- Mid: 570/577 rules (added Trade structure)  
- Near: 645/647 rules (added GlobalKeyProcessStep)
- **Final: 637/637 rules (added ReKeyProcessStep)** ✅

**Key Files:**
- `backend/src/main/java/com/riskcare/cdm/service/CsvIngestionService.java` (999 lines, extensively documented)
- `backend/src/main/java/com/riskcare/cdm/controller/CdmSampleController.java` (updated with /csv-ingestion endpoint)
- `frontend/src/App.jsx` (added CSV ingestion UI)

---

## [1.0.0] - Initial Release

### Added

- **FpML to CDM Transformation**
  - Equity swap example from FINOS repository
  - Side-by-side comparison view
  - Legacy XML vs CDM JSON

- **FINOS Validation Integration**
  - Official FINOS validation engine
  - 622/622 rules for equity swaps
  - Detailed pass/fail breakdown

- **Tech Stack**
  - Backend: Java 22, Spring Boot 3.3.5, FINOS CDM 6.0.0
  - Frontend: React 18, Vite 5
  - Build: Maven, npm

- **Documentation**
  - README with quick start guide
  - API endpoint documentation
  - Architecture overview

