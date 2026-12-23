# CloudWise Calculation & Recommendation Rules

These rules document our explicit assumptions wherever the problem statement is silent.

## 1. Traffic & Scaling Rules
- **Traffic Curve:** 24 hourly values measured in requests per second (`rps[1..24]`).
- **Month Length:** 1 month = 30 identical days (720 hours).
- **Target Utilisation & Minimum Instances:**
  - `needed[h] = max(1, ceil(rps[h] / (capacity * 0.70)))`
- **Scale-up Delay (1 hour):**
  - `running[1] = needed[1]`
  - For later hours (`h > 1`): `running[h] = needed[h - 1]`
- **PaaS Step Scaling:**
  - PaaS can change by at most `1` instance per hour towards `needed[h - 1]`.
- **SLA Breach Hour:**
  - An hour `h` is counted as an SLA breach when `running[h] < needed[h]`.

## 2. 30-Day Cost Formulas (INR)
- **On-demand IaaS & PaaS Compute:** `30 * sum(running) * hourly_price`
- **IaaS Size Selection:** Calculate Small, Medium, and Large separately and pick the cheapest option; display which size was selected.
- **Reserved IaaS Compute:** `max(needed) * hourly_price * 0.6 * 720`
- **SaaS:** `users * 150`
- **On-premise:** `servers_for_peak (using Large capacity, 400 rps) * (240000 / 36 + 3000)`
- **Storage & Data Transfer Out:** Apply to **IaaS (On-demand), Reserved IaaS, and PaaS only** (`storage_gb * 2 + data_out_gb * 5`).

## 3. Elasticity Metrics (24-Hour Curve)
- **Fixed Baseline:** `max(needed)` running for all 24 hours.
- **Waste %:** `(max(needed) * 24 - sum(needed)) / (max(needed) * 24) * 100`
- **Money Saved (30-day):** `30 * (max(needed) * 24 - sum(running)) * hourly_price`

## 4. Recommendation Rules ("How We Decide")
- **Service Model:**
  1. If **OS control is needed** → **IaaS**
  2. Else if **data does not need to stay on campus** AND **SaaS monthly cost < PaaS monthly cost** → **SaaS**
  3. Else → **PaaS**
- **Deployment Model** *(campus rule is checked first)*:
  1. If **data must stay on campus** AND `peak / average traffic >= 2` → **Hybrid**
  2. Else if **data must stay on campus** → **Private**
  3. Else if **shared with other colleges** (optional input) → **Community**
  4. Else → **Public**
