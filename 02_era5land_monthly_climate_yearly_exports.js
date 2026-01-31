// =========================================================
// 02) ERA5-Land Monthly Aggregates → yearly summary exports
// =========================================================
// What it does (per year):
// - Uses ERA5-Land MONTHLY_AGGR for a year window
// - Computes:
//    * meanT: mean temperature (°C)
//    * meanP: mean precipitation (meters)
//    * varT : temperature variance (K^2; °C^2 is identical numerically)
//    * cvP  : precipitation coefficient of variation (sd / mean)
// - Exports each layer to Google Drive
//
// Notes:
// - temperature_2m is Kelvin → Celsius by subtracting 273.15
// - total_precipitation_sum is meters (monthly sum); multiply by 1000 for mm
// - CV can be unstable where meanP ~ 0; we add a tiny epsilon.
// - Exports create *tasks*; start them from the Tasks tab.
//
// ---------------------------------------------------------
// CONFIG
// ---------------------------------------------------------
var CONFIG = {
  years: ee.List.sequence(2009, 2023), // inclusive
  scale: 9000,                         // change as needed
  folder: 'EarthEngineExports',
  maxPixels: 1e13,

  // Region option: global rectangle (safe default for global exports)
  region: ee.Geometry.Rectangle([-180, -90, 180, 90], null, false),

  // Optional prefix for all output names
  namePrefix: ''
};

var EPS = ee.Image.constant(1e-9);

// ---------------------------------------------------------
// Helpers
// ---------------------------------------------------------
function yearWindow(year) {
  year = ee.Number(year);
  var start = ee.Date.fromYMD(year, 1, 1);
  var end   = start.advance(1, 'year');
  return {start: start, end: end};
}

function exportImage(img, desc, region, scale) {
  Export.image.toDrive({
    image: img,
    description: desc,
    folder: CONFIG.folder,
    fileNamePrefix: desc,
    region: region,
    scale: scale,
    maxPixels: CONFIG.maxPixels,
    fileFormat: 'GeoTIFF'
  });
}

// ---------------------------------------------------------
// Main per-year processing
// ---------------------------------------------------------
function processYear(year) {
  year = ee.Number(year);
  var w = yearWindow(year);

  var era5 = ee.ImageCollection('ECMWF/ERA5_LAND/MONTHLY_AGGR')
    .filterDate(w.start, w.end)
    .filterBounds(CONFIG.region);

  var tCol = era5.select('temperature_2m');           // Kelvin
  var pCol = era5.select('total_precipitation_sum');  // meters

  var meanT_C = tCol.mean().subtract(273.15).rename('meanT_C');
  var meanP_m = pCol.mean().rename('meanP_m');

  var varT = tCol.reduce(ee.Reducer.variance()).rename('varT');
  var sdP  = pCol.reduce(ee.Reducer.stdDev()).rename('sdP_m');

  var cvP  = sdP.divide(meanP_m.add(EPS)).rename('cvP');

  var yStr = year.format('%d');
  var prefix = ee.String(CONFIG.namePrefix);

  exportImage(meanT_C, prefix.cat(yStr).cat('_meanT_C').getInfo(), CONFIG.region, CONFIG.scale);
  exportImage(meanP_m, prefix.cat(yStr).cat('_meanP_m').getInfo(), CONFIG.region, CONFIG.scale);
  exportImage(varT,    prefix.cat(yStr).cat('_varT').getInfo(),    CONFIG.region, CONFIG.scale);
  exportImage(cvP,     prefix.cat(yStr).cat('_cvP').getInfo(),     CONFIG.region, CONFIG.scale);
}

// ---------------------------------------------------------
// Run (client-side loop via evaluate)
// ---------------------------------------------------------
CONFIG.years.evaluate(function(yearList) {
  yearList.forEach(function(y) {
    processYear(y);
  });
});
