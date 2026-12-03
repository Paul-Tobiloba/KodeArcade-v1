type Part={node:NodeData,x:number,y:number,sx:number,sy:number,r:number}
type State={vm:ViewModel?,parts:{[string]:Part},clock:number,elapsed:number,action:string}
local function num(self:State,name:string,fallback:number):number
 local p=if self.vm then self.vm:getNumber(name) else nil
 return if p then p.value else fallback
end
local function flag(self:State,name:string):boolean
 local p=if self.vm then self.vm:getBoolean(name) else nil
 return if p then p.value else false
end
local function init(self:State,context:Context):boolean
 local vm=context:viewModel();if not vm then return true end;self.vm=vm
 local art=context:artboard()
 if art then for _,name in {"prop-root","rotor","fill","lid","charge1","charge2","charge3","charge4","charge5"} do
  local node=art:node(name);if node then self.parts[name]={node=node,x=node.x,y=node.y,sx=node.scaleX,sy=node.scaleY,r=node.rotation} end
 end end
 for _,name in {"collect","complete","activate","reset"} do
  local key=name;local p=vm:getTrigger(key)
  if p then p:addListener(vm,function() self.action=if key=="reset" then "" else key;self.elapsed=0;self.clock=if key=="reset" then 0 else self.clock end) end
 end
 return true
end
local function advance(self:State,dt:number):boolean
 if flag(self,"isPaused") then return true end
 local reduced=flag(self,"reducedMotion");local active=flag(self,"isActive")
 local speed=math.clamp(num(self,"playbackRate",1),.1,4)
 self.clock+=dt*speed;self.elapsed+=dt*speed
 for _,b in self.parts do b.node.x=b.x;b.node.y=b.y;b.node.scaleX=b.sx;b.node.scaleY=b.sy;b.node.rotation=b.r end
 local root=self.parts["prop-root"]
 if root then
  if self.action=="collect" then
   local f=if reduced then 1 else math.clamp(self.elapsed/.32,0,1)
   root.node.scaleX=root.sx*(1-f);root.node.scaleY=root.sy*(1-f)
   root.node.rotation=root.r+f*math.pi*.7
  elseif not reduced then
   if flag(self,"isCollectible") then root.node.y=root.y-2*math.sin(self.clock*math.pi*2/1.4) end
   if self.action=="complete" then local p=math.sin(math.min(1,self.elapsed/.5)*math.pi)*.07;root.node.scaleX=root.sx*(1+p);root.node.scaleY=root.sy*(1+p) end
  end
 end
 local fill=self.parts["fill"]
 if fill then
  local charge=math.clamp(num(self,"charge",0),0,1)
  fill.node.scaleY=fill.sy*charge
 end
 for i=1,5 do
  local light=self.parts["charge"..tostring(i)]
  if light then local v=if num(self,"charge",0)>=i/5 then 1 else 0;light.node.scaleX=light.sx*v;light.node.scaleY=light.sy*v end
 end
 if not reduced then
  local rotor=self.parts["rotor"]
  if rotor and (active or self.action=="activate") then rotor.node.rotation=rotor.r+self.clock*8 end
  local lid=self.parts["lid"]
  if lid then lid.node.y=lid.y-18*(1-math.clamp(num(self,"progress",1),0,1)) end
 end
 return true
end
return function():Node<State> return {vm=nil,parts={},clock=0,elapsed=0,action="",init=init,advance=advance} end
