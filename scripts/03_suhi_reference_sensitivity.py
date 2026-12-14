"""Step 3: sensitivity of surface urban heat island (SUHI) intensity to the rural reference class.

Expected layout (relative to the repository root, see README):
  data/rasters/   Nawalpur_Indices_YYYY.tif, Nawalpur_DEM_Slope.tif, Nawalpur_ESA_WorldCover_2021.tif
  data/boundary/  Nawalpur.shp (fields: LOCAL, DISTRICT, TYPE)
  data/landcover/ lc2013.tif ... lc2022.tif (ICIMOD NLCMS)
Outputs are written to results/ (intermediate files to results/tmp/).
"""
import os
os.makedirs('results/tmp', exist_ok=True)
import numpy as np,pandas as pd,geopandas as gpd,rasterio,rasterio.warp,rasterio.features,rasterio.windows
from scipy import ndimage,stats
import pymannkendall as mk
B='data/rasters/'
gdf=gpd.read_file('data/boundary/Nawalpur.shp').set_crs(4326,allow_override=True)
with rasterio.open(B+'Nawalpur_Indices_2025.tif') as r: crs,tr,shape=r.crs,r.transform,(r.height,r.width)
mun=gdf[gdf.TYPE!='National Park'].to_crs(crs).reset_index(drop=True)
zone=rasterio.features.rasterize(((g,i) for i,g in enumerate(mun.geometry)),out_shape=shape,transform=tr,fill=-1,dtype='int16')
names=mun.LOCAL.values
def align(path,bounds_native):
    with rasterio.open(path) as s:
        w=rasterio.windows.from_bounds(*bounds_native,transform=s.transform).round_lengths().round_offsets()
        a=s.read(1,window=w); t=s.window_transform(w); c=s.crs
    out=np.zeros(shape,np.uint8)
    rasterio.warp.reproject(a,out,src_transform=t,src_crs=c,dst_transform=tr,dst_crs=crs,resampling=rasterio.warp.Resampling.nearest,src_nodata=0,dst_nodata=0)
    return out
with rasterio.open('data/landcover/lc2013.tif') as s: lcrs=s.crs
bnd=tuple(gdf[gdf.TYPE!='National Park'].to_crs(lcrs).total_bounds)
lc={y:align(f'data/landcover/lc{y}.tif',bnd) for y in range(2013,2023)}
for y in lc: lc[y][lc[y]==15]=0
for y in (2023,2024,2025): lc[y]=lc[2022].copy()
with rasterio.open(B+'Nawalpur_ESA_WorldCover_2021.tif') as s:
    wc=np.zeros(shape,np.uint8)
    rasterio.warp.reproject(rasterio.band(s,1),wc,src_transform=s.transform,src_crs=s.crs,dst_transform=tr,dst_crs=crs,resampling=rasterio.warp.Resampling.nearest)
def lst(y):
    with rasterio.open(B+f'Nawalpur_Indices_{y}.tif') as s: a=s.read(1).astype(np.float32); nd=s.nodata
    a[np.isnan(a)]=np.nan
    if nd is not None: a[a==nd]=np.nan
    return a
refs={ # name: function(cls, built, dist_m) -> boolean mask of reference pixels
 'A forest (baseline)':lambda c,b,d:c==4,
 'B forest+other wooded land':lambda c,b,d:np.isin(c,[4,11]),
 'C forest+wooded+grassland':lambda c,b,d:np.isin(c,[4,10,11]),
 'D cropland':lambda c,b,d:c==7,
 'E all vegetated (4,7,10,11)':lambda c,b,d:np.isin(c,[4,7,10,11]),
 'F all non-built, non-water':lambda c,b,d:(c!=0)&(c!=6)&(c!=1),
 'G rural ring 1-5 km, vegetated':lambda c,b,d:np.isin(c,[4,7,10,11])&(d>=1000)&(d<=5000),
 'H rural ring 2-5 km, non-built non-water':lambda c,b,d:(c!=0)&(c!=6)&(c!=1)&(d>=2000)&(d<=5000),
}
rows=[]
for y in range(2013,2026):
    L=lst(y); c=lc[y]; valid=(zone>=0)&np.isfinite(L)&(c!=0)
    built=(c==6)&valid
    dist=ndimage.distance_transform_edt(~(c==6))*30.0 if built.any() else np.full(shape,np.inf)
    for rn,f in refs.items():
        ref=f(c,built,dist)&valid
        for zi in [-1]+list(range(len(names))):
            m=valid if zi<0 else valid&(zone==zi)
            b=built&m; r=ref&m
            rows.append(dict(Year=y,Ref=rn,Muni='District' if zi<0 else names[zi],n_built=int(b.sum()),n_ref=int(r.sum()),
                SUHI=(L[b].mean()-L[r].mean()) if b.sum()>0 and r.sum()>0 else np.nan))
    # WorldCover single-epoch baseline (district only)
    m=(zone>=0)&np.isfinite(L)&(wc>0)
    for nm,rm in [('WC tree+grass (baseline)',np.isin(wc,[10,30])),('WC cropland',wc==40),('WC all non-built, non-water',(wc!=50)&(wc!=80)&(wc!=0))]:
        b=m&(wc==50); r=m&rm
        rows.append(dict(Year=y,Ref=nm,Muni='District',n_built=int(b.sum()),n_ref=int(r.sum()),SUHI=L[b].mean()-L[r].mean()))
df=pd.DataFrame(rows); df.to_csv('results/suhi_sensitivity_long.csv',index=False)
d=df[df.Muni=='District']
out=[]
for rn,g in d.groupby('Ref'):
    s=g.sort_values('Year').SUHI.values; t=mk.original_test(s[~np.isnan(s)])
    s1=g[g.Year<=2019].sort_values('Year').SUHI.values; t1=mk.original_test(s1[~np.isnan(s1)])
    out.append(dict(Ref=rn,min=np.nanmin(s),max=np.nanmax(s),mean=np.nanmean(s),MK_all=t.trend,p_all=t.p,slope=t.slope,MK_2013_19=t1.trend,p_1319=t1.p))
print(pd.DataFrame(out).round(3).to_string())
pd.DataFrame(out).round(3).to_csv('results/suhi_sensitivity_district.csv',index=False)
# municipality ranking
m=df[(df.Muni!='District')&(~df.Ref.str.startswith('WC'))].groupby(['Ref','Muni']).SUHI.mean().unstack(0)
print(m.round(2).to_string())
base=m['A forest (baseline)']
print(m.rank(ascending=False).astype(int).to_string())
print({c:round(stats.spearmanr(base,m[c],nan_policy='omit')[0],2) for c in m.columns})
m.round(3).to_csv('results/suhi_sensitivity_muni_mean.csv')
