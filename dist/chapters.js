export const marks = ['☉', '☾', '✦', '◇'];
export const markNames = ['Sun', 'Moon', 'Star', 'Diamond'];
export const notches = ['I', 'II', 'III', 'IV'];
export const artifacts = ['stone','photo','mirror','gear','whistle','receipt','letter','ticket','watch','postcard'];
export const turns = {L:'Counterclockwise', R:'Clockwise'};

export const caseDetails = [
  {stain:'#b08a69', engraving:'E. VALE · WATCH REPAIR', note:'A note tied to the parcel'},
  {stain:'#877354', engraving:'MILL CROSSING', note:'Ida’s map'},
  {stain:'#a46f4a', engraving:'HIGH WATER', note:'The tracing paper'},
  {stain:'#726449', engraving:'CLOCK NO. 7', note:'A note in the parts tray'},
  {stain:'#8b5a3d', engraving:'SIGNAL', note:'The drawing’s margin'},
  {stain:'#7c7c62', engraving:'FERRY TARIFF', note:'The ferryman’s ledger'},
  {stain:'#a06b58', engraving:'FOR IDA', note:'The sketch of the seals'},
  {stain:'#587267', engraving:'COAST LINE', note:'A marked tram timetable'},
  {stain:'#726448', engraving:'E. VALE', note:'The embroidered corner'},
  {stain:'#b39567', engraving:'E. VALE · WATCH REPAIR', note:'A note under the latch'}
];

export const chapters = [
  {
    title:'The Green Stone', object:'A green stone', finish:'#c18d59', stone:'#75a794',
    arrival:'Eleven years after the funeral, the man who bought your father’s shop sends you a parcel. Inside is a walnut box with three dials and a note in your father’s hand.',
    note:'I wrote a word without letters beside my name. It has three lights, yet only one can warm your hands. Ida could read it from her looking glass. I kept an equal share of each light for her.',
    plate:'Three marks beneath the maker’s name.', stamp:[0,2,1], dials:[1,2,0], path:[3], simple:true,
    nudge:'The watchmaker signed this box on the back.',
    discovery:'You set this pebble on his bench when you were six. He told you it was too big for a watch and put it in his apron anyway.',
    letter:'“Lift the stone. I drew you a map. Follow our walk and you’ll find a photograph.”'
  },
  {
    title:'Two at the Crossing', object:'A photograph', finish:'#a8a19a', stone:'#a4b9cb',
    arrival:'A scrap of map lies under the stone. Beside the mill, your father has written “Ida and me” and drawn a little square.',
    note:'Ida used to say the brass things should be read straight across. At the crossing we went from the pump to the bridge, then doubled back to the mill.',
    plate:'From left to right. The drawer detents are I Pump, II Mill, III Bridge, IV Gate.',
    stamp:[0,3,1], dials:[0,3,1], path:[0,2,1], nudge:'Match the back plate first. The names beside the drawer detents turn the walk in the note into a route.',
    discovery:'In the photograph, a girl stands beside your father in a coat just like yours. On the back she signed her full name. You know the surname. It’s yours.',
    letter:'“I took you out in that boat once. You screamed the whole way. Ida did the rowing. She was twelve and told me I was holding you wrong.”'
  },
  {
    title:'The River Mirror', object:'A silver hand mirror', finish:'#b88d69', stone:'#9fc4c1',
    arrival:'A sheet of tracing paper behind the photograph points to a mahogany box. Two silvered gauges catch the light.',
    note:'Ida copied the marks from the river’s reflection. She wrote the first at the far right. Keep the drawer route as written. Gate, mill, pump.',
    plate:'Read the stamp as Ida saw it in the glass. I Pump, II Mill, III Bridge, IV Gate.',
    stamp:[0,3,1], dials:[1,3,0], path:[3,1,0], nudge:'Reverse the order of the three symbols on the plate. The drawer uses the three places in the order named in the note.',
    discovery:'The mirror is wrapped in a river gauge report. The night Ida went missing, the water rose a foot over the old bridge.',
    letter:'“Her boots were still by the door. I took that to mean she’d gone the long way, on the road. I hadn’t checked the back step for the spare pair.”'
  },
  {
    title:'The Gear That Skips', object:'A damaged gear', finish:'#9e8564', stone:'#c28b56',
    arrival:'A spare brass tooth lies beside the crank. There are flecks of brass in the folds of the paper.',
    note:'The left dial drives the middle dial. The middle drives the right. Set them in that order. When you test the drawer, go from the first notch to the third, then return to the first.',
    plate:'The marks show the final positions. A dial can pull the dial to its right.',
    stamp:[2,1,3], dials:[2,1,3], links:[[1],[2],[]], path:[0,2,0],
    nudge:'Set the left dial first, the middle second, and the right last. Later turns will then leave the earlier dials in place.',
    discovery:'On the back of the gear, in lead pencil: 14 October. You can still see the scrape where the missing tooth broke off.',
    letter:'“The clock started skipping that night. I could have cut a new wheel in the morning. I left it ticking like that until the tenant downstairs complained.”'
  },
  {
    title:'Signals in the Rain', object:'A brass whistle', finish:'#aa8354', stone:'#cba16f',
    arrival:'Ida drew the two of you on opposite banks. You’re the one on the left. She made your boots far too big.',
    note:'Ida wrote our call as “stone, daylight, first light in the dark.” The drawer counts the blasts: two, one, two, four. Turn the key against the clock and then with it.',
    plate:'Stone means Diamond. Daylight means Sun. The first light in the dark is Star.',
    stamp:[], dials:[3,0,2], path:[1,0,1,3], heart:['L','R'],
    nudge:'Use the words on the back to translate the call in the note. Treat each number of whistle blasts as a drawer notch.',
    discovery:'The whistle takes a surprising amount of breath. It sounds thin and bright. In the silence after it, you catch yourself listening for an answer.',
    letter:'“I blew until my lips went numb. A man from the mill came out and told me to stop. He thought I was calling the ferry in.”'
  },
  {
    title:'The Ferryman’s Cipher', object:'A fare receipt', finish:'#aaa08a', stone:'#9cab82',
    arrival:'Something gritty sticks in the catch. On the paper beside it, Ida has drawn the spiral she used to mark which way a gear should run.',
    note:'Move every stamped mark forward by one place in the ferryman’s cycle. The middle dial also drives the left. For the drawer, count the tariff line from left to right.',
    plate:'Sun → Moon → Star → Diamond → Sun. Tariff II, IV, I, III.',
    stamp:[1,3,2], dials:[2,0,3], links:[[],[0],[]], path:[1,3,0,2],
    nudge:'Replace Moon with Star, Diamond with Sun, and Star with Diamond. Set the middle dial before the left.',
    discovery:'The receipt is dated the morning after the flood. Two fares. There’s a tear where the ferryman took his stub.',
    letter:'“He said she had a boy with her and paid both fares in pennies. I asked if he’d seen the coat. He told me he’d been taking fares for thirty years and didn’t look up for every coat.”'
  },
  {
    title:'The Unposted Letter', object:'An envelope', finish:'#b68b85', stone:'#c89b99',
    arrival:'A copper clasp holds four wax seals in a row. The paper tucked under it carries a sketch of an envelope.',
    note:'Start with the three truths I managed to get onto the envelope. Push the brass tongue from IV to III to I to II. On the key, turn with the clock twice, then against it.',
    plate:'Sun sits in the middle. Diamond is to its left. No two marks match. Star is absent.',
    stamp:[], dials:[3,0,1], path:[3,2,0,1], heart:['R','R','L'],
    nudge:'With Diamond on the left and Sun in the middle, only one of the four marks can fill the right dial.',
    discovery:'The envelope is empty. Its gum is intact. Inside the flap you find a date several years after the ferry crossing.',
    letter:'“I bought the stamp when she sent the address. It’s in the top drawer with my old glasses, if it hasn’t stuck to something.”'
  },
  {
    title:'Where the Road Ends', object:'Two tram tickets', finish:'#8d9f9b', stone:'#7ba4ac',
    arrival:'The green enamel behind the drums is the colour of the coast tram. It’s the line that takes almost an hour if you go all the way to the end.',
    note:'Read the stops in order and take the marks for those places. The left dial drives the right. The drawer route is Pier, Hill, Pier, Market, Depot.',
    plate:'Stops on the dial route. Lighthouse = Moon. Quarry = Diamond. Hill = Star. Drawer index. I Depot, II Market, III Hill, IV Pier.',
    stamp:[], dials:[1,3,2], links:[[2],[],[]], path:[3,2,3,1,0],
    nudge:'Read the three marked stops in the plate’s order. The return to the pier means pressing IV a second time.',
    discovery:'There are two tram tickets marked for the same day. One is stamped at the coast. The other was never used.',
    letter:'“I found her in the harbour shed trying to get a motor apart. I held the spanner while she pulled. We had tea when she’d got it loose. She asked whether you still wore your hair so short.”'
  },
  {
    title:'The Hour He Kept', object:'A stopped watch', finish:'#b38a59', stone:'#e0bd79',
    arrival:'A handkerchief is knotted around the clock case. Below a blue embroidered E, someone has written down when they sat and how long the watch ran.',
    note:'Set the first symbol at the last dial, the last at the first, and leave the middle where Ida put it. The left dial drives the middle. The middle drives the right. Drawer order: II, IV, II, III, I. The key goes against, with, then against the clock.',
    plate:'Ida’s three marks, arranged as she left them.',
    stamp:[3,2,0], dials:[0,2,3], links:[[1],[2],[]], path:[1,3,1,2,0], heart:['L','R','L'],
    nudge:'Swap the two outside marks on the plate. Set the left dial first, followed by the middle and right.',
    discovery:'His watch stopped at twenty past six. The address underneath it is in Ida’s own handwriting, on a newer piece of paper than the others.',
    letter:'“I meant to put a new spring in this. It’s never kept very good time in winter. Ida says you can come by on a Tuesday. She usually finishes early.”'
  },
  {
    title:'Leave the Door Open', object:'A blank postcard', finish:'#cfb282', stone:'#91c4a4',
    arrival:'Four keepsakes are set into the lid. A narrow track runs along the far side of the case.',
    note:'For the dials, turn our first opening around. Start with the sun and end with the moon. The middle dial drives both outer dials. For the drawer, walk the old crossing and come back the way you came. Turn the key with time, against it, then with it twice.',
    plate:'The first box read Moon, Star, Sun. The walk is Pump, Bridge, Mill, Gate, Mill, Bridge, Pump. I Pump, II Mill, III Bridge, IV Gate.',
    stamp:[1,2,0], dials:[0,2,1], links:[[],[0,2],[]], path:[0,2,1,3,1,2,0], heart:['R','L','R','R'],
    nudge:'Set the middle dial first. Reverse the first box’s three marks, and enter every site on the route in the plate, including the return.',
    discovery:'Under the postcard is a photograph taken a few weeks ago. Ida is outside her house, holding open a door painted blue. You take the postcard over to the bench and turn it to the blank side.',
    letter:'“The doorbell’s broken. Knock hard. She’ll hear you.”'
  }
];
