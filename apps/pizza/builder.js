/* Pizza-specific sauce renderer; shared engine owns selection and language. */
(() => {
 const t = text => window.ActivityHubI18n ? window.ActivityHubI18n.t(text) : text;
 class PizzaBuilder extends window.FoodBuilder {
    cancelRestoreAnimation() {
      if(this.restoreFrame!=null)cancelAnimationFrame(this.restoreFrame);
      this.restoreFrame=null;
      for(const piece of this.restorePieces||[]){piece.className='piece restored-piece';piece.style.visibility='';}
      this.restorePieces=null;
    }
    setLevel(id,level,announce=true,options) {
      this.cancelRestoreAnimation();
      super.setLevel(id,level,announce,options);
    }
    animateRestoredCreation() {
      this.cancelRestoreAnimation();
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const pieces=[...this.groups.values()].flatMap(group=>[...group.children]);
      this.setSauce(this.state.sauce,false,{animate:true,onComplete:()=>{
        let index=0,last;
        const reveal=now=>{
          if(!this.restorePieces)return;
          if(index<pieces.length&&(last===undefined||now-last>=180)){
            for(const piece of pieces.slice(index,index+12)){piece.style.visibility='';piece.style.setProperty('--delay','0ms');piece.className='piece replaying-piece';}
            index+=12;last=now;
          }
          if(index<pieces.length||(last!==undefined&&now-last<460))this.restoreFrame=requestAnimationFrame(reveal);
          else this.cancelRestoreAnimation();
        };
        this.restoreFrame=requestAnimationFrame(reveal);
      }});
      this.restorePieces=pieces;
      for(const piece of pieces)piece.style.visibility='hidden';
    }
    setSauce(id, announce = true, {animate=announce,onComplete} = {}) {
      this.cancelRestoreAnimation();
      const sauce = this.config.sauces.find(item => item.id === id);
      if (id !== null && !sauce) return;
      this.state.sauce = id;
      const surface = this.root.querySelector('#sauce');
      if (this.sauceFrame != null) cancelAnimationFrame(this.sauceFrame);
      this.sauceFrame = null;
      surface.innerHTML = '';
      surface.hidden = !sauce || !!sauce.empty;
      if (sauce && !sauce.empty) {
        surface.style.setProperty('--sauce-color', sauce.color);
        surface.style.setProperty('--sauce-highlight', sauce.highlight);
        // One connected path grows from the center. No dash pattern or
        // pathLength interpretation is involved in revealing the sauce.
        const points=[],coordinates=[],ends=[];let end=0;
        for(let i=0;i<=720;i++){
          const progress=i/720,angle=progress*Math.PI*7-Math.PI/2,radius=progress*57;
          const x=Number((50+Math.cos(angle)*radius).toFixed(2)),y=Number((50+Math.sin(angle)*radius).toFixed(2));
          const command=`${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
          end+=command.length+(i?1:0);ends.push(end);points.push(command);coordinates.push({x,y});
        }
        // Cache the full geometry once; frames take a prefix and interpolate
        // only the current tip instead of rebuilding all previous segments.
        const path=points.join(' ');
        const maskId = `sauce-spread-${window.FoodBuilder.nextMaskId++}`;
        surface.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><mask id="${maskId}" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><path class="sauce-reveal" d="${points[0]}" fill="none" stroke="white" stroke-width="0" stroke-linecap="round"/></mask><radialGradient id="${maskId}-color" cx="35%" cy="30%" r="75%"><stop stop-color="${sauce.highlight}"/><stop offset="1" stop-color="${sauce.color}"/></radialGradient><clipPath id="${maskId}-edge" clipPathUnits="userSpaceOnUse"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${maskId}-edge)" mask="url(#${maskId})"><circle cx="50" cy="50" r="50" fill="url(#${maskId}-color)"/><path d="${path}" fill="none" stroke="${sauce.highlight}" stroke-opacity=".3" stroke-width="1.2" stroke-linecap="round"/></g></svg>`;
        const reveal = surface.querySelector('.sauce-reveal');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let started;
        const draw = now => {
          if (started === undefined) started = now;
          const progress = (!animate || reducedMotion.matches) ? 1 : Math.min((now - started) / 1900, 1);
          // Follow the spiral at a steady angular pace; overlap each previous turn.
          const position=progress*(points.length-1),index=Math.floor(position);
          let visible=path.slice(0,ends[index]);
          const fraction=position-index;
          if(fraction>0&&index+1<coordinates.length){
            const a=coordinates[index],b=coordinates[index+1];
            visible+=` L${(a.x+(b.x-a.x)*fraction).toFixed(2)} ${(a.y+(b.y-a.y)*fraction).toFixed(2)}`;
          }
          reveal.setAttribute('d',visible);
          reveal.setAttribute('stroke-width', String(19 * Math.min(progress / .10, 1)));
          if (progress < 1) this.sauceFrame = requestAnimationFrame(draw);
          else {this.sauceFrame = null;onComplete?.();}
        };
        if (!animate || reducedMotion.matches) draw(0);
        else this.sauceFrame = requestAnimationFrame(draw);
      }
      if(!sauce||sauce.empty)onComplete?.();
      this.root.querySelectorAll('[data-sauce]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sauce === id)));
      this.updateSentence();
      if (announce) this.announce(sauce ? `${sauce.label}: ${t('selected.')}` : 'Dry crust. Choose a sauce or no sauce.');
    }
 }
 window.pizzaBuilder = new PizzaBuilder(document.querySelector('#builder'), window.PIZZA_CONFIG);
})();

window.AppStartup?.ready();
