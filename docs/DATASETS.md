# Datasets used

## 1) Country boundaries (for NA masks)
- Source: GeoBoundaries (SAT-IO open datasets)
- Asset ID:
  - `projects/earthengine-legacy/assets/projects/sat-io/open-datasets/geoboundaries/CGAZ_ADM0`
- Key properties:
  - `shapeName` (e.g., "United States", "Canada", "Mexico")

## 2) Elevation
- Dataset: USGS GMTED2010
- Image ID: `USGS/GMTED2010`
- Band used:
  - `be75` (breakline emphasis, 7.5 arc-second)

## 3) Climate
- Dataset: ECMWF ERA5-Land monthly aggregates
- Collection ID: `ECMWF/ERA5_LAND/MONTHLY_AGGR`
- Bands used:
  - `temperature_2m` (Kelvin)
  - `total_precipitation_sum` (meters)

## 4) Landcover
- Dataset: MODIS Land Cover Type (MCD12Q1)
- Collection ID: `MODIS/061/MCD12Q1`
- Bands used:
  - `LC_Type1` (IGBP classification)
  - `LC_Type2` (University of Maryland classification)
