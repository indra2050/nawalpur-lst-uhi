/**************************************************************
 Nawalpur District LST-UHI Project
 Script: 01_preprocessing.js

 Purpose:
 Build cloud-free Landsat 8/9 Collection 2 Level-2 composites
 (March–May) for annual analysis, 2013–2025 (QC display only; window 1 Mar–27 May, as in the exports;
 the exports are in 02_*).

 The series is restricted to the Landsat 8/9 era to avoid
 cross-sensor NDBI/NDVI baseline drift between Landsat 5/7 and
 Landsat 8/9.

 Author: Indra Kumar Subedi
***************************************************************/

// ROI: Nawalpur District boundary. Upload your own boundary as an
// Earth Engine table asset and replace the path below.
var roi = ee.FeatureCollection('projects/YOUR_PROJECT/assets/Nawalpur');

Map.centerObject(roi, 10);
Map.addLayer(roi, {color: 'red'}, 'Nawalpur District ROI');

var years = [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
var startMonth = 3;
var endMonth = 5;

var BAND_MAP = {
  L89: { optical: ['SR_B2', 'SR_B3', 'SR_B4', 'SR_B5', 'SR_B6', 'SR_B7'], thermal: ['ST_B10'] }
};
var STD_NAMES = ['Blue', 'Green', 'Red', 'NIR', 'SWIR1', 'SWIR2'];
var STD_THERMAL = ['Thermal'];

function preprocessLandsat(img, sensorGroup) {
  var qa = img.select('QA_PIXEL');
  var mask = qa.bitwiseAnd(1 << 3).eq(0)   // cloud
    .and(qa.bitwiseAnd(1 << 4).eq(0))      // cloud shadow
    .and(qa.bitwiseAnd(1 << 5).eq(0));     // snow

  var bands = BAND_MAP[sensorGroup];

  var optical = img.select(bands.optical)
    .multiply(0.0000275).add(-0.2)
    .rename(STD_NAMES);

  var thermal = img.select(bands.thermal)
    .multiply(0.00341802).add(149.0)   // Kelvin
    .rename(STD_THERMAL);

  return optical.addBands(thermal)
    .updateMask(mask)
    .copyProperties(img, ['system:time_start']);
}

// Landsat 9 is used from 2022 onward (launched Sept 2021); Landsat 8 alone before.
function getCollection(year) {
  var start = ee.Date.fromYMD(year, startMonth, 1);
  var end = ee.Date.fromYMD(year, endMonth, 28);

  var col;
  if (year >= 2022) {
    col = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
      .merge(ee.ImageCollection('LANDSAT/LC09/C02/T1_L2'));
  } else {
    col = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2');
  }

  return col
    .filterBounds(roi)
    .filterDate(start, end)
    .filter(ee.Filter.lt('CLOUD_COVER', 60))
    .map(function(img) { return preprocessLandsat(img, 'L89'); });
}

years.forEach(function(year) {
  var collection = getCollection(year);
  print('Image count ' + year, collection.size());
  var composite = collection.median().clip(roi);
  Map.addLayer(composite, {bands: ['Red', 'Green', 'Blue'], min: 0.02, max: 0.3}, 'Composite ' + year, false);
});
