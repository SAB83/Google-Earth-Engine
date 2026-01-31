# GEE EnvData NA

A small, reproducible **Google Earth Engine (JavaScript)** repo for exporting environmental rasters commonly used in eBird / SDM workflows.

This repo contains three scripts:

1. **GMTED2010 elevation (North America)** at 1 km
2. **ERA5-Land monthly climate summaries** (mean temperature, mean precipitation, temperature variance, precipitation CV) exported per year
3. **MODIS landcover (MCD12Q1)** for North America with a simple gap-fill strategy

> These scripts are designed to be run in the **Earth Engine Code Editor** and exported to **Google Drive**.

---

## Folder structure

- `scripts/`
  - `01_gmted2010_elevation_na_1km.js`
  - `02_era5land_monthly_climate_yearly_exports.js`
  - `03_modis_landcover_na_fill.js`
- `docs/`
  - `DATASETS.md` (dataset IDs + bands)
  - `TROUBLESHOOTING.md`
- `.gitignore`
- `LICENSE`

---

## Prerequisites

- A Google Earth Engine account
- Access to the **Earth Engine Code Editor**
- Google Drive connected (for `Export.image.toDrive`)

---

## How to run

1. Open the Earth Engine Code Editor
2. Create a new script and paste one of the files from `scripts/`
3. Adjust the **CONFIG** section at the top (region / years / scale / folder)
4. Click **Run**
5. Go to the **Tasks** tab → click **Run** for each export task

---

## Notes / conventions

- **Temperature**: ERA5-Land `temperature_2m` is in **Kelvin**; we export **Celsius**.
- **Precipitation**: `total_precipitation_sum` is in **meters** for the aggregation period (monthly); we export the native units (meters). If you need **mm**, multiply by `1000`.
- **Variance vs SD**: We export **temperature variance** (units are °C²). If you prefer SD, switch the reducer to `stdDev()`.
- **Scale choices**:
  - GMTED2010: exported at **1000 m**
  - ERA5-Land monthly: exported at **9000 m** in the provided template (change as needed)
  - MODIS landcover: exported at **500 m**

---

## License

MIT (see `LICENSE`).
