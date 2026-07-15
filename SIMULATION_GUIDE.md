# Unmetered — Simulation Guide
## What the App Does, How the Math Works, and Where the Assumptions Live

*For curriculum designers, facilitators, and anyone building Fermi problems to scaffold student investigation of the mathematics behind this platform.*

---

## The Core Idea

Unmetered asks one deceptively simple question:

> **If we know how many people were enslaved, how hard they were forced to work, and for how long — what does that total up to in physical energy?**

The unit we use is the **kilowatt-hour (kWh)** — the same unit on your electric bill. We chose this deliberately. A kilowatt-hour is something students can feel. One kWh powers a refrigerator for about 16 hours, charges a phone 80 times, or keeps an LED bulb lit for four days. When you see that enslaved people in Virginia alone produced an estimated 27 billion kWh over the course of two and a half centuries, the electricity comparisons make that number undeniable in a way that abstractions like "labor value" or "unpaid wages" often can't.

Energy is also useful because it's **unit-agnostic at the human level**. Whether someone was picking cotton, hauling timber, nursing children, or building levees — all of that work involves the same underlying physics: a human body converting food into mechanical output at some rate, over some amount of time. One formula can hold all of it.

This is not the only way to quantify what was taken. It is one rigorous way, and it has the advantage of being teachable through physics and mathematics that most students already have tools to investigate.

---

## The Four Categories

The app breaks energy into four buckets. They are not interchangeable — each measures something different about what happened:

### 1. Productive Energy
The energy of *direct labor* — planting, harvesting, construction, domestic work, artisan trades, caregiving. This is the largest category by far. It is what the enslaving economy was extracting. The formula is:

```
Productive Energy = Enslaved Population × kWh/person/year
```

Where `kWh/person/year` is computed from:
```
kWh/person/year = (Metabolic Load in Watts) × (Hours/Day) × (Days/Year) ÷ 1000
```

### 2. Resistance Energy
The energy of *refusal* — escapes, revolts, slowdowns, sabotage, running away, maroon communities. This is the most structurally undercounted category because most resistance was covert and left almost no documentary record. The WPA narratives, plantation logs, and newspaper accounts only capture what enslavers noticed and recorded. The actual amount of resistance energy was almost certainly far higher than what we can model.

```
Resistance Energy = Enslaved Population × Resistance Rate (kWh/person/year)
```

### 3. Conflict Energy
The energy of *military service* — primarily United States Colored Troops (USCT) formations after 1862, though earlier militia and informal combat service is also counted. Combat metabolic rate is estimated higher than field labor because of the sustained physical intensity. This category uses a **step function** that changes by historical era, not a flat rate across all years.

```
Conflict Energy = Enslaved Population × Conflict Rate(year) (kWh/person/year)
```

### 4. Foreclosed Energy
The energy the system **destroyed rather than extracted** — the years of life cut short by violence, overwork, and deliberate deprivation. This category is calculated from excess mortality (deaths above the baseline expected for a comparable free population) multiplied by the average annual productive output. Critically: **Foreclosed Energy is not additive with the other three.** You cannot say the total was Productive + Resistance + Conflict + Foreclosed. Foreclosed represents potential — what was destroyed before it could be output. It belongs in its own accounting.

```
Foreclosed Energy = Excess Deaths × Years of Life Lost × kWh/person/year
```

For the platform's current model, this is simplified to:
```
Foreclosed Energy = Enslaved Population × Foreclosed Rate (kWh/person/year)
```

---

## Every Assumption, Documented

This is the section the Tuning Mode was built for. Every number below is a knob you can turn. The question for students and facilitators is: *how do we decide what these numbers should be? What evidence would change them?*

---

### Labor Assumptions (Productive Energy)

#### Assumption 1: Hours worked per day — **12 hours**
The app currently assumes enslaved people worked an average of 12 hours per day. This is not a number we arrived at arbitrarily — it is drawn from accounts of plantation labor regimes, particularly in the Deep South during peak agricultural seasons (cotton harvest, sugar cane cutting, rice flooding cycles). Some accounts describe 16-18 hour days during harvest; others describe somewhat shorter days in the off-season.

**12 hours/day is a mean across the year and across labor types.** Field work in July in Mississippi looked very different from domestic work in a Baltimore household in December. The 12-hour figure tries to average across all of it.

**Fermi question:** *If you had to estimate hours per day without being given the number — what sources would you use? What would you look for in plantation records? How would you handle the variation between seasons? Between field labor and domestic labor?*

#### Assumption 2: Days worked per week — **6 days**
The standard plantation week generally gave Sundays off, in many cases because enslavers used religious observation as a form of control and stability. Six days per week is the broadly documented norm, though exceptions existed in both directions — some operations ran seven days during harvest, and some enslaved people had more flexibility in urban settings.

**Fermi question:** *If you accept 6 days/week as an average, what does that mean annually? How many working days per year does 6 days/week produce? How does that change if you allow for illness, seasonal gaps, or documented rest periods?*

#### Assumption 3: Working weeks per year — **50 weeks**
The platform uses 50 working weeks per year (rather than 52) to account for illness, injury, religious observances, and documented seasonal slowdowns. This is a conservative deduction — some historians argue the actual productive labor year was shorter due to morbidity rates. 50 weeks × 6 days = **300 working days per year**.

**Fermi question:** *Historical accounts suggest mortality rates for enslaved people were significantly higher than for the free population. If someone was sick and unable to work for 3 weeks per year on average, how does that change the total? By what percent?*

#### Assumption 4: Metabolic load — **500 Watts**
This is the total metabolic rate for heavy sustained manual labor — not the mechanical output (what the body produces as useful work), but the total energy the body is consuming, including heat. Human mechanical efficiency is roughly 20-25%, meaning a person doing 500W of metabolic work is producing about 100-125W of actual mechanical output. The 500W figure reflects the total biological cost of the labor to the body.

For context: a person sitting at a desk metabolizes at about 80W. Light walking is around 200W. Sustained field labor (digging, lifting, hauling) runs 400-600W. The 500W assumption sits in the middle of documented heavy agricultural labor ranges.

**Fermi question:** *Why does this matter? If we used 70W (pure mechanical output) instead of 500W (total metabolic cost), how much would the totals change? Which number better represents what was being taken from an enslaved person's body?*

#### Derived: Productive Rate — **1,800 kWh/person/year**
The productive rate is not entered directly — it is computed:

```
1,800 kWh/person/year = 500W × 12 hr/day × 6 days/wk × 50 wks/yr ÷ 1000
```

You can verify this: 500 × 12 × 6 × 50 = 1,800,000 Wh = 1,800 kWh. The platform's old assumption was 8 hours/day, which gave 1,200 kWh/person/year. The difference is 50% — and it is a legitimate research question which is closer to reality.

---

### Resistance Rate — **4 kWh/person/year**
This is one of the hardest assumptions to defend with precision because of how thoroughly resistance was obscured in the historical record. Enslavers had strong incentives to minimize reporting of resistance (admitting to escapes and revolts undermined the fiction of a contented, subordinate labor force). The WPA narratives (collected in the 1930s, when formerly enslaved people were elderly) provide some individual accounts, but systematic enumeration is impossible.

The 4 kWh/person/year figure is a placeholder calibrated against rough estimates of documented incidents multiplied by estimated person-hours — but it should be understood as a **floor**, not an estimate of the true value. The real resistance rate is almost certainly much higher.

**Fermi question:** *If one successful escape attempt takes roughly 3 days of sustained effort, and one documented revolt takes 2-5 days of preparation and action — how many incidents per year, per 1,000 people, would you need to assume to reach 4 kWh/person/year? Does that seem low, high, or about right given what you know about the history?*

---

### Foreclosed Rate — **28 kWh/person/year**
This is also a difficult number. It is meant to represent: on average, how many kWh of productive potential was destroyed per enslaved person per year by excess mortality (deaths above what would have occurred in a comparable free population)?

The calculation conceptually is:
```
Foreclosed Rate = (Excess Death Rate) × (Average Years of Life Lost) × (Productive Rate)
```

At 28 kWh/person/year and a productive rate of 1,800 kWh/year, this implies:
```
28 = Excess Death Rate × Average Years Lost × 1,800
→ (Excess Death Rate × Years Lost) ≈ 0.016
```

That's a small fraction, but when multiplied across a population of hundreds of thousands over decades, it accumulates to an enormous number. The specific value of 28 is provisional — calibrating it more precisely requires mortality data by age cohort, which the current phase of the project hasn't built yet.

**Fermi question:** *If you knew that the life expectancy of enslaved people was roughly 21-22 years lower than the free white population in the same period — how would you translate that into an annual energy rate? What additional information would you need?*

---

### Conflict Rates (Step Function by Era)

Conflict energy uses a **step function** rather than a flat rate, because military service was not evenly distributed across the 1615-1865 period. The function is:

| Period | Rate (kWh/person/year) | Why |
|--------|------------------------|-----|
| Before 1860 | **0.5** | Militia service, colonial conflicts, scattered military labor — documented but sparse |
| 1860 | **2** | War mobilization begins; enlistment pressure and early service |
| 1861–1864 | **6** | Active Civil War years; USCT formations, military labor brigades, combat |
| 1865 | **18** | Peak USCT engagement; approximately 180,000 Black soldiers served, most by this point |

The 1865 rate is 36× the pre-war rate. That is intentional and historically grounded — the USCT was one of the largest deployments of Black military labor in American history, and 1865 represents its peak.

**Fermi question:** *There were roughly 180,000 USCT soldiers by the end of the war. If each one served for about 1.5 years at combat metabolic rates of ~150W sustained, what would the total energy output be? How does that compare to what the model shows for the conflict category in 1865?*

---

### Population Assumptions

#### The Anchor Points
The population data is anchored to known historical records:
- **Post-1790**: US Census slave schedules (imperfect — they systematically undercounted women, children, and elderly, and did not exist in all territories)
- **Pre-1790**: Secondary historical sources — primarily Ira Berlin's *Many Thousands Gone* (2003) and Edmund Morgan's *American Slavery, American Freedom* (1998), cross-referenced with colonial tax records and shipping manifests

For states that entered slavery later (Alabama, Mississippi, Louisiana, Texas), the anchors begin at the first reliable documented figures.

#### Interpolation Between Anchor Points
The platform **linearly interpolates** between anchor years. If Virginia had 292,627 enslaved people in 1790 and 345,796 in 1800, the model estimates:
```
Population in 1795 ≈ (292,627 + 345,796) / 2 = 319,212
```

Linear interpolation is the simplest possible assumption. It doesn't model the actual dynamics of natural population growth, forced migration (the domestic slave trade was enormous after 1808), or local variation. It is a starting point, not a conclusion.

**Fermi question:** *The domestic slave trade moved an estimated 1-2 million people between 1808 and 1865, primarily from the Upper South (Virginia, Maryland) to the Deep South (Mississippi, Alabama, Louisiana). How should that affect the interpolation for states like Virginia (which should be declining) versus Mississippi (which should be growing faster than linear)? What sources would you use to calibrate this?*

#### County Distribution
County-level data is **algorithmically distributed** from state totals using a seeded hash function. The hash produces a weight for each county (between 0.2 and 2.5) based on its FIPS code, and each county's share of the state total is proportional to its weight. This produces a distribution that *looks* geographically realistic but has no historical grounding. It is a placeholder for real county-level data from Census slave schedules, plantation records, and USCT muster rolls.

**This is the weakest part of the current data.** Individual county values should not be interpreted as accurate — only the state totals have any historical basis.

---

## What the Data Is (and Isn't)

Everything you see in the current version of Unmetered is **sample data for demonstration**. No value shown on the map should be cited as historically validated. The state-level population anchors are rough, the county distribution is synthetic, and the energy rates are provisional.

The platform is designed to be updated as real data is integrated — phase by phase:
- **Current (Phase 4)**: Sample data, full tuning capability, architecture ready for real data
- **Phase 5**: Real county-level data from Census slave schedules (1790-1860), plantation records, USCT muster rolls
- **Later phases**: Boundary crosswalk (historical boundaries changed constantly 1615-1865), confidence calibration by county, primary source citation at the record level

---

## For Building Fermi Problems

The architecture of the platform is a Fermi machine. Every number it shows is the product of a chain of multiplication:

```
Total Energy = Population × Rate × Time
```

Where Rate and Time are themselves broken into sub-assumptions. This means there are **multiple independent entry points** for student investigation — you don't need to know the whole picture to contribute. Each of the following is a standalone Fermi problem that feeds directly into the platform:

---

### Entry Point 1: The Labor Day
*How long was an average workday under enslavement?*

Students research plantation records, WPA narratives, and secondary accounts to arrive at a defensible estimate for hours/day. The math is simple — but the research is the point. Different sources will give different answers. Students have to reconcile them.

**Platform connection:** Changes `hoursPerDay` in the Tuning Mode. A 1-hour change in the workday changes the national total by approximately 8.3%.

---

### Entry Point 2: The Metabolic Question
*What is the physics of sustained heavy labor?*

Students measure or research metabolic rates for different kinds of work (this is tractable with a heart rate monitor and some basic conversions). They then apply this to documented labor types — cotton picking, cane cutting, levee work — to arrive at a wattage estimate.

**Platform connection:** Changes the `BASE_LABOR_WATTS` constant. This one isn't tunable in the UI because it requires physics knowledge to estimate — but understanding it is foundational to trusting the productive rate.

---

### Entry Point 3: The Population Problem
*How many people were enslaved in [state] in [year]?*

This is a classic Fermi problem with real archival answers. Students start with the Census anchor points (1790, 1800, ..., 1860) and work backward from there for earlier years. Pre-1790 requires secondary source triangulation.

**Platform connection:** Changes `populationAnchors` for a specific state. Students can see directly how population uncertainty propagates into energy uncertainty.

---

### Entry Point 4: The Resistance Undercount
*How much resistance energy is the platform missing?*

Given what students can find about documented incidents, they estimate how many were NOT documented and therefore not counted. This is a problem in estimation under systematic bias — a core skill in data science.

**Platform connection:** Changes `resistanceRate`. Because this rate is almost certainly too low, any upward revision a student can justify with historical reasoning is a contribution to the model.

---

### Entry Point 5: The USCT Calculation
*How much energy did the United States Colored Troops produce in military service?*

~180,000 soldiers. Average enlistment ~1.5 years. Combat metabolic rate ~150W. Available data on their service history. Students can calculate a bottom-up total and compare it to what the model shows for the Conflict category in 1864-1865.

**Platform connection:** Validates or revises the `year1865` conflict rate. If the bottom-up number is significantly different from the model's output, students have found a real calibration problem.

---

### Entry Point 6: Foreclosed Energy
*What was the life expectancy gap? How do you turn that into kWh?*

Students research documented mortality differentials between enslaved and free populations in the antebellum period, then translate that into an energy quantity. This requires converting "years of life lost" into energy using the productive rate assumption.

**Platform connection:** Validates or revises `foreclosedRate`. This is also a values conversation — what does it mean to put a number on a life cut short?

---

## The Bigger Frame

Each of these Fermi problems is not just a math exercise. They are **research questions that historians, demographers, and economists have been trying to answer for decades.** Students who work through even one of them carefully are doing the same kind of reasoning — estimation under uncertainty using partial evidence — that professional researchers do.

The platform is not trying to give a final answer. It is trying to show students what a rigorous, quantitative, honest attempt at the question looks like — and to invite them to improve it.

The rubric and the assumptions are part of the deliverable. Students interrogating the assumptions, proposing revisions, and confronting the limits of quantification as a mode of reckoning is the curriculum.

---

## Quick Reference: Default Assumptions at a Glance

| Assumption | Current Value | Unit | Tunable? |
|---|---|---|---|
| Hours per day | 12 | hr/day | Yes |
| Days per week | 6 | days/wk | Yes |
| Working weeks/year | 50 | wks/yr | Fixed |
| Metabolic load | 500 | Watts | Fixed (code) |
| **Derived: Productive Rate** | **1,800** | **kWh/person/yr** | Derived |
| Resistance Rate | 4 | kWh/person/yr | Yes |
| Foreclosed Rate | 28 | kWh/person/yr | Yes |
| Conflict: pre-1860 | 0.5 | kWh/person/yr | Yes |
| Conflict: 1860 | 2 | kWh/person/yr | Yes |
| Conflict: 1861–1864 | 6 | kWh/person/yr | Yes |
| Conflict: 1865 | 18 | kWh/person/yr | Yes |
| Post-1790 population anchors | US Census slave schedules | people | Yes |
| Pre-1790 population anchors | Berlin (2003), Morgan (1998) | people | Yes |
| County distribution | Seeded hash weights | — | No (Phase 5) |
| Interpolation method | Linear between anchors | — | Fixed |
| Year range | 1615–1865 | 5-year steps | Fixed |
| Geographic boundaries | Modern (2024) | — | Fixed (Phase 5) |

---

*Unmetered is a curriculum initiative of the Young People's Project (YPP), developed through the Math of Energy Lab.*
