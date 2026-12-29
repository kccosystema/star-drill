'use strict';
// Transmissions are timed in game seconds. The same script drives the flight log.
const comms=(()=>{
  const pilot='Viper-69',queen='Queen Zombella',lieutenant='Lieutenant Lickz';
  function line(speaker,caption,actor='ufo'){
    return {speaker,caption,actor,duration:Math.max(2.25,1+caption.length/17)};
  }
  const reply=caption=>line(pilot,caption,'ship');
  const opening=[
    line(queen,'My rotting beauties… Earth is open.','vega'),
    line(queen,'Their men still produce. Our planet has none left.','earth'),
    line(queen,'We will take every drop until the human race is dry and we can grow new males…','planet'),
    line(queen,'or just keep the semen for ourselves forever.','vega'),
    line(lieutenant,'All of it, my Queen? Even the old ones? The married ones?','lux'),
    line(lieutenant,'The ones who already came today?','lux'),
    line(queen,'Especially those. Launch the pods.','ufo'),
    line(queen,'Dance. Drain. Destroy.','pole'),
    line(queen,'And if any pilot resists… make him finish first.','vega'),
    line('Zombie strippers','Suck the semen! Suck the semen!','lux'),
    reply('Command, pink ships doing unspeakable things with poles.'),
    reply('Engaging before this gets any weirder.')
  ];
  const chatter=[
    'More of them incoming! They’re still twerking while they shoot!',
    'Don’t let them get close. I don’t want to know what that suction port is for.',
    'They keep moaning “give it to us” over the radio. Mute that channel.',
    'Command says their ships are powered by… never mind. Just shoot the poles.',
    'Wave still coming. Still no men on their planet. Still our problem.',
    'They’re getting closer. Keep the distance or you’ll be part of the collection.',
    'Another pod just launched. Same dance, same problem.',
    'Radio’s full of moaning again. Turning it down.',
    'They really think this is going to work. Just keep shooting.',
    'Don’t think about what they’re trying to do.'
  ].map(reply);
  const fights={
    6:['Pastie the Decayed','Pastie',[
      line('Pastie','You’re the one who keeps shooting my girls mid-dance. Rude.','venom'),
      line('Pastie','The Queen said I get the first real sample.','venom'),
      reply('You’re missing half your face and both pasties are on fire. Not today.'),
      line('Pastie','Then I’ll take it from your corpse!','venom')]],
    12:['Nurse Titty-Decay','Nurse',[
      line('Nurse','Human… you still have so much left. Sit in my special chair.','widow'),
      line('Nurse','It has suction. It has teeth. It has… needs.','widow'),
      reply('I’m shooting the chair.'),line('Nurse','You can’t shoot the concept!','widow')]],
    18:['Twin Sisters Left & Right Cheek','The Twins',[
      line('Left','We share everything.','lux'),line('Right','Especially men.','venom'),
      line('Both','Come closer. We’ll take turns.','lux'),reply('Hard pass on the turns.')]],
    24:['DJ Bone-Thrust','Bone-Thrust',[
      line('DJ','Drop the bass… and drop your pants! This set ends with you empty!','dj'),
      reply('Your turntables are made of skulls. I’m not dancing.')]],
    30:['The Collection Team','Collectors',[
      line('Leader','We’ve already filled three tanks. You’re going in tank four. Alive or dead.'),
      reply('Tank four is about to have a missile in it.')]],
    36:['High Priestess of the Last Drop','Priestess',[
      line('Priestess','The prophecy says the final semen will come from the pilot who resists the longest.','siren'),
      line('Priestess','That’s you. Kneel.','siren'),reply('The prophecy didn’t mention my loadout.')]],
    42:['Mirror Match · Clone of Viper-69','Viper Clone',[
      line('Clone','They already drained me. Now I work for them.','ship'),
      line('Clone','Give them what they want or I’ll give them yours.','ship'),
      reply('You’re not me. I still have standards.')]],
    48:['The Pole Armada Commander','Commander',[
      line('Commander','Every pole on this ship is a weapon. And a collection device. Choose wisely.','pole'),
      reply('I’m choosing the big red button.')]],
    54:['Candy the Half-Melted','Candy',[
      line('Candy','The Queen said I can keep whatever I suck out of you. I’m keeping all of it.','lux'),
      reply('You’re already half liquid. Don’t make it worse.')]],
    60:[queen,'Zombella',[
      line(queen,'You’ve destroyed so many of my girls… yet you still have more to give.','vega'),
      line(queen,'I’m starting to like you. Come to the mothership. We’ll make it special.','vega'),
      reply('Still no.')]],
    66:['The Vat Keepers','Vat Keepers',[
      line('Keeper','The growth vats are empty. You will fill them. Personally.'),
      reply('I’ll fill them with explosions.')]],
    72:['Seduction Squad Captain','Captain',[
      line('Captain','We’ve learned your type. We know what you like.','siren'),
      line('Captain','We can be that. Just for a minute. Then we take everything.','siren'),
      reply('My type is “not undead.”')]],
    78:['The Last Male of Zombira','Last Male',[
      line('Failed Male','They made me from human semen. It didn’t work.','doctor'),
      line('Failed Male','Now I help them take more. It’s all I know.','doctor'),
      reply('That’s sad. Still shooting you.')]],
    84:['Royal Guard · The Unbroken Circle','Royal Guard',[
      line('Guard','No one reaches the Queen without giving a sample.'),
      line('Guard','You will be the exception that proves we were right to invade.'),
      reply('Exception incoming.')]],
    90:['Princess Rot-Twerk','Rot-Twerk',[
      line('Princess','Mommy said I get to play with you first.','widow'),
      line('Princess','I’ve never had a living one. Don’t die too fast.','widow'),
      reply('Not interested in being your first.')]],
    96:['The Collection Fleet Admiral','Admiral',[
      line('Admiral','We have enough for a new generation… but the Queen wants yours specifically.'),
      line('Admiral','She called it “premium.”'),reply('Tell her the premium comes with missiles.')]],
    100:[queen,'Zombella',[
      line(queen,'You made it all the way here. Impressive. Most men are empty by level 30.','vega'),
      line(queen,'You still have something left… I can smell it.','vega'),
      line(queen,'Come to me. I’ll take it gently. Or not.','vega'),
      reply('You get nothing. Earth keeps its men.'),
      line(queen,'Then I’ll crack your ship open and wring you out myself!','vega')]]
  };
  const ending=[
    line(queen,'No… the vats… the future… you selfish… living… bastard…','vega'),
    reply('Tell your planet the buffet is closed.')
  ];
  const length=lines=>lines.reduce((sum,l)=>sum+l.duration,0);
  const endingTime=length(ending);
  const panel=$('transmission');
  let visible=null;
  function show(l){
    if(visible===l)return;
    visible=l;panel.hidden=!l;
    if(!l)return;
    panel.dataset.channel=l.speaker===pilot?'pilot':l.speaker==='Command'?'base':'enemy';
    text('callSign',l.speaker);text('speech',l.caption);
  }
  function sequence(lines,t){
    if(t>=0)for(const l of lines){
      if(t<l.duration)return l;
      t-=l.duration;
    }
    return null;
  }
  function regular(n){
    const i=((n-1)*3)%chatter.length;
    return [chatter[i],chatter[(i+1)%chatter.length],chatter[(i+2)%chatter.length]];
  }
  function log(n){
    return [...regular(n),...(fights[n]?.[2]||[]),...(n===100?ending:[])];
  }
  function start(){
    const n=state.sector,fight=fights[n];
    const lines=fight?fight[2].map((l,i)=>i===0?{...l,speaker:fight[0]+(n===18?' · Left':'')}:l):[];
    // Let the last retort land during the boss entrance, before a fast kill.
    const lead=Math.max(0,length(lines)-3);
    run.radio={lines,lead,cues:regular(n).map((l,i)=>[7+i*11,l])};
    if(n===1)run.radio.cues.unshift([.25,line('Command','Drag to steer. Your guns fire on the beat. Catch drops to switch weapons.')]);
  }
  function update(){
    if(practice||!run.radio)return;
    const {lines,lead,cues}=run.radio;
    if(run.phase==='win'&&run.boss.sector===100)return show(sequence(ending,run.time-.8));
    if(!active())return show(null);
    const offset=run.boss?run.time:run.time-run.secs;
    if(offset>=-lead)return show(sequence(lines,offset+lead));
    for(const [at,l] of cues)if(run.time>=at&&run.time<Math.min(at+l.duration,run.secs-lead-.5))return show(l);
    show(null);
  }
  return {opening,fights,log,endingTime,fadeAt:ending[0].duration,start,update,clear:()=>show(null)};
})();
