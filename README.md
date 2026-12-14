# Land surface temperature and surface urban heat island workflow, Nawalpur District, Nepal

A two-stage geospatial workflow for annual land surface temperature (LST) analysis, 2013–2025:

1. **Google Earth Engine** builds annual Landsat 8/9 composites (LST, spectral indices, terrain, land cover).
2. **Python** (one Jupyter notebook) turns the exported rasters into municipality-level trends, driver models, spatial statistics and map figures.

Study area: Nawalpur District, Gandaki Province, Nepal (eight municipalities plus the Chitwan National Park buffer that lies inside the district).

> **Status.** This workflow supports a manuscript in preparation. The repository contains the code, plus the small result tables behind the numbers in the manuscript (`results/`). Large input rasters are not included (see *Inputs*).

## Pipeline

| Stage | File | What it does |
|---|---|---|
| 1a | `gee/02a_lst_indices_export_part1.js` | Annual Landsat 8 composites for 2013–2019 → one multiband GeoTIFF per year |
| 1b | `gee/02b_lst_indices_export_part2.js` | Same for 2020–2025 (Landsat 9 is merged in from 2022) |
| 1c | `gee/03_dem_slope_export.js` | SRTM elevation and slope on the same 30 m grid |
| 1d | `gee/04_esa_worldcover_export.js` | ESA WorldCover 2021 clipped to the district |
| 1e | `gee/05_modis_validation.js` | Landsat 8/9 LST compared with MODIS Terra MOD11A1 (cross-check) |
| 2 | `notebook/Nawalpur_UHI_Full_Pipeline.ipynb` | Statistics, models, spatial analysis and maps (saved with the outputs of the final run; local folder paths removed from printed output) |
| 3a | `scripts/01_build_pixel_table.py` | Pixel table used by the robustness scripts |
| 3b | `scripts/02_spatial_temporal_cv.py` | Random, spatially blocked and year-blocked cross-validation of the Random Forest |
| 3c | `scripts/03_suhi_reference_sensitivity.py` | SUHI recomputed with alternative rural reference classes |

### Stage 1: Earth Engine

- **Data:** Landsat 8/9 Collection 2 Level-2 (`LANDSAT/LC08/C02/T1_L2`, `LANDSAT/LC09/C02/T1_L2`).
- **Season window:** 1 March to 27 May of each year (`filterDate` treats the end date as exclusive, so the scripts use 28 May). The export scripts widen to February–June only if a year has no scenes in March–May; the "data source summary" printed by each script shows which window every year used.
- **Scene filter:** scene-level `CLOUD_COVER < 60`.
- **Pixel mask:** `QA_PIXEL` cloud, cloud-shadow and snow bits.
- **Scaling:** optical bands × 0.0000275 − 0.2; thermal band × 0.00341802 + 149.0 (Kelvin), then − 273.15.
- **LST:** taken from the Collection 2 Level-2 Surface Temperature band (`ST_B10`), not recomputed.
- **Composite:** per-pixel median, clipped to the district, exported at 30 m in EPSG:32645.
- **Bands (in this order):** `LST`, `NDVI`, `NDBI`, `MNDWI`, `BSI`, `NDISI`, `UTFVI`.

To run the scripts, replace the placeholder `projects/YOUR_PROJECT/assets/Nawalpur` at the top of each file with your own FeatureCollection of the Nawalpur District boundary, then start the export tasks in the Earth Engine **Tasks** tab. `01_preprocessing.js` is a quick-look script (image counts and RGB composites); the exports are in `02a`–`04`.

### Stage 2: Python notebook

The notebook runs top to bottom and covers:

1. Loading the district boundary and checking that every yearly raster shares one grid.
2. Pixel-level extraction for all years and aggregation by municipality and year.
3. Per-municipality trends: Mann–Kendall test and Theil–Sen slope.
4. LST anomaly relative to the district mean, and an LST–NDVI trend consistency check.
5. Pixel-level correlation matrix, OLS regression with variance inflation factors, and Random Forest with feature importance and SHAP.
6. Municipality-wise OLS and Random Forest (driver heterogeneity).
7. Global and local Moran's I (Queen contiguity).
8. Land-cover integration: ESA WorldCover 2021 (single epoch) and year-matched ICIMOD NLCMS (2013–2022). The surface urban heat island (SUHI) intensity is the mean LST of built-up pixels minus the mean LST of a vegetation reference (WorldCover: tree cover and grassland; NLCMS: forest). A Kruskal–Wallis test compares LST across land-cover classes.
9. Publication-style LST and land-cover maps for each year, plus a multi-panel composite.

Random seeds are fixed (`random_state=42` for sampling, train/test splits and Random Forests; `np.random.seed(42)` before the Moran permutation tests).

## Inputs (not included)

Place the inputs under `notebook/data/`:

```
data/
  rasters/    Nawalpur_Indices_2013.tif … Nawalpur_Indices_2025.tif
              Nawalpur_DEM_Slope.tif
              Nawalpur_ESA_WorldCover_2021.tif
  boundary/   Nawalpur.shp          (fields: LOCAL, DISTRICT, TYPE)
  landcover/  lc2013.tif … lc2022.tif   (ICIMOD NLCMS)
  assets/     compass_clean.png     (optional north-arrow image)
```

Public data sources: Landsat Collection 2 Level-2 (USGS / Earth Engine Data Catalog), SRTM (NASA/USGS), ESA WorldCover (https://esa-worldcover.org), ICIMOD Regional Database System (https://rds.icimod.org).

## Using your own paths

By default the notebook reads its inputs from `notebook/data/` (layout above). If your data is stored elsewhere, create a file `notebook/local_config.py` that defines any of `RASTER_DIR`, `SHAPEFILE_PATH`, `ICIMOD_DIR`, `COMPASS_PATH`, `RAW_COMPASS_PATH` and `OUTPUT_DIR`; the notebook imports it automatically if it exists. The file is listed in `.gitignore`, so machine-specific paths never end up in the repository. Example:

```python
import os
RASTER_DIR = r"D:\gis\nawalpur\rasters"
SHAPEFILE_PATH = r"D:\gis\nawalpur\Nawalpur.shp"
OUTPUT_DIR = os.path.join(RASTER_DIR, "python_outputs")
```

## Setup

```bash
pip install -r requirements.txt
jupyter lab notebook/Nawalpur_UHI_Full_Pipeline.ipynb
```

## Robustness scripts

Run from the repository root with the same `data/` layout, in order:

```bash
python scripts/01_build_pixel_table.py          # writes results/tmp/pix.pkl (about 600 MB)
python scripts/02_spatial_temporal_cv.py        # writes results/spatial_cv_results.json
python scripts/03_suhi_reference_sensitivity.py # writes results/suhi_sensitivity_*.csv
```

The files in `results/` are the outputs reported in the manuscript.

## Computing requirements

The notebook builds a table of about 19.2 million pixel-year rows. Plan for roughly 8 GB of free RAM and 20–30 minutes for a full run. Close other programs first.

## Reproducibility

Random seeds are fixed (`random_state=42`; `np.random.seed(42)` before the Moran's I and LISA permutation tests, which use 9,999 permutations). Permutation p-values for small samples can differ slightly between runs, library versions and seeds, so Moran's I and LISA p-values should be read to two decimals.

## Notes and limitations

- The WorldCover layer is a single 2021 snapshot applied to all years. The NLCMS layer is year-matched but has a known change in production batch between 2019 and 2020, so SUHI from NLCMS is reported by batch.
- Each annual composite is built from a limited number of clear scenes (about 6–11 per year; see the manuscript), so annual values carry sampling uncertainty.
- LST comes from the USGS Surface Temperature product and is not validated against in-situ measurements in this workflow.

## Author

Indra Kumar Subedi, Department of Geomatics Engineering, IOE Paschimanchal Campus, Tribhuvan University, Pokhara, Nepal.
