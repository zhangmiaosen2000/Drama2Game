// Theme-neutral simulation. All positions use the ground plane (x,z), with +y up.
// One actor is about two world units tall. Rendering, input mapping and audio live outside.
(() => {
  "use strict";
  const {hypot, sin, cos, min, max, PI} = Math;
  const clamp = (v, lo = 0, hi = 1) => min(hi, max(lo, v));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const dist = (a,b) => hypot(a.x-b.x, a.z-b.z);
  const unit = (x,z) => { const d = hypot(x,z) || 1; return {x:x/d, z:z/d}; };
  const toward = (a,b) => unit(b.x-a.x, b.z-a.z);
  const forward = yaw => ({x:sin(yaw), z:-cos(yaw)});
  const yawOf = v => Math.atan2(v.x,-v.z);
  const levels = [
    {hp:80,  incoming:.55, wait:1.48, react:.51, lead:0,   dodge:.04},
    {hp:100, incoming:.80, wait:1.04, react:.32, lead:.21, dodge:.14},
    {hp:130, incoming:.95, wait:.78,  react:.21, lead:.36, dodge:.29}
  ];
  const cooldown = {j:10, k:2, l:0, i:30};
  // [wind-up, recovery, damage, range or area radius, travel] before playback speed.
  const cuts = [[.27,.18,10,2.28,.91], [.24,.16,11,2.32,.78],
                [.52,.145,13,2.42,1.03], [.72,.36,18,2.55,1.52]];
  const special = {j:[.56,.53,34,3.6,1.12], i:[1.36,.90,51,3.95,0], k:[.12,.21,0,0,4.42]};

  function actor(id, role, hp, x, z) {
    return {id,role,hp,maxHp:hp,x,z,y:0,yaw:role==='player'?0:PI,vx:0,vz:0,
      cd:{j:0,k:0,l:0,i:0},action:null,guard:0,down:null,lean:0,queue:[],
      combo:0,linkUntil:0,wait:1.85,side:1,turn:0,burst:0,strings:0,seen:null};
  }

  class DramaCombat {
    constructor({level=1, leader=true, minions=0, radius=8.45, constrain,
                 random=Math.random, onEvent=()=>{}}={}) {
      if (!levels[level] || !Number.isInteger(minions) || minions<0 || (!leader && !minions))
        throw Error("Require a difficulty and at least one opponent");
      this.level=level;
      this.random=random;
      this.onEvent=onEvent;
      this.time=0; this.clock=0; this.result=null; this.endTime=0; this.freeze=0;
      this.mobWait=1.5; this.input={x:0,z:0,hold:false};
      this.constrain=constrain || ((x,z)=>{
        const k=radius/max(radius,hypot(x,z));
        return {x:x*k,z:z*k};
      });
      this.hero=actor("player","player",100,0,2.6);
      this.leader=leader?actor("leader","leader",levels[level].hp,0,-2.6):null;
      this.enemies=this.leader?[this.leader]:[];
      for(let i=0;i<minions;i++){
        const angle=(i+.5-minions/2)*min(.79,5.4/minions);
        const f=actor("extra"+(i+1),"minion",30,4.5*sin(angle),-4.5*cos(angle));
        f.wait=1.8+i*.34; f.side=i%2?1:-1;
        this.enemies.push(f);
      }
      this.actors=[this.hero,...this.enemies];
      for(const f of this.actors)this.place(f,f.x,f.z);
      this.target=this.select();
    }
    emit(type,actor,target,action,damage) {
      this.onEvent({type,actor,target,action,damage,clock:this.clock});
    }
    place(f,x,z) {
      const q=this.constrain(x,z,f);
      f.x=q.x; f.z=q.z;
    }
    setLevel(n) {
      if(this.result || !levels[n] || n===this.level)return;
      this.level=n;
      const f=this.leader;
      if(f && f.hp>0){
        f.hp=max(1,Math.round(f.hp*levels[n].hp/f.maxHp));
        f.maxHp=levels[n].hp;
      }
    }
    select() {
      let best=null, score=Infinity;
      for(const f of this.enemies)if(f.hp>0){
        const d=dist(f,this.hero)-(f===this.target ? .32:0);
        if(d<score){best=f;score=d}
      }
      return best;
    }
    press(key) {
      const f=this.hero;
      if(this.result || f.down || !Object.hasOwn(cooldown,key) || f.cd[key]>0)return false;
      if(!f.action || key==='k' && f.action.hit)return this.start(f,key);
      if(key==='l' && f.action.key==='l' && f.queue.length<3)f.queue.push('l');
      else if(key!=='l' && f.action.duration-f.action.time<.21)f.queue=[key];
      else return false;
      return true;
    }
    start(f,key) {
      const player=f===this.hero, mob=f.role==='minion';
      if(this.result || f.down || f.hp<=0 || f.cd[key]!==0 || mob && key!=='l')return false;
      const target=player?this.select():this.hero;
      if(!target || target.hp<=0)return false;
      if(player)this.target=target;
      const cfg=levels[this.level];
      const normal=key==='l', speed=normal?1.4:1.16;
      const stage=normal?(!mob && this.time<f.linkUntil?f.combo%4+1:1):0;
      const [wind,recover,base,reach,travel]=normal?cuts[stage-1]:special[key];
      const delay=player||key==='k'||stage>1?0:cfg.react+(mob ? .17:0);
      const hitAt=wind/speed+delay, duration=hitAt+recover/speed;
      const lead=player||mob?0:min(hitAt,cfg.lead);
      const aim=this.constrain(target.x+target.vx*lead,target.z+target.vz*lead,target);
      let dir=dist(f,aim)>.001?toward(f,aim):forward(f.yaw);
      if(key==='k'){
        const {x,z}=this.input;
        dir=player?(hypot(x,z)>.08?unit(x,z):unit(-dir.x,-dir.z)):
          unit(-dir.z*f.side-.32*dir.x,dir.x*f.side-.32*dir.z);
        f.guard=max(f.guard,.27);f.queue.length=0;
      }
      f.combo=stage; f.linkUntil=normal?this.time+duration+.52:0;
      f.cd[key]=cooldown[key];
      const damage=mob?6:base;
      f.action={key,stage,time:0,hitAt,duration,reach,travel,damage,target,aim,dir,hit:false};
      this.emit('start',f,target,f.action);
      return true;
    }
    ai(f,dt) {
      const cfg=levels[this.level], mob=f.role==='minion', p=this.hero;
      const d=dist(p,f), dir=toward(f,p);
      f.wait-=dt; f.turn-=dt;
      if(f.turn<=0){
        f.side=this.random()<.5?-1:1;
        f.turn=.32+this.random()*cfg.wait*1.5;
      }
      const incoming=p.action;
      if(!mob && incoming && !incoming.hit && incoming.key!=='k' && incoming!==f.seen &&
          incoming.hitAt-incoming.time<.21 && (d<3.2 || incoming.key==='i') && !f.cd.k){
        f.seen=incoming;
        if(this.random()<cfg.dodge){this.start(f,'k');f.wait=.52;f.burst=0;return}
      }
      if(!mob && f.burst>0){
        if(d<2.95 && this.time<f.linkUntil && p.guard<=0){
          this.start(f,'l'); f.burst--; f.wait=f.action.duration+cfg.wait*.82;return;
        }
        f.burst=0;
      }
      const ready=f.wait<=0 && !p.down && p.guard<.17 && (!mob||this.mobWait<=0);
      let key;
      if(ready){
        if(!mob && !f.cd.i && this.time>4 && d<12 && (d>3||this.random()<.32))key='i';
        else if(!mob && !f.cd.j && d<3.06 && (f.strings||this.random()<.25))key='j';
        else if(d<2.24)key='l';
      }
      if(key){
        this.start(f,key);
        if(mob)this.mobWait=1.12+.4*this.random();
        else if(key==='l'){
          f.strings++;
          const full=this.level===2 || f.strings%(this.level?2:3)===(this.level?1:0);
          f.burst=full?3:this.level;
        }
        f.wait=f.action.duration+cfg.wait*(.73+this.random()*.94)+(mob ? .7:0);
        return;
      }
      const prediction=mob?0:cfg.lead;
      const seek=unit(p.x-f.x+p.vx*prediction,p.z-f.z+p.vz*prediction);
      const inLine=ready?1:clamp((d-(mob?3.7:3.15))*.4,-.58,.62);
      const side=f.side*(ready ? .10:mob ? .46:.30);
      return {x:seek.x*inLine-dir.z*side,z:seek.z*inLine+dir.x*side};
    }
    impact(f,target,a) {
      if(!target || target.hp<=0 || target.guard>0 || this.result)return;
      const ranged=a.key==='i', normal=a.key==='l';
      if(dist(target,ranged?a.aim:f)>a.reach || !ranged && target.y>1.4)return;
      const dir=toward(f,target);
      if(normal && dir.x*a.dir.x+dir.z*a.dir.z<-.06)return;
      const last=target.down;
      if(last && !(normal && !last.heavy && last.from===f && last.stage+1===a.stage))return;
      const heavy=!normal||a.stage===4;
      // A fresh minion can become the target midway through the player's combo.
      // Keep every pair of basic hits below 30 HP, including two finishers.
      const base=normal && target.role==='minion'?min(14,a.damage):a.damage;
      const amount=min(target.hp,Math.round(base*(target===this.hero?levels[this.level].incoming:1)));
      target.hp-=amount;
      target.action=null;target.queue.length=0;target.combo=0;target.linkUntil=0;target.burst=0;
      target.down={time:0,height:target.y,dir,heavy,from:f,stage:a.stage};
      target.yaw=yawOf(dir)+PI;
      this.freeze=max(this.freeze,heavy ? .055:.029);
      this.emit('hit',f,target,a,amount);
      if(!target.hp)this.emit('ko',f,target,a,amount);
      if(this.hero.hp===0 || !this.enemies.some(e=>e.hp>0)){
        this.result=this.hero.hp===0?'lost':'won';
        this.input.hold=false;
        for(const other of this.actors){other.queue.length=0;other.burst=0}
        this.emit(this.result,f,target,a);
      }
    }
    recover(f,dt) {
      const d=f.down, t=d.time+=dt, other=d.from;
      const following=other.action?.stage===d.stage+1 && !other.action.hit;
      const queued=other.combo===d.stage && other.linkUntil>this.time && (other.burst || other.queue[0]==='l' ||
        other===this.hero && this.input.hold);
      const recoil=f.hp>0 && !d.heavy && d.stage<4 && !this.result && (following||queued);
      const force=(d.heavy?1.34:.48)*dt*7*Math.exp(-7*t);
      this.place(f,f.x+d.dir.x*force,f.z+d.dir.z*force);
      f.y=max(0,d.height-6*t);
      const target=recoil ? .26:.99;
      f.lean+=(target-f.lean)*(1-Math.exp(-dt*16));
      if(f.hp>0 && t>.51 && !recoil)f.lean*=1-smooth((t-.51)/.38);
      if(t>=.89 && f.hp>0){
        f.down=null;f.guard=.5;f.lean=0;f.wait=.28;
        this.emit('rise',f);
      }
    }
    animate(f,dt) {
      const a=f.action, before=a.time;
      a.time+=dt;
      const t=a.time, u=clamp(t/a.hitAt), phase=clamp(t/a.duration);
      if(a.key==='k'){
        const dx=a.travel*(smooth(phase)-smooth(before/a.duration));
        this.place(f,f.x+dx*a.dir.x,f.z+dx*a.dir.z);
        f.y=.13*sin(PI*phase);
      }else{
        if(a.key==='i'){
          f.y=3.2*smooth((u-.04)/.55)*(1-smooth((t-a.hitAt)/(a.duration-a.hitAt)));
        }else{
          const from=a.stage===4 ? .22:.13;
          const advance=t=>smooth((t/a.hitAt-from)/(.98-from));
          const gap=max(0,dist(f,a.target)-1.35);
          const dx=min(gap,a.travel*(advance(t)-advance(before)));
          this.place(f,f.x+dx*a.dir.x,f.z+dx*a.dir.z);
          if(a.stage===4){
            const q=clamp((u-.22)/.78);
            f.y=1.54*4*q*(1-q);
          }
        }
        if(!a.hit && t>=a.hitAt && !this.result){
          a.hit=true;
          this.emit('release',f,a.target,a);
          const targets=f===this.hero && a.key!=='l'?this.enemies:[a.target];
          for(const target of targets)this.impact(f,target,a);
        }
      }
      if(t>=a.duration){f.action=null;f.y=0}
    }
    stepActor(f,dt) {
      const x=f.x,z=f.z;
      if(f.down)this.recover(f,dt);
      else {
        const player=f===this.hero;
        let motion;
        if(!this.result && !f.action){
          if(!player)motion=this.ai(f,dt);
          else if(f.queue.length)this.start(f,f.queue.shift());
          else if(this.input.hold)this.start(f,'l');
          else motion=this.input;
        }
        const look=f.action && f.action.key!=='k'?f.action.dir:
          toward(f,(player?this.target:this.hero)||f);
        const diff=yawOf(look)-f.yaw;
        f.yaw+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-17*dt));
        if(f.action)this.animate(f,dt);
        else if(motion){
          const speed=player?4.05:f.role==='minion'?2.28:2.55+this.level*.47;
          const k=dt*speed/max(1,hypot(motion.x,motion.z));
          this.place(f,x+k*motion.x,z+k*motion.z);
        }
      }
      const blend=1-Math.exp(-14*dt);
      f.vx+=((f.x-x)/dt-f.vx)*blend;
      f.vz+=((f.z-z)/dt-f.vz)*blend;
    }
    advance(seconds) {
      if(!Number.isFinite(seconds) || seconds<=0)return;
      const ticks=Math.ceil(seconds*120), real=seconds/ticks;
      for(let i=0;i<ticks;i++){
        this.clock+=real;
        if(this.result)this.endTime+=real;
        this.freeze=max(0,this.freeze-real);
        const climax=this.actors.some(f=>f.action?.key==='i' && !f.action.hit &&
          f.action.hitAt-f.action.time<.26);
        const dt=real*(this.freeze>0 ? .065:this.result ? .58:climax ? .64:1);
        this.time+=dt;this.mobWait-=dt;
        this.target=this.hero.action?.target?.hp>0?this.hero.action.target:this.select();
        for(const f of this.actors){
          f.guard=max(0,f.guard-real);
          for(const key in f.cd)f.cd[key]=max(0,f.cd[key]-real-1e-12);
        }
        for(const f of this.actors)this.stepActor(f,dt);
        // Separate living bodies, including pairs of ordinary opponents.
        for(let j=0;j<this.actors.length;j++){
          const f=this.actors[j];
          if(!f.hp)continue;
          for(let k=0;k<j;k++){
            const b=this.actors[k],d=dist(f,b);
            if(!b.hp || d>=1.02)continue;
            const v=d>.0001?toward(f,b):forward(j*2.4),push=.51*(1.02-d);
            this.place(f,f.x-push*v.x,f.z-push*v.z);
            this.place(b,b.x+push*v.x,b.z+push*v.z);
          }
        }
      }
    }
    revive() {
      if(this.result!=='lost')return false;
      this.hero.hp=this.hero.maxHp;
      this.result=null;this.endTime=0;this.freeze=0;this.mobWait=1.65;
      this.input={x:0,z:0,hold:false};
      for(const f of this.actors)if(f.hp>0){
        f.action=null;f.down=null;f.lean=f.y=f.vx=f.vz=0;
        f.queue.length=0;f.burst=f.combo=f.linkUntil=0;f.wait=1.55;
        f.guard=f===this.hero?1.5:0;
      }
      this.target=this.select();
      this.emit('revive',this.hero);
      return true;
    }
  }
  globalThis.DramaCombat=DramaCombat;
})();
