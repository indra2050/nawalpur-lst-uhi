"""Step 2: random, spatially blocked and year-blocked cross-validation of the Random Forest model, plus permutation importance.

Expected layout (relative to the repository root, see README):
  data/rasters/   Nawalpur_Indices_YYYY.tif, Nawalpur_DEM_Slope.tif, Nawalpur_ESA_WorldCover_2021.tif
  data/boundary/  Nawalpur.shp (fields: LOCAL, DISTRICT, TYPE)
  data/landcover/ lc2013.tif ... lc2022.tif (ICIMOD NLCMS)
Outputs are written to results/ (intermediate files to results/tmp/).
"""
import os
os.makedirs('results/tmp', exist_ok=True)
import numpy as np,pandas as pd,json,time
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split,GroupKFold
from sklearn.metrics import r2_score,mean_squared_error
from sklearn.inspection import permutation_importance
df=pd.read_pickle('results/tmp/pix.pkl'); P=['NDVI','NDBI','Elevation','Slope']
s=df.sample(200000,random_state=42).reset_index(drop=True); del df; import gc; gc.collect()   # same recipe as notebook
X,y=s[P],s['LST']
mk=lambda:RandomForestRegressor(n_estimators=100,random_state=42,n_jobs=2)
res={}
# 1 random 80/20 (as in the manuscript)
Xtr,Xte,ytr,yte=train_test_split(X,y,test_size=0.2,random_state=42); m=mk().fit(Xtr,ytr); p=m.predict(Xte)
res['random_80_20']=dict(R2=r2_score(yte,p),RMSE=mean_squared_error(yte,p)**.5)
def cv(groups,name,imp=False):
    r2=[];rm=[];pi=[]
    for k,(a,b) in enumerate(GroupKFold(5).split(X,y,groups)):
        m=mk().fit(X.iloc[a],y.iloc[a]); p=m.predict(X.iloc[b]); r2.append(r2_score(y.iloc[b],p)); rm.append(mean_squared_error(y.iloc[b],p)**.5)
        if imp: pi.append(permutation_importance(m,X.iloc[b].iloc[:20000],y.iloc[b].iloc[:20000],n_repeats=3,random_state=42,n_jobs=1).importances_mean)
    res[name]=dict(R2_mean=float(np.mean(r2)),R2_sd=float(np.std(r2)),R2_folds=[float(v) for v in r2],RMSE_mean=float(np.mean(rm)))
    if imp: res[name]['perm_importance']=dict(zip(P,np.mean(pi,0).tolist()))
    print(name,res[name],flush=True)
# 2 spatial blocks (block edge in pixels; 30 m pixels)
for edge in (100,300):   # 3 km, 9 km
    g=(s['row']//edge).astype(int)*10000+(s['col']//edge).astype(int)
    print(edge,'blocks',g.nunique())
    cv(g.values,f'spatial_block_{edge*30/1000:g}km',imp=True)
# 3 leave-years-out (group k-fold by year)
cv(s['Year'].values,'year_blocked',imp=False)
# 4 random 5-fold for reference
from sklearn.model_selection import KFold
r2=[]
for a,b in KFold(5,shuffle=True,random_state=42).split(X):
    m=mk().fit(X.iloc[a],y.iloc[a]); r2.append(r2_score(y.iloc[b],m.predict(X.iloc[b])))
res['random_5fold']=dict(R2_mean=float(np.mean(r2)),R2_sd=float(np.std(r2)))
# spatial blocked, combined year+space: train on other blocks AND other years
g=((s['row']//100)*10000+(s['col']//100)).values
folds=GroupKFold(5).split(X,y,g); r2=[]
for a,b in folds:
    yrs=s['Year'].values; hold=np.unique(yrs[b])[:0]
    rng=np.random.RandomState(0); testyr=rng.choice(np.arange(2013,2026),4,replace=False)
    a2=a[~np.isin(yrs[a],testyr)]; b2=b[np.isin(yrs[b],testyr)]
    m=mk().fit(X.iloc[a2],y.iloc[a2]); r2.append(r2_score(y.iloc[b2],m.predict(X.iloc[b2])))
res['space_and_year_blocked_3km']=dict(R2_mean=float(np.mean(r2)),R2_sd=float(np.std(r2)))
# baseline impurity importance for comparison
m=mk().fit(X,y); res['impurity_importance_full']=dict(zip(P,m.feature_importances_.tolist()))
json.dump(res,open('results/spatial_cv_results.json','w'),indent=1); print(json.dumps(res,indent=1))
