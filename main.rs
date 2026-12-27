use std::cell::Cell;
#[link(wasm_import_module = "env")]
extern "C" {
 fn display(p:*const u8,n:usize);
 fn pipeline(p:*const u8,n:usize);
 fn draw(seconds:f32);
 fn found(room:u8,count:u8);
 fn position(x:f32,y:f32,bank:f32);
}

#[derive(Default,Copy,Clone)]
struct Game {
 stamps:u8, stage:u8, held:u8, menu:u8, room:u8, hint:bool, code:u16, slide:bool,
}
#[derive(Copy,Clone)]
struct Flight { x:f32,y:f32,tx:f32,ty:f32,last:f32 }
thread_local! {
 static GAME: Cell<Game> = Cell::default();
 static FLIGHT: Cell<Flight> = Cell::new(Flight{x:48.,y:73.,tx:48.,ty:73.,last:0.});
}
fn collect(x:f32,y:f32){
 GAME.with(|cell|{
  let mut g=cell.get();
  let bit=1<<g.room;
  if g.stamps & bit != 0 || g.stage==7 { return; }
  let (sx,sy)=[(16.,19.),(78.,17.),(18.,17.)][g.room as usize];
  if (x-sx).abs()<6. && (y-sy).abs()<7. {
    g.stamps|=bit;
    cell.set(g);
    unsafe{found(g.room,g.stamps.count_ones() as u8)}
  }
 });
}
#[no_mangle]
pub fn fly(x:f32,y:f32,snap:bool){
 FLIGHT.with(|cell|{
  let mut f=cell.get();
  f.tx=x; f.ty=y;
  if snap { collect(x,y); f.x=x; f.y=y; unsafe{position(x,y,0.)} }
  cell.set(f);
 });
}
#[no_mangle]
pub fn frame(t:f32){
 FLIGHT.with(|cell|{
  let mut f=cell.get();
  let dt=(t-f.last).clamp(0.,0.08);
  let k=1.-(-6.*dt).exp();
  f.last=t;
  f.x+=(f.tx-f.x)*k;
  f.y+=(f.ty-f.y)*k;
  let bank=((f.tx-f.x)*0.5).clamp(-12.,12.);
  collect(f.x,f.y);
  unsafe {position(f.x,f.y-bank.abs()*0.25,bank); draw(t)}
  cell.set(f);
 });
}
#[no_mangle]
pub fn init(){
 let shader=include_str!("pier.wgsl");
 unsafe {pipeline(shader.as_ptr(),shader.len())}
 action(0);
}

// Stage identifies the one quest item that changes hands. The glass slide
// can be installed independently before or after returning the press die.
const ITEMS:[u8;8]=[0,11,15,12,16,0,14,0];
fn hint(g:Game)->&'static str{
 let pair=match g.stage {
  0=>("There’s a reason the gull has taken up residence near that crate.","Take a sardine from the crate on Pier 13."),
  1=>("The gull has expensive tastes. Ask the cook about his regulars.","Use the sardine on the smokehouse oven."),
  2=>("Someone’s been running a tab at the smokehouse.","Give the smoked sardine to the gull."),
  3=>("Read the engraving on the key. Where would a keeper live?","Use the key on the blue chest in the lighthouse."),
  4=>("One piece belongs to a printer. The other likes bright lights.","Give the die to Boggs. Fit the slide in the lighthouse lens."),
  5 if !g.slide=>("The scratches in the glass look tiny. Is there a bigger light?","Use the glass slide on the lighthouse lens."),
  5=>("Read the lens from left to right. Check the cook’s ledger and the night sky.","Two for ink, four bats, five for smoke. Ring 2, 4, 5."),
  _=>("You have a booking to keep.","Board the ferry on Pier 13.")
 };
 if g.hint {pair.1} else {pair.0}
}
#[no_mangle]
pub fn action(id:u8){
 GAME.with(|cell|{
 let mut g=cell.get();
 let (s,h,menu)=(g.stage,g.held,g.menu);
 g.menu=0;
 g.held=0;
 let mut msg=String::from(match id {
 0=>{g=Game::default();"Pip|One last letter for Death. I need a ferry ticket. Tap anywhere to fly."},
 21=>hint(g),
 40..=42=>{
  g.room=id-40;
  match g.room {
   1=>"Pip|Smells like woodsmoke, brine and an extremely personal grudge.",
   2=>"Pip|The keeper’s gone. Funny. His shadow’s still on the payroll.",
   _=>"Pip|Pier 13. Home of the last ferry and the world’s longest lunch break."
  }
 },
 10..=16 if id==10 || id==ITEMS[s as usize] || id==13 && s>=4 && !g.slide=>{
  if h==id {"Pip|Back in the bag."} else {g.held=id;match id{
  10=>"Sealed letter|“To Death, personally. Return address — Mum.” The stamp is still warm.",
  11=>"Sardine|A little silver bullet. With opinions.",
  12=>"Brass key|“Keeper’s effects.” A tiny lighthouse is scratched into the bow.",
  13=>"Glass slide|Three tiny scratches on a slip of glass. Too small to read.",
  15=>"Smoked sardine|Smells like a campfire that learned to swim.",
  16=>"Printing die|The raised letters spell TEKCIT. My Latin is rusty.",
  _=>"Ferry ticket|One way to the Other Side. No refunds or resurrections."}}
 },
 51 if h==11=>{g.stage=2;"Chef Inky|One kipper. On the house. If you see my best customer, tell him he owes me a thumb."},
 4 if h==11=>"Gull|He sniffs the fish, turns up his beak and points a wing at the chimney.",
 4 if h==15=>{g.stage=3;"Pip|He drops a key and inhales the kipper. I think he just ate the receipt too."},
 55 if h==12=>{g.stage=4;"Pip|A printing die and a glass slide. The keeper packed for a very specific emergency."},
 54 if h==13=>{g.slide=true;"Projection|INK → MOON → SMOKE. The letters float across the bay."},
 1 if h==16=>{g.stage=5;"Mr. Boggs|My die! The keeper nicked it to print his own money. Try the bell now."},
 1 if h==12=>"Mr. Boggs|That’s the keeper’s. He was always locking things up. Once it was me.",
 5 if s==6 && (h==14||h==0)=>{g.stage=7;"Special delivery|The ferry slips away. Inside the envelope, a tiny voice whispers, “Pip? Don’t let my son open this.”"},
 50 if h==11=>"Chef Inky|You brought your own? Kitchen’s yours. Don’t touch my good tentacle.",
 _ if h==10=>"Pip|Postal oath. No one touches this except Death. And possibly Customs.",
 _ if h!=0=>"Pip|No luck. At least it didn’t explode this time.",
 1 if s<5=>{g.menu=1;"Mr. Boggs|Evening. Are you recently deceased or just very badly ironed?"},
 1 if s==5=>"Mr. Boggs|Keeper used to flash the night signal from his tower. Three groups of rings.",
 1=>"Mr. Boggs|Off you pop. I’ve got a long night of sitting ahead.",
 31|32 if menu==1=>if id==31{"Mr. Boggs|My press is missing its die. Keeper took it. Find it and you ride free."}else{"Mr. Boggs|Death’s expecting you. Worn a groove through the marble with all that pacing."},
 2 if s==5=>{g.menu=2;g.code=0;"Ticket press|Three groups of rings. How many in the first?"},
 2 if s==6=>"Mr. Boggs|One ticket per soul. You’re already stretching the definition.",
 2=>"Pip|The bell works. The press spits out a blank rectangle. Abstract art?",
 61..=65 if menu==2=>{
   g.code=g.code*10+(id-60) as u16;
   if g.code<100 {g.menu=2;"Ticket press|"}
   else if g.code==245 {g.stage=6;"Mr. Boggs|That’s the night signal! One ticket. Mind the gap between life and death."}
   else {"Pip|A sad little clunk. The press has eaten my dignity."}
 },
 3 if s==0=>{g.stage=1;"Pip|I’ll take one. It’s the only thing here with less of a future than me."},
 3=>"Pip|I’ve reached my bag limit. It’s a very small bag.",
 4 if s<3=>"Pip|A brass key. And a little ring of soot around his beak.",
 4=>"Gull|KRAAK! (He’s asking about dessert.)",
 5=>"Pip|The Last Resort. No ticket, no passage. Tried floating across. Got seasick.",
 6=>"Night tariff|Follow the keeper’s signal. Goods ring at market price. Count bats over Pier 13 for the moon.",
 7=>"Pip|The night shift is out in force. I wonder who clocks them in.",
 8=>"Pip|Junior postghost. Dead three weeks and still on probation.",
 9=>"Pip|A skull in a little box. Employee of the month?",
 50=>{g.menu=3;"Chef Inky|Eight arms, one Michelin star, zero lunch breaks."},
 33 if menu==3=>"Chef Inky|The gull? Won’t eat anything raw. Took my smokiest kipper and the keeper’s keys.",
 34 if menu==3=>"Chef Inky|Keeper paid for supper with a ferry ticket. Ink hadn’t even dried.",
 51=>"Pip|An oak smoker. Still hot. A lot of effort to give a fish a tan.",
 52=>"Market ledger|Ink — 2 coppers. Salt — 3. Smoke — 5. Complaints — 1 per minute.",
 54 if g.slide=>"Projection|INK → MOON → SMOKE. The letters float across the bay.",
 54=>"Pip|A slot in front of the light. Sized for a very small window.",
 55 if s>=4=>"Pip|Empty except for an alarming amount of toenail.",
 55=>"Pip|Locked. “Property of the keeper. Especially the stolen bits.”",
 56=>"Keeper’s log|“The chef sets the prices. The sky sets the toll. My light gives the order.”",
 57=>"Pip|A wheel for steering a lighthouse. That explains the shipwrecks.",
 _=>"Pip|The Other Side. Rent’s reasonable if you’re willing to haunt."
 });
 if g.stage==7 && g.stamps==7 {
   msg.push_str(" The three lost stamps form a return address in Pip’s own handwriting. It’s his childhood home.");
 }
 if id==21 {msg=format!("Hint|{}",msg);}
 g.hint=id==21;
 if g.menu==2 && g.code>0 {
    msg.push_str(&format!("Rings so far — {}. Next group?",g.code.to_string().chars().map(|c|c.to_string()).collect::<Vec<_>>().join(" · ")));
 }
 let data=format!("{}|{}|{}|{}|{}|{}",g.room,g.stage,g.held,g.menu,g.slide as u8,msg);
 cell.set(g);
 unsafe {display(data.as_ptr(),data.len())}
 });
}
