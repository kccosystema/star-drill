// Each line is a pair of shots. First word selects the animated actor.
// Append ten more lines and a chapter title to extend the campaign.
const chapters=['Shell shock','The last diner','Lunch with tomorrow','The gravity heist','Inside the whale','Dead air','The trial of Earth','A very small war','The spare universe','One last order','The great hatch','The long way home'];
const episodes=`
moon The Moon just cracked open.|goose A goose climbed out wearing your pilot badge.
goose “Finally! My relief pilot.”|egg She hands you a warm, ticking egg.
egg Each tick matches a shot you fired.|moon The empty Moon ticks back.
moon Something glints inside the shell.|ticket A parking ticket. Earth is overdue.
earth You look for Earth in the rearview.|hook A tow hook is hauling it away.
hook You shoot the cable clean through.|earth Earth rolls down an invisible hill.
goose “Relax,” says the goose. “I’m Dot.”|radio Dot calls roadside assistance.
radio “For lost planets, please press one.”|egg The egg presses one from inside.
egg A tiny voice asks for pancakes.|sign A neon diner flickers on between stars.
sign The sign says OPEN YESTERDAY.|earth Earth is on the breakfast menu.
sign You dock at the diner’s drive-through.|cat A cat in a tie takes your order.
cat “One Earth, please. To go.”|ticket The cat prints a bill for nine billion sunsets.
sun You check your pockets. Two sunsets.|goose Dot offers to wash dishes.
goose Dot rolls up her sleeves.|cat The cat screams. “You’re the old owner!”
sign Dot bought this place before time began.|ticket She sold it for one magic trick.
hat The trick made a whole planet disappear.|earth Guess which planet.
earth You can still see Earth on the menu.|glass You tap it. The menu is a window.
glass Beyond the glass, Earth floats in syrup.|snail A snail is slowly buttering Australia.
snail The snail flashes a time inspector’s badge.|clock “You’re three Tuesdays early.”
clock A timer dings behind the counter.|pilot An older you steps out of the kitchen.
pilot Future You has a magnificent mustache.|goose Dot recognizes it as her missing eyebrow.
pilot “Listen. I only get one warning.”|egg “Whatever you do, don’t hatch that egg.”
egg The egg sneezes. A second egg appears.|pilot “Oh. That’s considerably worse.”
egg The two eggs tick half a beat apart.|clock The clock tears itself in two.
clock Now it’s Tuesday on both sides.|snail The inspector fines you for extra time.
ticket The fine is payable in gravity.|pilot Future You slides over a floor plan.
bank Beneath the diner lies the Gravity Bank.|key Its only key is a very specific noise.
goose Dot tries a honk in B flat.|bank The bank coughs up a single coin.
coin Tiny mountains cover its surface.|earth You recognize the Himalayas.
earth Earth has been minted into loose change.|cat The cat drops it into the jukebox.
radio The jukebox plays Earth’s national anthem.|goose It’s four minutes of nervous honking.
radio You turn up the bass.|bank The bank door rattles open on beat eight.
bank Gravity pours out in gold bars.|ship Your ship falls sideways through the vault.
ship You grab the nearest bar.|sun Every sun in the district drops six feet.
snail The inspector slides past at light speed.|key His badge snags on your wing.
key The badge reads GRAVITY OFF SWITCH.|goose Dot pecks it before you finish reading.
bank Every safe in the bank floats open.|coin A billion little worlds spill out.
coin You spot Earth by its crooked axis.|whale A whale swallows the entire collection.
whale You race toward its closing jaws.|pilot Future You waves from between its teeth.
pilot “I said don’t hatch the egg!”|egg Both shells pop open at once.
egg Two tiny wings unfold in the dark.|note The hatchlings are musical notes.
note One sings high. One sings low.|whale The whale lights up like a concert hall.
whale Rows of seats line its ribs.|cat The cat is selling tickets in the aisle.
ticket Your seats are in the stomach.|planet The opening act is a depressed Saturn.
planet “I used to have a ring,” it sings.|ring The ring rolls past carrying Earth.
ring You chase it down a spiral staircase.|ship The stairs lead back to your cockpit.
ship Someone has rearranged the controls.|goose Dot finds a lever marked ENCORE.
goose She pulls it. The crowd goes wild.|whale The whale hiccups out a radio tower.
radio A voice cuts through the applause.|earth “This is Earth. Please stop the music.”
earth “Every bass hit makes us smaller.”|coin The planet shrinks to the size of a pea.
radio You kill the radio.|note The notes keep singing in their sleep.
goose Dot tucks them under her wing.|note The last note fades. Everything goes gray.
sun The stars stop burning.|ship Your engines stop halfway through a spark.
clock Even the clocks hold their breath.|snail Only the inspector is still moving.
snail “Silence is a protected species.”|jar He scoops the silence into a jar.
jar Color rushes back around the edges.|earth Earth starts growing inside the glass.
earth Tiny cities flash their lights in code.|radio Dot translates. “WE WANT A LAWYER.”
hat The magician’s hat begins to shake.|fish A goldfish in a wig volunteers.
fish “I specialize in planetary custody.”|ticket The fish serves a summons on the whale.
whale The whale opens its enormous mouth.|bank Inside, the concert hall becomes a court.
bank The court calls its first witness.|moon The empty Moon takes the stand.
moon “That goose stole my entire inside.”|goose “Objection! I was renting.”
fish Your lawyer asks for the lease.|ticket Dot produces a very old diner receipt.
ticket The small print says ONE FREE UNIVERSE.|cat The cat tries to eat the evidence.
snail The inspector stops time mid-bite.|pilot Future You steps out of the jury box.
pilot “I saw the whole thing happen.”|hat The magician was wearing your uniform.
hat The judge orders the hat removed.|ship Underneath is a tiny copy of your ship.
ship Inside the ship sits another pilot.|pilot It’s you, before you grew the mustache.
fish “Which of you ordered the magic trick?”|earth Earth raises a tiny mountain.
earth “We wanted a vacation.”|bank The judge sentences Earth to two weeks off.
sign Earth chooses a resort near the diner.|coin The resort is smaller than the coin.
coin You shrink the ship to land.|bug A six-legged general blocks the runway.
bug “Welcome to the war against big things.”|goose Dot hides her largest feather.
bug The general points to a distant tower.|fork It’s a fork stuck in the resort.
fork Every hour the fork steals a beach.|planet Saturn has already lost its pool.
ship You fly up the handle to investigate.|cat The diner cat is picking at his lunch.
cat “I thought those were sprinkles!”|bug The general demands a formal apology.
ticket The cat writes one on a napkin.|bug The napkin covers the entire country.
note The two notes sing the paper away.|ring A glowing circle appears underneath.
ring It’s a drain at the bottom of space.|earth Earth slips straight through.
ship You dive down the drain after Earth.|planet A second solar system rises to meet you.
sun Its sun is blue and ice cold.|goose Its Dot is a duck named Decimal.
duck Decimal insists this is the spare universe.|ticket “Keep the packaging in case of returns.”
moon Here the Moon is still in one piece.|egg You hear a faint pecking inside.
egg The notes answer in perfect harmony.|moon A seam opens along the Moon’s equator.
moon Millions of sleeping geese lie inside.|duck Decimal whispers, “Those are the pilots.”
pilot Every pilot gets one planet to protect.|goose Dot checks the name on her badge.
goose Her assignment was Earth all along.|earth A tiny blue light blinks in the distance.
earth Earth is heading for the frozen sun.|sun The sun opens one enormous eye.
sun “I ordered that planet an hour ago.”|cat The cat arrives with a bottle of syrup.
cat The diner serves both universes.|sign Tonight’s special is the end of the world.
duck Decimal knows how to cancel the order.|ticket “We need the original receipt.”
ticket Dot still has the lease from court.|fish The goldfish reads the back.
fish “All returns must be made yesterday.”|clock You have two Tuesdays to choose from.
clock You pick the one with fewer teeth.|ship Your ship lands outside the diner again.
sign Through the window you see your past self.|pilot You reach for a convincing disguise.
goose Dot lends you her other eyebrow.|pilot It fits perfectly under your nose.
pilot You walk out of the kitchen to warn yourself.|egg Both eggs are already ticking.
pilot This time you slip a note into the floor plan.|key “The key is the sound of home.”
key Your past self pockets the message.|radio The jukebox starts playing a new song.
radio You hear rain on a tin roof.|earth Earth remembers its oceans.
earth Waves spill across the diner floor.|cat The cat climbs onto the tallest pancake.
goose Dot remembers the noise of her first flight.|note The hatchlings copy the beat of her wings.
note Both melodies reach the spare Moon.|moon A million beaks crack the shell in time.
moon The sky fills with newly hatched pilots.|duck Decimal hands out tiny flight manuals.
goose Dot leads the flock toward the frozen sun.|sun The hungry eye follows every wingbeat.
sun “I haven’t had a hot meal in eons.”|goose Dot quietly lowers her wings.
egg You offer the old eggshells as bowls.|planet Saturn volunteers its ring as a stove.
ring The notes spin the ring faster and faster.|sun A warm glow spreads over the sun.
sun It tastes the first hot soup in history.|earth “You can take your planet home now.”
earth Earth has grown too big for the drain.|whale The whale offers a lift.
whale “One condition. I want my concert back.”|note The hatchlings take the stage.
note This time they play softly between the beats.|earth Earth stays exactly the right size.
snail The inspector opens his jar of silence.|jar A little quiet settles between every note.
ring The drain expands into a golden doorway.|ship You guide the whale through sideways.
moon The empty Moon waits on the other side.|goose Dot finally pays the rent.
coin One gravity coin drops into the shell.|earth Earth swings gently back into orbit.
pilot Your borrowed mustache flutters away.|goose Dot pins your badge back on your chest.
sign The diner closes for its first night off.|moon A porch light comes on inside the Moon.
earth Earth sends a postcard. “Wish you were here.”|ship You turn for home. This time, you are.
`.trim().split('\n').map(line=>line.split('|').map(shot=>{
  const end=shot.indexOf(' ');
  return {actor:shot.slice(0,end),caption:shot.slice(end+1)};
}));
