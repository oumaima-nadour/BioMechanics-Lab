export function law(hu,clip=true){
 const rho=(-4.85994089115363+.8118472064577567*hu)/1000
 const ash=Math.max(0,.079+.8772*(clip?Math.min(.8,Math.max(.05,rho)):rho))
 return [rho,Math.max(14664*ash**1.49,1)]
}
export function voxel(axis,i,x,y){
 const [a,b,c]=axis===2?[x,99-y,i]:axis===1?[x,i,205-y]:[i,x,205-y]
 return (a*100+b)*206+c
}
export function hist(values){
 const m=Math.max(...values),bins=Array(10).fill(0)
 for(const x of values)bins[Math.min(9,Math.floor(x*10/m))]++
 return bins
}
