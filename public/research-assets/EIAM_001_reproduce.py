"""EIAM-001 reproducible synthetic simulation. Python 3; numpy, scipy.
Assumptions are illustrative, not calibrated market probabilities.
"""
import numpy as np
from scipy.stats import spearmanr

def run(n=10000, seed=20261206):
    rng=np.random.default_rng(seed)
    a=rng.triangular(.30,.60,.80,n)
    h=rng.triangular(-.20,.50,.80,n)
    r=rng.triangular(.35,.75,1,n)
    ai=rng.triangular(10000,25000,60000,n)
    qa=rng.triangular(10000,23000,40000,n)
    d=rng.triangular(0,.10,.25,n)
    elasticity=rng.triangular(0,1,2,n)
    def evaluate(discount, realization):
        saving=560000*a*h*np.where(h>=0,realization,1)-ai-qa
        price=1000000*(1-discount)
        cost=700000-saving
        return price,cost,price-cost,saving
    price,cost,profit,saving=evaluate(d,r)
    for name,v in [('Price',price),('Cost',cost),('Gross profit',profit),('Net saving',saving),('Margin',profit/price)]:
        print(name, 'P5/median/P95:', np.percentile(v,[5,50,95]))
    for name,mask in [('Cost reduction',saving>0),('Profit increase',profit>300000),('Margin increase',profit/price>.30),('Gross loss',profit<0)]:
        print(name, int(mask.sum()),float(mask.mean()))
    print('Profit decline among cost savers:',np.mean(profit[saving>0]<300000))
    for name,v in [('Price discount',d),('Hours reduction',h),('Eligible work',a),('Realization',r),('AI cost',ai),('QA cost',qa)]:
        print('Spearman',name,spearmanr(v,profit).statistic)
    for name,dd,rr in [('Baseline',d,r),('Price protection',d*.4,r),('Full realization',d,np.ones(n)),('Combined',d*.4,np.ones(n))]:
        _,_,g,_=evaluate(dd,rr)
        print(name, np.median(g), np.mean(g>300000))
    annual_ratio=(profit/300000)*(1+elasticity*d)
    print('Illustrative volume effect, median annual gross-profit ratio:',np.median(annual_ratio))
    print('Share with higher annual gross profit:',np.mean(annual_ratio>1))
if __name__=='__main__': run()
