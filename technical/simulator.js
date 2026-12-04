/**
 * Bentora ThermoBox MVP simulation engine
 * Model: first-order energy balance, intentionally simple and transparent
 * IMPORTANT: output is an estimate, not physical test evidence
 */

export function simulateHeating(p) {
  const massKg = p.food_mass_g / 1000
  const deltaT = Math.max(0, p.target_temp_c - p.food_temp_start_c)
  const qFoodKJ = massKg * p.specific_heat_food_kj_kgk * deltaT
  const qFoodWh = qFoodKJ / 3.6

  const electricalInputWh = p.heater_power_w * (p.duration_min / 60)
  const usefulHeatWh = electricalInputWh * p.thermal_efficiency

  const achievableDeltaT =
    massKg > 0
      ? (usefulHeatWh * 3.6) / (massKg * p.specific_heat_food_kj_kgk)
      : 0

  const estimatedFinalTempC = p.food_temp_start_c + achievableDeltaT
  const requiredInputWh =
    p.thermal_efficiency > 0 ? qFoodWh / p.thermal_efficiency : Infinity

  const requiredAvgPowerW =
    p.duration_min > 0 ? requiredInputWh / (p.duration_min / 60) : Infinity

  const estimatedSessionsPerCharge =
    requiredInputWh > 0 ? p.battery_wh / requiredInputWh : Infinity

  const batteryCanCoverOneSession = p.battery_wh >= requiredInputWh
  const timePowerFeasible = p.heater_power_w >= requiredAvgPowerW

  const warnings = []
  if (!batteryCanCoverOneSession) {
    warnings.push("Battery energy is below the estimated input energy for one full target heating cycle")
  }
  if (!timePowerFeasible) {
    warnings.push("Selected heater power is below the estimated average power required for the selected time target")
  }
  if (estimatedSessionsPerCharge < 3) {
    warnings.push("Current energy budget does not support the 3–5 sessions/charge design target")
  }

  return {
    model_status: warnings.length ? "TARGET_NOT_SUPPORTED_BY_SIMPLE_MODEL" : "PLAUSIBLE_IN_SIMPLE_MODEL",
    ideal_food_energy_wh: round2(qFoodWh),
    required_input_energy_wh: round2(requiredInputWh),
    electrical_input_wh_in_selected_time: round2(electricalInputWh),
    useful_heat_wh_in_selected_time: round2(usefulHeatWh),
    estimated_final_temp_c: round1(estimatedFinalTempC),
    required_average_power_w: round1(requiredAvgPowerW),
    estimated_sessions_per_charge: round2(estimatedSessionsPerCharge),
    battery_margin_wh: round2(p.battery_wh - requiredInputWh),
    warnings
  }
}

function round1(x) { return Math.round(x * 10) / 10 }
function round2(x) { return Math.round(x * 100) / 100 }
