// =========================================================
// 03) MODIS Landcover (MCD12Q1) North America export w/ fill
// =========================================================
// What it does:
// - Loads MODIS MCD12Q1 (v061) landcover
// - For a given year:
//    * uses LC_Type1 as primary classification
//    * replaces LC_Type1 "unclassified" (17) with LC_Type2 values
//    * applies a small focal_mode fill on remaining 17s
// - Clips to a North America rectangle and exports at 500 m
//
// Notes:
// - This is a pragmatic gap-fill. If you need strict provenance, export LC_Type1 as-is.
// - Focal smoothing can slightly alter edges; keep radius/iterations small.
//
// ---------------------------------------------------------
// CONFIG
// ---------------------------------------------------------
var EXPORT = {
  year: 2024,                       // change as needed
  scale: 500,
  folder: 'EarthEngineExports',
  maxPixels: 1e13,
  descriptionPrefix: 'MODIS_LandCover_NA_Cropped_Filled_'
};

// North America rectangle (edit to match your prediction grid extent)
var exportRegion = ee.Geometry.Rectangle([-170.0, 10.0, -50.0, 85.0], null, false);

var lcIC = ee.ImageCollection('MODIS/061/MCD12Q1');

function exportLandCover(year) {
  year = ee.Number(year);

  var img = ee.Image(
    lcIC.filter(ee.Filter.calendarRange(year, year, 'year')).first()
  );

  var lc1 = img.select('LC_Type1'); // IGBP
  var lc2 = img.select('LC_Type2'); // UMD

  // Step 1: Replace unclassified (17) in Type1 with Type2
  var filled = lc1.where(lc1.eq(17), lc2);

  // Step 2: Fill any remaining 17s using local mode (small neighborhood)
  var stillUnclassified = filled.eq(17);

  var smoothed = filled.unmask()
    .focal_mode({
      radius: 1,
      units: 'pixels',
      iterations: 2,
      kernelType: 'square'
    });

  // Only replace where still unclassified
  var finalLC = filled.where(stillUnclassified, smoothed)
    .updateMask(filled.gte(0).and(filled.lte(17)))
    .clip(exportRegion);

  Map.centerObject(exportRegion, 3);
  Map.addLayer(finalLC, {min: 0, max: 17}, 'MODIS LC filled ' + year.getInfo());

  var desc = EXPORT.descriptionPrefix + year.format('%d').getInfo();

  Export.image.toDrive({
    image: finalLC,
    description: desc,
    folder: EXPORT.folder,
    fileNamePrefix: desc,
    region: exportRegion,
    scale: EXPORT.scale,
    maxPixels: EXPORT.maxPixels,
    fileFormat: 'GeoTIFF'
  });
}

exportLandCover(EXPORT.year);
