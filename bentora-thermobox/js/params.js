// Sumber angka teknis tunggal. Salinan persis dari Technical Handoff v2 (audit 2026-11-20).
// Ubah angka di sini saja; jangan hardcode angka teknis di tempat lain.

// params.json
window.BENTORA_PARAMS = {
  "_meta": {
    "product": "Bentora ThermoBox",
    "version": "1.0-audit-2026-11-20",
    "owner": "Technical Research",
    "purpose": "Single source of truth untuk panel parameter dan simulator MVP web",
    "status_rule": "Target/asumsi tidak boleh ditampilkan sebagai hasil uji fisik",
    "last_audit": "2026-11-20"
  },
  "hardware": {
    "heater_type": "Heater film polyimide 12 V",
    "heater_voltage_v": 12,
    "heater_power_target_w": 60,
    "battery_config": "3S",
    "battery_voltage_v": 11.1,
    "battery_capacity_mah": 5500,
    "battery_wh": 61.05,
    "control": "NTC + MOSFET/PWM",
    "charging_interface": "USB-C",
    "food_container_material": "Stainless Steel 304",
    "heat_spreader_material": "Aluminium 1050",
    "protection": [
      "BMS 3S",
      "thermal_cutoff",
      "fuse"
    ]
  },
  "product_target": {
    "capacity_ml": 756,
    "dimensions_mm": {
      "length": 190,
      "width": 130,
      "height": 72
    },
    "weight_max_g": 800,
    "electronics_base_max_mm": 25,
    "food_temp_min_c": 45,
    "food_temp_max_c": 55,
    "heating_time_min_min": 10,
    "heating_time_max_min": 16,
    "sessions_per_charge_min": 3.88,
    "sessions_per_charge_max": 5.83,
    "outer_surface_max_c": 45
  },
  "simulation_default": {
    "food_mass_g": 400,
    "food_temp_start_c": 25,
    "target_temp_c": 50,
    "ambient_c": 27,
    "specific_heat_food_kj_kgk": 3.3,
    "thermal_efficiency": 0.7,
    "heater_power_w": 60,
    "duration_min": 15
  },
  "_status": {
    "hardware.heater_power_target_w": "design_target_belum_physical_test",
    "hardware.battery_voltage_v": "design_target",
    "hardware.battery_capacity_mah": "design_target",
    "hardware.battery_wh": "derived_from_nominal_voltage_x_capacity (11,1 V x 5,5 Ah = 61,05 Wh)",
    "product_target.capacity_ml": "design_target",
    "product_target.dimensions_mm": "design_target",
    "product_target.weight_max_g": "design_target",
    "product_target.food_temp_min_c": "design_target_needs_prototype_test",
    "product_target.food_temp_max_c": "design_target_needs_prototype_test",
    "product_target.heating_time_min_min": "design_target_needs_prototype_test",
    "product_target.heating_time_max_min": "design_target_needs_prototype_test",
    "product_target.sessions_per_charge_min": "simulation_estimate_belum_physical_test (55°C)",
    "product_target.sessions_per_charge_max": "simulation_estimate_belum_physical_test (45°C)",
    "product_target.outer_surface_max_c": "safety_target_needs_measurement",
    "simulation_default.food_mass_g": "simulation_assumption",
    "simulation_default.food_temp_start_c": "simulation_assumption",
    "simulation_default.ambient_c": "simulation_assumption",
    "simulation_default.specific_heat_food_kj_kgk": "rough_food_property_assumption",
    "simulation_default.thermal_efficiency": "model_assumption"
  },
  "_sources": {
    "internal_prd": "PRD - BENTORA, sections 3.2, 3.3 and 4",
    "internal_proposal": "Bentora_GROUP 8, Table 3.1 and technical/product sections",
    "heatsbox_official": "https://heatsbox.com/pages/faq",
    "heatsbox_product_official": "https://heatsbox.com/products/premium-bundle-1",
    "luncheaze_official": "https://www.luncheaze.com/specifications/"
  },
  "benchmarks": [
    {"name": "HeatsBox GO", "value": "54 Wh", "label": "HeatsBox GO official FAQ", "url": "https://heatsbox.com/pages/faq"},
    {"name": "LunchEAZE Core", "value": "59,2 Wh", "label": "LunchEAZE official specs", "url": "https://www.luncheaze.com/specifications"},
    {"name": "Watlow polyimide heater", "value": "technical data", "label": "Watlow polyimide heater technical data", "url": "https://www.watlow.com/-/media/documents/specification-sheets/colply0318.ashx"}
  ],
  "finance_reference_2027": {
    "status": "reference_from_finpro_not_vendor_quote",
    "selling_price_rp": 599000,
    "cogs_per_unit_rp": 343000,
    "components_rp": {
      "stainless_steel": 85000,
      "pp_food_grade_lid": 12000,
      "silicone_gasket_latch_seal": 18000,
      "heater_film_polyimide_12v_LAMA_perlu_requote": 18000,
      "baterai_LAMA_perlu_requote_3S_5500mah": 55000,
      "bms_fuse_ntc_LAMA_perlu_requote_bms_3s": 35000,
      "usb_c_housing": 22000,
      "al1050_heat_plate": 10000,
      "assembly_pcb_qc_packaging_scrap": 88000
    },
    "status": "STALE: harga heater dan baterai masih angka lama (spek sebelum baseline); belum di-requote untuk heater film polyimide 12 V / baterai 3S 5500 mAh",
    "note": "Jika power heater atau battery Wh diubah, COGS teknis ini tidak boleh dianggap tetap; perlu vendor quote baru"
  }
};

// web_ui_contract.json (label badge, peringatan, disclaimer)
window.BENTORA_CONTRACT = {
  "badges": {
    "design_target": "TARGET",
    "simulation_assumption": "ASUMSI",
    "derived": "TURUNAN",
    "physically_verified": "TERVERIFIKASI",
    "high_risk_target": "PERLU VALIDASI"
  },
  "warnings": [
    {
      "id": "ENERGY_ONE_CYCLE",
      "condition": "required_input_energy_wh > battery_wh",
      "severity": "critical",
      "message": "Energi baterai nominal belum mencukupi estimasi satu siklus pemanasan target"
    },
    {
      "id": "POWER_TIME",
      "condition": "required_average_power_w > heater_power_w",
      "severity": "critical",
      "message": "Daya heater belum mencukupi target waktu pemanasan pada asumsi simulasi"
    },
    {
      "id": "SESSIONS_TARGET",
      "condition": "estimated_sessions_per_charge < 3.88",
      "severity": "high",
      "message": "Estimasi sesi per pengisian di bawah baseline 3,88x (target 55°C)"
    },
    {
      "id": "REQUOTE_ENGINEERING_CHANGE",
      "condition": "heater_power_w > 60 || battery_wh > 61.05",
      "severity": "high",
      "message": "Perubahan hardware melewati baseline teknis; COGS perlu quotation ulang"
    }
  ],
  "disclaimer": "Hasil adalah estimasi model digital berbasis asumsi dan bukan hasil pengujian prototipe fisik"
};

// validation_cases.json (preset simulasi)
window.BENTORA_PRESETS = {
  "Baseline 50°C": {
    "food_mass_g": 400,
    "food_temp_start_c": 25,
    "target_temp_c": 50,
    "specific_heat_food_kj_kgk": 3.3,
    "thermal_efficiency": 0.7,
    "heater_power_w": 60,
    "duration_min": 15,
    "battery_wh": 61.05
  },
  "Target 45°C": {
    "food_mass_g": 400,
    "food_temp_start_c": 25,
    "target_temp_c": 45,
    "specific_heat_food_kj_kgk": 3.3,
    "thermal_efficiency": 0.7,
    "heater_power_w": 60,
    "duration_min": 15,
    "battery_wh": 61.05
  },
  "Target 55°C": {
    "food_mass_g": 400,
    "food_temp_start_c": 25,
    "target_temp_c": 55,
    "specific_heat_food_kj_kgk": 3.3,
    "thermal_efficiency": 0.7,
    "heater_power_w": 60,
    "duration_min": 16,
    "battery_wh": 61.05
  },
  "Reheat ringan": {
    "food_mass_g": 250,
    "food_temp_start_c": 35,
    "target_temp_c": 50,
    "specific_heat_food_kj_kgk": 3.3,
    "thermal_efficiency": 0.7,
    "heater_power_w": 60,
    "duration_min": 15,
    "battery_wh": 61.05
  }
};
