// =========================================================
// 01) GMTED2010 Elevation (North America) export @ 1 km
// =========================================================
// What it does:
// - Loads GeoBoundaries ADM0 polygons
// - Selects United States + Canada + Mexico
// - Unions them into a single North America geometry
// - Loads GMTED2010 elevation band "be75"
// - Clips to North America and exports to Google Drive
//
// Notes:
// - GMTED2010 native resolution is ~250 m; we export at 1000 m for SDM inputs.
// - You can change the region to any Geometry/FeatureCollection you want.
//
// ---------------------------------------------------------
// CONFIG
// ---------------------------------------------------------
var EXPORT = {
  description: 'GMTED2010_Elevation_North_America_1km',
  folder: 'EarthEngineExports',     // set to null to export to Drive root
  fileNamePrefix: 'GMTED2010_Elevation_NA_1km',
  scale: 1000,
  maxPixels: 1e13
};

// ---------------------------------------------------------
// 1) North America geometry (US/CA/MX)
// ---------------------------------------------------------
var geoBoundaries = ee.FeatureCollection(
  'projects/earthengine-legacy/assets/projects/sat-io/open-datasets/geoboundaries/CGAZ_ADM0'
);

var naCountries = geoBoundaries.filter(
  ee.Filter.inList('shapeName', ['United States', 'Canada', 'Mexico'])
);

// union() returns a FeatureCollection with a single feature by default (when maxError is provided)
var naFC   = naCountries.union(1);
var naGeom = naFC.geometry();

// ---------------------------------------------------------
// 2) Elevation (GMTED2010)
// ---------------------------------------------------------
var gmted = ee.Image('USGS/GMTED2010');
var elev  = gmted.select('be75')
  .clip(naGeom);

// ---------------------------------------------------------
// 3) Quick visualization
// ---------------------------------------------------------
Map.centerObject(naGeom, 3);
Map.addLayer(
  elev,
  {min: 0, max: 4000, palette: ['0b4fa8', '2ca25f', 'fee08b', 'a6611a']},
  'GMTED2010 elevation (be75)'
);

// ---------------------------------------------------------
// 4) Export to Drive
// ---------------------------------------------------------
Export.image.toDrive({
  image: elev,
  description: EXPORT.description,
  folder: EXPORT.folder,
  fileNamePrefix: EXPORT.fileNamePrefix,
  region: naGeom,
  scale: EXPORT.scale,
  maxPixels: EXPORT.maxPixels,
  fileFormat: 'GeoTIFF'
});
