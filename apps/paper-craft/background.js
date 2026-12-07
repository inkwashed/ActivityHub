/* Shape Builder retains its muted brown background default. */
(() => {
 const {colors,patterns,valid,background}=PaperDesign;
 const validate=value=>({pattern:valid(patterns,value?.pattern)?value.pattern:'none',color:valid(colors,value?.color)?value.color:'brown'});
 const markup=(value,prefix='craft-bg',box={left:-1000,top:-1000,width:2100,height:2100})=>background(validate(value),prefix,box);
 window.PaperCraft.background={colors,patterns,validate,markup};
})();
