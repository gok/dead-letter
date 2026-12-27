use std::cell::Cell;
#[link(wasm_import_module = "env")]
extern "C" {
 fn display(p:*const u8,n:usize);
 fn pipeline(p:*const u8,n:usize);
 fn draw(seconds:f32,traded:i32);
}
#[derive(Default,Copy,Clone)]
struct Game { stage:u8, held:u8, menu:u8 }
thread_local! {static GAME: Cell<Game> = Cell::default();}
#[no_mangle]
pub fn init(){
 let shader=include_str!("pier.wgsl");
 unsafe {pipeline(shader.as_ptr(),shader.len())}
 action(0);
}
#[no_mangle]
pub fn frame(t:f32){
 GAME.with(|g|unsafe {draw(t,(g.get().stage>=2) as i32)});
}
#[no_mangle]
pub fn action(id:u8){
 GAME.with(|cell|{
 let mut g=cell.get();
 let s=g.stage;
 let h=g.held;
 let menu=g.menu;
 g.menu=0;
 g.held=0;
 let msg=match id {
 0=>{g=Game::default();"Pip|One last letter to deliver. First, I need a ticket on that ferry."},
 20=>"How to play|Click around the pier to investigate. Select an item, then click where to use it. Press Space to reveal hotspots.",
 21=>match s{
 0=>"Hint|That gull has something shiny. What could tempt it to trade?",
 1=>"Hint|Select the sardine in your bag, then click the gull.",
 2=>"Hint|The clerk looks like he’s lost something. Offer him the key.",
 3=>"Hint|Read the notice left of the clerk. Count the bats against the moon, then use the bell.",
 _=>"Hint|Select your ticket and click the ferry."},
 10|11|12|13|14 if id==10 || id==s+10 && matches!(s,1|2|4) =>{
 if h==id {"Pip|Back in the bag."} else {g.held=id;match id{
 10=>"Sealed letter|“To Death, personally. Return address — Mum.” Who knew?",
 11=>"Sardine|Fresh enough to have an opinion. Use it on something hungry.",
 12=>"Brass key|Engraved “Property of the ticket office.”",
 _=>"Ferry ticket|One way to the Other Side. No refunds or resurrections."}}},
 4 if h==11=>{g.stage=2;"Pip|Deal! He swallowed the fish and coughed up a brass key. I’ll wipe it on my sheet."},
 1 if h==12=>{g.stage=3;"Mr. Boggs|My ticket press key! Fare’s on me. Ring the night shift code to print your ticket."},
 5 if h==14||id==5 && s==4 && h==0=>{g.stage=5;"Special delivery|The ferry slips away. Inside the envelope, a tiny voice whispers, “Pip? Don’t let my son open this.”"},
 _ if h==10=>"Pip|Postal oath. No one touches this except Death. And possibly Customs.",
 _ if h!=0=>"Pip|That won’t work. Better try something else.",
 1 if s<3=>{g.menu=1;"Mr. Boggs|Evening. Are you recently deceased or just very badly ironed?"},
 1 if s==3=>"Mr. Boggs|Night code’s on the notice to my left. Your left. The one by the window.",
 1=>"Mr. Boggs|Off you pop. I’ve got a long night of sitting ahead.",
 31|32 if menu==1=>if id==31{"Mr. Boggs|Bring me the key to my ticket press and you ride free. A feathered little tax collector took it."}else{"Mr. Boggs|Death’s expecting you. He’s been pacing for hours. Worn a groove right through the marble."},
 2 if s==3=>{g.menu=2;"Ticket press|How many times should I ring the bell?"},
 2 if s==4=>"Mr. Boggs|One ticket per soul. You’re already stretching the definition.",
 2=>"Mr. Boggs|Bell operates the ticket press. Press is locked. Key’s gone airborne.",
 33..=35 if menu==2=>if id==34 {g.stage=4;"Mr. Boggs|Four chimes! Here’s your ticket. Mind the gap between life and death."} else {"Mr. Boggs|Wrong code. Count every bat on the face of the moon. Even the little ones."},
 3 if s==0=>{g.stage=1;"Pip|I’ll take one sardine. It’s the only thing here with less of a future than me."},
 3=>"Pip|I’ve reached my bag limit. It’s a very small bag.",
 4 if s<2=>"Gull|KRAAAK!  (He jingles a key and eyes the fish crate.)",
 4=>"Pip|Already found another key. This town needs better pockets.",
 5=>"Pip|The Last Resort. No ticket, no passage. I tried floating across once. Got seasick.",
 6=>"Night shift notice|To print a fare after dark, ring once for each bat crossing the moon.",
 7=>"Pip|Two big bats, two little ones. A family outing. At this hour!",
 8=>"Pip|Pip. Junior postghost. Dead three weeks and still on probation.",
 9=>"Pip|A skull in a little box. Employee of the month?",
 _=>"Pip|The Other Side. They say the rent’s very reasonable if you’re willing to haunt."
 };
 let data=format!("{}|{}|{}|{}",g.stage,g.held,g.menu,msg);
 cell.set(g);
 unsafe {display(data.as_ptr(),data.len())}
 });
}
