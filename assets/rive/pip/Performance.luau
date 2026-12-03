-- Pose performance only. The host owns position, jump lift, game outcomes and sound.
type Bone = { node: NodeData, x: number, y: number, sx: number, sy: number, r: number }
type State = {
    vm: ViewModel?, bones: { [string]: Bone }, clock: number, elapsed: number,
    action: string, reach: number, reduced: boolean,
}
local durations: { [string]: number } = {
    hop=.6, jump=.65, climb=.9, collect=.32, bump=.45, splash=.55, edge=.4,
    tryAgain=.7, cheer=.95, hintWink=.3, pick=.5, drop=.55, plank=.7,
    greet=.45, check=.4, add=.5, serve=.75, call=.6, place=.5, paint=.65,
    pack=.7, dig=.75, say=.55, nextRound=.5, flap=.28, caught=.6, missed=.65,
    walkIn=.65, wait=0, happy=.65, sad=.65, leave=.65,
}
local names = { "actor-root", "head", "left-arm", "right-arm", "left-foot", "right-foot",
    "tail", "left-eye", "right-eye", "eyes-happy", "mouth", "mouth-sad", "antenna", "shadow" }
local function numberValue(self: State, name: string, fallback: number): number
    local vm = self.vm
    local prop = if vm then vm:getNumber(name) else nil
    return if prop then prop.value else fallback
end
local function boolValue(self: State, name: string): boolean
    local vm = self.vm
    local prop = if vm then vm:getBoolean(name) else nil
    return if prop then prop.value else false
end
local function pose(self: State, name: string, dx: number, dy: number, rotation: number, sx: number, sy: number)
    local b = self.bones[name]
    if b then
        b.node.x = b.x + dx; b.node.y = b.y + dy
        b.node.rotation = b.r + rotation
        b.node.scaleX = b.sx * sx; b.node.scaleY = b.sy * sy
    end
end
local function rest(self: State)
    for _, b in self.bones do
        b.node.x=b.x; b.node.y=b.y; b.node.rotation=b.r
        b.node.scaleX=b.sx; b.node.scaleY=b.sy
    end
    pose(self,"eyes-happy",0,0,0,0,0)
    pose(self,"mouth-sad",0,0,0,0,0)
end
local function start(self: State, name: string)
    if name == "reset" then
        self.action=""; self.elapsed=0; self.reach=0; self.clock=0; rest(self)
        local vm=self.vm
        if vm then
            local expression=vm:getNumber("expression");if expression then expression.value=0 end
            local progress=vm:getNumber("actionProgress");if progress then progress.value=-1 end
            local moving=vm:getBoolean("isMoving");if moving then moving.value=false end
            local turning=vm:getBoolean("isTurning");if turning then turning.value=false end
        end
        return
    end
    if name == "collect" then
        if self.action ~= "bump" and self.action ~= "splash" and self.action ~= "edge" and self.action ~= "cheer" then
            if self.reach <= 0 then self.reach=.32 end
        end
        return
    end
    if self.reduced then return end
    local priority: {[string]:number}={cheer=100,bump=80,splash=80,edge=80,tryAgain=70,hintWink=5}
    if self.action~="" and (priority[name] or 10)<(priority[self.action] or 10) then return end
    if name == "hintWink" and (self.action ~= "" or boolValue(self,"isMoving")) then return end
    if name == "bump" or name == "splash" or name == "edge" or name == "cheer" then self.reach=0 end
    self.action=name; self.elapsed=0
end
local function init(self: State, context: Context): boolean
    local vm=context:viewModel()
    if not vm then return true end
    self.vm=vm
    local art=context:artboard()
    if art then
        for _, name in names do
            local node=art:node(name)
            if node then self.bones[name]={node=node,x=node.x,y=node.y,sx=node.scaleX,sy=node.scaleY,r=node.rotation} end
        end
    end
    for name, _ in durations do
        local key=name
        local trigger=vm:getTrigger(key)
        if trigger then trigger:addListener(vm,function() start(self,key) end) end
    end
    local reset=vm:getTrigger("reset")
    if reset then reset:addListener(vm,function() start(self,"reset") end) end
    rest(self)
    return true
end
local function advance(self: State, seconds: number): boolean
    self.reduced=boolValue(self,"reducedMotion")
    local hidden=boolValue(self,"isPaused")
    if hidden then return true end
    local rate=math.clamp(numberValue(self,"playbackRate",1),.1,4)
    local dt=seconds*rate
    self.clock+=dt; self.elapsed+=dt; self.reach=math.max(0,self.reach-dt)
    rest(self)
    local expression=math.floor(numberValue(self,"expression",0))
    local happy=expression==1; local surprised=expression==3; local sad=expression==4
    if self.reduced then
        self.action=""; self.elapsed=0; self.reach=0
    else
        local a=self.action
        local duration=durations[a] or 0
        local f=if duration>0 then math.clamp(self.elapsed/duration,0,1) else 0
        local hostPhase=numberValue(self,"actionProgress",-1)
        if (a=="hop" or a=="jump" or a=="climb") and hostPhase>=0 then f=math.clamp(hostPhase,0,1) end
        local bell=math.sin(math.pi*f)
        local moving=boolValue(self,"isMoving") and (a=="" or a=="wait")
        if moving then
            local step=math.sin(self.clock*math.pi*2/.6)*numberValue(self,"moveDirection",1)
            pose(self,"left-foot",0,-4*step,.12*step,1,1)
            pose(self,"right-foot",0,4*step,-.12*step,1,1)
            pose(self,"left-arm",0,0,-.15*step,1,1)
            pose(self,"right-arm",0,0,.15*step,1,1)
            pose(self,"actor-root",0,0,0,1,1-.018*math.abs(step))
        elseif a=="" or a=="wait" then
            pose(self,"actor-root",0,0,0,1,1+.012*math.sin(self.clock*math.pi))
        end
        if boolValue(self,"isTurning") then pose(self,"head",0,0,.06*math.sin(self.clock*8),1,1) end
        pose(self,"tail",0,0,.045*math.sin(self.clock*3),1,1)
        pose(self,"antenna",0,0,.035*math.sin(self.clock*3),1,1)
        if a=="hop" or a=="jump" then
            local squash=if f<.15 then -f/.15*.08 elseif f<.78 then .055*bell else -.08*math.sin((f-.78)/.22*math.pi)
            pose(self,"actor-root",0,0,0,1-squash*.5,1+squash)
            pose(self,"left-arm",0,0,-.4*bell,1,1);pose(self,"right-arm",0,0,.4*bell,1,1)
            pose(self,"left-foot",0,-4*bell,-.15*bell,1,1);pose(self,"right-foot",0,-4*bell,.15*bell,1,1)
        elseif a=="climb" then
            local s=math.sin(f*math.pi*4)
            pose(self,"left-arm",0,-7*s,-.45,1,1);pose(self,"right-arm",0,7*s,.45,1,1)
            pose(self,"left-foot",0,4*s,0,1,1);pose(self,"right-foot",0,-4*s,0,1,1)
        elseif a=="bump" or a=="edge" or a=="splash" then
            surprised=true
            pose(self,"actor-root",3*math.sin(f*math.pi*5)*(1-f),3*bell,0,1,1)
            pose(self,"head",0,0,-.08*bell,1,1)
        elseif a=="cheer" or a=="happy" or a=="caught" then
            happy=true
            local lift=math.abs(math.sin(f*math.pi*2))*(1-f)*.07
            pose(self,"actor-root",0,0,0,1+lift,1+lift)
            pose(self,"left-arm",0,-8*bell,-1.6*bell,1,1);pose(self,"right-arm",0,-8*bell,1.6*bell,1,1)
        elseif a=="tryAgain" or a=="sad" or a=="missed" then
            sad=f<.7
            pose(self,"head",0,3*bell,.07*bell,1,1)
            pose(self,"right-arm",0,0,.3*bell,1,1)
        elseif a=="hintWink" then
            pose(self,if self.bones["right-eye"] then "right-eye" else "left-eye",0,0,0,1,1-.93*bell)
        elseif a=="check" then
            if boolValue(self,"checkResult") then pose(self,"head",0,3*math.sin(f*math.pi*2),0,1,1)
            else pose(self,"head",0,0,.13*math.sin(f*math.pi*2),1,1) end
        elseif a=="greet" or a=="flap" or a=="nextRound" then
            pose(self,"right-arm",0,-5*bell,1.2*bell,1,1)
            if a=="flap" then pose(self,"left-arm",0,-5*bell,-1.2*bell,1,1) end
        elseif a=="pick" or a=="add" or a=="place" or a=="dig" then
            pose(self,"right-arm",0,7*bell,-.7*bell,1,1)
            pose(self,"head",0,2*bell,.1*bell,1,1)
            if a=="dig" then pose(self,"left-arm",0,5*bell,.6*bell,1,1) end
        elseif a=="drop" or a=="pack" or a=="plank" then
            pose(self,"left-arm",7*bell,4*bell,-.5*bell,1,1);pose(self,"right-arm",-7*bell,4*bell,.5*bell,1,1)
        elseif a=="paint" then
            pose(self,"right-arm",0,0,.7*math.sin(f*math.pi*3),1,1)
        elseif a=="call" then
            pose(self,"head",0,2*bell,.1*bell,1,1);pose(self,"right-arm",0,8*bell,-.5*bell,1,1)
        elseif a=="serve" then
            pose(self,"right-arm",8*bell,-4*bell,-.9*bell,1,1)
            happy=boolValue(self,"actionOk");sad=not happy
        elseif a=="say" then
            pose(self,"head",0,-2*bell,0,1,1)
            happy=boolValue(self,"actionOk");sad=not happy
            pose(self,"mouth",0,0,0,1,1+.6*bell)
        elseif a=="walkIn" or a=="leave" then
            local s=math.sin(f*math.pi*4)
            pose(self,"left-foot",0,-3*s,.1*s,1,1);pose(self,"right-foot",0,3*s,-.1*s,1,1)
        end
        if self.reach>0 then
            local r=math.sin((1-self.reach/.32)*math.pi)
            pose(self,"right-arm",0,-5*r,-.65*r,1,1);happy=true
        end
        if a~="" and duration>0 and f>=1 then self.action="";self.elapsed=0 end
        if a=="pack" then happy=boolValue(self,"actionOk");sad=not happy end
        if (a=="" or a=="wait") and self.clock%4>3.8 then
            local blink=math.abs(math.cos((self.clock%4-3.8)/.2*math.pi))
            pose(self,"left-eye",0,0,0,1,math.max(.08,blink));pose(self,"right-eye",0,0,0,1,math.max(.08,blink))
        end
    end
    if expression==2 then pose(self,"left-eye",0,0,0,1,.65);pose(self,"right-eye",0,0,0,1,.65) end
    if expression==5 then pose(self,if self.bones["right-eye"] then "right-eye" else "left-eye",0,0,0,1,.08) end
    if surprised then pose(self,"left-eye",0,0,0,1.1,1.35);pose(self,"right-eye",0,0,0,1.1,1.35) end
    if happy and self.bones["eyes-happy"] then
        pose(self,"left-eye",0,0,0,0,0);pose(self,"right-eye",0,0,0,0,0)
        pose(self,"eyes-happy",0,0,0,1,1)
    elseif happy then
        pose(self,"left-eye",0,0,0,1,.45);pose(self,"right-eye",0,0,0,1,.45)
    end
    if sad then
        pose(self,"mouth",0,0,0,0,0);pose(self,"mouth-sad",0,0,0,1,1)
        pose(self,"left-eye",0,0,-.1,1,.7);pose(self,"right-eye",0,0,.1,1,.7)
    end
    return true
end
return function(): Node<State>
    return {vm=nil,bones={},clock=0,elapsed=0,action="",reach=0,reduced=false,init=init,advance=advance}
end
