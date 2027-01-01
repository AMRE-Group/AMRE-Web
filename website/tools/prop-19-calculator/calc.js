/* Prop 19 base transfer. Rule: replacement value over the adjusted value of the old home
   (100% bought first, 105% first year after the sale, 110% second year) is added to the old base.
   Source: boe.ca.gov/prop19, FAQ 6. Checked 1 Jan 2027. */
var P19=(function(){
  var F=[1,1.05,1.1],T=["before you sell","in the first year after you sell","in the second year after you sell"];
  function calc(base,sell,buy,t,rate){
    var cut=Math.round(sell*F[t]),extra=Math.max(0,buy-cut),moved=base+extra,helps=moved<buy,nb=helps?moved:buy;
    return{cut:cut,extra:extra,moved:moved,helps:helps,base:nb,tax:nb*rate/100,plain:buy*rate/100,save:(buy-nb)*rate/100}
  }
  function usd(n){return"$"+Math.round(n).toLocaleString("en-US")}
  return{F:F,T:T,calc:calc,usd:usd}
})();
if(typeof module!=="undefined")module.exports=P19;
