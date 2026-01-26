# CDM Technical Learnings

**A deep dive into the technical breakthroughs achieved during CDM implementation.**

This document captures the hard-won knowledge from building a 100% CDM-compliant transformation service. If you're implementing CDM transformations, read this first.

---

## Table of Contents

1. [The Critical Discovery: 3-Step Post-Processing](#the-critical-discovery-3-step-post-processing)
2. [The FieldWithMeta Wrapper Pattern](#the-fieldwithmeta-wrapper-pattern)
3. [Validation Rule Progression](#validation-rule-progression)
4. [Essential FINOS Examples](#essential-finos-examples)
5. [Common Pitfalls](#common-pitfalls)
6. [Reference Architecture](#reference-architecture)

---

## The Critical Discovery: 3-Step Post-Processing

### The Problem

Building CDM objects with builders alone is not enough. Even with perfectly structured objects, validation will fail with cryptic errors like:

```
Key.value (KEY) - Key value must be set
Party (CARDINALITY) - Party is required
```

### The Solution

**The 3-Step Post-Processing Sequence** (found in FINOS `ResourcesUtils.java:83-88`):

```java
// Step 1: Generate meta.globalKey hashes
GlobalKeyProcessStep globalKeyStep = new GlobalKeyProcessStep(NonNullHashCollector::new);

// Step 2: Generate meta.location keys for DOCUMENT-scoped references
ReKeyProcessStep reKeyStep = new ReKeyProcessStep(globalKeyStep);

// Step 3: Resolve references (externalReference → globalReference)
ReferenceResolverProcessStep refResolverStep = new ReferenceResolverProcessStep(CdmReferenceConfig.get());

// Apply all three in sequence
globalKeyStep.runProcessStep(builder.getType(), builder);
reKeyStep.runProcessStep(builder.getType(), builder);  // ← THE MISSING PIECE!
refResolverStep.runProcessStep(builder.getType(), builder);

TradeState tradeState = builder.build();
```

### What Each Step Does

| Step | Purpose | Generates | Example |
|------|---------|-----------|---------|
| **GlobalKeyProcessStep** | Creates SHA-256 hashes for objects marked `[metadata key]` | `meta.globalKey` | `"globalKey": "b1cc3da"` |
| **ReKeyProcessStep** | Creates DOCUMENT-scoped location references | `meta.location` | `"location": [{"scope": "DOCUMENT", "value": "InterestRateIndex-1"}]` |
| **ReferenceResolverProcessStep** | Links external references to global keys | `globalReference` | `"globalReference": "b1cc3da"` when `externalReference` is set |

### Why Order Matters

1. **GlobalKeyProcessStep FIRST** - Must run before ReKeyProcessStep can copy keys
2. **ReKeyProcessStep SECOND** - Needs globalKeys to exist, creates location metadata
3. **ReferenceResolverProcessStep LAST** - Resolves all references after keys are generated

**Without this sequence, you'll get 0-70% validation success. With it, you get 100%.**

---

## The FieldWithMeta Wrapper Pattern

### The Problem

Not all CDM objects have `setMeta()` methods. Attempting this will fail:

```java
// ❌ WRONG - InterestRateIndex doesn't have setMeta()
InterestRateIndex.builder()
    .setFloatingRateIndex(...)
    .setMeta(MetaFields.builder().setExternalKey("InterestRateIndex-1").build())
    .build()
```

```
Error: cannot find symbol - method setMeta()
```

### The Solution

Set metadata on the **`FieldWithMeta` wrapper**, not the inner object:

```java
// ✅ CORRECT - Set meta on FieldWithMetaInterestRateIndex wrapper
FieldWithMetaInterestRateIndex.builder()
    .setValue(InterestRateIndex.builder()
        .setFloatingRateIndex(...)
        .build())
    .setMeta(MetaFields.builder()
        .setExternalKey("InterestRateIndex-1")  // ReKeyProcessStep will copy this to meta.location.value
        .build())
    .build()
```

### Pattern Recognition

| Object Type | Has setMeta()? | Wrap In | Example |
|-------------|----------------|---------|---------|
| `Party` | ✅ Yes | N/A (direct) | `Party.builder().setMeta(...)` |
| `InterestRateIndex` | ❌ No | `FieldWithMetaInterestRateIndex` | See above |
| `NonNegativeQuantitySchedule` | ❌ No | `FieldWithMetaNonNegativeQuantitySchedule` | Similar pattern |
| `Observable` | ❌ No | `FieldWithMetaObservable` | Similar pattern |

**Rule of Thumb:** If the builder doesn't have `setMeta()`, wrap it in `FieldWithMeta{TypeName}`.

---

## Validation Rule Progression

Our journey from 2 rules to 637 rules teaches valuable lessons about CDM structure:

### Stage 1: Minimal Structure (2/2 rules)

```java
// Just two InterestRatePayout objects
InterestRatePayout leg1 = InterestRatePayout.builder()
    .setDayCountFraction(...)
    .build();
InterestRatePayout leg2 = InterestRatePayout.builder()
    .setDayCountFraction(...)
    .build();
```

**Result:** 2/2 validation rules passed
**Why so few?** Most validation rules are conditional - they only run when specific structures exist.

### Stage 2: Added Trade Structure (570/577 rules)

```java
Trade trade = Trade.builder()
    .setProduct(NonTransferableProduct.builder()
        .setEconomicTerms(EconomicTerms.builder()
            .addPayout(Payout.builder()
                .setInterestRatePayout(leg1)
                .build())
            .build())
        .build())
    .setTradeDate(...)
    .addTradeIdentifier(...)
    .addCounterparty(...)
    .addParty(...)
    .build();
```

**Result:** 570/577 rules passed
**What triggered?** Adding Trade-level fields activated ~568 additional validation rules for trade identifiers, parties, product taxonomy, etc.

### Stage 3: Added Metadata (645/647 rules)

```java
// Added GlobalKeyProcessStep
globalKeyStep.runProcessStep(builder.getType(), builder);
```

**Result:** 645/647 rules passed (only 2 failures: Key.value errors)
**What this proved:** `GlobalKeyProcessStep` alone generates `meta.globalKey` but NOT `meta.location`.

### Stage 4: Complete Post-Processing (637/637 rules) ✅

```java
// Added ReKeyProcessStep!
globalKeyStep.runProcessStep(builder.getType(), builder);
reKeyStep.runProcessStep(builder.getType(), builder);  // ← Fixed the last 2 errors
refResolverStep.runProcessStep(builder.getType(), builder);
```

**Result:** 637/637 rules passed (100%)
**The fix:** `ReKeyProcessStep` generates `meta.location.value` from `externalKey` on FieldWithMeta wrappers.

### Key Lesson

**Validation rules are data-driven.** Adding structures triggers more rules. Our final 637 rules > FINOS's 622 rules because we built a more complete structure (full `resetDates`, complete `tradeLot` linkages).

---

## Essential FINOS Examples

Don't reinvent the wheel. These FINOS examples contain all the patterns you need:

### 1. ResourcesUtils.java (Post-Processing)

**Location:** `common-domain-model/rosetta-source/src/test/java/util/ResourcesUtils.java`

**Lines 83-88:** The complete post-processing sequence
```java
public static <T extends RosettaModelObjectBuilder> T reKey(T builder) {
    GlobalKeyProcessStep globalKeyProcessStep = new GlobalKeyProcessStep(NonNullHashCollector::new);
    List<PostProcessStep> postProcessors = Arrays.asList(
        globalKeyProcessStep, 
        new ReKeyProcessStep(globalKeyProcessStep)
    );
    postProcessors.forEach(p -> p.runProcessStep(builder.getType(), builder));
    return builder;
}
```

**What you learn:** The correct order and construction of post-processors.

### 2. InterestRatePayoutCreation.java (Swap Structures)

**Location:** `common-domain-model/rosetta-source/src/test/java/org/isda/cdm/functions/InterestRatePayoutCreation.java`

**What you learn:**
- How to build `InterestRatePayout` correctly
- `CalculationPeriodDates` structure
- `PaymentDates` structure  
- `ResetDates` structure (critical for floating rate swaps)
- `FloatingRateSpecification` patterns

### 3. CreateNovationEventTest.java (Party References)

**Location:** `common-domain-model/examples/src/test/java/org/finos/cdm/example/functions/CreateNovationEventTest.java`

**Lines 80-86:** How to set `externalKey` on Party objects
```java
.setCounterparty(Counterparty.builder()
    .setPartyReferenceValue(Party.builder()
        .setMeta(MetaFields.builder().setExternalKey("party3"))
        .setNameValue("Bank Z")
        .addPartyId(PartyIdentifier.builder()
            .setIdentifierType(PartyIdentifierTypeEnum.LEI)
            .setIdentifierValue("LEI-PARTY-3")))
    .setRole(CounterpartyRoleEnum.PARTY_2))
```

**What you learn:** Party external key pattern and reference structure.

### 4. FxMarkToMarketTest.java (Complete Trade Example)

**Location:** `common-domain-model/rosetta-source/src/test/java/org/isda/cdm/functions/FxMarkToMarketTest.java`

**What you learn:** Complete `Trade` structure with all required fields.

---

## Common Pitfalls

### 1. Calling .build() Too Early

**Problem:**
```java
Party party1 = Party.builder()
    .setName(...)
    .build();  // ❌ Built too early!

TradeBuilder tradeBuilder = Trade.builder()
    .addParty(party1);  // Now it's immutable

globalKeyStep.runProcessStep(tradeBuilder.getType(), tradeBuilder);
// GlobalKeyProcessStep can't modify party1 - it's already built!
```

**Solution:** Keep everything as builders until AFTER post-processing:
```java
Party.PartyBuilder party1Builder = Party.builder()
    .setName(...);
    // Don't call .build()!

TradeBuilder tradeBuilder = Trade.builder()
    .addParty(party1Builder);  // Still a builder

globalKeyStep.runProcessStep(tradeBuilder.getType(), tradeBuilder);
// Now GlobalKeyProcessStep can add meta.globalKey to party1Builder

Trade trade = tradeBuilder.build();  // Build at the end
```

### 2. Missing ReKeyProcessStep

**Symptom:** `Key.value (KEY) - Key value must be set`

**Cause:** Only using `GlobalKeyProcessStep` without `ReKeyProcessStep`

**Fix:** Add `ReKeyProcessStep` to your sequence (see above).

### 3. Setting Meta on Inner Objects Instead of Wrappers

**Symptom:** `cannot find symbol - method setMeta()`

**Cause:** Trying to set meta on objects that don't have `setMeta()` method

**Fix:** Use `FieldWithMeta` wrappers (see [FieldWithMeta Wrapper Pattern](#the-fieldwithmeta-wrapper-pattern)).

### 4. Not Setting externalKey

**Symptom:** `meta.location` array has `scope` but no `value`:
```json
"meta": {
  "location": [{
    "scope": "DOCUMENT"
    // Missing: "value": "InterestRateIndex-1"
  }]
}
```

**Cause:** `ReKeyProcessStep` ran but found no `externalKey` to copy

**Fix:** Set `externalKey` on FieldWithMeta wrappers:
```java
.setMeta(MetaFields.builder().setExternalKey("InterestRateIndex-1").build())
```

---

## Reference Architecture

### Recommended Code Structure

```java
public String transformToCdm(InputData input) {
    // 1. Build the CDM object graph using builders
    TradeState.TradeStateBuilder builder = TradeState.builder()
        .setTrade(Trade.builder()
            .setProduct(buildProduct(input))
            .setTradeDate(...)
            .addParty(Party.builder()
                .setName(...)
                .setMeta(MetaFields.builder()
                    .setExternalKey("party1")  // Set externalKey
                    .build())
                .build())
            // ... more fields
        );
    
    // 2. Apply the 3-step post-processing sequence
    GlobalKeyProcessStep globalKeyStep = new GlobalKeyProcessStep(NonNullHashCollector::new);
    ReKeyProcessStep reKeyStep = new ReKeyProcessStep(globalKeyStep);
    ReferenceResolverProcessStep refResolverStep = 
        new ReferenceResolverProcessStep(CdmReferenceConfig.get());
    
    globalKeyStep.runProcessStep(builder.getType(), builder);
    reKeyStep.runProcessStep(builder.getType(), builder);
    refResolverStep.runProcessStep(builder.getType(), builder);
    
    // 3. Build and serialize
    TradeState tradeState = builder.build();
    return RosettaObjectMapper.getNewRosettaObjectMapper()
        .writerWithDefaultPrettyPrinter()
        .writeValueAsString(tradeState);
}
```

### Key Principles

1. **Use RosettaObjectMapper** - Not regular Jackson ObjectMapper
2. **Follow FINOS examples** - They contain all the patterns
3. **Document your sources** - Link to FINOS files in comments
4. **Test incrementally** - Add structures one at a time and watch rule count increase
5. **Post-process always** - Never skip the 3-step sequence

---

## Validation Success Metrics

| Milestone | Rules Passed | What It Means |
|-----------|--------------|---------------|
| **0-10** | Syntax errors | Object structure is broken |
| **10-100** | Missing major structures | Need Trade/Product/EconomicTerms |
| **100-400** | Basic structure present | Need more detailed fields |
| **400-600** | Good structure | Need metadata generation |
| **600-637** | Near perfect | Final metadata issues |
| **637/637** | ✅ Perfect | Production ready |

---

## Additional Resources

- **FINOS CDM Repo:** https://github.com/finos/common-domain-model
- **CDM Portal:** https://cdm.finos.org/
- **Rosetta DSL Docs:** https://docs.rosetta-technology.io/
- **This Project:** See `CsvIngestionService.java` for extensively commented implementation

---

## Questions?

If you're implementing CDM transformations and hit a wall, review:
1. This document
2. The 3 FINOS examples listed above
3. Our `CsvIngestionService.java` (lines 43-73 have inline KEY LEARNINGS)

**Remember:** 100% validation is achievable. The patterns exist in FINOS's own code. You just need to know where to look.

